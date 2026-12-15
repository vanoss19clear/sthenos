import { Hono } from 'hono'
import type { Article, AuthUser, CoachProfile, CoachSubscription, EventItem, Exercise, Program, ProgressRecord } from '../../shared/types'
import { requireAuth } from '../auth'
import { getPlatformSettings, slugify, uid } from '../db'
import type { Env } from '../db'
import { intOrNull, str, totalSessions } from '../helpers'
import { deliverEmail, notifyAll } from '../mail'
import { addMonths, daysBetween, expireDue, FOUNDING_LIMIT, foundingUsed, getPlans } from '../subscriptions'

type Vars = { user: AuthUser | null }
type Ctx = { Bindings: Env; Variables: Vars }

export const adminRoutes = new Hono<Ctx>()

adminRoutes.use('*', requireAuth('admin'))

adminRoutes.get('/stats', async (c) => {
  const db = c.env.DB
  const [counts, revenue, pendingOrders, pendingCoaches, recentOrders, recentUsers] = await Promise.all([
    db
      .prepare(
        `SELECT (SELECT count(*) FROM users) AS athletes,
                (SELECT count(*) FROM programs) AS programs,
                (SELECT count(*) FROM exercises) AS exercises,
                (SELECT count(*) FROM articles) AS articles,
                (SELECT count(*) FROM events) AS events,
                (SELECT count(*) FROM community_posts) AS posts,
                (SELECT count(*) FROM enrollments) AS enrollments,
                (SELECT count(*) FROM coaches WHERE verified = 'approved') AS coaches`,
      )
      .first<Record<string, number>>(),
    db.prepare(`SELECT coalesce(sum(amount), 0) AS total, count(*) AS n FROM payment_orders WHERE status = 'paid'`).first<{ total: number; n: number }>(),
    db.prepare(`SELECT count(*) AS n FROM payment_orders WHERE status = 'pending'`).first<{ n: number }>(),
    db.prepare(`SELECT count(*) AS n FROM coaches WHERE verified = 'pending'`).first<{ n: number }>(),
    db.prepare(`SELECT * FROM payment_orders ORDER BY created_at DESC LIMIT 6`).all(),
    db.prepare(`SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 6`).all(),
  ])
  return c.json({
    counts: counts ?? {},
    revenue: revenue ?? { total: 0, n: 0 },
    pending_orders: pendingOrders?.n ?? 0,
    pending_coaches: pendingCoaches?.n ?? 0,
    recent_orders: recentOrders.results,
    recent_users: recentUsers.results,
  })
})

/* ------------------------------- notifications ------------------------------ */

adminRoutes.get('/notifications', async (c) => {
  const [announcements, emails, counts] = await Promise.all([
    c.env.DB.prepare(`SELECT * FROM announcements ORDER BY created_at DESC LIMIT 50`).all(),
    c.env.DB.prepare(`SELECT id, to_email, subject, kind, status, error, created_at FROM email_outbox ORDER BY created_at DESC LIMIT 50`).all(),
    c.env.DB.prepare(
      `SELECT (SELECT count(*) FROM users) AS users,
              (SELECT count(*) FROM users WHERE email_verified = 1) AS verified,
              (SELECT count(*) FROM email_outbox WHERE status = 'sent') AS sent,
              (SELECT count(*) FROM email_outbox WHERE status != 'sent') AS not_sent`,
    ).first<Record<string, number>>(),
  ])
  return c.json({ announcements: announcements.results, emails: emails.results, counts: counts ?? {}, email_configured: Boolean(c.env.RESEND_API_KEY) })
})

