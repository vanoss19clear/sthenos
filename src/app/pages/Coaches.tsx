import { ArrowLeft, ArrowUpRight, MapPin, Search, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import type { CoachReview, CoachWithSubscription } from '../../shared/types'
import { CoachCard } from '../components/cards'
import { Badge, Button, Container, EmptyState, ErrorPanel, Field, Input, Loader, PageHead, Select, Stars, Textarea } from '../components/ui'
import { api, formatDate, formatDzd } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

export function Coaches() {
  const { t } = useI18n()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const city = params.get('city') ?? ''
  const specialty = params.get('specialty') ?? ''
  const band = params.get('band') ?? ''
  const sort = params.get('sort') ?? 'placement'

  useSeo({
    title: t('coaches.title'),
    description: 'Verified calisthenics coaches in Algiers, Oran and Constantine. Statics, handstand, mobility and weighted work.',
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

  return (
    <>
      <PageHead eyebrow={`03 / ${t('nav.coaches')}`} title={t('coaches.title')} lead={t('coaches.lead')}>
        <div className="flex items-center gap-2 border border-line bg-paper px-3 py-2">
          <ShieldCheck className="size-4 text-moss" />
          <span className="text-[12px] text-steel">{t('coaches.verifiedBadge')}</span>
        </div>
      </PageHead>
      <Container className="py-8 sm:py-12">
        <div className="grid grid-cols-2 gap-3 border-b border-line pb-6 lg:grid-cols-[1fr_auto_auto_auto_auto]">
          <div className="relative col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('coaches.searchPlaceholder')} className="ps-9" aria-label={t('common.search')} />
          </div>
          <Select value={city} onChange={(event) => update('city', event.target.value)} className="w-full" aria-label={t('common.city')}>
            <option value="">{t('common.all')} — {t('common.city')}</option>
            {(data?.cities ?? []).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select value={specialty} onChange={(event) => update('specialty', event.target.value)} className="w-full" aria-label={t('common.specialty')}>
            <option value="">{t('common.all')} — {t('common.specialty')}</option>
            {(data?.specialties ?? []).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select value={band} onChange={(event) => update('band', event.target.value)} className="w-full" aria-label={t('coaches.band')}>
            <option value="">{t('common.all')} — {t('coaches.band')}</option>
            <option value="low">{t('coaches.bandLow')}</option>
            <option value="mid">{t('coaches.bandMid')}</option>
            <option value="high">{t('coaches.bandHigh')}</option>
          </Select>
          <Select value={sort} onChange={(event) => update('sort', event.target.value)} className="w-full" aria-label={t('coaches.sort')}>
            <option value="placement">{t('coaches.sortPlacement')}</option>
            <option value="rating">{t('coaches.sortRating')}</option>
            <option value="price-low">{t('coaches.sortPrice')}</option>
            <option value="popular">{t('coaches.sortPopular')}</option>
          </Select>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12px] text-steel">{t('coaches.placementNote')}</p>
          <div className="flex items-center gap-2">
            <Badge tone="pro">{t('coaches.pro')}</Badge>
            <Badge tone="founding">{t('coaches.founding')}</Badge>
            <Badge tone="verified">{t('coaches.verifiedBadge')}</Badge>
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((index) => (
                <div key={index} className="h-96 animate-pulse border border-line bg-paper" />
              ))}
            </div>
          ) : error ? (
            <ErrorPanel message={error.message} onRetry={reload} />
          ) : data && data.coaches.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.coaches.map((coach) => (
                <CoachCard key={coach.id} coach={coach} />
              ))}
            </div>
          ) : (
            <EmptyState title={t('common.noResults')} body="No coach matches these filters yet. Clear the filters or check the full directory." />
          )}
        </div>

        <div className="mt-12 flex flex-col gap-4 border border-line bg-paper p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="label">Are you a coach?</p>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-steel">
              Apply with your certifications, competition record and services. Approved coaches get a verified badge and a profile in this directory.
            </p>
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
    void fetch(`/api/coaches/${coach.slug}/view`, { method: 'POST', credentials: 'include' }).catch(() => undefined)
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
      <div className="border-b border-line bg-paper pb-10 pt-24 sm:pb-14 sm:pt-32">
        <Container>
          <Link to="/coaches" className="inline-flex items-center gap-1 text-[12px] text-steel hover:text-ink">
            <ArrowLeft className="size-3.5 rtl:rotate-180" /> {t('coaches.title')}
          </Link>
          <div className="mt-8 grid gap-8 sm:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] lg:gap-12">
            <div className="overflow-hidden border border-line bg-bone-2">
              {coach.image_url ? <img src={coach.image_url} alt={coach.full_name} className="aspect-[4/5] w-full object-cover" loading="lazy" /> : <div className="aspect-[4/5] w-full bg-ink" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {coach.verified === 'approved' ? (
                  <Badge tone="verified">
                    <ShieldCheck className="size-3" /> {t('coaches.verifiedBadge')}
                  </Badge>
                ) : null}
                {coach.subscription?.pro ? <Badge tone="pro">{t('coaches.pro')}</Badge> : null}
                {coach.subscription?.founding ? <Badge tone="founding">{t('coaches.founding')}</Badge> : null}
                <span className="label">{coach.account_type}</span>
              </div>
              <h1 className="font-display mt-4 text-[clamp(38px,5.6vw,64px)]">{coach.full_name}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-[14px] text-steel">
                <MapPin className="size-4" /> {coach.city}
              </p>
              <div className="mt-4 flex items-center gap-2">
                <Stars value={coach.rating} />
                <span className="text-[13px] font-medium">{coach.rating.toFixed(1)}</span>
                <span className="text-[12px] text-steel">({coach.review_count} {t('common.reviews').toLowerCase()})</span>
              </div>
              <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-steel">{coach.bio}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {coach.specialties.map((specialty) => (
                  <span key={specialty} className="border border-line px-2.5 py-1 text-[11px] uppercase tracking-[0.08em] text-steel">
                    {specialty}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-4 text-[12px] text-steel">
                <span>{coach.experience}</span>
                <span>·</span>
                <span>
                  {t('coaches.hourly')}: {formatDzd(coach.hourly_rate, locale)}
                </span>
                {coach.social_media.instagram ? (
                  <a href={`https://instagram.com/${coach.social_media.instagram.replace('@', '')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-ink">
                    Instagram <ArrowUpRight className="size-3" />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
          <div className="space-y-12">
            <section>
              <h2 className="font-display border-b border-line pb-4 text-[28px]">{t('coaches.services')}</h2>
              <ul className="divide-y divide-line">
                {coach.services.map((service) => (
                  <li key={service.name} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                    <div>
                      <p className="text-[15px] font-medium">{service.name}</p>
                      <p className="text-[12px] text-steel">{service.duration}</p>
                    </div>
                    <p className="text-[14px] tabular-nums">{formatDzd(service.price, locale)}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <div className="flex items-baseline justify-between border-b border-line pb-4">
                <h2 className="font-display text-[28px]">{t('common.reviews')}</h2>
                <span className="label">{reviews.length}</span>
              </div>
              {reviews.length === 0 ? <p className="py-6 text-[14px] text-steel">{t('coaches.noReviews')}</p> : null}
              <ul className="divide-y divide-line">
                {reviews.map((item) => (
                  <li key={item.id} className="py-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[14px] font-medium">{item.author_name}</p>
                        <p className="text-[11px] text-steel">{formatDate(item.created_at, locale)}</p>
                      </div>
                      <Stars value={item.rating} size={12} />
                    </div>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-steel">{item.content}</p>
                  </li>
                ))}
              </ul>

              <form onSubmit={sendReview} className="mt-6 border border-line bg-paper p-5">
                <h3 className="font-display text-[22px]">{t('coaches.writeReview')}</h3>
                {user ? (
                  <>
                    <div className="mt-4">
                      <p className="label mb-2">{t('common.rating')}</p>
                      <Stars value={review.rating} size={20} onRate={(rating) => setReview((current) => ({ ...current, rating }))} />
                    </div>
                    <Field label={t('community.post')} className="mt-4">
                      <Textarea value={review.content} onChange={(event) => setReview((current) => ({ ...current, content: event.target.value }))} placeholder="Describe your work with this coach." required minLength={10} />
                    </Field>
                    <div className="mt-3 flex items-center gap-3">
                      <Button type="submit" size="sm" loading={reviewState.sending}>
                        {t('community.post')}
                      </Button>
                      {reviewState.message ? <span className="text-[12px] text-moss">{reviewState.message}</span> : null}
                      {reviewState.error ? <span className="text-[12px] text-ember">{reviewState.error}</span> : null}
                    </div>
                  </>
                ) : (
                  <p className="mt-2 text-[13px] text-steel">
                    <Link to={`/login?next=/coaches/${coach.slug}`} className="font-medium text-ink underline">
                      {t('common.signIn')}
                    </Link>{' '}
                    to leave a review.
                  </p>
                )}
              </form>
            </section>
          </div>

          <aside>
            <form onSubmit={sendEnquiry} className="sticky top-24 border border-line bg-ink p-5 text-bone">
              <p className="label text-bone/50">{t('coaches.contact')}</p>
              <h2 className="font-display mt-2 text-[28px] text-bone">{coach.full_name}</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-bone/65">Tell the coach your goal and your current level. Enquiries go to the coach, not to a call centre.</p>
              {user ? (
                <div className="mt-5 space-y-3">
                  <Field label="Focus" htmlFor="focus" className="[&_label]:text-bone/50">
                    <Select id="focus" value={enquiry.program_focus} onChange={(event) => setEnquiry((current) => ({ ...current, program_focus: event.target.value }))} className="border-bone/20 bg-ink-2 text-bone">
                      <option value="General coaching">General coaching</option>
                      {coach.specialties.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                      <option value="Competition prep">Competition prep</option>
                    </Select>
                  </Field>
                  <Field label={t('contact.message')} htmlFor="enquiry-message" className="[&_label]:text-bone/50">
                    <Textarea
                      id="enquiry-message"
                      value={enquiry.message}
                      onChange={(event) => setEnquiry((current) => ({ ...current, message: event.target.value }))}
                      required
                      minLength={20}
                      className="border-bone/20 bg-ink-2 text-bone placeholder:text-bone/35"
                      placeholder="Goal, training history, current numbers."
                    />
                  </Field>
                  <Button type="submit" variant="paper" loading={state.sending} className="w-full">
                    {t('common.send')}
                  </Button>
                  {state.message ? <p className="text-[12px] text-bone/70">{state.message}</p> : null}
                  {state.error ? <p className="text-[12px] text-[#f2a68c]">{state.error}</p> : null}
                </div>
              ) : (
                <Link to={`/login?next=/coaches/${coach.slug}`} className="mt-5 inline-flex h-11 w-full items-center justify-center bg-bone text-[14px] font-medium text-ink">
                  {t('common.signIn')}
                </Link>
              )}
              <div className="mt-5 border-t border-bone/15 pt-4 text-[12px] text-bone/50">
                <p>{coach.email}</p>
                <p className="mt-1">{coach.experience}</p>
              </div>
            </form>
          </aside>
        </div>
      </Container>
    </>
  )
}
