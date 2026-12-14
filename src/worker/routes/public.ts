import { Hono } from 'hono'
import type { Article, Category, CoachProfile, CoachWithSubscription, EventItem, Exercise, Program, Testimonial } from '../../shared/types'
import { getPlatformSettings } from '../db'
import type { Env } from '../db'
import { activeFor, activeMap, getPlans, viewCounts } from '../subscriptions'
import { difficultyRank, hasProgramAccess, str, totalSessions } from '../helpers'
import type { AuthUser } from '../../shared/types'

export const publicRoutes = new Hono<{ Bindings: Env; Variables: { user: AuthUser | null } }>()

function docs<T>(rows: { doc: string }[]): T[] {
  return rows.map((row) => JSON.parse(row.doc) as T)
}

publicRoutes.get('/home', async (c) => {
  const db = c.env.DB
  const user = c.get('user')
  const [programRows, articleRows, eventRows, coachRows, testimonialRows, counts] = await Promise.all([
    db.prepare(`SELECT doc FROM programs ORDER BY featured DESC, rowid ASC`).all<{ doc: string }>(),
    db.prepare(`SELECT doc FROM articles ORDER BY featured DESC, json_extract(doc, '$.published_at') DESC`).all<{ doc: string }>(),
    db.prepare(`SELECT doc FROM events ORDER BY json_extract(doc, '$.event_date') ASC`).all<{ doc: string }>(),
    db.prepare(`SELECT doc FROM coaches WHERE verified = 'approved' ORDER BY json_extract(doc, '$.rating') DESC`).all<{ doc: string }>(),
    db.prepare(`SELECT doc FROM testimonials`).all<{ doc: string }>(),
    db.prepare(
      `SELECT (SELECT count(*) FROM programs) AS programs,
              (SELECT count(*) FROM exercises) AS exercises,
              (SELECT count(*) FROM coaches WHERE verified = 'approved') AS coaches,
              (SELECT count(*) FROM events WHERE status = 'upcoming') AS events,
              (SELECT count(*) FROM users) AS athletes`,
    ).first<{ programs: number; exercises: number; coaches: number; events: number; athletes: number }>(),
  ])
  const programs = docs<Program>(programRows.results).map((program) => ({
    ...program,
    workout_blocks: [],
    total_sessions: totalSessions(program),
    unlocked: !program.premium || (user ? true : false),
  }))
  const events = docs<EventItem>(eventRows.results)
  return c.json({
    programs: programs.filter((p) => p.featured).concat(programs.filter((p) => !p.featured)).slice(0, 4),
    articles: docs<Article>(articleRows.results).slice(0, 3),
    events: events.filter((event) => event.status === 'upcoming').slice(0, 3),
    coaches: docs<CoachProfile>(coachRows.results),
    testimonials: docs<Testimonial>(testimonialRows.results),
    counts: counts ?? { programs: 0, exercises: 0, coaches: 0, events: 0, athletes: 0 },
  })
})

publicRoutes.get('/programs', async (c) => {
  const db = c.env.DB
  const user = c.get('user')
  const q = str(c.req.query('q'), 100).toLowerCase().trim()
  const difficulty = str(c.req.query('difficulty'), 20)
  const category = str(c.req.query('category'), 40)
  const access = str(c.req.query('access'), 20)
  const sort = str(c.req.query('sort'), 20) || 'featured'
  const rows = await db.prepare(`SELECT doc FROM programs`).all<{ doc: string }>()
  let programs = docs<Program>(rows.results)
  if (q) {
    programs = programs.filter((program) =>
      [program.title, program.subtitle, program.description, program.category, ...program.tags, ...program.equipment]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }
  if (difficulty) programs = programs.filter((program) => program.difficulty === difficulty)
  if (category) programs = programs.filter((program) => program.category.toLowerCase() === category.toLowerCase())
  if (access === 'free') programs = programs.filter((program) => !program.premium)
  if (access === 'premium') programs = programs.filter((program) => program.premium)

  if (sort === 'price-low') programs.sort((a, b) => a.price - b.price)
  else if (sort === 'price-high') programs.sort((a, b) => b.price - a.price)
  else if (sort === 'difficulty') programs.sort((a, b) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty))
  else if (sort === 'title') programs.sort((a, b) => a.title.localeCompare(b.title))
  else programs.sort((a, b) => Number(b.featured) - Number(a.featured))

  const summary = programs.map((program) => ({
    ...program,
    workout_blocks: [],
    total_sessions: totalSessions(program),
    unlocked: !program.premium || (user?.role === 'admin'),
  }))
  return c.json({ programs: summary, total: summary.length })
})

