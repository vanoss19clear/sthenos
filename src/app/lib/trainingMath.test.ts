import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateSessionProgress, calculateStreakDays, computeMetricDelta, yearlySavingsPct } from './trainingMath'
import type { ProgressRecord } from '../../shared/types'

test('calculateSessionProgress clamps between 0 and 100', () => {
  assert.equal(calculateSessionProgress(0, 24), 0)
  assert.equal(calculateSessionProgress(12, 24), 50)
  assert.equal(calculateSessionProgress(30, 24), 100)
  assert.equal(calculateSessionProgress(5, 0), 0)
})

test('calculateStreakDays counts consecutive check-in days', () => {
  assert.equal(calculateStreakDays(['2026-12-15', '2026-12-14', '2026-12-13', '2026-12-10'], '2026-12-15'), 3)
  assert.equal(calculateStreakDays(['2026-12-14', '2026-12-13'], '2026-12-15'), 2)
  assert.equal(calculateStreakDays(['2026-12-12'], '2026-12-15'), 0)
  assert.equal(calculateStreakDays([], '2026-12-15'), 0)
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
  assert.deepEqual(computeMetricDelta(sample, 'pullup_max'), { latest: 16, delta: 6 })
  assert.deepEqual(computeMetricDelta(sample, 'weighted_pullup_max'), { latest: 27.5, delta: 12.5 })
})

test('yearlySavingsPct computes annual discount percentage', () => {
  assert.equal(yearlySavingsPct(1500, 15000), 17)
  assert.equal(yearlySavingsPct(0, 15000), 0)
})
