import type { Env } from './db'

export type MailKind = 'code' | 'verify' | 'welcome' | 'offer' | 'event' | 'announcement'

export type MailInput = {
  to: string
  subject: string
  text: string
  kind: MailKind
}

export type MailResult = { status: 'sent' | 'skipped' | 'failed'; error?: string }

const FROM = 'STHENOS <no-reply@sthenos.dz>'

export function mailConfigured(env: Env) {
  return Boolean(env.RESEND_API_KEY)
}

export function isLocalOrigin(url: string) {
  const host = new URL(url).hostname
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]'
}

function fromAddress(env: Env) {
  return env.MAIL_FROM?.trim() || FROM
}

/** Sends one email through Resend and always writes a row to the outbox log. */
export async function deliverEmail(env: Env, db: D1Database, input: MailInput): Promise<MailResult> {
  let result: MailResult
  if (!env.RESEND_API_KEY) {
    result = { status: 'skipped', error: 'No email key is set (RESEND_API_KEY).' }
  } else {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress(env),
          to: [input.to],
          subject: input.subject,
          text: input.text,
        }),
        signal: AbortSignal.timeout(8000),
      })
      if (response.ok) {
        result = { status: 'sent' }
      } else {
        const detail = (await response.text().catch(() => '')).slice(0, 300)
        result = { status: 'failed', error: detail || `Provider returned ${response.status}.` }
      }
    } catch (error) {
      result = { status: 'failed', error: error instanceof Error ? error.message.slice(0, 300) : 'Network error.' }
    }
  }
  await db
    .prepare(`INSERT INTO email_outbox (id, to_email, subject, body, kind, status, error, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(`mail-${crypto.randomUUID().slice(0, 12)}`, input.to, input.subject, input.text.slice(0, 4000), input.kind, result.status, result.error ?? '', new Date().toISOString())
    .run()
    .catch(() => null)
  return result
}

export function makeCode() {
  const value = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000
  return String(value).padStart(6, '0')
}

export async function hashCode(email: string, code: string) {
  const data = new TextEncoder().encode(`${email}:${code}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Creates a one-time code, stores its hash and emails the code. */
export async function issueCode(env: Env, db: D1Database, email: string, purpose: 'login' | 'verify') {
  const code = makeCode()
  const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString()
  await db.prepare(`DELETE FROM email_codes WHERE email = ? AND purpose = ?`).bind(email, purpose).run()
  await db
    .prepare(`INSERT INTO email_codes (id, email, code_hash, purpose, expires_at, used, attempts, created_at) VALUES (?, ?, ?, ?, ?, 0, 0, ?)`)
    .bind(`code-${crypto.randomUUID().slice(0, 12)}`, email, await hashCode(email, code), purpose, expires, new Date().toISOString())
    .run()
  const subject = purpose === 'verify' ? 'Your STHENOS verification code' : 'Your STHENOS sign-in code'
  const text = [
    `Your STHENOS code is ${code}.`,
    '',
    'It works once and expires in 10 minutes.',
    'If you did not ask for this, ignore this email.',
    '',
    'STHENOS · Sétif, Algeria',
  ].join('\n')
  const delivery = await deliverEmail(env, db, { to: email, subject, text, kind: purpose === 'verify' ? 'verify' : 'code' })
  return { code, delivery }
}

export async function notifyUser(db: D1Database, userId: string, kind: string, title: string, body: string, link = '') {
  await db
    .prepare(`INSERT INTO notifications (id, user_id, kind, title, body, link, read, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)`)
    .bind(`ntf-${crypto.randomUUID().slice(0, 12)}`, userId, kind, title.slice(0, 120), body.slice(0, 1000), link.slice(0, 300), new Date().toISOString())
    .run()
}

export async function notifyAll(db: D1Database, userIds: string[], kind: string, title: string, body: string, link = '') {
  const rows = userIds.map((id) => ['ntf-' + crypto.randomUUID().slice(0, 12), id, kind, title.slice(0, 120), body.slice(0, 1000), link.slice(0, 300), new Date().toISOString()])
  for (let index = 0; index < rows.length; index += 40) {
    const chunk = rows.slice(index, index + 40)
    await db.batch(chunk.map((row) => db.prepare(`INSERT INTO notifications (id, user_id, kind, title, body, link, read, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)`).bind(...row)))
  }
}