adminRoutes.post('/notifications', async (c) => {
  const user = c.get('user') as AuthUser
  const body = await c.req.json().catch(() => null)
  const kind = str(body?.kind, 20)
  const title = str(body?.title, 120).trim()
  const text = str(body?.body, 2000).trim()
  const link = str(body?.link, 300).trim()
  const audience = str(body?.audience, 20) || 'all'
  const sendEmail = body?.send_email === true
  if (!['offer', 'event', 'update', 'account'].includes(kind)) return c.json({ error: 'Choose a notification type.' }, 400)
  if (title.length < 3) return c.json({ error: 'Write a title.' }, 400)
  if (text.length < 3) return c.json({ error: 'Write the message.' }, 400)
  if (!['all', 'athletes', 'coaches'].includes(audience)) return c.json({ error: 'Choose who receives it.' }, 400)

  const rows = await c.env.DB.prepare(
    audience === 'all' ? `SELECT id, email FROM users` : `SELECT id, email FROM users WHERE role = ?`,
  )
    .bind(...(audience === 'all' ? [] : [audience === 'coaches' ? 'coach' : 'athlete']))
    .all<{ id: string; email: string }>()
  const recipients = rows.results
  if (!recipients.length) return c.json({ error: 'No accounts in this group yet.' }, 400)

  const id = `ann-${crypto.randomUUID().slice(0, 12)}`
  await notifyAll(c.env.DB, recipients.map((row) => row.id), kind, title, text, link)

  let sent = 0
  let failed = 0
  if (sendEmail) {
    for (const recipient of recipients.slice(0, 100)) {
      const result = await deliverEmail(c.env, c.env.DB, { to: recipient.email, subject: title, text: `${text}\n\n${link ? `${new URL(c.req.url).origin}${link}` : ''}\n\nSTHENOS · Sétif, Algeria`, kind: kind === 'offer' ? 'offer' : 'event' })
      if (result.status === 'sent') sent += 1
      else if (result.status === 'failed') failed += 1
    }
  }

  await c.env.DB.prepare(
    `INSERT INTO announcements (id, kind, title, body, link, audience, sent_by, recipients, emails_sent, emails_failed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(id, kind, title, text, link, audience, user.email, recipients.length, sent, failed, new Date().toISOString())
    .run()
  return c.json({ ok: true, id, recipients: recipients.length, emails_sent: sent, emails_failed: failed, email_configured: Boolean(c.env.RESEND_API_KEY) }, 201)
})

adminRoutes.get('/users', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC`).all()
  return c.json({ users: rows.results })
})

adminRoutes.get('/progress', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT r.*, u.name FROM progress_records r LEFT JOIN users u ON u.id = r.user_id ORDER BY record_date DESC LIMIT 100`).all<ProgressRecord & { name: string }>()
  return c.json({ records: rows.results })
})

/* ---------------------------------- programs --------------------------------- */

adminRoutes.get('/programs', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT doc FROM programs`).all<{ doc: string }>()
  const programs = rows.results.map((row) => JSON.parse(row.doc) as Program).sort((a, b) => a.title.localeCompare(b.title))
  return c.json({ programs: programs.map((program) => ({ ...program, total_sessions: totalSessions(program) })) })
})

function programDoc(existing: Program | null, body: Record<string, unknown>): Program {
  const title = str(body.title, 120).trim() || existing?.title || 'Untitled program'
  const base: Program = {
    id: existing?.id ?? uid('pr'),
    slug: existing?.slug ?? `${slugify(title)}-${Math.random().toString(36).slice(2, 5)}`,
    title,
    subtitle: str(body.subtitle, 160) || existing?.subtitle || '',
    description: str(body.description, 3000) || existing?.description || '',
    difficulty: (['Beginner', 'Intermediate', 'Advanced'].includes(String(body.difficulty)) ? body.difficulty : existing?.difficulty ?? 'Beginner') as Program['difficulty'],
    duration: str(body.duration, 40) || existing?.duration || '8 weeks',
    equipment: Array.isArray(body.equipment) ? (body.equipment as string[]).map((item) => str(item, 60)) : existing?.equipment ?? [],
    prerequisites: Array.isArray(body.prerequisites) ? (body.prerequisites as string[]).map((item) => str(item, 100)) : existing?.prerequisites ?? [],
    category: str(body.category, 40) || existing?.category || 'Strength',
    tags: Array.isArray(body.tags) ? (body.tags as string[]).map((item) => str(item, 40)) : existing?.tags ?? [],
    image_url: str(body.image_url, 500) || existing?.image_url || '',
    video_url: str(body.video_url, 500) || existing?.video_url || '',
    pdf_url: str(body.pdf_url, 500) || existing?.pdf_url || '',
    workout_blocks: Array.isArray(body.workout_blocks) ? (body.workout_blocks as Program['workout_blocks']) : existing?.workout_blocks ?? [],
    premium: typeof body.premium === 'boolean' ? body.premium : existing?.premium ?? false,
    featured: typeof body.featured === 'boolean' ? body.featured : existing?.featured ?? false,
    price: body.price !== undefined ? Math.max(0, Number(body.price) || 0) : existing?.price ?? 0,
  }
  if (!base.premium) base.price = 0
  return base
}

