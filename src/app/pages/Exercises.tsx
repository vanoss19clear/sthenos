import { ArrowLeft, ArrowUpRight, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import type { Exercise } from '../../shared/types'
import { ExerciseCard } from '../components/cards'
import { Badge, Button, Container, DifficultyBadge, EmptyState, ErrorPanel, Input, PageHead, RouteSkeleton, Select, SkeletonCards } from '../components/ui'
import { useApi } from '../lib/useApi'
import { contentCategory, contentDifficulty, contentMuscle, contentName } from '../lib/content-i18n'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

const categories = ['Push', 'Pull', 'Core', 'Statics', 'Handstand', 'Legs', 'Mobility']
const difficulties = ['Beginner', 'Intermediate', 'Advanced']

export function ExerciseLibrary() {
  const { t, locale } = useI18n()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const difficulty = params.get('difficulty') ?? ''
  const category = params.get('category') ?? ''
  const muscle = params.get('muscle') ?? ''

  useSeo({
    title: t('exercise.title'),
    description: 'A calisthenics exercise library with technique cues, common mistakes, progressions and regressions. Push, pull, core, statics, handstand and mobility.',
    path: '/exercises',
  })

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const next = new URLSearchParams(params)
      if (query) next.set('q', query)
      else next.delete('q')
      if (next.toString() !== params.toString()) setParams(next, { replace: true })
    }, 250)
    return () => window.clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  const search = new URLSearchParams()
  if (params.get('q')) search.set('q', params.get('q')!)
  if (difficulty) search.set('difficulty', difficulty)
  if (category) search.set('category', category)
  if (muscle) search.set('muscle', muscle)

  const { data, loading, error, reload } = useApi<{ exercises: Exercise[]; total: number; muscles: string[] }>(`/exercises?${search.toString()}`, [search.toString()])

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  return (
    <>
      <PageHead dark eyebrow={t('nav.exercises')} title={t('exercise.title')} lead={t('exercise.lead')}>
        <p className="label">
          {data ? `${data.total} ${t('exercise.count')}` : '—'}
        </p>
      </PageHead>
      <Container className="py-8 sm:py-12">
        <div className="flex flex-col gap-4 border-b border-line pb-6">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <Input type="search" inputMode="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('exercises.searchPlaceholder')} aria-label={t('common.search')} className="ps-9 pe-11" />
            {query ? (
              <button type="button" onClick={() => setQuery('')} className="absolute end-0.5 top-1/2 grid min-h-[44px] min-w-[44px] -translate-y-1/2 place-items-center text-faint hover:text-ink" aria-label={t('common.cancel')}>
                <X className="size-4" />
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => update('category', '')}
              className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 md:min-h-0 ${!category ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}
            >
              {t('common.all')}
            </button>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => update('category', category === item ? '' : item)}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 md:min-h-0 ${category === item ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}
              >
                {contentCategory(item, locale)}
              </button>
            ))}
            <div className="ms-auto flex w-full flex-wrap gap-2 sm:w-auto">
              <div className="min-w-0 flex-1 sm:w-40 sm:flex-none">
                <Select value={difficulty} onChange={(event) => update('difficulty', event.target.value)} aria-label={t('common.difficulty')}>
                  <option value="">{t('common.difficulty')}</option>
                  {difficulties.map((item) => (
                    <option key={item} value={item}>{contentDifficulty(item as any, locale)}</option>
                  ))}
                </Select>
              </div>
              <div className="min-w-0 flex-1 sm:w-40 sm:flex-none">
                <Select value={muscle} onChange={(event) => update('muscle', event.target.value)} aria-label={t('common.muscle')}>
                  <option value="">{t('common.muscle')}</option>
                  {(data?.muscles ?? []).map((item) => (
                    <option key={item} value={item}>{contentMuscle(item, locale)}</option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <SkeletonCards count={9} />
          ) : error ? (
            <ErrorPanel message={error.message} onRetry={reload} />
          ) : data && data.exercises.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.exercises.map((exercise, index) => (
                <ExerciseCard key={exercise.id} exercise={exercise} index={index} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={t('common.noResults')}
              body="No exercise matches this search. Try a movement name, a muscle or another category."
              action={
                <Button variant="outline" onClick={() => setParams(new URLSearchParams())}>
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      </Container>
    </>
  )
}

export function ExerciseDetail() {
  const { slug = '' } = useParams()
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ exercise: Exercise; related: Exercise[] }>(`/exercises/${slug}`)

  useSeo({
    title: data?.exercise ? contentName('exercise', data.exercise, locale) : 'Exercise',
    description: data?.exercise.description.slice(0, 155) ?? 'Calisthenics technique, cues and progressions.',
    path: `/exercises/${slug}`,
  })

  if (loading) {
    return <RouteSkeleton />
  }
  if (error || !data) {
    return (
      <Container className="pt-28">
        <ErrorPanel message={error?.message ?? 'Exercise not found.'} onRetry={reload} />
      </Container>
    )
  }

  const { exercise, related } = data
  const lists = [
    { title: t('exercise.cues'), items: exercise.cues, numbered: true },
    { title: t('exercise.mistakes'), items: exercise.mistakes, numbered: false },
  ]

  return (
    <>
      <div className="border-b border-line bg-paper pb-10 pt-24 sm:pb-14 sm:pt-32">
        <Container>
          <Link to="/exercises" className="inline-flex items-center gap-1 text-[12px] text-steel hover:text-ink">
            <ArrowLeft className="size-3.5 rtl:rotate-180" /> {t('exercise.title')}
          </Link>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_0.9fr] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">{contentCategory(exercise.category, locale)}</Badge>
                <DifficultyBadge level={exercise.difficulty} />
              </div>
              <h1 className="font-display mt-4 text-[clamp(38px,6vw,72px)]">{contentName('exercise', exercise, locale)}</h1>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-steel sm:text-[16px]">{exercise.description}</p>
              <div className="mt-6 flex flex-wrap gap-2 text-[12px] text-steel">
                {exercise.target_muscles.map((m) => contentMuscle(m, locale)).join(' · ')}
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-bone p-5">
              <p className="label">{t('common.equipment')}</p>
              <p className="mt-2 text-[14px]">{exercise.tags.join(' · ')}</p>
              {exercise.video_url ? (
                <a href={exercise.video_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-ember hover:underline">
                  {t('exercise.watch')} <ArrowUpRight className="size-3.5" />
                </a>
              ) : null}
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2">
          {lists.map((list) => (
            <section key={list.title} className="rounded-2xl border border-line bg-paper p-6">
              <h2 className="font-display text-[26px]">{list.title}</h2>
              <ol className={`mt-5 space-y-3 ${list.numbered ? 'list-none' : ''}`}>
                {list.items.map((item, index) => (
                  <li key={item} className="flex gap-3 text-[13.5px] leading-relaxed">
                    <span className={`mt-0.5 shrink-0 ${list.numbered ? 'label text-ember' : 'text-ember'}`}>{list.numbered ? String(index + 1).padStart(2, '0') : '—'}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {[
            { title: t('exercise.progressions'), items: exercise.progressions, tone: 'border-moss/25' },
            { title: t('exercise.regressions'), items: exercise.regressions, tone: 'border-line' },
          ].map((group) => (
            <section key={group.title} className={`rounded-2xl border bg-paper p-6 ${group.tone}`}>
              <h2 className="font-display text-[22px]">{group.title}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li key={item}>
                    <Link to={`/exercises?q=${encodeURIComponent(item)}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-bone px-3 py-1 text-[12px] text-steel transition-colors hover:border-ink hover:text-ink">
                      {item} <ArrowUpRight className="size-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {related.length > 0 ? (
          <div className="mt-16">
            <h2 className="font-display border-b border-line pb-4 text-[28px]">{t('exercise.related')}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, index) => (
                <ExerciseCard key={item.id} exercise={item} index={index} />
              ))}
            </div>
          </div>
        ) : null}
      </Container>
    </>
  )
}
