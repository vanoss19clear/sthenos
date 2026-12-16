import { Hono, type Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import type { AuthUser } from '../../shared/types'
import { createSession } from '../auth'
import type { Env } from '../db'
import { demoAccountsEnabled, isDemoAccount, isEmail, str } from '../helpers'
import { hashCode, isLocalOrigin, issueCode, mailConfigured } from '../mail'

type Vars = { user: AuthUser | null }
type Ctx = { Bindings: Env; Variables: Vars }

const STATE_COOKIE = 'sthenos_oauth'
const GOOGLE_AUTH = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_TOKEN = 'https://oauth2.googleapis.com/token'

export const identityRoutes = new Hono<Ctx>()

function redirectUri(url: string) {
  return `${new URL(url).origin}/api/auth/google/callback`
}

function safeNext(value: string | null | undefined) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/dashboard'
}

async function createUserForEmail(c: Context<Ctx>, email: string, name: string, verified: boolean) {
  const db = c.env.DB as D1Database
  let user = await db.prepare(`SELECT id, email, name, role FROM users WHERE email = ?`).bind(email).first<{ id: string; email: string; name: string; role: string }>()
  if (user) {
    if (verified) await db.prepare(`UPDATE users SET email_verified = 1 WHERE id = ?`).bind(user.id).run()
    return user.id
  }
  const id = `u-${crypto.randomUUID().slice(0, 12)}`
  await db
    .prepare(`INSERT INTO users (id, email, password_hash, name, role, created_at, email_verified) VALUES (?, ?, ?, ?, 'athlete', ?, ?)`)
    .bind(id, email, '', name, new Date().toISOString(), verified ? 1 : 0)
    .run()
  await db.prepare(`INSERT INTO notifications (id, user_id, kind, title, body, link, read, created_at) VALUES (?, ?, 'welcome', ?, ?, ?, 0, ?)`)
    .bind(
      `ntf-${crypto.randomUUID().slice(0, 12)}`,
      id,
      'Welcome to STHENOS',
      'Your account is ready. Start with a free program from the library. STHENOS trains out of Sétif.',
      '/programs',
      new Date().toISOString(),
    )
    .run()
  return id
}

/* ------------------------------- google sign-in ------------------------------ */

identityRoutes.get('/google/start', async (c) => {
  const clientId = c.env.GOOGLE_CLIENT_ID
  if (!clientId || !c.env.GOOGLE_CLIENT_SECRET) {
    return c.json({ error: 'Google sign-in is not connected yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.' }, 503)
  }
  const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
  const next = safeNext(c.req.query('next'))
  const native = c.req.query('native') === '1' ? '1' : ''
  setCookie(c, STATE_COOKIE, `${state}|${next}|${native}`, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: new URL(c.req.url).protocol === 'https:',
    path: '/',
    maxAge: 600,
  })
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri(c.req.url),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  })
  return c.redirect(`${GOOGLE_AUTH}?${params.toString()}`, 302)
})

identityRoutes.get('/google/callback', async (c) => {
  const origin = new URL(c.req.url).origin
  const saved = getCookie(c, STATE_COOKIE) ?? ''
  deleteCookie(c, STATE_COOKIE, { path: '/' })
  const [state, next, native] = saved.split('|')
  if (!c.env.GOOGLE_CLIENT_ID || !c.env.GOOGLE_CLIENT_SECRET) return c.redirect('/login?error=google', 302)
  if (!state || state !== c.req.query('state') || !c.req.query('code')) return c.redirect('/login?error=google', 302)

  try {
    const response = await fetch(GOOGLE_TOKEN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: str(c.req.query('code'), 500),
        client_id: c.env.GOOGLE_CLIENT_ID,
        client_secret: c.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) return c.redirect('/login?error=google', 302)
    const tokens = (await response.json()) as { id_token?: string }
    if (!tokens.id_token) return c.redirect('/login?error=google', 302)
    const payload = tokens.id_token.split('.')[1]
    const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { email?: string; email_verified?: boolean; name?: string }
    const email = (claims.email ?? '').toLowerCase()
    if (!isEmail(email) || claims.email_verified === false) return c.redirect('/login?error=google', 302)
    if (isDemoAccount(email) && !demoAccountsEnabled(c.env, c.req.url)) return c.redirect('/login?error=demo', 302)
    const userId = await createUserForEmail(c, email, (claims.name ?? email.split('@')[0]).slice(0, 80), true)
    const token = await createSession(c, userId)
    if (native === '1') return c.redirect(`sthenos://auth?token=${token}&next=${encodeURIComponent(safeNext(next))}`, 302)
    return c.redirect(safeNext(next), 302)
  } catch {
    return c.redirect('/login?error=google', 302)
  }
})

/* ------------------------------ email code sign-in --------------------------- */

