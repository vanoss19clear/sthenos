import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import type { Program } from '../../shared/types'
import { ProgramCard } from '../components/cards'
import { Button, Container, EmptyState, ErrorPanel, Input, PageHead, Select, SkeletonCards } from '../components/ui'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

const difficulties = ['Beginner', 'Intermediate', 'Advanced']
const categories = ['Beginner', 'Strength', 'Skills', 'Conditioning']

export function Programs() {
  const { t } = useI18n()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const difficulty = params.get('difficulty') ?? ''
  const category = params.get('category') ?? ''
  const access = params.get('access') ?? ''
  const sort = params.get('sort') ?? 'featured'

  useSeo({
    title: t('programs.title'),
    description: 'Calisthenics programs for every level: first pull-up, handstand, front lever, planche and streetlifting. Free and premium, prices in DZD.',
    path: '/programs',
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
  if (access) search.set('access', access)
  if (sort) search.set('sort', sort)

  const { data, loading, error, reload } = useApi<{ programs: Program[]; total: number }>(`/programs?${search.toString()}`, [search.toString()])

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  const activeFilters = [difficulty, category, access].filter(Boolean).length

  return (
    <>
      <PageHead dark eyebrow={`01 / ${t('nav.programs')}`} title={t('programs.title')} lead={t('programs.lead')}>
        <p className="label">
          {data ? `${data.total} ${t('programs.resultCount')}` : '—'}
        </p>
      </PageHead>

      <Container className="py-8 sm:py-12">
        <div className="flex flex-col gap-4 border-b border-line pb-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <Input
                type="search"
                inputMode="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('common.searchPlaceholder')}
                aria-label={t('common.search')}
                className="ps-9 pe-11"
              />
              {query ? (
                <button type="button" onClick={() => setQuery('')} className="absolute end-0.5 top-1/2 grid min-h-[44px] min-w-[44px] -translate-y-1/2 place-items-center text-faint hover:text-ink" aria-label={t('common.cancel')}>
                  <X className="size-4" />
                </button>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="hidden size-4 shrink-0 text-faint sm:block" />
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                <div className="sm:w-40">
                  <Select value={difficulty} onChange={(event) => update('difficulty', event.target.value)} aria-label={t('common.difficulty')}>
                    <option value="">{t('common.all')} — {t('common.difficulty')}</option>
                    {difficulties.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </Select>
                </div>
                <div className="sm:w-40">
                  <Select value={category} onChange={(event) => update('category', event.target.value)} aria-label={t('common.category')}>
                    <option value="">{t('common.all')} — {t('common.category')}</option>
                    {categories.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </Select>
                </div>
                <div className="col-span-2 sm:w-44">
                  <Select value={sort} onChange={(event) => update('sort', event.target.value)} aria-label={t('programs.sort')}>
                    <option value="featured">{t('programs.sortFeatured')}</option>
                    <option value="price-low">{t('programs.sortPriceLow')}</option>
                    <option value="price-high">{t('programs.sortPriceHigh')}</option>
                    <option value="difficulty">{t('programs.sortDifficulty')}</option>
                  </Select>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { value: '', label: t('common.all') },
              { value: 'free', label: t('programs.freeOnly') },
              { value: 'premium', label: t('programs.premiumOnly') },
            ].map((item) => (
              <button
                key={item.value || 'all'}
                type="button"
                onClick={() => update('access', item.value)}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 md:min-h-0 ${access === item.value ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}
              >
                {item.label}
              </button>
            ))}
            {activeFilters > 0 ? (
              <Button variant="ghost" size="sm" onClick={() => setParams(new URLSearchParams())} className="ms-auto">
                {t('common.clearFilters')} <X className="size-3.5" />
              </Button>
            ) : null}
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <SkeletonCards count={6} />
          ) : error ? (
            <ErrorPanel message={error.message} onRetry={reload} retryLabel={t('common.retry')} />
          ) : data && data.programs.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.programs.map((program, index) => (
                <ProgramCard key={program.id} program={program} index={index} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={t('common.noResults')}
              body={t('programs.noMatch')}
              action={
                <Button variant="outline" onClick={() => setParams(new URLSearchParams())}>
                  {t('common.clearFilters')}
                </Button>
              }
            />
          )}
        </div>

        <div className="mt-14 flex flex-col gap-4 rounded-2xl border border-line bg-paper p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="label">{t('programs.paymentsTitle')}</p>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-steel">{t('programs.paymentsBody')}</p>
          </div>
          <div className="flex items-center gap-3 text-[12px] font-medium text-steel">
            <span>CCP</span>
            <span aria-hidden>·</span>
            <span>BaridiMob</span>
            <span aria-hidden>·</span>
            <span>Chargily</span>
          </div>
        </div>
      </Container>
    </>
  )
}