adminRoutes.post('/programs', async (c) => {
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body || !str(body.title, 120).trim()) return c.json({ error: 'Enter a program title.' }, 400)
  const doc = programDoc(null, body)
  await c.env.DB.prepare(`INSERT INTO programs (id, slug, doc, difficulty, premium, featured) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(doc.id, doc.slug, JSON.stringify(doc), doc.difficulty, doc.premium ? 1 : 0, doc.featured ? 1 : 0)
    .run()
  return c.json({ program: doc }, 201)
})

adminRoutes.put('/programs/:id', async (c) => {
  const existing = await c.env.DB.prepare(`SELECT doc FROM programs WHERE id = ?`).bind(c.req.param('id')).first<{ doc: string }>()
  if (!existing) return c.json({ error: 'Program not found.' }, 404)
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  const doc = programDoc(JSON.parse(existing.doc) as Program, body ?? {})
  await c.env.DB.prepare(`UPDATE programs SET doc = ?, difficulty = ?, premium = ?, featured = ? WHERE id = ?`)
    .bind(JSON.stringify(doc), doc.difficulty, doc.premium ? 1 : 0, doc.featured ? 1 : 0, doc.id)
    .run()
  return c.json({ program: doc })
})

adminRoutes.delete('/programs/:id', async (c) => {
  await c.env.DB.batch([
    c.env.DB.prepare(`DELETE FROM programs WHERE id = ?`).bind(c.req.param('id')),
    c.env.DB.prepare(`DELETE FROM enrollments WHERE program_id = ?`).bind(c.req.param('id')),
  ])
  return c.json({ ok: true })
})

/* --------------------------------- exercises -------------------------------- */

adminRoutes.get('/exercises', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT doc FROM exercises`).all<{ doc: string }>()
  const exercises = rows.results.map((row) => JSON.parse(row.doc) as Exercise).sort((a, b) => a.name.localeCompare(b.name))
  return c.json({ exercises })
})

function exerciseDoc(existing: Exercise | null, body: Record<string, unknown>): Exercise {
  const name = str(body.name, 100).trim() || existing?.name || 'Untitled exercise'
  return {
    id: existing?.id ?? uid('ex'),
    slug: existing?.slug ?? `${slugify(name)}-${Math.random().toString(36).slice(2, 5)}`,
    name,
    category: str(body.category, 40) || existing?.category || 'Push',
    difficulty: (['Beginner', 'Intermediate', 'Advanced'].includes(String(body.difficulty)) ? body.difficulty : existing?.difficulty ?? 'Beginner') as Exercise['difficulty'],
    description: str(body.description, 2000) || existing?.description || '',
    cues: Array.isArray(body.cues) ? (body.cues as string[]).map((item) => str(item, 200)) : existing?.cues ?? [],
    mistakes: Array.isArray(body.mistakes) ? (body.mistakes as string[]).map((item) => str(item, 200)) : existing?.mistakes ?? [],
    progressions: Array.isArray(body.progressions) ? (body.progressions as string[]).map((item) => str(item, 100)) : existing?.progressions ?? [],
    regressions: Array.isArray(body.regressions) ? (body.regressions as string[]).map((item) => str(item, 100)) : existing?.regressions ?? [],
    target_muscles: Array.isArray(body.target_muscles) ? (body.target_muscles as string[]).map((item) => str(item, 40)) : existing?.target_muscles ?? [],
    tags: Array.isArray(body.tags) ? (body.tags as string[]).map((item) => str(item, 40)) : existing?.tags ?? [],
    video_url: str(body.video_url, 500) || existing?.video_url || '',
    image_url: str(body.image_url, 500) || existing?.image_url || '',
  }
}

