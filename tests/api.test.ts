import { expect, test } from 'bun:test'
import app from '../src/worker/index'
import { difficultyRank, isEmail, str, totalSessions } from '../src/worker/helpers'
import { programs } from '../src/shared/seed/programs'
import { exercises } from '../src/shared/seed/exercises'
import { exercisesMore } from '../src/shared/seed/exercises-more'
import { coachPlans } from '../src/shared/seed/content'
import { addMonths, daysBetween, viewOf } from '../src/worker/subscriptions'

test('unknown API routes return JSON, never HTML', async () => {
  const response = await app.request('https://example.test/api/missing')
  expect(response.status).toBe(404)
  expect((await response.json()).error).toBeString()
})

test('oversized API requests are rejected before the route', async () => {
  const response = await app.request('https://example.test/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: 'x'.repeat(80_000),
  })
  expect(response.status).toBe(413)
  expect((await response.json()).error).toBeString()
})

test('seed data is complete and shaped correctly', () => {
  expect(exercises.length + exercisesMore.length).toBeGreaterThanOrEqual(30)
  expect(programs.length).toBeGreaterThanOrEqual(10)
  const slugs = new Set([...exercises, ...exercisesMore].map((exercise) => exercise.slug))
  expect(slugs.size).toBe(exercises.length + exercisesMore.length)
  for (const exercise of [...exercises, ...exercisesMore]) {
    expect(exercise.cues.length).toBeGreaterThan(0)
    expect(exercise.mistakes.length).toBeGreaterThan(0)
    expect(exercise.progressions.length).toBeGreaterThan(0)
    expect(exercise.regressions.length).toBeGreaterThan(0)
  }
  for (const program of programs) {
    expect(program.workout_blocks.length).toBeGreaterThan(0)
    expect(totalSessions(program)).toBeGreaterThan(0)
    expect(program.premium ? program.price > 0 : program.price === 0).toBe(true)
  }
})

test('input helpers behave', () => {
  expect(isEmail('athlete@sthenos.dz')).toBe(true)
  expect(isEmail('not-an-email')).toBe(false)
  expect(str({ bad: true })).toBe('')
  expect(str('abcdef', 3)).toBe('abc')
  expect(difficultyRank('Beginner')).toBe(0)
  expect(difficultyRank('Advanced')).toBe(2)
})

test('coach plans carry the market prices and service limits', () => {
  expect(coachPlans.length).toBe(2)
  const coach = coachPlans.find((plan) => plan.id === 'coach')!
  const pro = coachPlans.find((plan) => plan.id === 'pro')!
  expect([coach.monthly_price, coach.yearly_price]).toEqual([1500, 15000])
  expect([pro.monthly_price, pro.yearly_price]).toEqual([3000, 30000])
  expect([coach.service_limit, pro.service_limit]).toEqual([3, 6])
  expect(pro.pro).toBe(true)
  expect(pro.features.length).toBeGreaterThan(0)
})

test('subscription periods add calendar months without skipping a short month', () => {
  expect(addMonths(new Date('2026-01-31T00:00:00.000Z'), 1).toISOString()).toBe('2026-02-28T00:00:00.000Z')
  expect(addMonths(new Date('2026-12-14T00:00:00.000Z'), 12).toISOString()).toBe('2027-12-14T00:00:00.000Z')
  expect(addMonths(new Date('2026-12-14T00:00:00.000Z'), 6).toISOString()).toBe('2027-06-14T00:00:00.000Z')
})

test('an expired subscription loses the Pro badge and placement but keeps its plan history', () => {
  const pro = coachPlans.find((plan) => plan.id === 'pro')!
  const base = {
    id: 'sub-test',
    coach_id: 'coach-test',
    plan_id: 'pro' as const,
    period: 'yearly' as const,
    amount: 30000,
    currency: 'DZD',
    payment_method: 'ccp' as const,
    receipt_url: '',
    admin_notes: '',
    created_at: new Date().toISOString(),
  }
  const active = viewOf({ ...base, status: 'active', started_at: new Date().toISOString(), expires_at: new Date(Date.now() + 5 * 86_400_000).toISOString(), founding: 1 }, pro, true)!
  expect(active.is_active).toBe(true)
  expect(active.pro).toBe(true)
  expect(active.founding).toBe(true)
  expect(active.days_left).toBe(5)
  expect(active.service_limit).toBe(6)

  const expired = viewOf({ ...base, status: 'expired', started_at: '2026-01-01T00:00:00.000Z', expires_at: '2026-06-01T00:00:00.000Z', founding: 1 }, pro, true)!
  expect(expired.is_active).toBe(false)
  expect(expired.pro).toBe(false)
  expect(expired.founding).toBe(false)
  expect(expired.days_left).toBe(0)
  expect(expired.service_limit).toBe(3)
})

test('days left is clamped and never negative', () => {
  expect(daysBetween('2020-01-01T00:00:00.000Z')).toBe(0)
  expect(daysBetween('')).toBe(0)
})
