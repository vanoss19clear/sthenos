import type { Context, Next } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import type { AuthUser, Role } from '../shared/types'

export const SESSION_COOKIE = 'sthenos_session'
const ITERATIONS = 100_000
const SESSION_DAYS = 30

type AnyContext = Context<any, any, any>

function dbOf(c: AnyContext) {
  return c.env.DB as D1Database
}

function toBase64(bytes: Uint8Array) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function fromBase64(value: string) {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function derive(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' }, key, 256)
  return new Uint8Array(bits)
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await derive(password, salt, ITERATIONS)
  return `pbkdf2$${ITERATIONS}$${toBase64(salt)}$${toBase64(hash)}`
}

export async function verifyPassword(password: string, stored: string) {
  const parts = stored.split('$')
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false
  const iterations = Number(parts[1])
  if (!Number.isFinite(iterations)) return false
  const salt = fromBase64(parts[2])
  const expected = fromBase64(parts[3])
  const actual = await derive(password, salt, iterations)
  if (actual.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < actual.length; i += 1) diff |= actual[i] ^ expected[i]
  return diff === 0
}

export function randomToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function createSession(c: AnyContext, userId: string) {
  const token = randomToken()
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
  await dbOf(c).prepare(`INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)`).bind(token, userId, expires.toISOString()).run()
  const secure = new URL(c.req.url).protocol === 'https:'
  const requestOrigin = c.req.header('origin')
  const workerOrigin = new URL(c.req.url).origin
  const crossOrigin = Boolean(requestOrigin && requestOrigin !== workerOrigin)
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: crossOrigin ? 'None' : 'Lax',
    secure: crossOrigin ? true : secure,
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  })
  return token
}

export async function clearSession(c: AnyContext) {
  const token = getCookie(c, SESSION_COOKIE)
  if (token) await dbOf(c).prepare(`DELETE FROM sessions WHERE token = ?`).bind(token).run()
  const requestOrigin = c.req.header('origin')
  const workerOrigin = new URL(c.req.url).origin
  const crossOrigin = Boolean(requestOrigin && requestOrigin !== workerOrigin)
  deleteCookie(c, SESSION_COOKIE, {
    path: '/',
    sameSite: crossOrigin ? 'None' : 'Lax',
    secure: crossOrigin ? true : new URL(c.req.url).protocol === 'https:',
  })
}

export async function loadUser(c: AnyContext): Promise<AuthUser | null> {
  let token = getCookie(c, SESSION_COOKIE)
  if (!token) {
    const header = c.req.header('authorization') ?? ''
    if (header.toLowerCase().startsWith('bearer ')) token = header.slice(7).trim()
  }
  if (!token) return null
  const row = await dbOf(c)
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, u.created_at, u.email_verified,
              (SELECT c.id FROM coaches c WHERE json_extract(c.doc, '$.user_id') = u.id LIMIT 1) AS coach_id,
              (SELECT json_extract(c.doc, '$.verified') FROM coaches c WHERE json_extract(c.doc, '$.user_id') = u.id LIMIT 1) AS coach_status
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ? AND s.expires_at > ?`,
    )
    .bind(token, new Date().toISOString())
    .first<{ id: string; email: string; name: string; role: Role; created_at: string; email_verified: number; coach_id: string | null; coach_status: string | null }>()
  if (!row) return null
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    created_at: row.created_at,
    email_verified: Boolean(row.email_verified),
    coach_id: row.coach_id,
    coach_status: (row.coach_status as AuthUser['coach_status']) ?? null,
  }
}

export const authContext = async (c: AnyContext, next: Next) => {
  c.set('user', await loadUser(c))
  await next()
}

export function requireAuth(...roles: Role[]) {
  return async (c: AnyContext, next: Next) => {
    const user = (c.get('user') as AuthUser | null) ?? (await loadUser(c))
    if (!user) return c.json({ error: 'Sign in to continue.', code: 'unauthorized' }, 401)
    if (roles.length > 0 && !roles.includes(user.role)) return c.json({ error: 'You do not have access to this area.', code: 'forbidden' }, 403)
    c.set('user', user)
    await next()
  }
}

export function currentUser(c: AnyContext): AuthUser {
  const user = c.get('user') as AuthUser | null
  if (!user) throw new Error('User missing after auth guard')
  return user
}