adminRoutes.post('/exercises', async (c) => {
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body || !str(body.name, 100).trim()) return c.json({ error: 'Enter an exercise name.' }, 400)
  const doc = exerciseDoc(null, body)
  await c.env.DB.prepare(`INSERT INTO exercises (id, slug, doc, difficulty, category) VALUES (?, ?, ?, ?, ?)`)
    .bind(doc.id, doc.slug, JSON.stringify(doc), doc.difficulty, doc.category)
    .run()
  return c.json({ exercise: doc }, 201)
})

adminRoutes.put('/exercises/:id', async (c) => {
  const existing = await c.env.DB.prepare(`SELECT doc FROM exercises WHERE id = ?`).bind(c.req.param('id')).first<{ doc: string }>()
  if (!existing) return c.json({ error: 'Exercise not found.' }, 404)
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  const doc = exerciseDoc(JSON.parse(existing.doc) as Exercise, body ?? {})
  await c.env.DB.prepare(`UPDATE exercises SET doc = ?, difficulty = ?, category = ? WHERE id = ?`).bind(JSON.stringify(doc), doc.difficulty, doc.category, doc.id).run()
  return c.json({ exercise: doc })
})

adminRoutes.delete('/exercises/:id', async (c) => {
  await c.env.DB.prepare(`DELETE FROM exercises WHERE id = ?`).bind(c.req.param('id')).run()
  return c.json({ ok: true })
})

/* ---------------------------------- articles --------------------------------- */

adminRoutes.get('/articles', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT doc FROM articles`).all<{ doc: string }>()
  return c.json({ articles: rows.results.map((row) => JSON.parse(row.doc) as Article) })
})

function articleDoc(existing: Article | null, body: Record<string, unknown>): Article {
  const title = str(body.title, 140).trim() || existing?.title || 'Untitled article'
  return {
    id: existing?.id ?? uid('ar'),
    slug: existing?.slug ?? `${slugify(title)}-${Math.random().toString(36).slice(2, 5)}`,
    title,
    excerpt: str(body.excerpt, 400) || existing?.excerpt || '',
    content: str(body.content, 20000) || existing?.content || '',
    category: str(body.category, 40) || existing?.category || 'Training',
    author: str(body.author, 80) || existing?.author || 'STHENOS',
    image_url: str(body.image_url, 500) || existing?.image_url || '',
    read_time: Number(body.read_time) > 0 ? Number(body.read_time) : existing?.read_time ?? 5,
    featured: typeof body.featured === 'boolean' ? body.featured : existing?.featured ?? false,
    premium: typeof body.premium === 'boolean' ? body.premium : existing?.premium ?? false,
    published_at: str(body.published_at, 10) || existing?.published_at || new Date().toISOString().slice(0, 10),
  }
}

adminRoutes.post('/articles', async (c) => {
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body || !str(body.title, 140).trim() || !str(body.content, 20000).trim()) return c.json({ error: 'Add a title and body.' }, 400)
  const doc = articleDoc(null, body)
  await c.env.DB.prepare(`INSERT INTO articles (id, slug, doc, featured) VALUES (?, ?, ?, ?)`).bind(doc.id, doc.slug, JSON.stringify(doc), doc.featured ? 1 : 0).run()
  return c.json({ article: doc }, 201)
})

adminRoutes.put('/articles/:id', async (c) => {
  const existing = await c.env.DB.prepare(`SELECT doc FROM articles WHERE id = ?`).bind(c.req.param('id')).first<{ doc: string }>()
  if (!existing) return c.json({ error: 'Article not found.' }, 404)
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  const doc = articleDoc(JSON.parse(existing.doc) as Article, body ?? {})
  await c.env.DB.prepare(`UPDATE articles SET doc = ?, featured = ? WHERE id = ?`).bind(JSON.stringify(doc), doc.featured ? 1 : 0, doc.id).run()
  return c.json({ article: doc })
})

adminRoutes.delete('/articles/:id', async (c) => {
  await c.env.DB.prepare(`DELETE FROM articles WHERE id = ?`).bind(c.req.param('id')).run()
  return c.json({ ok: true })
})

/* ----------------------------------- events ---------------------------------- */

adminRoutes.get('/events', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT doc FROM events`).all<{ doc: string }>()
  return c.json({ events: rows.results.map((row) => JSON.parse(row.doc) as EventItem) })
})

