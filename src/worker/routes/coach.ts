import { Hono } from 'hono'
import type { AuthUser, CoachProfile, CoachService } from '../../shared/types'
import { currentUser, requireAuth } from '../auth'
import { uid, slugify } from '../db'
import type { Env } from '../db'
import { isEmail, str } from '../helpers'
import { activeFor, expireDue, foundingUsed, FOUNDING_LIMIT, getPlans, pendingFor, planOf, subscriptionsForCoach } from '../subscriptions'

type Vars = { user: AuthUser | null }
type Ctx = { Bindings: Env; Variables: Vars }

export const coachRoutes = new Hono<Ctx>()

function readServices(value: unknown, limit = 6): CoachService[] {
  if (!Array.isArray(value)) return []
  return value
    .slice(0, limit)
    .map((item) => ({
      name: str(item?.name, 80).trim(),
      price: Number(item?.price) || 0,
      duration: str(item?.duration, 40).trim() || 'Session',
    }))
    .filter((service) => service.name.length > 0)
}

function readArray(value: unknown, max = 8) {
  if (Array.isArray(value)) return value.map((item) => str(item, 40).trim()).filter(Boolean).slice(0, max)
  if (typeof value === 'string') return value.split(',').map((item) => item.trim()).filter(Boolean).slice(0, max)
  return []
}

async function ownCoach(db: D1Database, userId: string) {
  const row = await db.prepare(`SELECT doc FROM coaches WHERE json_extract(doc, '$.user_id') = ?`).bind(userId).first<{ doc: string }>()
  return row ? (JSON.parse(row.doc) as CoachProfile) : null
}

coachRoutes.get('/coach/profile', requireAuth(), async (c) => {
  const user = currentUser(c)
  const coach = await ownCoach(c.env.DB, user.id)
  const reviews = coach ? await c.env.DB.prepare(`SELECT * FROM coach_reviews WHERE coach_id = ? ORDER BY created_at DESC`).bind(coach.id).all() : { results: [] }
  const subscription = coach ? await activeFor(c.env.DB, coach.id) : null
  return c.json({ coach, reviews: reviews.results, subscription })
})

/* --------------------------- plans and subscription -------------------------- */

coachRoutes.get('/coach/plans', requireAuth(), async (c) => {
  const user = currentUser(c)
  const coach = await ownCoach(c.env.DB, user.id)
  const plans = await getPlans(c.env.DB)
  const used = await foundingUsed(c.env.DB)
  if (!coach) return c.json({ plans, current: null, pending: null, history: [], service_limit: 3, has_profile: false, founding: { used, limit: FOUNDING_LIMIT } })
  await expireDue(c.env.DB)
  const { subscriptions } = await subscriptionsForCoach(c.env.DB, coach.id)
  const current = await activeFor(c.env.DB, coach.id)
  const pending = await pendingFor(c.env.DB, coach.id)
  return c.json({
    plans,
    current,
    pending: pending ?? null,
    history: subscriptions.slice(0, 12).map((item) => ({ ...item, receipt_url: item.status === 'pending' && pending ? item.receipt_url : '', admin_notes: '' })),
    service_limit: current?.service_limit ?? 3,
    has_profile: true,
    founding: { used, limit: FOUNDING_LIMIT },
  })
})

