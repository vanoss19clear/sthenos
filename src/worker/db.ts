import { exercises } from '../shared/seed/exercises'
import { exercisesMore } from '../shared/seed/exercises-more'
import { programs } from '../shared/seed/programs'
import { articles, coachEnquiries, coachPlans, coaches, coachReviews, communityPosts, events, orders, paymentSettings } from '../shared/seed/content'
import { categories, testimonials } from '../shared/seed/categories'
import type { Article, CoachProfile, EventItem, Exercise, Program } from '../shared/types'
import { hashPassword } from './auth'

export type Env = {
  ASSETS: Fetcher
  DB: D1Database
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  RESEND_API_KEY?: string
  MAIL_FROM?: string
  DEMO_ACCOUNTS_ENABLED?: string
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'athlete', created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS password_resets (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS programs (id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, doc TEXT NOT NULL, difficulty TEXT NOT NULL, premium INTEGER NOT NULL, featured INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS exercises (id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, doc TEXT NOT NULL, difficulty TEXT NOT NULL, category TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS articles (id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, doc TEXT NOT NULL, featured INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, doc TEXT NOT NULL, status TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS coaches (id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, doc TEXT NOT NULL, verified TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS testimonials (id TEXT PRIMARY KEY, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY, slug TEXT NOT NULL, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS coach_reviews (id TEXT PRIMARY KEY, coach_id TEXT NOT NULL, author_name TEXT NOT NULL, author_id TEXT, rating INTEGER NOT NULL, content TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS coach_enquiries (id TEXT PRIMARY KEY, coach_id TEXT NOT NULL, program_focus TEXT NOT NULL, message TEXT NOT NULL, client_name TEXT NOT NULL, client_email TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS progress_records (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, body_weight REAL, planche_level TEXT NOT NULL DEFAULT '', front_lever_level TEXT NOT NULL DEFAULT '', pullup_max INTEGER, dip_max INTEGER, muscleup_max INTEGER, weighted_pullup_max INTEGER, weighted_dip_max INTEGER, notes TEXT NOT NULL DEFAULT '', record_date TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS community_posts (id TEXT PRIMARY KEY, content TEXT NOT NULL, author_name TEXT NOT NULL, author_id TEXT NOT NULL, post_type TEXT NOT NULL, likes INTEGER NOT NULL DEFAULT 0, image_url TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS post_likes (post_id TEXT NOT NULL, user_id TEXT NOT NULL, PRIMARY KEY (post_id, user_id))`,
  `CREATE TABLE IF NOT EXISTS enrollments (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, program_id TEXT NOT NULL, started_at TEXT NOT NULL, completed_sessions INTEGER NOT NULL DEFAULT 0, last_session_at TEXT, UNIQUE(user_id, program_id))`,
  `CREATE TABLE IF NOT EXISTS payment_orders (id TEXT PRIMARY KEY, user_id TEXT, program_id TEXT NOT NULL, program_title TEXT NOT NULL, amount INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'DZD', payment_method TEXT NOT NULL, status TEXT NOT NULL, client_name TEXT NOT NULL, client_email TEXT NOT NULL, client_phone TEXT NOT NULL, receipt_url TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '', admin_notes TEXT NOT NULL DEFAULT '', stripe_session_id TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS payment_settings (setting_key TEXT PRIMARY KEY, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS check_ins (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, check_in_date TEXT NOT NULL, UNIQUE(user_id, check_in_date))`,
  `CREATE TABLE IF NOT EXISTS contact_messages (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS coach_plans (id TEXT PRIMARY KEY, doc TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS coach_subscriptions (id TEXT PRIMARY KEY, coach_id TEXT NOT NULL, plan_id TEXT NOT NULL, period TEXT NOT NULL, amount INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'DZD', payment_method TEXT NOT NULL, receipt_url TEXT NOT NULL DEFAULT '', status TEXT NOT NULL, started_at TEXT NOT NULL DEFAULT '', expires_at TEXT NOT NULL DEFAULT '', admin_notes TEXT NOT NULL DEFAULT '', founding INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS coach_views (id TEXT PRIMARY KEY, coach_id TEXT NOT NULL, viewer_key TEXT NOT NULL, view_date TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(coach_id, viewer_key, view_date))`,
  `CREATE TABLE IF NOT EXISTS email_codes (id TEXT PRIMARY KEY, email TEXT NOT NULL, code_hash TEXT NOT NULL, purpose TEXT NOT NULL, expires_at TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0, attempts INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_email_codes_email ON email_codes(email, purpose)`,
  `CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'update', title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', link TEXT NOT NULL DEFAULT '', read INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS announcements (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, link TEXT NOT NULL DEFAULT '', audience TEXT NOT NULL, sent_by TEXT NOT NULL DEFAULT '', recipients INTEGER NOT NULL DEFAULT 0, emails_sent INTEGER NOT NULL DEFAULT 0, emails_failed INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS email_outbox (id TEXT PRIMARY KEY, to_email TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL, error TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_coach_subscriptions_coach ON coach_subscriptions(coach_id)`,
  `CREATE INDEX IF NOT EXISTS idx_coach_views_coach ON coach_views(coach_id)`,
]

export function uid(prefix = 'id') {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return `${prefix}-${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`
}

export function now() {
  return new Date().toISOString()
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 70)
}

async function insertRows(db: D1Database, sql: string, rows: unknown[][]) {
  for (let i = 0; i < rows.length; i += 40) {
    const chunk = rows.slice(i, i + 40)
    await db.batch(chunk.map((params) => db.prepare(sql).bind(...params)))
  }
}

const schemaReady = new WeakMap<D1Database, Promise<void>>()

export function ensureDb(db: D1Database): Promise<void> {
  const existing = schemaReady.get(db)
  if (existing) return existing
  const task = migrateAndSeed(db).catch((error) => {
    schemaReady.delete(db)
    throw error
  })
  schemaReady.set(db, task)
  return task
}

async function hasColumn(db: D1Database, table: string, column: string) {
  const rows = await db.prepare(`PRAGMA table_info(${table})`).all<{ name: string }>()
  return rows.results.some((row) => row.name === column)
}

async function migrateAndSeed(db: D1Database) {
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)))
  if (!(await hasColumn(db, 'users', 'email_verified'))) {
    await db.prepare(`ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0`).run()
  }
  const seeded = await db.prepare(`SELECT value FROM meta WHERE key = 'seed_version'`).first<{ value: string }>()
  if (seeded?.value === '5') return

  const password = await hashPassword('Athlete2026')
  const adminPassword = await hashPassword('SthenosAdmin2026')
  const coachPassword = await hashPassword('Coach2026')

  await insertRows(db, `INSERT OR IGNORE INTO users (id, email, password_hash, name, role, created_at) VALUES (?, ?, ?, ?, ?, ?)`, [
    ['u-admin', 'admin@sthenos.dz', adminPassword, 'Adam Admin', 'admin', '2025-01-05T09:00:00.000Z'],
    ['u-coach', 'coach@sthenos.dz', coachPassword, 'Moussaab Mehri', 'coach', '2025-01-06T09:00:00.000Z'],
    ['u-athlete', 'athlete@sthenos.dz', password, 'Yacine Belkacem', 'athlete', '2026-08-14T18:20:00.000Z'],
  ])

  const allExercises = [...exercises, ...exercisesMore]
  await insertRows(
    db,
    `INSERT OR REPLACE INTO exercises (id, slug, doc, difficulty, category) VALUES (?, ?, ?, ?, ?)`,
    allExercises.map((e) => [e.id, e.slug, JSON.stringify(e), (e as Exercise).difficulty, (e as Exercise).category]),
  )
  await insertRows(
    db,
    `INSERT OR REPLACE INTO programs (id, slug, doc, difficulty, premium, featured) VALUES (?, ?, ?, ?, ?, ?)`,
    programs.map((p) => [p.id, p.slug, JSON.stringify(p), (p as Program).difficulty, p.premium ? 1 : 0, p.featured ? 1 : 0]),
  )
  await insertRows(db, `INSERT OR IGNORE INTO articles (id, slug, doc, featured) VALUES (?, ?, ?, ?)`, articles.map((a) => [a.id, a.slug, JSON.stringify(a), (a as Article).featured ? 1 : 0]))
  await insertRows(
    db,
    `INSERT OR IGNORE INTO events (id, slug, doc, status) VALUES (?, ?, ?, ?)`,
    events.map((e) => [e.id, e.slug, JSON.stringify(e), (e as EventItem).status]),
  )
  await insertRows(
    db,
    `INSERT OR IGNORE INTO coaches (id, slug, doc, verified) VALUES (?, ?, ?, ?)`,
    coaches.map((c) => [c.id, c.slug, JSON.stringify(c), (c as CoachProfile).verified]),
  )
  await insertRows(db, `INSERT OR IGNORE INTO testimonials (id, doc) VALUES (?, ?)`, testimonials.map((t) => [t.id, JSON.stringify(t)]))
  await insertRows(db, `INSERT OR IGNORE INTO categories (id, slug, doc) VALUES (?, ?, ?)`, categories.map((c) => [c.id, c.slug, JSON.stringify(c)]))
  await insertRows(
    db,
    `INSERT OR IGNORE INTO coach_reviews (id, coach_id, author_name, author_id, rating, content, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    coachReviews.map((r) => [r.id, r.coach_id, r.author_name, r.author_id, r.rating, r.content, r.created_at]),
  )
  await insertRows(
    db,
    `INSERT OR IGNORE INTO coach_enquiries (id, coach_id, program_focus, message, client_name, client_email, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    coachEnquiries.map((item) => [item.id, item.coach_id, item.program_focus, item.message, item.client_name, item.client_email, item.status, item.created_at]),
  )
  await insertRows(db, `INSERT OR IGNORE INTO coach_plans (id, doc) VALUES (?, ?)`, coachPlans.map((plan) => [plan.id, JSON.stringify(plan)]))

  const days = (value: number) => new Date(Date.now() + value * 86_400_000).toISOString()
  const subscriptionReceipt =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640" viewBox="0 0 480 640"><rect width="480" height="640" fill="#fbfaf6"/><rect x="24" y="24" width="432" height="592" fill="none" stroke="#d8d3c6" stroke-width="2"/><text x="48" y="88" font-family="monospace" font-size="22" fill="#14130f">CCP TRANSFER RECEIPT</text><text x="48" y="132" font-family="monospace" font-size="14" fill="#5b574d">STHENOS SARL · CCP 0023456789 clé 45</text><line x1="48" y1="154" x2="432" y2="154" stroke="#d8d3c6"/><text x="48" y="200" font-family="monospace" font-size="14" fill="#14130f">SUBSCRIPTION: PRO YEARLY</text><text x="48" y="228" font-family="monospace" font-size="14" fill="#14130f">AMOUNT: 30 000 DZD</text><text x="48" y="256" font-family="monospace" font-size="14" fill="#14130f">COACH: Karim Belkacem</text><text x="48" y="284" font-family="monospace" font-size="14" fill="#14130f">DATE: 10/12/2026 11:42</text><text x="48" y="360" font-family="monospace" font-size="14" fill="#5b574d">Reference: SUB-2026-0031</text><text x="48" y="520" font-family="monospace" font-size="12" fill="#8b8677">Demo receipt generated for the preview.</text></svg>`,
    )

  await insertRows(
    db,
    `INSERT OR IGNORE INTO coach_subscriptions (id, coach_id, plan_id, period, amount, currency, payment_method, receipt_url, status, started_at, expires_at, admin_notes, founding, created_at) VALUES (?, ?, ?, ?, ?, 'DZD', ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      ['sub-adam', 'coach-adam', 'pro', 'yearly', 0, 'ccp', '', 'active', days(-175), days(5), 'Founding coach: first 20 coaches, 6 months free.', 1, days(-176)],
      ['sub-lina', 'coach-lina', 'coach', 'monthly', 1500, 'baridimob', '', 'expired', days(-54), days(-24), 'Expired. Renewal reminder sent on 26 November.', 0, days(-55)],
      ['sub-karim', 'coach-karim', 'pro', 'yearly', 30000, 'ccp', subscriptionReceipt, 'pending', '', '', '', 0, days(-4)],
    ],
  )
  await insertRows(
    db,
    `INSERT OR IGNORE INTO community_posts (id, content, author_name, author_id, post_type, likes, image_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    communityPosts.map((p) => [p.id, p.content, p.author_name, p.author_id, p.post_type, p.likes, p.image_url, p.created_at]),
  )
  await db.prepare(`INSERT OR IGNORE INTO payment_settings (setting_key, doc) VALUES (?, ?)`).bind('default', JSON.stringify(paymentSettings)).run()

  const progressRows: unknown[][] = [
    ['prog-1', 'u-athlete', 79.4, 'Tuck', 'Advanced Tuck', 8, 18, 0, 0, 10, 'First month back after a shoulder niggle. Keeping volume low.', '2026-08-15'],
    ['prog-2', 'u-athlete', 78.8, 'Tuck', 'Advanced Tuck', 10, 21, 1, 5, 12, 'Pull-ups feel easier. Planche leans at 20 seconds clean.', '2026-09-12'],
    ['prog-3', 'u-athlete', 78.2, 'Advanced Tuck', 'Advanced Tuck', 12, 24, 1, 10, 16, 'Started the Foundation block. Dips improved fast.', '2026-10-10'],
    ['prog-4', 'u-athlete', 77.6, 'Advanced Tuck', 'Straddle', 14, 26, 2, 12, 20, 'Straddle lever for three seconds. Weighted pull-up at 12 kg.', '2026-11-14'],
    ['prog-5', 'u-athlete', 77.4, 'Advanced Tuck', 'Straddle', 15, 28, 2, 14, 22, 'Held the straddle lever for four seconds. Feeling strong.', '2026-12-09'],
  ]
  await insertRows(
    db,
    `INSERT OR IGNORE INTO progress_records (id, user_id, body_weight, planche_level, front_lever_level, pullup_max, dip_max, muscleup_max, weighted_pullup_max, weighted_dip_max, notes, record_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    progressRows,
  )

  await db.prepare(
    `INSERT OR IGNORE INTO enrollments (id, user_id, program_id, started_at, completed_sessions, last_session_at) VALUES (?, ?, ?, ?, ?, ?)`,
  ).bind('enr-1', 'u-athlete', 'pr-first-pull-up', '2026-09-01T08:00:00.000Z', 5, '2026-10-02T08:00:00.000Z').run()
  await db.prepare(
    `INSERT OR IGNORE INTO enrollments (id, user_id, program_id, started_at, completed_sessions, last_session_at) VALUES (?, ?, ?, ?, ?, ?)`,
  ).bind('enr-2', 'u-athlete', 'pr-foundation-strength', '2026-12-03T08:00:00.000Z', 2, '2026-12-10T08:00:00.000Z').run()

  await insertRows(db, `INSERT OR IGNORE INTO check_ins (id, user_id, check_in_date) VALUES (?, ?, ?)`, [
    ['chk-1', 'u-athlete', '2026-12-09'],
    ['chk-2', 'u-athlete', '2026-12-10'],
    ['chk-3', 'u-athlete', '2026-12-11'],
    ['chk-4', 'u-athlete', '2026-12-12'],
  ])

  await insertRows(
    db,
    `INSERT OR IGNORE INTO payment_orders (id, user_id, program_id, program_title, amount, currency, payment_method, status, client_name, client_email, client_phone, receipt_url, notes, admin_notes, stripe_session_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    orders.map((o) => [o.id, o.user_id, o.program_id, o.program_title, o.amount, o.currency, o.payment_method, o.status, o.client_name, o.client_email, o.client_phone, o.receipt_url, o.notes, o.admin_notes, o.stripe_session_id, o.created_at]),
  )

  await db.prepare(`INSERT OR REPLACE INTO meta (key, value) VALUES ('seed_version', '5')`).run()
  await applyBrand(db)
}

/** Keeps the live database in line with the Sétif brand and the head coach name. */
async function applyBrand(db: D1Database) {
  const head = coaches.find((coach) => coach.id === 'coach-adam')
  if (head) {
    const row = await db.prepare(`SELECT doc FROM coaches WHERE id = ?`).bind(head.id).first<{ doc: string }>()
    if (row) {
      const doc = { ...(JSON.parse(row.doc) as CoachProfile), full_name: head.full_name, slug: head.slug, city: head.city, account_type: head.account_type, social_media: head.social_media, bio: head.bio }
      await db.prepare(`UPDATE coaches SET slug = ?, doc = ? WHERE id = ?`).bind(doc.slug, JSON.stringify(doc), head.id).run()
    }
  }
  await db.prepare(`UPDATE users SET name = 'Moussaab Mehri' WHERE id = 'u-coach'`).run()
  await db.prepare(`UPDATE users SET email_verified = 1 WHERE id IN ('u-admin', 'u-coach', 'u-athlete')`).run()
  await db.prepare(`UPDATE coach_reviews SET content = replace(content, 'Adam', 'Moussaab') WHERE coach_id = 'coach-adam'`).run()
  await db.prepare(`UPDATE meta SET value = '5' WHERE key = 'seed_version'`).run()
}

export async function getPlatformSettings(db: D1Database) {
  const row = await db.prepare(`SELECT doc FROM payment_settings WHERE setting_key = 'default'`).first<{ doc: string }>()
  return row ? JSON.parse(row.doc) : paymentSettings
}

export function parseDoc<T>(row: { doc: string }): T {
  return JSON.parse(row.doc) as T
}