publicRoutes.get('/programs/:slug', async (c) => {
  const db = c.env.DB
  const user = c.get('user')
  const row = await db.prepare(`SELECT doc FROM programs WHERE slug = ? OR id = ?`).bind(c.req.param('slug'), c.req.param('slug')).first<{ doc: string }>()
  if (!row) return c.json({ error: 'Program not found.' }, 404)
  const program = JSON.parse(row.doc) as Program
  const unlocked = await hasProgramAccess(db, user, program)
  let enrollment = null
  if (user) {
    enrollment = await db
      .prepare(`SELECT id, started_at, completed_sessions, last_session_at FROM enrollments WHERE user_id = ? AND program_id = ?`)
      .bind(user.id, program.id)
      .first()
  }
  const total = totalSessions(program)
  const previewBlocks = unlocked ? program.workout_blocks : program.workout_blocks.slice(0, 1)
  return c.json({
    program: {
      ...program,
      workout_blocks: previewBlocks,
      total_sessions: total,
      locked_blocks: unlocked ? 0 : Math.max(0, program.workout_blocks.length - 1),
    },
    unlocked,
    enrollment,
  })
})

publicRoutes.get('/exercises', async (c) => {
  const q = str(c.req.query('q'), 100).toLowerCase().trim()
  const difficulty = str(c.req.query('difficulty'), 20)
  const category = str(c.req.query('category'), 40)
  const muscle = str(c.req.query('muscle'), 40)
  const rows = await c.env.DB.prepare(`SELECT doc FROM exercises`).all<{ doc: string }>()
  let exercises = docs<Exercise>(rows.results)
  if (q) {
    exercises = exercises.filter((exercise) =>
      [exercise.name, exercise.description, exercise.category, ...exercise.tags, ...exercise.target_muscles, ...exercise.progressions]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }
  if (difficulty) exercises = exercises.filter((exercise) => exercise.difficulty === difficulty)
  if (category) exercises = exercises.filter((exercise) => exercise.category.toLowerCase() === category.toLowerCase())
  if (muscle) exercises = exercises.filter((exercise) => exercise.target_muscles.some((item) => item.toLowerCase() === muscle.toLowerCase()))
  exercises.sort((a, b) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty) || a.name.localeCompare(b.name))
  const muscles = [...new Set(exercises.flatMap((exercise) => exercise.target_muscles))].sort()
  return c.json({ exercises, total: exercises.length, muscles })
})