coachRoutes.post('/coach/subscriptions', requireAuth(), async (c) => {
  const user = currentUser(c)
  const coach = await ownCoach(c.env.DB, user.id)
  if (!coach) return c.json({ error: 'Create a coach profile before you subscribe.' }, 400)
  await expireDue(c.env.DB)
  const existingPending = await pendingFor(c.env.DB, coach.id)
  if (existingPending) return c.json({ error: 'You already have a payment waiting for verification.' }, 409)

  const body = await c.req.json().catch(() => null)
  const plans = await getPlans(c.env.DB)
  const plan = planOf(plans, str(body?.plan_id, 20))
  if (!plan) return c.json({ error: 'Choose a plan.' }, 400)
  const period = str(body?.period, 10)
  if (period !== 'monthly' && period !== 'yearly') return c.json({ error: 'Choose monthly or yearly billing.' }, 400)
  const method = str(body?.payment_method, 20)
  if (!['ccp', 'baridimob'].includes(method)) return c.json({ error: 'Choose CCP or BaridiMob.' }, 400)
  const receipt = str(body?.receipt_url, 3_500_000)
  if (!receipt.startsWith('data:image/')) return c.json({ error: 'Upload the transfer receipt.' }, 400)

  const amount = period === 'monthly' ? plan.monthly_price : plan.yearly_price
  const id = uid('sub')
  await c.env.DB.prepare(
    `INSERT INTO coach_subscriptions (id, coach_id, plan_id, period, amount, currency, payment_method, receipt_url, status, started_at, expires_at, admin_notes, founding, created_at) VALUES (?, ?, ?, ?, ?, 'DZD', ?, ?, 'pending', '', '', '', 0, ?)`,
  )
    .bind(id, coach.id, plan.id, period, amount, method, receipt, new Date().toISOString())
    .run()
  const subscription = await c.env.DB.prepare(`SELECT * FROM coach_subscriptions WHERE id = ?`).bind(id).first()
  return c.json({ subscription, message: 'Receipt received. An admin checks it within one working day.' }, 201)
})

coachRoutes.get('/coach/stats', requireAuth(), async (c) => {
  const user = currentUser(c)
  const coach = await ownCoach(c.env.DB, user.id)
  if (!coach) return c.json({ views: 0, views_7d: 0, enquiries: { total: 0, new: 0 }, reviews: { count: 0, rating: 0 }, current: null, pending: null })
  await expireDue(c.env.DB)
  const since = new Date(Date.now() - 6 * 86_400_000).toISOString().slice(0, 10)
  const [views, views7, enquiries, newEnquiries, reviews, current, pending] = await Promise.all([
    c.env.DB.prepare(`SELECT count(*) AS n FROM coach_views WHERE coach_id = ?`).bind(coach.id).first<{ n: number }>(),
    c.env.DB.prepare(`SELECT count(*) AS n FROM coach_views WHERE coach_id = ? AND view_date >= ?`).bind(coach.id, since).first<{ n: number }>(),
    c.env.DB.prepare(`SELECT count(*) AS n FROM coach_enquiries WHERE coach_id = ?`).bind(coach.id).first<{ n: number }>(),
    c.env.DB.prepare(`SELECT count(*) AS n FROM coach_enquiries WHERE coach_id = ? AND status = 'new'`).bind(coach.id).first<{ n: number }>(),
    c.env.DB.prepare(`SELECT count(*) AS n, coalesce(avg(rating), 0) AS rating FROM coach_reviews WHERE coach_id = ?`).bind(coach.id).first<{ n: number; rating: number }>(),
    activeFor(c.env.DB, coach.id),
    pendingFor(c.env.DB, coach.id),
  ])
  return c.json({
    views: views?.n ?? 0,
    views_7d: views7?.n ?? 0,
    enquiries: { total: enquiries?.n ?? 0, new: newEnquiries?.n ?? 0 },
    reviews: { count: reviews?.n ?? 0, rating: Math.round((reviews?.rating ?? 0) * 10) / 10 },
    current,
    pending: pending ?? null,
    since,
  })
})