function eventDoc(existing: EventItem | null, body: Record<string, unknown>): EventItem {
  const title = str(body.title, 140).trim() || existing?.title || 'Untitled event'
  const status = ['upcoming', 'completed', 'cancelled'].includes(String(body.status)) ? (body.status as EventItem['status']) : existing?.status ?? 'upcoming'
  const category = ['meetup', 'workshop', 'competition', 'camp', 'online'].includes(String(body.category)) ? (body.category as EventItem['category']) : existing?.category ?? 'meetup'
  return {
    id: existing?.id ?? uid('ev'),
    slug: existing?.slug ?? `${slugify(title)}-${Math.random().toString(36).slice(2, 5)}`,
    title,
    description: str(body.description, 3000) || existing?.description || '',
    event_date: str(body.event_date, 30) || existing?.event_date || new Date().toISOString().slice(0, 16),
    end_date: str(body.end_date, 30) || existing?.end_date || str(body.event_date, 30) || existing?.end_date || '',
    location: str(body.location, 160) || existing?.location || '',
    category,
    image_url: str(body.image_url, 500) || existing?.image_url || '',
    capacity: Number(body.capacity) > 0 ? Number(body.capacity) : existing?.capacity ?? 0,
    price: body.price !== undefined ? Math.max(0, Number(body.price) || 0) : existing?.price ?? 0,
    registration_link: str(body.registration_link, 300) || existing?.registration_link || '',
    status,
    organizer: str(body.organizer, 80) || existing?.organizer || 'STHENOS',
  }
}

adminRoutes.post('/events', async (c) => {
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body || !str(body.title, 140).trim() || !str(body.event_date, 30)) return c.json({ error: 'Add a title and date.' }, 400)
  const doc = eventDoc(null, body)
  await c.env.DB.prepare(`INSERT INTO events (id, slug, doc, status) VALUES (?, ?, ?, ?)`).bind(doc.id, doc.slug, JSON.stringify(doc), doc.status).run()
  return c.json({ event: doc }, 201)
})

adminRoutes.put('/events/:id', async (c) => {
  const existing = await c.env.DB.prepare(`SELECT doc FROM events WHERE id = ?`).bind(c.req.param('id')).first<{ doc: string }>()
  if (!existing) return c.json({ error: 'Event not found.' }, 404)
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  const doc = eventDoc(JSON.parse(existing.doc) as EventItem, body ?? {})
  await c.env.DB.prepare(`UPDATE events SET doc = ?, status = ? WHERE id = ?`).bind(JSON.stringify(doc), doc.status, doc.id).run()
  return c.json({ event: doc })
})

adminRoutes.delete('/events/:id', async (c) => {
  await c.env.DB.prepare(`DELETE FROM events WHERE id = ?`).bind(c.req.param('id')).run()
  return c.json({ ok: true })
})

/* ----------------------------------- orders ---------------------------------- */

