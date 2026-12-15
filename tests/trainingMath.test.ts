import { expect, test } from 'bun:test'
import { calculateSessionProgress, calculateStreakDays, computeMetricDelta, yearlySavingsPct } from '../src/app/lib/trainingMath'
import type { ProgressRecord } from '../src/shared/types'

test('calculateSessionProgress clamps between 0 and 100', () => {
  expect(calculateSessionProgress(0, 24)).toBe(0)
  expect(calculateSessionProgress(12, 24)).toBe(50)
  expect(calculateSessionProgress(30, 24)).toBe(100)
  expect(calculateSessionProgress(5, 0)).toBe(0)
})

test('calculateStreakDays counts consecutive check-in days', () => {
  expect(calculateStreakDays(['2026-12-15', '2026-12-14', '2026-12-13', '2026-12-10'], '2026-12-15')).toBe(3)
  expect(calculateStreakDays(['2026-12-14', '2026-12-13'], '2026-12-15')).toBe(2)
  expect(calculateStreakDays(['2026-12-12'], '2026-12-15')).toBe(0)
  expect(calculateStreakDays([], '2026-12-15')).toBe(0)
})

test('computeMetricDelta returns latest and overall gain', () => {
  const sample: ProgressRecord[] = [
    {
      id: '1',
      user_id: 'u-1',
      body_weight: 74,
      planche_level: 'Tuck',
      front_lever_level: 'Tuck',
      pullup_max: 10,
      dip_max: 16,
      muscleup_max: 2,
      weighted_pullup_max: 15,
      weighted_dip_max: 20,
      notes: '',
      record_date: '2026-10-01',
    },
    {
      id: '2',
      user_id: 'u-1',
      body_weight: 73.5,
      planche_level: 'Straddle',
      front_lever_level: 'Advanced Tuck',
      pullup_max: 16,
      dip_max: 22,
      muscleup_max: 5,
      weighted_pullup_max: 27.5,
      weighted_dip_max: 35,
      notes: '',
      record_date: '2026-12-15',
    },
  ]
  expect(computeMetricDelta(sample, 'pullup_max')).toEqual({ latest: 16, delta: 6 })
  expect(computeMetricDelta(sample, 'weighted_pullup_max')).toEqual({ latest: 27.5, delta: 12.5 })
})

test('yearlySavingsPct computes annual discount percentage', () => {
  expect(yearlySavingsPct(1500, 15000)).toBe(17)
  expect(yearlySavingsPct(0, 15000)).toBe(0)
})