coachRoutes.post('/coach/apply', requireAuth(), async (c) => {
  const user = currentUser(c)
  if (user.role === 'admin') return c.json({ error: 'Admin accounts cannot apply as coaches.' }, 403)
  const body = await c.req.json().catch(() => null)
  const fullName = str(body?.full_name, 80).trim()
  const email = str(body?.email, 200).trim().toLowerCase() || user.email
  const city = str(body?.city, 60).trim()
  const bio = str(body?.bio, 1500).trim()
  const experience = str(body?.experience, 160).trim()
  const specialties = readArray(body?.specialties)
  const services = readServices(body?.services, 3)
  const hourlyRate = Math.max(0, Number(body?.hourly_rate) || 0)
  if (fullName.length < 2) return c.json({ error: 'Enter your full name.' }, 400)
  if (!isEmail(email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (city.length < 2) return c.json({ error: 'Enter your city.' }, 400)
  if (bio.length < 80) return c.json({ error: 'Write at least 80 characters about your coaching.' }, 400)
  if (!experience) return c.json({ error: 'Describe your experience.' }, 400)
  if (specialties.length === 0) return c.json({ error: 'Add at least one specialty.' }, 400)
  if (services.length === 0) return c.json({ error: 'Add at least one service with a price.' }, 400)

  const existing = await ownCoach(c.env.DB, user.id)
  const doc: CoachProfile = {
    id: existing?.id ?? uid('coach'),
    slug: existing?.slug ?? `${slugify(fullName)}-${Math.random().toString(36).slice(2, 5)}`,
    full_name: fullName,
    email,
    account_type: str(body?.account_type, 80).trim() || 'Coach',
    social_media: {
      instagram: str(body?.social_media?.instagram, 80),
      youtube: str(body?.social_media?.youtube, 80),
      website: str(body?.social_media?.website, 120),
    },
    video_url: str(body?.video_url, 300),
    experience,
    specialties,
    bio,
    image_url: str(body?.image_url, 500),
    city,
    verified: 'pending',
    user_id: user.id,
    rating: existing?.rating ?? 0,
    review_count: existing?.review_count ?? 0,
    services,
    hourly_rate: hourlyRate,
    created_at: existing?.created_at ?? new Date().toISOString(),
  }
  await c.env.DB.prepare(`INSERT INTO coaches (id, slug, doc, verified) VALUES (?, ?, ?, 'pending') ON CONFLICT(id) DO UPDATE SET doc = excluded.doc, verified = 'pending', slug = excluded.slug`)
    .bind(doc.id, doc.slug, JSON.stringify(doc))
    .run()
  return c.json({ coach: doc, message: 'Application received. An admin checks it within two working days.' }, 201)
})

coachRoutes.put('/coach/profile', requireAuth(), async (c) => {
  const user = currentUser(c)
  if (user.role === 'admin') return c.json({ error: 'Use the admin area.' }, 403)
  const coach = await ownCoach(c.env.DB, user.id)
  if (!coach) return c.json({ error: 'Apply as a coach first.' }, 404)
  const body = await c.req.json().catch(() => null)
  const subscription = await activeFor(c.env.DB, coach.id)
  const limit = subscription?.service_limit ?? 3
  if (Array.isArray(body?.services) && body.services.length > limit) {
    return c.json({ error: `Your plan allows ${limit} services. Upgrade to Pro for up to 6.` }, 400)
  }
  const updated: CoachProfile = {
    ...coach,
    full_name: str(body?.full_name, 80).trim() || coach.full_name,
    email: str(body?.email, 200).trim().toLowerCase() || coach.email,
    account_type: str(body?.account_type, 80).trim() || coach.account_type,
    city: str(body?.city, 60).trim() || coach.city,
    experience: str(body?.experience, 160).trim() || coach.experience,
    bio: str(body?.bio, 1500).trim() || coach.bio,
    specialties: readArray(body?.specialties).length ? readArray(body?.specialties) : coach.specialties,
    services: readServices(body?.services, limit).length ? readServices(body?.services, limit) : coach.services,
    hourly_rate: Number(body?.hourly_rate) >= 0 ? Number(body?.hourly_rate) : coach.hourly_rate,
    image_url: str(body?.image_url, 500) || coach.image_url,
    video_url: str(body?.video_url, 300) || coach.video_url,
    social_media: {
      instagram: str(body?.social_media?.instagram, 80) || coach.social_media.instagram,
      youtube: str(body?.social_media?.youtube, 80) || coach.social_media.youtube,
      website: str(body?.social_media?.website, 120) || coach.social_media.website,
    },
  }
  await c.env.DB.prepare(`UPDATE coaches SET doc = ? WHERE id = ?`).bind(JSON.stringify(updated), coach.id).run()
  return c.json({ coach: updated })
})

coachRoutes.get('/coach/enquiries', requireAuth(), async (c) => {
  const user = currentUser(c)
  const coach = await ownCoach(c.env.DB, user.id)
  if (!coach) return c.json({ enquiries: [] })
  const rows = await c.env.DB.prepare(`SELECT * FROM coach_enquiries WHERE coach_id = ? ORDER BY created_at DESC`).bind(coach.id).all()
  return c.json({ enquiries: rows.results })
})

coachRoutes.patch('/coach/enquiries/:id', requireAuth(), async (c) => {
  const user = currentUser(c)
  const coach = await ownCoach(c.env.DB, user.id)
  if (!coach) return c.json({ error: 'Coach profile not found.' }, 404)
  const body = await c.req.json().catch(() => null)
  const status = str(body?.status, 20)
  if (!['new', 'read', 'replied'].includes(status)) return c.json({ error: 'Unknown status.' }, 400)
  const enquiry = await c.env.DB.prepare(`SELECT id FROM coach_enquiries WHERE id = ? AND coach_id = ?`).bind(c.req.param('id'), coach.id).first()
  if (!enquiry) return c.json({ error: 'Enquiry not found.' }, 404)
  await c.env.DB.prepare(`UPDATE coach_enquiries SET status = ? WHERE id = ?`).bind(status, c.req.param('id')).run()
  return c.json({ ok: true })
})

coachRoutes.get('/coach/reviews', requireAuth(), async (c) => {
  const user = currentUser(c)
  const coach = await ownCoach(c.env.DB, user.id)
  if (!coach) return c.json({ reviews: [] })
  const rows = await c.env.DB.prepare(`SELECT * FROM coach_reviews WHERE coach_id = ? ORDER BY created_at DESC`).bind(coach.id).all()
  return c.json({ reviews: rows.results, rating: coach.rating, review_count: coach.review_count })
})

coachRoutes.post('/coaches/:slug/enquiries', requireAuth(), async (c) => {
  const user = currentUser(c)
  const row = await c.env.DB.prepare(`SELECT doc FROM coaches WHERE slug = ?`).bind(c.req.param('slug')).first<{ doc: string }>()
  if (!row) return c.json({ error: 'Coach not found.' }, 404)
  const coach = JSON.parse(row.doc) as CoachProfile
  const body = await c.req.json().catch(() => null)
  const message = str(body?.message, 1500).trim()
  if (message.length < 20) return c.json({ error: 'Write at least 20 characters about your goal.' }, 400)
  const id = uid('enq')
  await c.env.DB.prepare(`INSERT INTO coach_enquiries (id, coach_id, program_focus, message, client_name, client_email, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'new', ?)`)
    .bind(id, coach.id, str(body?.program_focus, 100) || 'General coaching', message, user.name, user.email, new Date().toISOString())
    .run()
  return c.json({ ok: true, message: 'Enquiry sent. The coach replies by email.' }, 201)
})

coachRoutes.post('/coaches/:slug/reviews', requireAuth(), async (c) => {
  const user = currentUser(c)
  const row = await c.env.DB.prepare(`SELECT doc FROM coaches WHERE slug = ?`).bind(c.req.param('slug')).first<{ doc: string }>()
  if (!row) return c.json({ error: 'Coach not found.' }, 404)
  const coach = JSON.parse(row.doc) as CoachProfile
  const body = await c.req.json().catch(() => null)
  const rating = Math.round(Number(body?.rating) || 0)
  const content = str(body?.content, 800).trim()
  if (rating < 1 || rating > 5) return c.json({ error: 'Choose a rating from 1 to 5.' }, 400)
  if (content.length < 10) return c.json({ error: 'Write at least 10 characters.' }, 400)
  const id = uid('rev')
  await c.env.DB.prepare(`INSERT INTO coach_reviews (id, coach_id, author_name, author_id, rating, content, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, coach.id, user.name, user.id, rating, content, new Date().toISOString())
    .run()
  const stats = await c.env.DB.prepare(`SELECT avg(rating) AS avg, count(*) AS n FROM coach_reviews WHERE coach_id = ?`).bind(coach.id).first<{ avg: number; n: number }>()
  const updated = { ...coach, rating: Math.round((stats?.avg ?? rating) * 10) / 10, review_count: stats?.n ?? 1 }
  await c.env.DB.prepare(`UPDATE coaches SET doc = ? WHERE id = ?`).bind(JSON.stringify(updated), coach.id).run()
  return c.json({ ok: true, rating: updated.rating }, 201)
})