adminRoutes.get('/orders', async (c) => {
  const status = str(c.req.query('status'), 20)
  const rows = status
    ? await c.env.DB.prepare(`SELECT * FROM payment_orders WHERE status = ? ORDER BY created_at DESC`).bind(status).all()
    : await c.env.DB.prepare(`SELECT * FROM payment_orders ORDER BY created_at DESC`).all()
  return c.json({ orders: rows.results })
})

adminRoutes.patch('/orders/:id', async (c) => {
  const body = await c.req.json().catch(() => null)
  const status = str(body?.status, 20)
  if (!['pending', 'paid', 'rejected', 'refunded'].includes(status)) return c.json({ error: 'Choose a valid order status.' }, 400)
  const order = await c.env.DB.prepare(`SELECT * FROM payment_orders WHERE id = ?`).bind(c.req.param('id')).first<{
    id: string
    user_id: string | null
    program_id: string
    client_email: string
    status: string
  }>()
  if (!order) return c.json({ error: 'Order not found.' }, 404)
  let userId = order.user_id
  if (!userId) {
    const user = await c.env.DB.prepare(`SELECT id FROM users WHERE email = ?`).bind(order.client_email).first<{ id: string }>()
    userId = user?.id ?? null
  }
  await c.env.DB.prepare(`UPDATE payment_orders SET status = ?, admin_notes = ?, user_id = coalesce(user_id, ?) WHERE id = ?`)
    .bind(status, str(body?.admin_notes, 500), userId, order.id)
    .run()
  if (status === 'paid' && userId) {
    const program = await c.env.DB.prepare(`SELECT doc FROM programs WHERE id = ?`).bind(order.program_id).first<{ doc: string }>()
    if (program) {
      const parsed = JSON.parse(program.doc) as Program
      await c.env.DB.prepare(`INSERT OR IGNORE INTO enrollments (id, user_id, program_id, started_at, completed_sessions) VALUES (?, ?, ?, ?, 0)`)
        .bind(uid('enr'), userId, parsed.id, new Date().toISOString())
        .run()
    }
  }
  if ((status === 'rejected' || status === 'refunded') && userId) {
    const otherPaid = await c.env.DB.prepare(`SELECT id FROM payment_orders WHERE user_id = ? AND program_id = ? AND status = 'paid' AND id != ?`)
      .bind(userId, order.program_id, order.id)
      .first()
    if (!otherPaid) {
      await c.env.DB.prepare(`DELETE FROM enrollments WHERE user_id = ? AND program_id = ?`).bind(userId, order.program_id).run()
    }
  }
  return c.json({ ok: true, status })
})

/* ---------------------------------- coaches ---------------------------------- */

