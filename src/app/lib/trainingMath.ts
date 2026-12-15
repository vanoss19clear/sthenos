import type { ProgressRecord } from '../../shared/types'

export function calculateSessionProgress(completedSessions: number, totalSessionsCount: number): number {
  if (totalSessionsCount <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((completedSessions / totalSessionsCount) * 100)))
}

export function calculateStreakDays(checkIns: string[], referenceDate = new Date().toISOString().slice(0, 10)): number {
  if (!checkIns.length) return 0
  const uniqueDesc = Array.from(new Set(checkIns)).sort((a, b) => b.localeCompare(a))
  let streak = 0
  let cursor = new Date(`${referenceDate}T00:00:00Z`)

  // Allow active streak if user checked in today or yesterday
  const latest = uniqueDesc[0]
  const diffFromRef = Math.round((cursor.getTime() - new Date(`${latest}T00:00:00Z`).getTime()) / 86_400_000)
  if (diffFromRef > 1) return 0
  cursor = new Date(`${latest}T00:00:00Z`)

  const set = new Set(uniqueDesc)
  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak += 1
    cursor = new Date(cursor.getTime() - 86_400_000)
  }
  return streak
}

export function computeMetricDelta(
  records: ProgressRecord[],
  key: 'pullup_max' | 'dip_max' | 'muscleup_max' | 'weighted_pullup_max' | 'weighted_dip_max' | 'body_weight',
): { latest: number | null; delta: number | null } {
  const values = records
    .slice()
    .sort((a, b) => a.record_date.localeCompare(b.record_date))
    .map((r) => r[key])
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v))

  if (values.length === 0) return { latest: null, delta: null }
  const latest = values[values.length - 1]
  const previous = values.length > 1 ? values[0] : null
  return {
    latest,
    delta: previous === null ? null : Number((latest - previous).toFixed(1)),
  }
}

export function yearlySavingsPct(monthlyPrice: number, yearlyPrice: number): number {
  if (monthlyPrice <= 0 || yearlyPrice <= 0) return 0
  const fullYear = monthlyPrice * 12
  if (yearlyPrice >= fullYear) return 0
  return Math.round(((fullYear - yearlyPrice) / fullYear) * 100)
}
