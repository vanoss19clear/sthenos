import type { CoachPlan, CoachSubscription, CoachSubscriptionView } from '../shared/types'

export const FOUNDING_LIMIT = 20
export const BASE_SERVICE_LIMIT = 3
const DAY_MS = 86_400_000

export function addMonths(date: Date, months: number) {
  const next = new Date(date.getTime())
  const day = next.getUTCDate()
  next.setUTCDate(1)
  next.setUTCMonth(next.getUTCMonth() + months)
  const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate()
  next.setUTCDate(Math.min(day, lastDay))
  return next
}

export function daysBetween(expiresAt: string) {
  if (!expiresAt) return 0
  const diff = new Date(expiresAt).getTime() - Date.now()
  if (!Number.isFinite(diff)) return 0
  return Math.max(0, Math.ceil(diff / DAY_MS))
}

/** Marks active subscriptions past their expiry date as expired. */
export async function expireDue(db: D1Database) {
  await db
    .prepare(`UPDATE coach_subscriptions SET status = 'expired' WHERE status = 'active' AND expires_at != '' AND expires_at <= ?`)
    .bind(new Date().toISOString())
    .run()
}

export async function getPlans(db: D1Database): Promise<CoachPlan[]> {
  const rows = await db.prepare(`SELECT doc FROM coach_plans ORDER BY json_extract(doc, '$.monthly_price') ASC`).all<{ doc: string }>()
  return rows.results.map((row) => JSON.parse(row.doc) as CoachPlan)
}

export function planOf(plans: CoachPlan[], id: string) {
  return plans.find((plan) => plan.id === id) ?? null
}

export function viewOf(subscription: CoachSubscription | null, plan: CoachPlan | null, hasFounding = false): CoachSubscriptionView | null {
  if (!subscription || !plan) return null
  const isActive = subscription.status === 'active' && new Date(subscription.expires_at).getTime() > Date.now()
  return {
    // Receipts are large and private. Only the admin screen and the coach's own
    // pending payment need them.
    subscription: { ...subscription, receipt_url: '', admin_notes: '' },
    plan,
    is_active: isActive,
    pro: isActive && plan.pro,
    founding: isActive && (Boolean(subscription.founding) || hasFounding),
    days_left: isActive ? daysBetween(subscription.expires_at) : 0,
    service_limit: isActive ? plan.service_limit : BASE_SERVICE_LIMIT,
  }
}

export async function subscriptionsForCoach(db: D1Database, coachId: string) {
  const [plans, rows] = await Promise.all([
    getPlans(db),
    db.prepare(`SELECT * FROM coach_subscriptions WHERE coach_id = ? ORDER BY created_at DESC`).bind(coachId).all<CoachSubscription>(),
  ])
  return { plans, subscriptions: rows.results, planOf }
}

export async function activeFor(db: D1Database, coachId: string): Promise<CoachSubscriptionView | null> {
  await expireDue(db)
  const row = await db
    .prepare(`SELECT * FROM coach_subscriptions WHERE coach_id = ? AND status = 'active' AND expires_at > ? ORDER BY expires_at DESC LIMIT 1`)
    .bind(coachId, new Date().toISOString())
    .first<CoachSubscription>()
  if (!row) return null
  const plans = await getPlans(db)
  const founded = await db.prepare(`SELECT id FROM coach_subscriptions WHERE coach_id = ? AND founding = 1 LIMIT 1`).bind(coachId).first()
  return viewOf(row, planOf(plans, row.plan_id), Boolean(founded))
}

export async function pendingFor(db: D1Database, coachId: string) {
  return db.prepare(`SELECT * FROM coach_subscriptions WHERE coach_id = ? AND status = 'pending' ORDER BY created_at DESC LIMIT 1`).bind(coachId).first<CoachSubscription>()
}

/** Active subscriptions for every coach, keyed by coach id. */
export async function activeMap(db: D1Database) {
  await expireDue(db)
  const [plans, rows, founded] = await Promise.all([
    getPlans(db),
    db.prepare(`SELECT * FROM coach_subscriptions WHERE status = 'active' AND expires_at > ?`).bind(new Date().toISOString()).all<CoachSubscription>(),
    db.prepare(`SELECT DISTINCT coach_id FROM coach_subscriptions WHERE founding = 1`).all<{ coach_id: string }>(),
  ])
  const founding = new Set(founded.results.map((row) => row.coach_id))
  const map = new Map<string, CoachSubscriptionView>()
  for (const row of rows.results) {
    const view = viewOf(row, planOf(plans, row.plan_id), founding.has(row.coach_id))
    if (!view) continue
    const current = map.get(row.coach_id)
    if (!current || current.subscription.expires_at < row.expires_at) map.set(row.coach_id, view)
  }
  return map
}

export async function viewCounts(db: D1Database) {
  const rows = await db.prepare(`SELECT coach_id, count(*) AS n FROM coach_views GROUP BY coach_id`).all<{ coach_id: string; n: number }>()
  return new Map(rows.results.map((row) => [row.coach_id, row.n]))
}

export async function foundingUsed(db: D1Database) {
  const row = await db
    .prepare(`SELECT count(DISTINCT coach_id) AS n FROM coach_subscriptions WHERE founding = 1 AND status IN ('pending', 'active', 'expired')`)
    .first<{ n: number }>()
  return row?.n ?? 0
}

/** Extra services are hidden when a Pro subscription lapses. */
export function visibleServices<T>(services: T[], limit: number) {
  return services.slice(0, limit)
}