adminRoutes.get('/coaches', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT doc FROM coaches`).all<{ doc: string }>()
  const coaches = rows.results.map((row) => JSON.parse(row.doc) as CoachProfile)
  coaches.sort((a, b) => (a.verified === 'pending' ? -1 : 1) - (b.verified === 'pending' ? -1 : 1) || a.full_name.localeCompare(b.full_name))
  return c.json({ coaches })
})

adminRoutes.patch('/coaches/:id/verify', async (c) => {
  const body = await c.req.json().catch(() => null)
  const status = str(body?.status, 20)
  if (!['pending', 'approved', 'rejected'].includes(status)) return c.json({ error: 'Choose approved, pending or rejected.' }, 400)
  const row = await c.env.DB.prepare(`SELECT doc FROM coaches WHERE id = ?`).bind(c.req.param('id')).first<{ doc: string }>()
  if (!row) return c.json({ error: 'Coach not found.' }, 404)
  const coach = JSON.parse(row.doc) as CoachProfile
  const updated = { ...coach, verified: status as CoachProfile['verified'] }
  await c.env.DB.prepare(`UPDATE coaches SET doc = ?, verified = ? WHERE id = ?`).bind(JSON.stringify(updated), status, coach.id).run()
  if (coach.user_id && status === 'approved') {
    await c.env.DB.prepare(`UPDATE users SET role = 'coach' WHERE id = ? AND role != 'admin'`).bind(coach.user_id).run()
  }
  return c.json({ coach: updated })
})

/* ------------------------------ subscriptions ------------------------------- */

adminRoutes.get('/subscriptions', async (c) => {
  const db = c.env.DB
  await expireDue(db)
  const [rows, coachRows, plans, used] = await Promise.all([
    db.prepare(`SELECT * FROM coach_subscriptions ORDER BY created_at DESC`).all<CoachSubscription>(),
    db.prepare(`SELECT id, doc FROM coaches`).all<{ id: string; doc: string }>(),
    getPlans(db),
    foundingUsed(db),
  ])
  const coaches = new Map(coachRows.results.map((row) => [row.id, JSON.parse(row.doc) as CoachProfile]))
  const subscriptions = rows.results.map((subscription) => {
    const coach = coaches.get(subscription.coach_id)
    return {
      ...subscription,
      plan: plans.find((plan) => plan.id === subscription.plan_id) ?? null,
      days_left: subscription.status === 'active' ? daysBetween(subscription.expires_at) : 0,
      expiring: subscription.status === 'active' && daysBetween(subscription.expires_at) <= 7,
      coach: coach ? { id: coach.id, name: coach.full_name, email: coach.email, slug: coach.slug, city: coach.city, verified: coach.verified } : null,
    }
  })
  return c.json({
    subscriptions,
    counts: {
      pending: subscriptions.filter((item) => item.status === 'pending').length,
      active: subscriptions.filter((item) => item.status === 'active').length,
      expiring: subscriptions.filter((item) => item.expiring).length,
      expired: subscriptions.filter((item) => item.status === 'expired').length,
      rejected: subscriptions.filter((item) => item.status === 'rejected').length,
    },
    founding: { used, limit: FOUNDING_LIMIT },
  })
})

adminRoutes.patch('/subscriptions/:id', async (c) => {
  const db = c.env.DB
  await expireDue(db)
  const body = await c.req.json().catch(() => null)
  const action = str(body?.action, 20)
  const note = str(body?.admin_notes, 500).trim()
  const subscription = await db.prepare(`SELECT * FROM coach_subscriptions WHERE id = ?`).bind(c.req.param('id')).first<CoachSubscription>()
  if (!subscription) return c.json({ error: 'Subscription not found.' }, 404)
  const coach = await db.prepare(`SELECT doc FROM coaches WHERE id = ?`).bind(subscription.coach_id).first<{ doc: string }>()
  if (!coach) return c.json({ error: 'Coach not found for this subscription.' }, 404)

  if (action === 'reject') {
    if (subscription.status !== 'pending') return c.json({ error: 'Only a pending payment can be rejected.' }, 409)
    if (note.length < 3) return c.json({ error: 'Add a note for the coach, so they know what to correct.' }, 400)
    await db.prepare(`UPDATE coach_subscriptions SET status = 'rejected', admin_notes = ? WHERE id = ?`).bind(note, subscription.id).run()
    return c.json({ ok: true, status: 'rejected' })
  }

  if (action === 'extend') {
    const days = Math.round(Number(body?.days))
    if (!Number.isFinite(days) || days < 1 || days > 3650) return c.json({ error: 'Choose between 1 and 3650 days.' }, 400)
    const nowIso = new Date().toISOString()
    const currentExpiry = subscription.expires_at && subscription.expires_at > nowIso ? new Date(subscription.expires_at) : new Date(nowIso)
    const expires = new Date(currentExpiry.getTime() + days * 86_400_000).toISOString()
    await db
      .prepare(`UPDATE coach_subscriptions SET status = 'active', started_at = CASE WHEN started_at = '' THEN ? ELSE started_at END, expires_at = ?, admin_notes = ? WHERE id = ?`)
      .bind(nowIso, expires, note || subscription.admin_notes, subscription.id)
      .run()
    return c.json({ ok: true, status: 'active', expires_at: expires })
  }

  if (action !== 'approve') return c.json({ error: 'Choose approve, reject or extend.' }, 400)
  if (subscription.status !== 'pending') return c.json({ error: 'Only a pending payment can be approved.' }, 409)
  const plans = await getPlans(db)
  const plan = plans.find((item) => item.id === subscription.plan_id)
  if (!plan) return c.json({ error: 'This plan no longer exists.' }, 400)

  const founding = Boolean(body?.founding)
  if (founding) {
    const used = await foundingUsed(db)
    if (used >= FOUNDING_LIMIT) return c.json({ error: 'All founding places are taken.' }, 409)
    const prior = await db.prepare(`SELECT id FROM coach_subscriptions WHERE coach_id = ? AND founding = 1`).bind(subscription.coach_id).first()
    if (prior) return c.json({ error: 'This coach already had a founding place.' }, 409)
  }

  const nowIso = new Date().toISOString()
  const active = await db
    .prepare(`SELECT expires_at FROM coach_subscriptions WHERE coach_id = ? AND status = 'active' AND expires_at > ? ORDER BY expires_at DESC LIMIT 1`)
    .bind(subscription.coach_id, nowIso)
    .first<{ expires_at: string }>()
  const base = active?.expires_at ? new Date(active.expires_at) : new Date(nowIso)
  const expires = founding ? addMonths(base, 6) : addMonths(base, subscription.period === 'yearly' ? 12 : 1)
  await db
    .prepare(`UPDATE coach_subscriptions SET status = 'active', started_at = ?, expires_at = ?, founding = ?, admin_notes = ? WHERE id = ?`)
    .bind(base.toISOString(), expires.toISOString(), founding ? 1 : 0, note || subscription.admin_notes, subscription.id)
    .run()
  return c.json({ ok: true, status: 'active', started_at: base.toISOString(), expires_at: expires.toISOString(), founding })
})

/* -------------------------------- settings ---------------------------------- */

adminRoutes.get('/settings', async (c) => {
  return c.json({ settings: await getPlatformSettings(c.env.DB) })
})

adminRoutes.put('/settings', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body) return c.json({ error: 'No settings sent.' }, 400)
  const current = await getPlatformSettings(c.env.DB)
  const settings = {
    ...current,
    setting_key: 'default',
    ccp_number: str(body.ccp_number, 80) || current.ccp_number,
    rip_number: str(body.rip_number, 40) || current.rip_number,
    account_holder_name: str(body.account_holder_name, 120) || current.account_holder_name,
    bank_name: str(body.bank_name, 120) || current.bank_name,
    baridi_phone: str(body.baridi_phone, 40) || current.baridi_phone,
    paypal_email: str(body.paypal_email, 120) || current.paypal_email,
    chargily_enabled: body.chargily_enabled ? 1 : 0,
    stripe_enabled: body.stripe_enabled ? 1 : 0,
    payment_notes: str(body.payment_notes, 1000) || current.payment_notes,
  }
  await c.env.DB.prepare(`INSERT INTO payment_settings (setting_key, doc) VALUES ('default', ?) ON CONFLICT(setting_key) DO UPDATE SET doc = excluded.doc`).bind(JSON.stringify(settings)).run()
  return c.json({ settings })
})

/* -------------------------------- community --------------------------------- */

adminRoutes.get('/community', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT * FROM community_posts ORDER BY created_at DESC LIMIT 100`).all()
  return c.json({ posts: rows.results })
})

adminRoutes.delete('/community/:id', async (c) => {
  await c.env.DB.batch([
    c.env.DB.prepare(`DELETE FROM post_likes WHERE post_id = ?`).bind(c.req.param('id')),
    c.env.DB.prepare(`DELETE FROM community_posts WHERE id = ?`).bind(c.req.param('id')),
  ])
  return c.json({ ok: true })
})

/* --------------------------------- messages --------------------------------- */

adminRoutes.get('/messages', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 100`).all()
  return c.json({ messages: rows.results })
})

// Keep D1 binding used in type space.
void intOrNull