publicRoutes.get('/exercises/:slug', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT doc FROM exercises`).all<{ doc: string }>()
  const exercises = docs<Exercise>(rows.results)
  const exercise = exercises.find((item) => item.slug === c.req.param('slug') || item.id === c.req.param('slug'))
  if (!exercise) return c.json({ error: 'Exercise not found.' }, 404)
  const related = exercises
    .filter((item) => item.id !== exercise.id && (item.category === exercise.category || item.target_muscles.some((muscle) => exercise.target_muscles.includes(muscle))))
    .slice(0, 4)
  return c.json({ exercise, related })
})

publicRoutes.get('/coaches', async (c) => {
  const db = c.env.DB
  const q = str(c.req.query('q'), 100).toLowerCase().trim()
  const city = str(c.req.query('city'), 40)
  const specialty = str(c.req.query('specialty'), 40)
  const band = str(c.req.query('band'), 12)
  const sort = str(c.req.query('sort'), 20) || 'placement'
  const rows = await db.prepare(`SELECT doc FROM coaches WHERE verified = 'approved'`).all<{ doc: string }>()
  const all = docs<CoachProfile>(rows.results)
  const cities = [...new Set(all.map((coach) => coach.city))].sort()
  const specialties = [...new Set(all.flatMap((coach) => coach.specialties))].sort()
  const [subs, views] = await Promise.all([activeMap(db), viewCounts(db)])

  let coaches: CoachWithSubscription[] = all.map((coach) => {
    const subscription = subs.get(coach.id) ?? null
    const limit = subscription?.service_limit ?? 3
    return { ...coach, services: coach.services.slice(0, limit), subscription, views: views.get(coach.id) ?? 0 }
  })
  if (q) {
    coaches = coaches.filter((coach) =>
      [coach.full_name, coach.bio, coach.city, ...coach.specialties, ...coach.services.map((service) => service.name)].join(' ').toLowerCase().includes(q),
    )
  }
  if (city) coaches = coaches.filter((coach) => coach.city.toLowerCase() === city.toLowerCase())
  if (specialty) coaches = coaches.filter((coach) => coach.specialties.some((item) => item.toLowerCase() === specialty.toLowerCase()))
  if (band === 'low') coaches = coaches.filter((coach) => coach.hourly_rate < 3500)
  if (band === 'mid') coaches = coaches.filter((coach) => coach.hourly_rate >= 3500 && coach.hourly_rate < 5000)
  if (band === 'high') coaches = coaches.filter((coach) => coach.hourly_rate >= 5000)

  const placement = (coach: CoachWithSubscription) => (coach.subscription?.pro ? 0 : coach.subscription?.founding ? 1 : 2)
  if (sort === 'rating') coaches.sort((a, b) => b.rating - a.rating || b.review_count - a.review_count)
  else if (sort === 'price-low') coaches.sort((a, b) => a.hourly_rate - b.hourly_rate || b.rating - a.rating)
  else if (sort === 'popular') coaches.sort((a, b) => b.views + b.review_count - (a.views + a.review_count) || b.rating - a.rating)
  else coaches.sort((a, b) => placement(a) - placement(b) || b.rating - a.rating || b.review_count - a.review_count)

  return c.json({ coaches, total: coaches.length, cities, specialties })
})

publicRoutes.get('/coaches/:slug', async (c) => {
  const db = c.env.DB
  const row = await db.prepare(`SELECT doc FROM coaches WHERE slug = ? OR id = ?`).bind(c.req.param('slug'), c.req.param('slug')).first<{ doc: string }>()
  if (!row) return c.json({ error: 'Coach not found.' }, 404)
  const coach = JSON.parse(row.doc) as CoachProfile
  if (coach.verified !== 'approved') return c.json({ error: 'Coach not found.' }, 404)
  const [reviews, subscription, views] = await Promise.all([
    db.prepare(`SELECT * FROM coach_reviews WHERE coach_id = ? ORDER BY created_at DESC`).bind(coach.id).all(),
    activeFor(db, coach.id),
    db.prepare(`SELECT count(*) AS n FROM coach_views WHERE coach_id = ?`).bind(coach.id).first<{ n: number }>(),
  ])
  const limit = subscription?.service_limit ?? 3
  return c.json({
    coach: { ...coach, services: coach.services.slice(0, limit), subscription, views: views?.n ?? 0 },
    reviews: reviews.results,
  })
})

publicRoutes.post('/coaches/:slug/view', async (c) => {
  const user = c.get('user')
  const row = await c.env.DB.prepare(`SELECT id, doc FROM coaches WHERE slug = ? OR id = ?`).bind(c.req.param('slug'), c.req.param('slug')).first<{ id: string; doc: string }>()
  if (!row) return c.json({ counted: false })
  const coach = JSON.parse(row.doc) as CoachProfile
  if (coach.verified !== 'approved') return c.json({ counted: false })
  if (user?.coach_id === coach.id) return c.json({ counted: false, reason: 'own-profile' })
  const ip = c.req.header('cf-connecting-ip') ?? c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  const viewerKey = user ? `u:${user.id}` : `a:${ip}`
  const now = new Date()
  const result = await c.env.DB.prepare(`INSERT OR IGNORE INTO coach_views (id, coach_id, viewer_key, view_date, created_at) VALUES (?, ?, ?, ?, ?)`)
    .bind(`view-${crypto.randomUUID().slice(0, 12)}`, coach.id, viewerKey, now.toISOString().slice(0, 10), now.toISOString())
    .run()
  return c.json({ counted: (result.meta?.changes ?? 0) > 0 })
})

publicRoutes.get('/coach-plans', async (c) => {
  return c.json({ plans: await getPlans(c.env.DB) })
})

publicRoutes.get('/events', async (c) => {
  const status = str(c.req.query('status'), 20)
  const category = str(c.req.query('category'), 20)
  const rows = await c.env.DB.prepare(`SELECT doc FROM events`).all<{ doc: string }>()
  let events = docs<EventItem>(rows.results)
  if (status) events = events.filter((event) => event.status === status)
  if (category) events = events.filter((event) => event.category === category)
  events.sort((a, b) => a.event_date.localeCompare(b.event_date))
  return c.json({ events, total: events.length })
})

publicRoutes.get('/events/:slug', async (c) => {
  const row = await c.env.DB.prepare(`SELECT doc FROM events WHERE slug = ? OR id = ?`).bind(c.req.param('slug'), c.req.param('slug')).first<{ doc: string }>()
  if (!row) return c.json({ error: 'Event not found.' }, 404)
  return c.json({ event: JSON.parse(row.doc) as EventItem })
})

publicRoutes.get('/articles', async (c) => {
  const q = str(c.req.query('q'), 100).toLowerCase().trim()
  const category = str(c.req.query('category'), 40)
  const rows = await c.env.DB.prepare(`SELECT doc FROM articles`).all<{ doc: string }>()
  let articles = docs<Article>(rows.results)
  if (q) articles = articles.filter((article) => [article.title, article.excerpt, article.category, article.author].join(' ').toLowerCase().includes(q))
  if (category) articles = articles.filter((article) => article.category.toLowerCase() === category.toLowerCase())
  articles.sort((a, b) => Number(b.featured) - Number(a.featured) || b.published_at.localeCompare(a.published_at))
  const categories = [...new Set(articles.map((article) => article.category))].sort()
  return c.json({ articles, total: articles.length, categories })
})

publicRoutes.get('/articles/:slug', async (c) => {
  const user = c.get('user')
  const row = await c.env.DB.prepare(`SELECT doc FROM articles WHERE slug = ? OR id = ?`).bind(c.req.param('slug'), c.req.param('slug')).first<{ doc: string }>()
  if (!row) return c.json({ error: 'Article not found.' }, 404)
  const article = JSON.parse(row.doc) as Article
  if (article.premium && !user) {
    return c.json({ article: { ...article, content: '' }, locked: true })
  }
  return c.json({ article, locked: false })
})

publicRoutes.get('/testimonials', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT doc FROM testimonials`).all<{ doc: string }>()
  return c.json({ testimonials: docs<Testimonial>(rows.results) })
})

