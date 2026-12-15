import type { Hono } from 'hono'
import type { AuthUser, Program } from '../shared/types'
import type { Env } from './db'
import { isLocalOrigin } from './mail'

export type App = Hono<{ Bindings: Env; Variables: { user: AuthUser | null } }>

export function str(value: unknown, max = 5000): string {
  return typeof value === 'string' ? value.slice(0, max) : ''
}

export function num(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number.parseFloat(String(value ?? ''))
  return Number.isFinite(parsed) ? parsed : fallback
}

export function intOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number.parseInt(String(value), 10)
  return Number.isFinite(parsed) ? parsed : null
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function totalSessions(program: Program) {
  return program.workout_blocks.reduce((total, block) => total + block.sessions.length, 0)
}

export async function hasProgramAccess(db: D1Database, user: AuthUser | null, program: Pick<Program, 'id' | 'premium'>) {
  if (!program.premium) return true
  if (!user) return false
  if (user.role === 'admin') return true
  const enrollment = await db.prepare(`SELECT id FROM enrollments WHERE user_id = ? AND program_id = ?`).bind(user.id, program.id).first()
  if (enrollment) return true
  const paid = await db.prepare(`SELECT id FROM payment_orders WHERE user_id = ? AND program_id = ? AND status = 'paid'`).bind(user.id, program.id).first()
  return Boolean(paid)
}

export async function getProgram(db: D1Database, slugOrId: string) {
  const row = await db
    .prepare(`SELECT doc FROM programs WHERE slug = ? OR id = ? LIMIT 1`)
    .bind(slugOrId, slugOrId)
    .first<{ doc: string }>()
  return row ? (JSON.parse(row.doc) as Program) : null
}

export function difficultyRank(value: string) {
  return value === 'Beginner' ? 0 : value === 'Intermediate' ? 1 : 2
}

export const DEMO_ACCOUNT_EMAILS = new Set(['admin@sthenos.dz', 'coach@sthenos.dz', 'athlete@sthenos.dz'])

export function isDemoAccount(email: string) {
  return DEMO_ACCOUNT_EMAILS.has(email.trim().toLowerCase())
}

export function demoAccountsEnabled(env: Env, requestUrl: string) {
  if (env.DEMO_ACCOUNTS_ENABLED === 'true') return true
  if (env.DEMO_ACCOUNTS_ENABLED === 'false') return false
  return isLocalOrigin(requestUrl)
}
