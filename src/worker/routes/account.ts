import { Hono } from 'hono'
import type { AuthUser, CommunityPost, Program, ProgressRecord } from '../../shared/types'
import { clearSession, createSession, currentUser, hashPassword, randomToken, requireAuth, verifyPassword } from '../auth'
import type { Env } from '../db'
import { demoAccountsEnabled, hasProgramAccess, intOrNull, isDemoAccount, isEmail, str, totalSessions } from '../helpers'
import { deliverEmail, isLocalOrigin, issueCode, mailConfigured, notifyUser } from '../mail'

type Vars = { user: AuthUser | null }
type Ctx = { Bindings: Env; Variables: Vars }

export const authRoutes = new Hono<Ctx>()

authRoutes.post('/signup', async (c) => {
  const body = await c.req.json().catch(() => null)
  const name = str(body?.name, 80).trim()
  const email = str(body?.email, 200).trim().toLowerCase()
  const password = str(body?.password, 200)
  if (isDemoAccount(email) && !demoAccountsEnabled(c.env, c.req.url)) return c.json({ error: 'Demo accounts are disabled in this environment.' }, 403)
  if (name.length < 2) return c.json({ error: 'Enter your name.' }, 400)
  if (!isEmail(email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (password.length < 8) return c.json({ error: 'Use at least 8 characters for the password.' }, 400)
  const existing = await c.env.DB.prepare(`SELECT id FROM users WHERE email = ?`).bind(email).first()
  if (existing) return c.json({ error: 'An account with this email already exists. Log in instead.' }, 409)
  const id = `u-${crypto.randomUUID().slice(0, 12)}`
  await c.env.DB.prepare(`INSERT INTO users (id, email, password_hash, name, role, created_at, email_verified) VALUES (?, ?, ?, ?, 'athlete', ?, 0)`)
    .bind(id, email, await hashPassword(password), name, new Date().toISOString())
    .run()
  await notifyUser(
    c.env.DB,
    id,
    'welcome',
    'Welcome to STHENOS',
    'Your account is ready. Start with a free program. STHENOS trains out of Sétif, Algeria.',
    '/programs',
  )
  await createSession(c, id)
  const { code, delivery } = await issueCode(c.env, c.env.DB, email, 'verify')
  return c.json(
    {
      user: { id, email, name, role: 'athlete', email_verified: false },
      verification: {
        message: delivery.status === 'sent' ? 'We sent a six-digit code to your email.' : 'Email sending is not connected yet, so the code is shown here.',
        email_configured: mailConfigured(c.env),
        devCode: !mailConfigured(c.env) && isLocalOrigin(c.req.url) ? code : undefined,
      },
    },
    201,
  )
})

authRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null)
  const email = str(body?.email, 200).trim().toLowerCase()
  const password = str(body?.password, 200)
  if (!email || !password) return c.json({ error: 'Enter your email and password.' }, 400)
  if (isDemoAccount(email) && !demoAccountsEnabled(c.env, c.req.url)) return c.json({ error: 'Demo accounts are disabled in this environment.' }, 403)
  const user = await c.env.DB.prepare(`SELECT id, email, name, role, password_hash FROM users WHERE email = ?`).bind(email).first<{
    id: string
    email: string
    name: string
    role: 'athlete' | 'coach' | 'admin'
    password_hash: string
  }>()
  if (!user || !user.password_hash || !(await verifyPassword(password, user.password_hash))) return c.json({ error: 'Email or password is not correct.' }, 401)
  await createSession(c, user.id)
  const coach = await c.env.DB.prepare(`SELECT id, json_extract(doc, '$.verified') AS status FROM coaches WHERE json_extract(doc, '$.user_id') = ?`).bind(user.id).first<{ id: string; status: string }>()
  return c.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role, coach_id: coach?.id ?? null, coach_status: coach?.status ?? null },
  })
})

authRoutes.post('/logout', async (c) => {
  await clearSession(c)
  return c.json({ ok: true })
})

