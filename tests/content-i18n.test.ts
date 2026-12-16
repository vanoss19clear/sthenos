import { expect, test } from 'bun:test'
import { exercises } from '../src/shared/seed/exercises'
import { exercisesMore } from '../src/shared/seed/exercises-more'
import { programs } from '../src/shared/seed/programs'
import { exerciseNames, programNames } from '../src/app/lib/content-i18n'

test('every exercise id has FR and AR names', () => {
  for (const exercise of [...exercises, ...exercisesMore]) {
    const entry = exerciseNames[exercise.id]
    expect(entry).toBeDefined()
    expect(entry?.fr.length).toBeGreaterThan(0)
    expect(entry?.ar.length).toBeGreaterThan(0)
  }
})

test('every program id has FR and AR names', () => {
  for (const program of programs) {
    const entry = programNames[program.id]
    expect(entry).toBeDefined()
    expect(entry?.fr.length).toBeGreaterThan(0)
    expect(entry?.ar.length).toBeGreaterThan(0)
  }
})