identityRoutes.post('/code/request', async (c) => {
  const body = await c.req.json().catch(() => null)
  const email = str(body?.email, 200).trim().toLowerCase()
  if (!isEmail(email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (isDemoAccount(email) && !demoAccountsEnabled(c.env, c.req.url)) return c.json({ error: 'Demo accounts are disabled in this environment.' }, 403)
  const recent = await c.env.DB.prepare(`SELECT count(*) AS n FROM email_codes WHERE email = ? AND created_at > ?`)
    .bind(email, new Date(Date.now() - 15 * 60 * 1000).toISOString())
    .first<{ n: number }>()
  if ((recent?.n ?? 0) >= 5) return c.json({ error: 'Too many codes. Wait 15 minutes and try again.' }, 429)
  const { code, delivery } = await issueCode(c.env, c.env.DB, email, 'login')
  return c.json({
    ok: true,
    message: delivery.status === 'sent' ? 'The code is on its way to your inbox.' : 'Email sending is not connected yet, so the code is shown here.',
    email_configured: mailConfigured(c.env),
    devCode: !mailConfigured(c.env) && isLocalOrigin(c.req.url) ? code : undefined,
  })
})

identityRoutes.post('/code/verify', async (c) => {
  const body = await c.req.json().catch(() => null)
  const email = str(body?.email, 200).trim().toLowerCase()
  const code = str(body?.code, 10).replace(/\D/g, '')
  if (!isEmail(email) || code.length !== 6) return c.json({ error: 'Enter the six-digit code.' }, 400)
  if (isDemoAccount(email) && !demoAccountsEnabled(c.env, c.req.url)) return c.json({ error: 'Demo accounts are disabled in this environment.' }, 403)
  const row = await c.env.DB.prepare(`SELECT id, code_hash, expires_at, used, attempts FROM email_codes WHERE email = ? AND purpose = 'login' ORDER BY created_at DESC LIMIT 1`)
    .bind(email)
    .first<{ id: string; code_hash: string; expires_at: string; used: number; attempts: number }>()
  if (!row || row.used || row.expires_at < new Date().toISOString()) return c.json({ error: 'This code is not valid. Ask for a new one.' }, 400)
  if (row.attempts >= 5) return c.json({ error: 'Too many tries. Ask for a new code.' }, 429)
  if ((await hashCode(email, code)) !== row.code_hash) {
    await c.env.DB.prepare(`UPDATE email_codes SET attempts = attempts + 1 WHERE id = ?`).bind(row.id).run()
    return c.json({ error: 'That code is not correct.' }, 400)
  }
  await c.env.DB.prepare(`UPDATE email_codes SET used = 1 WHERE id = ?`).bind(row.id).run()
  const existing = await c.env.DB.prepare(`SELECT name FROM users WHERE email = ?`).bind(email).first<{ name: string }>()
  const userId = await createUserForEmail(c, email, existing?.name ?? email.split('@')[0], true)
  await createSession(c, userId)
  const user = await c.env.DB.prepare(`SELECT id, email, name, role FROM users WHERE id = ?`).bind(userId).first()
  return c.json({ ok: true, user })
})

/* ------------------------------ email verification --------------------------- */

identityRoutes.post('/verify/send', async (c) => {
  const user = c.get('user')
  if (!user) return c.json({ error: 'Sign in to continue.' }, 401)
  const verified = await c.env.DB.prepare(`SELECT email_verified FROM users WHERE id = ?`).bind(user.id).first<{ email_verified: number }>()
  if (verified?.email_verified) return c.json({ ok: true, already: true, message: 'This email is already verified.' })
  const { code, delivery } = await issueCode(c.env, c.env.DB, user.email, 'verify')
  return c.json({
    ok: true,
    message: delivery.status === 'sent' ? 'The code is on its way to your inbox.' : 'Email sending is not connected yet, so the code is shown here.',
    email_configured: mailConfigured(c.env),
    devCode: !mailConfigured(c.env) && isLocalOrigin(c.req.url) ? code : undefined,
  })
})

identityRoutes.post('/verify/confirm', async (c) => {
  const user = c.get('user')
  if (!user) return c.json({ error: 'Sign in to continue.' }, 401)
  const body = await c.req.json().catch(() => null)
  const code = str(body?.code, 10).replace(/\D/g, '')
  if (code.length !== 6) return c.json({ error: 'Enter the six-digit code.' }, 400)
  const row = await c.env.DB.prepare(`SELECT id, code_hash, expires_at, used, attempts FROM email_codes WHERE email = ? AND purpose = 'verify' ORDER BY created_at DESC LIMIT 1`)
    .bind(user.email)
    .first<{ id: string; code_hash: string; expires_at: string; used: number; attempts: number }>()
  if (!row || row.used || row.expires_at < new Date().toISOString()) return c.json({ error: 'This code is not valid. Ask for a new one.' }, 400)
  if ((await hashCode(user.email, code)) !== row.code_hash) {
    await c.env.DB.prepare(`UPDATE email_codes SET attempts = attempts + 1 WHERE id = ?`).bind(row.id).run()
    return c.json({ error: 'That code is not correct.' }, 400)
  }
  await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE email_codes SET used = 1 WHERE id = ?`).bind(row.id),
    c.env.DB.prepare(`UPDATE users SET email_verified = 1 WHERE id = ?`).bind(user.id),
  ])
  await c.env.DB.prepare(`INSERT INTO notifications (id, user_id, kind, title, body, link, read, created_at) VALUES (?, ?, 'account', ?, ?, '/dashboard', 0, ?)`)
    .bind(`ntf-${crypto.randomUUID().slice(0, 12)}`, user.id, 'Email verified', 'Your email is verified. Offers and event news can now reach you.', new Date().toISOString())
    .run()
  return c.json({ ok: true })
})

identityRoutes.get('/providers', (c) => c.json({ google: Boolean(c.env.GOOGLE_CLIENT_ID && c.env.GOOGLE_CLIENT_SECRET), email_code: true, email_configured: mailConfigured(c.env) }))

/* --------------------------- passwordless account name ----------------------- */

identityRoutes.post('/code/name', async (c) => {
  const user = c.get('user')
  if (!user) return c.json({ error: 'Sign in to continue.' }, 401)
  const body = await c.req.json().catch(() => null)
  const name = str(body?.name, 80).trim()
  if (name.length < 2) return c.json({ error: 'Enter your name.' }, 400)
  await c.env.DB.prepare(`UPDATE users SET name = ? WHERE id = ?`).bind(name, user.id).run()
  return c.json({ ok: true, name })
})