authRoutes.get('/me', async (c) => {
  const user = c.get('user')
  if (!user) return c.json({ user: null })
  return c.json({ user })
})

authRoutes.post('/forgot', async (c) => {
  const body = await c.req.json().catch(() => null)
  const email = str(body?.email, 200).trim().toLowerCase()
  const user = await c.env.DB.prepare(`SELECT id FROM users WHERE email = ?`).bind(email).first<{ id: string }>()
  const generic = { ok: true, message: 'If an account exists for this email, a reset link is sent.' }
  if (!user) return c.json(generic)
  const token = randomToken()
  const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString()
  await c.env.DB.prepare(`INSERT INTO password_resets (token, user_id, expires_at, used) VALUES (?, ?, ?, 0)`).bind(token, user.id, expires).run()
  const link = `${new URL(c.req.url).origin}/reset-password?token=${token}`
  const delivery = await deliverEmail(c.env, c.env.DB, {
    to: email,
    subject: 'Reset your STHENOS password',
    text: ['Use this link to choose a new password:', '', link, '', 'The link works once and expires in 30 minutes.', '', 'STHENOS · Sétif, Algeria'].join('\n'),
    kind: 'welcome',
  })
  if (delivery.status !== 'sent') return c.json({ ...generic, resetPath: `/reset-password?token=${token}`, email_configured: false })
  return c.json(generic)
})

authRoutes.post('/reset', async (c) => {
  const body = await c.req.json().catch(() => null)
  const token = str(body?.token, 100)
  const password = str(body?.password, 200)
  if (password.length < 8) return c.json({ error: 'Use at least 8 characters for the password.' }, 400)
  const row = await c.env.DB.prepare(`SELECT user_id, expires_at, used FROM password_resets WHERE token = ?`).bind(token).first<{ user_id: string; expires_at: string; used: number }>()
  if (!row || row.used || row.expires_at < new Date().toISOString()) return c.json({ error: 'This reset link is not valid. Request a new one.' }, 400)
  await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).bind(await hashPassword(password), row.user_id),
    c.env.DB.prepare(`UPDATE password_resets SET used = 1 WHERE token = ?`).bind(token),
    c.env.DB.prepare(`DELETE FROM sessions WHERE user_id = ?`).bind(row.user_id),
  ])
  return c.json({ ok: true })
})

export const athleteRoutes = new Hono<Ctx>()

athleteRoutes.use('*', requireAuth())

function flattenSessions(program: Program) {
  return program.workout_blocks.flatMap((block) => block.sessions.map((session) => ({ ...session, block: block.title, weeks: block.weeks })))
}

async function nextSessionFor(db: D1Database, userId: string) {
  const rows = await db
    .prepare(
      `SELECT e.completed_sessions, p.doc FROM enrollments e JOIN programs p ON p.id = e.program_id WHERE e.user_id = ? ORDER BY e.last_session_at DESC`,
    )
    .bind(userId)
    .all<{ completed_sessions: number; doc: string }>()
  for (const row of rows.results) {
    const program = JSON.parse(row.doc) as Program
    const sessions = flattenSessions(program)
    if (!sessions.length) continue
    const index = Math.min(row.completed_sessions, sessions.length - 1)
    return { program, session: sessions[index], index, total: sessions.length, completed: row.completed_sessions }
  }
  return null
}