publicRoutes.get('/categories', async (c) => {
  const rows = await c.env.DB.prepare(`SELECT doc FROM categories`).all<{ doc: string }>()
  return c.json({ categories: docs<Category>(rows.results) })
})

publicRoutes.get('/payment-settings', async (c) => {
  return c.json({ settings: await getPlatformSettings(c.env.DB) })
})

publicRoutes.post('/contact', async (c) => {
  const body = await c.req.json().catch(() => null)
  const name = str(body?.name, 100).trim()
  const email = str(body?.email, 200).trim()
  const subject = str(body?.subject, 120).trim()
  const message = str(body?.message, 3000).trim()
  if (!name) return c.json({ error: 'Enter your name.' }, 400)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (message.length < 10) return c.json({ error: 'Write a message of at least 10 characters.' }, 400)
  await c.env.DB.prepare(`INSERT INTO contact_messages (id, name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(`msg-${crypto.randomUUID().slice(0, 8)}`, name, email, subject || 'General', message, new Date().toISOString())
    .run()
  return c.json({ ok: true, message: 'Message received. We reply within two working days.' })
})

publicRoutes.get('/progress-levels', (c) => {
  return c.json({
    planche: ['None', 'Planche lean', 'Tuck', 'Advanced Tuck', 'Straddle', 'Full'],
    front_lever: ['None', 'Tuck', 'Advanced Tuck', 'Straddle', 'Full'],
    numeric: ['body_weight', 'pullup_max', 'dip_max', 'muscleup_max', 'weighted_pullup_max', 'weighted_dip_max'],
  })
})

publicRoutes.get('/search', async (c) => {
  const q = str(c.req.query('q'), 100).toLowerCase().trim()
  if (!q) return c.json({ programs: [], exercises: [], articles: [], coaches: [] })
  const [programRows, exerciseRows, articleRows, coachRows] = await Promise.all([
    c.env.DB.prepare(`SELECT doc FROM programs`).all<{ doc: string }>(),
    c.env.DB.prepare(`SELECT doc FROM exercises`).all<{ doc: string }>(),
    c.env.DB.prepare(`SELECT doc FROM articles`).all<{ doc: string }>(),
    c.env.DB.prepare(`SELECT doc FROM coaches WHERE verified = 'approved'`).all<{ doc: string }>(),
  ])
  const match = (haystack: string) => haystack.toLowerCase().includes(q)
  return c.json({
    programs: docs<Program>(programRows.results).filter((p) => match([p.title, p.subtitle, ...p.tags].join(' '))).slice(0, 4).map((p) => ({ title: p.title, slug: p.slug, subtitle: p.subtitle })),
    exercises: docs<Exercise>(exerciseRows.results).filter((e) => match([e.name, e.category, ...e.target_muscles].join(' '))).slice(0, 4).map((e) => ({ title: e.name, slug: e.slug, subtitle: e.category })),
    articles: docs<Article>(articleRows.results).filter((a) => match([a.title, a.excerpt].join(' '))).slice(0, 4).map((a) => ({ title: a.title, slug: a.slug, subtitle: a.category })),
    coaches: docs<CoachProfile>(coachRows.results).filter((coach) => match([coach.full_name, coach.city, ...coach.specialties].join(' '))).slice(0, 4).map((coach) => ({ title: coach.full_name, slug: coach.slug, subtitle: coach.city })),
  })
})

publicRoutes.get('/stats', async (c) => {
  const counts = await c.env.DB.prepare(
    `SELECT (SELECT count(*) FROM programs) AS programs,
            (SELECT count(*) FROM exercises) AS exercises,
            (SELECT count(*) FROM coaches WHERE verified = 'approved') AS coaches,
            (SELECT count(*) FROM events) AS events,
            (SELECT count(*) FROM progress_records) AS records`,
  ).first()
  return c.json({ counts })
})

