import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import type { Exercise, Program } from '../../../shared/types'
import { useApi } from '../../lib/useApi'
import { useI18n } from '../../lib/i18n'
import { contentCategory, contentMuscle, contentName } from '../../lib/content-i18n'
import { MobileHeader } from './MobileHeader'

export function MobileExplore() {
  const { t, locale } = useI18n()
  const [segment, setSegment] = useState<'programs' | 'exercises'>('programs')
  const [query, setQuery] = useState('')
  const programsApi = useApi<{ programs: Program[] }>('/programs')
  const exercisesApi = useApi<{ exercises: Exercise[] }>('/exercises')

  const programs = programsApi.data?.programs ?? []
  const exercises = exercisesApi.data?.exercises ?? []

  const filteredPrograms = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return programs
    return programs.filter((p) =>
      [p.title, p.subtitle, p.category, ...p.tags].join(' ').toLowerCase().includes(q),
    )
  }, [programs, query])

  const filteredExercises = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return exercises
    return exercises.filter((e) =>
      [e.name, e.category, ...e.target_muscles, ...e.tags].join(' ').toLowerCase().includes(q),
    )
  }, [exercises, query])

  const goals = [
    { label: t('home.handstand'), to: '/programs?category=Skills' },
    { label: t('home.planche'), to: '/programs?category=Skills' },
    { label: t('home.frontLever'), to: '/programs?category=Skills' },
    { label: t('common.free'), to: '/programs?free=1' },
  ]

  return (
    <div className="min-h-screen bg-[#0A0908] text-bone md:hidden">
      <MobileHeader />
      <div className="px-5 pt-2 pb-4">
        <h1 className="font-display text-[30px] uppercase leading-none tracking-tight">{t('nav.explore')}</h1>
        <p className="mt-2 text-[13px] text-bone/60">{t('programs.lead')}</p>
      </div>

      <div className="px-5 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-bone/40" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('common.searchPlaceholder')}
            aria-label={t('common.search')}
            className="w-full rounded-full border border-white/12 bg-white/5 py-3 ps-10 pe-10 text-[14px] text-bone placeholder:text-bone/40 focus:border-ember focus:outline-none"
          />
          {query ? (
            <button type="button" onClick={() => setQuery('')} className="absolute end-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center text-bone/50" aria-label={t('common.cancel')}>
              <X className="size-4" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="px-5 pb-3">
        <div className="flex gap-2 rounded-full bg-white/5 p-1">
          {(['programs', 'exercises'] as const).map((seg) => (
            <button
              key={seg}
              type="button"
              onClick={() => setSegment(seg)}
              className={`flex-1 rounded-full py-2 text-[13px] font-medium transition-colors ${segment === seg ? 'bg-[#D2502A] text-white' : 'text-bone/70'}`}
              aria-pressed={segment === seg}
            >
              {seg === 'programs' ? t('nav.programs') : t('nav.exercises')}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pb-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {goals.map((goal) => (
            <Link key={goal.label} to={goal.to} className="shrink-0 rounded-full border border-white/12 bg-white/5 px-4 py-2 text-[12px] text-bone/80">
              {goal.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="px-5 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
        {segment === 'programs' ? (
          <div className="space-y-3">
            {filteredPrograms.map((program, index) => (
              <div key={program.id} className="overflow-hidden rounded-2xl border border-white/8 bg-[#14120F]">
                <div className="flex gap-3 p-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[12px]">
                    <img src={program.image_url || ['/images/sthenos/prog_handstand.jpg','/images/sthenos/prog_muscle_up.jpg','/images/sthenos/prog_core_rings.jpg'][index % 3]} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-bold">{contentName('program', program, locale)}</p>
                    <span className="text-[11px] text-bone/50">{contentCategory(program.category, locale)}</span>
                <p className="mt-1 text-[12px] text-bone/60">{program.subtitle}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[11px] text-bone/50">{program.workout_blocks.reduce((n, b) => n + b.sessions.length, 0)} {t('common.sessions')}</span>
                  <Link to={`/programs/${program.slug}`} className="rounded-full bg-[#D2502A] px-4 py-1.5 text-[12px] font-medium text-white">
                    {t('common.viewProgram')}
                  </Link>
                </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredPrograms.length === 0 ? (
              <div className="rounded-2xl border border-white/8 bg-[#14120F] p-6 text-center text-[13px] text-bone/50">{t('common.noResults')}</div>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredExercises.map((exercise) => (
              <Link key={exercise.id} to={`/exercises/${exercise.slug}`} className="rounded-2xl border border-white/8 bg-[#14120F] p-3">
                <p className="text-[13px] font-bold">{contentName('exercise', exercise, locale)}</p>
                <p className="mt-1 text-[11px] text-bone/50">{contentCategory(exercise.category, locale)}</p>
                <p className="mt-2 text-[10px] text-bone/40">{exercise.target_muscles.slice(0, 2).map((m) => contentMuscle(m, locale)).join(' · ')}</p>
              </Link>
            ))}
            {filteredExercises.length === 0 ? (
              <div className="col-span-2 rounded-2xl border border-white/8 bg-[#14120F] p-6 text-center text-[13px] text-bone/50">{t('common.noResults')}</div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