athleteRoutes.get('/dashboard', async (c) => {
  const user = currentUser(c)
  const db = c.env.DB
  const [enrollments, progress, orders, posts, checkins, next] = await Promise.all([
    db.prepare(`SELECT e.*, p.doc FROM enrollments e JOIN programs p ON p.id = e.program_id WHERE e.user_id = ? ORDER BY e.last_session_at DESC`).bind(user.id).all(),
    db.prepare(`SELECT * FROM progress_records WHERE user_id = ? ORDER BY record_date DESC LIMIT 1`).bind(user.id).first<ProgressRecord>(),
    db.prepare(`SELECT * FROM payment_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 3`).bind(user.id).all(),
    db.prepare(`SELECT count(*) AS n FROM community_posts WHERE author_id = ?`).bind(user.id).first<{ n: number }>(),
    db.prepare(`SELECT check_in_date FROM check_ins WHERE user_id = ? ORDER BY check_in_date DESC LIMIT 7`).bind(user.id).all<{ check_in_date: string }>(),
    nextSessionFor(db, user.id),
  ])
  const enrolled = (enrollments.results as { completed_sessions: number; started_at: string; program_id: string; doc: string }[]).map((row) => {
    const program = JSON.parse(row.doc) as Program
    const total = totalSessions(program)
    return {
      ...program,
      workout_blocks: [],
      completed_sessions: row.completed_sessions,
      total_sessions: total,
      progress: total ? Math.min(100, Math.round((row.completed_sessions / total) * 100)) : 0,
      started_at: row.started_at,
    }
  })
  const today = new Date().toISOString().slice(0, 10)
  return c.json({
    enrollments: enrolled,
    next_session: next
      ? {
          program_title: next.program.title,
          program_slug: next.program.slug,
          program_id: next.program.id,
          title: next.session.title,
          block: next.session.block,
          weeks: next.session.weeks,
          focus: next.session.focus,
          items: next.session.items,
          index: next.index,
          total: next.total,
        }
      : null,
    latest_progress: progress ?? null,
    recent_orders: orders.results,
    post_count: posts?.n ?? 0,
    checkins: checkins.results.map((row) => row.check_in_date),
    checked_in_today: checkins.results.some((row) => row.check_in_date === today),
  })
})

athleteRoutes.get('/programs', async (c) => {
  const user = currentUser(c)
  const rows = await c.env.DB.prepare(`SELECT e.*, p.doc FROM enrollments e JOIN programs p ON p.id = e.program_id WHERE e.user_id = ? ORDER BY e.last_session_at DESC`)
    .bind(user.id)
    .all<{ completed_sessions: number; started_at: string; last_session_at: string | null; doc: string }>()
  const programs = rows.results.map((row) => {
    const program = JSON.parse(row.doc) as Program
    const total = totalSessions(program)
    return {
      ...program,
      workout_blocks: [],
      completed_sessions: row.completed_sessions,
      total_sessions: total,
      progress: total ? Math.min(100, Math.round((row.completed_sessions / total) * 100)) : 0,
      started_at: row.started_at,
      last_session_at: row.last_session_at,
    }
  })
  return c.json({ programs })
})

athleteRoutes.post('/programs/:id/start', async (c) => {
  const user = currentUser(c)
  const row = await c.env.DB.prepare(`SELECT doc FROM programs WHERE id = ? OR slug = ?`).bind(c.req.param('id'), c.req.param('id')).first<{ doc: string }>()
  if (!row) return c.json({ error: 'Program not found.' }, 404)
  const program = JSON.parse(row.doc) as Program
  if (!(await hasProgramAccess(c.env.DB, user, program))) return c.json({ error: 'This program needs a verified purchase first.', code: 'locked' }, 403)
  const existing = await c.env.DB.prepare(`SELECT id FROM enrollments WHERE user_id = ? AND program_id = ?`).bind(user.id, program.id).first()
  if (!existing) {
    await c.env.DB.prepare(`INSERT INTO enrollments (id, user_id, program_id, started_at, completed_sessions) VALUES (?, ?, ?, ?, 0)`)
      .bind(`enr-${crypto.randomUUID().slice(0, 12)}`, user.id, program.id, new Date().toISOString())
      .run()
  }
  return c.json({ ok: true, program_slug: program.slug })
})

