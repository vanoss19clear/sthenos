import { ArrowUpRight, MapPin, Search, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import type { CoachReview, CoachWithSubscription } from '../../shared/types'
import { Badge, Button, Container, EmptyState, ErrorPanel, Field, Input, Loader, PageHead, Select, Stars, Textarea } from '../components/ui'
import { Reveal } from '../components/motion'
import { api, formatDate, formatDzd } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

export function Coaches() {
  const { t, locale } = useI18n()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const city = params.get('city') ?? ''
  const specialty = params.get('specialty') ?? ''
  const band = params.get('band') ?? ''
  const sort = params.get('sort') ?? 'placement'

  useSeo({
    title: t('coaches.title'),
    description: 'Verified calisthenics coaches in Sétif, Algiers and Oran. Statics, handstand, mobility and weighted work.',
    path: '/coaches',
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
  if (city) search.set('city', city)
  if (specialty) search.set('specialty', specialty)
  if (band) search.set('band', band)
  if (sort !== 'placement') search.set('sort', sort)
  const { data, loading, error, reload } = useApi<{ coaches: CoachWithSubscription[]; total: number; cities: string[]; specialties: string[] }>(`/coaches?${search.toString()}`, [search.toString()])

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  const activeFilters = [city, specialty, band].filter(Boolean).length

  return (
    <>
      <PageHead dark eyebrow={t('nav.coaches')} title={t('coaches.title')} lead={t('coaches.lead')}>
        <div className="flex items-center gap-2 rounded-full border border-bone/20 px-4 py-2">
          <ShieldCheck className="size-4 text-acid" />
          <span className="text-[12px] text-bone/80">{t('coaches.verifiedBadge')}</span>
        </div>
      </PageHead>
      <Container className="py-8 sm:py-12">
        {/* Filter rail */}
        <div className="flex flex-col gap-4 border-b border-line pb-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('coaches.searchPlaceholder')} className="ps-9" aria-label={t('common.search')} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={city} onChange={(event) => update('city', event.target.value)} aria-label={t('common.city')} className="w-auto min-w-[8rem]">
                <option value="">{t('common.all')} {t('common.city')}</option>
                {(data?.cities ?? []).map((item) => <option key={item} value={item}>{item}</option>)}
              </Select>
              <Select value={specialty} onChange={(event) => update('specialty', event.target.value)} aria-label={t('common.specialty')} className="w-auto min-w-[8rem]">
                <option value="">{t('common.all')} {t('common.specialty')}</option>
                {(data?.specialties ?? []).map((item) => <option key={item} value={item}>{item}</option>)}
              </Select>
              <Select value={band} onChange={(event) => update('band', event.target.value)} aria-label={t('coaches.band')} className="w-auto min-w-[8rem]">
                <option value="">{t('common.all')} {t('coaches.band')}</option>
                <option value="low">{t('coaches.bandLow')}</option>
                <option value="mid">{t('coaches.bandMid')}</option>
                <option value="high">{t('coaches.bandHigh')}</option>
              </Select>
              <Select value={sort} onChange={(event) => update('sort', event.target.value)} aria-label={t('coaches.sort')} className="w-auto min-w-[8rem]">
                <option value="placement">{t('coaches.sortPlacement')}</option>
                <option value="rating">{t('coaches.sortRating')}</option>
                <option value="price-low">{t('coaches.sortPrice')}</option>
                <option value="popular">{t('coaches.sortPopular')}</option>
              </Select>
              {activeFilters > 0 ? (
                <Button variant="ghost" size="sm" onClick={() => setParams(new URLSearchParams())}>
                  {t('common.clearFilters')}
                </Button>
              ) : null}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-steel">
              {data ? `${data.total} ${t('coaches.title').toLowerCase()}` : '—'}
            </p>
            <div className="flex items-center gap-2">
              <Badge tone="pro"><bdi dir="ltr" lang="en">{t('coaches.pro')}</bdi></Badge>
              <Badge tone="founding"><bdi dir="ltr" lang="en">{t('coaches.founding')}</bdi></Badge>
              <Badge tone="verified">{t('coaches.verifiedBadge')}</Badge>
            </div>
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="space-y-6">
              {[0, 1, 2].map((index) => <div key={index} className="h-48 animate-pulse border border-line bg-paper" />)}
            </div>
          ) : error ? (
            <ErrorPanel message={error.message} onRetry={reload} />
          ) : data && data.coaches.length > 0 ? (
            <ul className="divide-y divide-line">
              {data.coaches.map((coach, index) => (
                <Reveal key={coach.id}>
                  <li className={`grid gap-6 py-10 lg:grid-cols-[1fr_1.2fr] lg:gap-12 ${index % 2 === 1 ? 'lg:[direction:rtl]' : ''}`}>
                    <div className="overflow-hidden rounded-2xl border border-line bg-bone-2">
                      {coach.image_url ? (
                        <img src={coach.image_url} alt={coach.full_name} referrerPolicy="no-referrer" className="aspect-[4/5] w-full object-cover object-top" loading="lazy" />
                      ) : (
                        <div className="aspect-[4/5] w-full bg-ink" />
                      )}
                    </div>
                    <div className="flex flex-col justify-center">
                      <div className="flex flex-wrap items-center gap-2">
                        {coach.verified === 'approved' ? <Badge tone="verified">{t('coaches.verifiedBadge')}</Badge> : null}
                        {coach.subscription?.pro ? <Badge tone="pro"><bdi dir="ltr" lang="en">{t('coaches.pro')}</bdi></Badge> : null}
                        {coach.subscription?.founding ? <Badge tone="founding"><bdi dir="ltr" lang="en">{t('coaches.founding')}</bdi></Badge> : null}
                        <span className="label">{coach.account_type}</span>
                      </div>
                      <h2 className="font-display mt-4 text-[clamp(44px,6vw,72px)] leading-[0.9]">{coach.full_name}</h2>
                      <p className="label mt-2">{coach.specialties.join(' · ')}</p>
                      <p className="mt-3 flex items-center gap-1.5 text-[13px] text-steel">
                        <MapPin className="size-3.5" /> {coach.city}
                      </p>
                      <div className="mt-4 flex items-center gap-2 text-[12px]">
                        <Stars value={coach.rating} size={11} />
                        <span className="font-medium">{coach.rating.toFixed(1)}</span>
                        <span className="text-steel">({coach.review_count})</span>
                      </div>
                      <p className="mt-4 max-w-md text-[13.5px] leading-relaxed text-steel line-clamp-3">{coach.bio}</p>
                      <div className="mt-6 flex items-end justify-between gap-4 border-t border-line pt-4">
                        <div>
                          <p className="label">{t('coaches.hourly')}</p>
                          <p className="font-mono text-[22px] font-semibold tabular-nums">{formatDzd(coach.hourly_rate, locale)}</p>
                        </div>
                        <Link to={`/coaches/${coach.slug}`} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-ink px-4 text-[13px] font-medium text-ink transition-colors hover:bg-ink hover:text-bone">
                          {t('common.viewProfile')} <ArrowUpRight className="size-3.5" />
                        </Link>
                      </div>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ul>
          ) : (
            <EmptyState title={t('common.noResults')} body={t('coaches.noMatch')} />
          )}
        </div>

        <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-line bg-paper p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="label">{t('coaches.areYouCoach')}</p>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-steel">{t('coaches.areYouCoachBody')}</p>
          </div>
          <Link to="/coach/apply" className="inline-flex items-center gap-1 text-[13px] font-medium text-ember hover:underline">
            {t('coach.apply')} <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </Container>
    </>
  )
}

export function CoachProfilePage() {
  const { slug = '' } = useParams()
  const { t, locale } = useI18n()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<{ coach: CoachWithSubscription; reviews: CoachReview[] }>(`/coaches/${slug}`)
  const counted = useRef<string | null>(null)
  const [enquiry, setEnquiry] = useState({ program_focus: 'General coaching', message: '' })
  const [review, setReview] = useState({ rating: 5, content: '' })
  const [state, setState] = useState({ sending: false, message: '', error: '' })
  const [reviewState, setReviewState] = useState({ sending: false, message: '', error: '' })

  useSeo({
    title: data?.coach.full_name ?? 'Coach',
    description: data?.coach.bio.slice(0, 155) ?? 'A verified STHENOS coach.',
    image: data?.coach.image_url,
    path: `/coaches/${slug}`,
  })

  useEffect(() => {
    const coach = data?.coach
    if (!coach || counted.current === coach.id) return
    counted.current = coach.id
    const marker = `sthenos:coach-view:${coach.id}:${new Date().toISOString().slice(0, 10)}`
    if (sessionStorage.getItem(marker)) return
    sessionStorage.setItem(marker, '1')
    void api(`/coaches/${coach.slug}/view`, { method: 'POST' }).catch(() => undefined)
  }, [data?.coach])

  if (loading) {
    return (
      <Container className="pt-28">
        <Loader label={t('common.loading')} />
      </Container>
    )
  }
  if (error || !data) {
    return (
      <Container className="pt-28">
        <ErrorPanel message={error?.message ?? 'Coach not found.'} onRetry={reload} />
      </Container>
    )
  }

  const { coach, reviews } = data

  const sendEnquiry = async (event: React.FormEvent) => {
    event.preventDefault()
    if (state.sending) return
    setState({ sending: true, message: '', error: '' })
    try {
      await api(`/coaches/${coach.slug}/enquiries`, { method: 'POST', body: enquiry })
      setState({ sending: false, message: 'Enquiry sent. The coach replies by email.', error: '' })
      setEnquiry((current) => ({ ...current, message: '' }))
    } catch (cause) {
      setState({ sending: false, message: '', error: cause instanceof Error ? cause.message : 'Could not send the enquiry.' })
    }
  }

  const sendReview = async (event: React.FormEvent) => {
    event.preventDefault()
    if (reviewState.sending) return
    setReviewState({ sending: true, message: '', error: '' })
    try {
      await api(`/coaches/${coach.slug}/reviews`, { method: 'POST', body: review })
      setReviewState({ sending: false, message: 'Review posted.', error: '' })
      setReview({ rating: 5, content: '' })
      reload()
    } catch (cause) {
      setReviewState({ sending: false, message: '', error: cause instanceof Error ? cause.message : 'Could not post the review.' })
    }
  }

  return (
    <>
      {/* Full-bleed portrait hero */}
      <section className="relative h-[70svh] min-h-[480px] overflow-hidden bg-midnight">
        {coach.image_url ? (
          <img src={coach.image_url} alt={coach.full_name} referrerPolicy="no-referrer" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
        ) : (
          <div className="absolute inset-0 bg-ink" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/45 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-6 sm:p-10 lg:p-16">
          <div className="flex flex-wrap items-center gap-2">
            {coach.verified === 'approved' ? <Badge tone="verified">{t('coaches.verifiedBadge')}</Badge> : null}
            {coach.subscription?.pro ? <Badge tone="pro"><bdi dir="ltr" lang="en">{t('coaches.pro')}</bdi></Badge> : null}
            {coach.subscription?.founding ? <Badge tone="founding"><bdi dir="ltr" lang="en">{t('coaches.founding')}</bdi></Badge> : null}
          </div>
          <h1 className="font-display mt-4 text-[clamp(48px,9vw,120px)] leading-[0.85] text-bone">{coach.full_name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[13px] text-bone/75">
            <span className="flex items-center gap-1.5"><MapPin className="size-3.5" /> {coach.city}</span>
            <span className="flex items-center gap-1.5"><Stars value={coach.rating} size={12} /> {coach.rating.toFixed(1)} ({coach.review_count})</span>
            <span className="font-mono tabular-nums">{formatDzd(coach.hourly_rate, locale)} / hr</span>
          </div>
        </div>
      </section>

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[320px_1fr] lg:gap-16">
          {/* Sticky left column */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-paper p-6">
              <p className="label">{t('coaches.hourly')}</p>
              <p className="font-mono mt-2 text-[36px] font-semibold tabular-nums">{formatDzd(coach.hourly_rate, locale)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {coach.subscription?.pro ? <Badge tone="pro"><bdi dir="ltr" lang="en">{t('coaches.pro')}</bdi></Badge> : null}
                {coach.subscription?.founding ? <Badge tone="founding"><bdi dir="ltr" lang="en">{t('coaches.founding')}</bdi></Badge> : null}
              </div>
              <p className="mt-4 text-[12px] text-steel">{coach.experience}</p>
              <p className="mt-1 text-[12px] text-steel">{coach.specialties.join(' · ')}</p>
              <a href="#enquiry" className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-ember text-[14px] font-medium text-white transition-colors hover:bg-ember-2">
                {t('coaches.contact')}
              </a>
              {coach.social_media.instagram ? (
                <a href={`https://instagram.com/${coach.social_media.instagram.replace('@', '')}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-line px-4 py-2 text-[13px] text-steel hover:border-ink hover:text-ink">
                  Instagram <ArrowUpRight className="ms-1 size-3" />
                </a>
              ) : null}
            </div>
            <div className="mt-6 rounded-2xl border border-line bg-paper p-6">
              <p className="label">{t('coaches.services')}</p>
              <ul className="mt-3 divide-y divide-line">
                {coach.services.map((service) => (
                  <li key={service.name} className="flex items-baseline justify-between gap-2 py-3">
                    <div>
                      <p className="text-[14px] font-medium">{service.name}</p>
                      <p className="text-[11px] text-steel">{service.duration}</p>
                    </div>
                    <p className="font-mono text-[13px] tabular-nums">{formatDzd(service.price, locale)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Right column */}
          <div className="space-y-12">
            <Reveal>
              <section>
                <p className="label">{t('coaches.bio') ?? 'Bio'}</p>
                <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-ink">{coach.bio}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {coach.specialties.map((specialty) => (
                    <span key={specialty} className="border border-line px-2.5 py-1 text-[11px] uppercase tracking-[0.08em] text-steel">
                      {specialty}
                    </span>
                  ))}
                </div>
              </section>
            </Reveal>

            <Reveal>
              <section id="reviews">
                <div className="flex items-baseline justify-between border-b border-line pb-4">
                  <h2 className="font-display text-[28px]">{t('common.reviews')}</h2>
                  <span className="font-mono text-[13px] tabular-nums text-steel">{reviews.length}</span>
                </div>
                {reviews.length === 0 ? <p className="py-6 text-[14px] text-steel">{t('coaches.noReviews')}</p> : null}
                <ul className="divide-y divide-line">
                  {reviews.map((item) => (
                    <li key={item.id} className="py-5">
                      <div className="flex items-baseline justify-between gap-3">
                        <div>
                          <p className="text-[14px] font-medium">{item.author_name}</p>
                          <p className="font-mono text-[11px] text-steel">{formatDate(item.created_at, locale)}</p>
                        </div>
                        <span className="font-mono text-[13px] tabular-nums">{item.rating.toFixed(1)}</span>
                      </div>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-steel">{item.content}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>

            <Reveal>
              <section id="enquiry">
                <h2 className="font-display border-b border-line pb-4 text-[28px]">{t('coaches.contact')}</h2>
                {user ? (
                  <form onSubmit={sendEnquiry} className="mt-6 space-y-4">
                    <Field label="Focus">
                      <Select value={enquiry.program_focus} onChange={(event) => setEnquiry((current) => ({ ...current, program_focus: event.target.value }))} className="w-full">
                        <option value="General coaching">General coaching</option>
                        {coach.specialties.map((item) => <option key={item} value={item}>{item}</option>)}
                        <option value="Competition prep">Competition prep</option>
                      </Select>
                    </Field>
                    <Field label={t('contact.message')}>
                      <Textarea value={enquiry.message} onChange={(event) => setEnquiry((current) => ({ ...current, message: event.target.value }))} required minLength={20} placeholder="Goal, training history, current numbers." />
                    </Field>
                    <Button type="submit" loading={state.sending}>{t('common.send')}</Button>
                    {state.message ? <p className="text-[12px] text-moss">{state.message}</p> : null}
                    {state.error ? <p className="text-[12px] text-ember">{state.error}</p> : null}
                  </form>
                ) : (
                  <Link to={`/login?next=/coaches/${coach.slug}`} className="mt-6 inline-flex h-11 items-center justify-center bg-ink px-6 text-[14px] font-medium text-bone">
                    {t('common.signIn')}
                  </Link>
                )}
              </section>
            </Reveal>

            <Reveal>
              <section>
                <h2 className="font-display border-b border-line pb-4 text-[28px]">{t('coaches.writeReview')}</h2>
                {user ? (
                  <form onSubmit={sendReview} className="mt-6 space-y-4">
                    <div>
                      <p className="label mb-2">{t('common.rating')}</p>
                      <Stars value={review.rating} size={20} onRate={(rating) => setReview((current) => ({ ...current, rating }))} />
                    </div>
                    <Field label={t('community.post')}>
                      <Textarea value={review.content} onChange={(event) => setReview((current) => ({ ...current, content: event.target.value }))} placeholder="Describe your work with this coach." required minLength={10} />
                    </Field>
                    <Button type="submit" size="sm" loading={reviewState.sending}>{t('community.post')}</Button>
                    {reviewState.message ? <span className="text-[12px] text-moss">{reviewState.message}</span> : null}
                    {reviewState.error ? <span className="text-[12px] text-ember">{reviewState.error}</span> : null}
                  </form>
                ) : (
                  <p className="mt-4 text-[13px] text-steel">
                    <Link to={`/login?next=/coaches/${coach.slug}`} className="font-medium text-ink underline">{t('common.signIn')}</Link> to leave a review.
                  </p>
                )}
              </section>
            </Reveal>
          </div>
        </div>
      </Container>
    </>
  )
}