athleteRoutes.post('/programs/:id/session', async (c) => {
  const user = currentUser(c)
  const enrollment = await c.env.DB.prepare(`SELECT id, completed_sessions FROM enrollments WHERE user_id = ? AND (program_id = ? OR program_id IN (SELECT id FROM programs WHERE slug = ?))`)
    .bind(user.id, c.req.param('id'), c.req.param('id'))
    .first<{ id: string; completed_sessions: number }>()
  if (!enrollment) return c.json({ error: 'Start this program before logging a session.' }, 404)
  const next = enrollment.completed_sessions + 1
  await c.env.DB.prepare(`UPDATE enrollments SET completed_sessions = ?, last_session_at = ? WHERE id = ?`).bind(next, new Date().toISOString(), enrollment.id).run()
  return c.json({ ok: true, completed_sessions: next })
})

athleteRoutes.get('/progress', async (c) => {
  const user = currentUser(c)
  const rows = await c.env.DB.prepare(`SELECT * FROM progress_records WHERE user_id = ? ORDER BY record_date ASC`).bind(user.id).all<ProgressRecord>()
  return c.json({ records: rows.results })
})

athleteRoutes.post('/progress', async (c) => {
  const user = currentUser(c)
  const body = await c.req.json().catch(() => null)
  const recordDate = str(body?.record_date, 10) || new Date().toISOString().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(recordDate)) return c.json({ error: 'Choose a valid date.' }, 400)
  const bodyWeight = body?.body_weight === '' || body?.body_weight === null ? null : intOrNull(body?.body_weight)
  const record = {
    id: `prg-${crypto.randomUUID().slice(0, 12)}`,
    user_id: user.id,
    body_weight: bodyWeight === null ? null : Number(body?.body_weight),
    planche_level: str(body?.planche_level, 40) || 'None',
    front_lever_level: str(body?.front_lever_level, 40) || 'None',
    pullup_max: intOrNull(body?.pullup_max),
    dip_max: intOrNull(body?.dip_max),
    muscleup_max: intOrNull(body?.muscleup_max),
    weighted_pullup_max: intOrNull(body?.weighted_pullup_max),
    weighted_dip_max: intOrNull(body?.weighted_dip_max),
    notes: str(body?.notes, 500),
    record_date: recordDate,
  }
  const hasMetric = [record.body_weight, record.pullup_max, record.dip_max, record.muscleup_max, record.weighted_pullup_max, record.weighted_dip_max].some((value) => value !== null)
  if (!hasMetric) return c.json({ error: 'Add at least one number to record.' }, 400)
  await c.env.DB.prepare(
    `INSERT INTO progress_records (id, user_id, body_weight, planche_level, front_lever_level, pullup_max, dip_max, muscleup_max, weighted_pullup_max, weighted_dip_max, notes, record_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(record.id, record.user_id, record.body_weight, record.planche_level, record.front_lever_level, record.pullup_max, record.dip_max, record.muscleup_max, record.weighted_pullup_max, record.weighted_dip_max, record.notes, record.record_date)
    .run()
  return c.json({ record }, 201)
})

athleteRoutes.get('/notifications', async (c) => {
  const user = currentUser(c)
  const [rows, unread] = await Promise.all([
    c.env.DB.prepare(`SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30`).bind(user.id).all(),
    c.env.DB.prepare(`SELECT count(*) AS n FROM notifications WHERE user_id = ? AND read = 0`).bind(user.id).first<{ n: number }>(),
  ])
  return c.json({ notifications: rows.results, unread: unread?.n ?? 0 })
})

athleteRoutes.post('/notifications/:id/read', async (c) => {
  const user = currentUser(c)
  await c.env.DB.prepare(`UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?`).bind(c.req.param('id'), user.id).run()
  return c.json({ ok: true })
})

athleteRoutes.post('/notifications/read-all', async (c) => {
  const user = currentUser(c)
  await c.env.DB.prepare(`UPDATE notifications SET read = 1 WHERE user_id = ?`).bind(user.id).run()
  return c.json({ ok: true })
})

athleteRoutes.get('/orders', async (c) => {
  const user = currentUser(c)
  const rows = await c.env.DB.prepare(`SELECT * FROM payment_orders WHERE user_id = ? OR client_email = ? ORDER BY created_at DESC`).bind(user.id, user.email).all()
  return c.json({ orders: rows.results })
})

athleteRoutes.post('/orders', async (c) => {
  const user = c.get('user')
  const body = await c.req.json().catch(() => null)
  const programRow = await c.env.DB.prepare(`SELECT doc FROM programs WHERE id = ? OR slug = ?`).bind(str(body?.program_id, 60), str(body?.program_id, 60)).first<{ doc: string }>()
  if (!programRow) return c.json({ error: 'Program not found.' }, 404)
  const program = JSON.parse(programRow.doc) as Program
  if (!program.premium) return c.json({ error: 'This program is free. Start it from the program page.' }, 400)
  const clientName = str(body?.client_name, 100).trim()
  const clientEmail = str(body?.client_email, 200).trim().toLowerCase()
  const clientPhone = str(body?.client_phone, 30).trim()
  const method = str(body?.payment_method, 20)
  if (!['ccp', 'baridimob', 'chargily', 'stripe', 'paypal'].includes(method)) return c.json({ error: 'Choose a payment method.' }, 400)
  if (clientName.length < 2) return c.json({ error: 'Enter the full name on the transfer.' }, 400)
  if (!isEmail(clientEmail)) return c.json({ error: 'Enter a valid email for the receipt.' }, 400)
  if (clientPhone.length < 6) return c.json({ error: 'Enter a phone number.' }, 400)
  const receipt = str(body?.receipt_url, 3_500_000)
  const duplicate = await c.env.DB.prepare(`SELECT id FROM payment_orders WHERE user_id = ? AND program_id = ? AND status = 'pending' LIMIT 1`).bind(user?.id ?? '', program.id).first<{ id: string }>()
  if (user && duplicate) return c.json({ error: 'You already have an order for this program waiting for verification.', code: 'duplicate' }, 409)
  const id = `STH-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`
  await c.env.DB.prepare(
    `INSERT INTO payment_orders (id, user_id, program_id, program_title, amount, currency, payment_method, status, client_name, client_email, client_phone, receipt_url, notes, admin_notes, stripe_session_id, created_at) VALUES (?, ?, ?, ?, ?, 'DZD', ?, 'pending', ?, ?, ?, ?, ?, '', '', ?)`,
  )
    .bind(id, user?.id ?? null, program.id, program.title, program.price, method, clientName, clientEmail, clientPhone, receipt, str(body?.notes, 500), new Date().toISOString())
    .run()
  const order = await c.env.DB.prepare(`SELECT * FROM payment_orders WHERE id = ?`).bind(id).first()
  return c.json({ order }, 201)
})

athleteRoutes.patch('/orders/:id/receipt', async (c) => {
  const user = currentUser(c)
  const body = await c.req.json().catch(() => null)
  const receipt = str(body?.receipt_url, 3_500_000)
  if (!receipt.startsWith('data:image/')) return c.json({ error: 'Upload a receipt image (JPG, PNG or WebP).' }, 400)
  const order = await c.env.DB.prepare(`SELECT id, user_id, status FROM payment_orders WHERE id = ?`).bind(c.req.param('id')).first<{ id: string; user_id: string | null; status: string }>()
  if (!order) return c.json({ error: 'Order not found.' }, 404)
  if (order.user_id && order.user_id !== user.id && user.role !== 'admin') return c.json({ error: 'This order belongs to another athlete.' }, 403)
  await c.env.DB.prepare(`UPDATE payment_orders SET receipt_url = ?, status = 'pending' WHERE id = ?`).bind(receipt, order.id).run()
  return c.json({ ok: true, status: 'pending' })
})

athleteRoutes.get('/checkins', async (c) => {
  const user = currentUser(c)
  const rows = await c.env.DB.prepare(`SELECT check_in_date FROM check_ins WHERE user_id = ? ORDER BY check_in_date DESC LIMIT 60`).bind(user.id).all<{ check_in_date: string }>()
  return c.json({ checkins: rows.results.map((row) => row.check_in_date) })
})

athleteRoutes.post('/checkins', async (c) => {
  const user = currentUser(c)
  const today = new Date().toISOString().slice(0, 10)
  await c.env.DB.prepare(`INSERT OR IGNORE INTO check_ins (id, user_id, check_in_date) VALUES (?, ?, ?)`)
    .bind(`chk-${crypto.randomUUID().slice(0, 12)}`, user.id, today)
    .run()
  return c.json({ ok: true, date: today })
})

athleteRoutes.get('/community', async (c) => {
  const user = currentUser(c)
  const rows = await c.env.DB.prepare(`SELECT p.*, EXISTS(SELECT 1 FROM post_likes l WHERE l.post_id = p.id AND l.user_id = ?) AS liked_flag FROM community_posts p ORDER BY p.created_at DESC LIMIT 50`)
    .bind(user.id)
    .all<CommunityPost & { liked_flag: number }>()
  return c.json({ posts: rows.results.map((post) => ({ ...post, liked: Boolean(post.liked_flag) })) })
})

athleteRoutes.post('/community', async (c) => {
  const user = currentUser(c)
  const body = await c.req.json().catch(() => null)
  const content = str(body?.content, 1000).trim()
  const type = str(body?.post_type, 20) || 'progress'
  if (content.length < 10) return c.json({ error: 'Write at least 10 characters.' }, 400)
  if (!['question', 'progress', 'milestone', 'technique'].includes(type)) return c.json({ error: 'Choose a post type.' }, 400)
  const id = `post-${crypto.randomUUID().slice(0, 12)}`
  await c.env.DB.prepare(`INSERT INTO community_posts (id, content, author_name, author_id, post_type, likes, image_url, created_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?)`)
    .bind(id, content, user.name, user.id, type, str(body?.image_url, 500), new Date().toISOString())
    .run()
  const post = await c.env.DB.prepare(`SELECT * FROM community_posts WHERE id = ?`).bind(id).first()
  return c.json({ post }, 201)
})

athleteRoutes.post('/community/:id/like', async (c) => {
  const user = currentUser(c)
  const post = await c.env.DB.prepare(`SELECT id FROM community_posts WHERE id = ?`).bind(c.req.param('id')).first()
  if (!post) return c.json({ error: 'Post not found.' }, 404)
  const liked = await c.env.DB.prepare(`SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?`).bind(post.id, user.id).first()
  if (liked) {
    await c.env.DB.batch([
      c.env.DB.prepare(`DELETE FROM post_likes WHERE post_id = ? AND user_id = ?`).bind(post.id, user.id),
      c.env.DB.prepare(`UPDATE community_posts SET likes = MAX(0, likes - 1) WHERE id = ?`).bind(post.id),
    ])
    return c.json({ liked: false })
  }
  await c.env.DB.batch([
    c.env.DB.prepare(`INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)`).bind(post.id, user.id),
    c.env.DB.prepare(`UPDATE community_posts SET likes = likes + 1 WHERE id = ?`).bind(post.id),
  ])
  return c.json({ liked: true })
})

athleteRoutes.delete('/community/:id', async (c) => {
  const user = currentUser(c)
  const post = await c.env.DB.prepare(`SELECT id, author_id FROM community_posts WHERE id = ?`).bind(c.req.param('id')).first<{ id: string; author_id: string }>()
  if (!post) return c.json({ error: 'Post not found.' }, 404)
  if (post.author_id !== user.id && user.role !== 'admin') return c.json({ error: 'You can only delete your own posts.' }, 403)
  await c.env.DB.prepare(`DELETE FROM community_posts WHERE id = ?`).bind(post.id).run()
  return c.json({ ok: true })
})
