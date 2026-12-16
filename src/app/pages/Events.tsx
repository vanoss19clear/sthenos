import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, Users } from 'lucide-react'
import { Link, useParams } from 'react-router'
import type { EventItem } from '../../shared/types'
import { Badge, Container, ErrorPanel, PageHead, RouteSkeleton, SkeletonRows } from '../components/ui'
import { Reveal } from '../components/motion'
import { formatDate, formatDzd } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

const statuses = ['upcoming', 'completed'] as const

export function Events() {
  const { t, locale } = useI18n()
  const status = new URLSearchParams(window.location.search).get('status') ?? ''
  const { data, loading, error, reload } = useApi<{ events: EventItem[]; total: number }>(`/events${status ? `?status=${status}` : ''}`, [status])

  useSeo({
    title: t('events.title'),
    description: 'STHENOS meetups, workshops, camps and street workout competitions in Sétif, Algiers and Oran.',
    path: '/events',
  })

  const featured = data?.events[0]
  const rest = data?.events.slice(1) ?? []

  return (
    <>
      <PageHead dark eyebrow={t('nav.events')} title={t('events.title')} lead={t('events.lead')} />
      <Container className="py-8 sm:py-12">
        <div className="flex flex-wrap gap-2 border-b border-line pb-6">
          <Link to="/events" className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors md:min-h-0 ${!status ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}>
            {t('common.all')}
          </Link>
          {statuses.map((item) => (
            <Link key={item} to={`/events?status=${item}`} className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors md:min-h-0 ${status === item ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}>
              {t(item === 'upcoming' ? 'common.upcoming' : 'common.completed')}
            </Link>
          ))}
        </div>

        {loading ? (
          <div className="mt-8">
            <SkeletonRows count={4} />
          </div>
        ) : error ? (
          <ErrorPanel message={error.message} onRetry={reload} />
        ) : data && data.events.length > 0 ? (
          <>
            {featured ? (
              <Reveal>
                <Link to={`/events/${featured.slug}`} className="card-hover group mt-10 grid overflow-hidden rounded-2xl border border-line bg-paper lg:grid-cols-[220px_1fr]">
                  <div className="flex flex-col items-center justify-center border-b border-line bg-ink p-8 text-bone lg:border-b-0 lg:border-e">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-bone/50">
                      {new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-GB', { month: 'short' }).format(new Date(featured.event_date))}
                    </span>
                    <span className="font-mono mt-2 text-[64px] font-semibold leading-none tabular-nums">
                      {new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-GB', { day: '2-digit' }).format(new Date(featured.event_date))}
                    </span>
                    <span className="font-mono mt-2 text-[11px] tabular-nums text-bone/50">
                      {new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-GB', { year: 'numeric' }).format(new Date(featured.event_date))}
                    </span>
                  </div>
                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={featured.status === 'upcoming' ? 'ink' : 'neutral'}>{t(featured.status === 'upcoming' ? 'common.upcoming' : 'common.completed')}</Badge>
                      <span className="label">{featured.category}</span>
                    </div>
                    <h2 className="font-display mt-4 text-[clamp(28px,4vw,44px)] leading-[0.95] group-hover:text-ember">{featured.title}</h2>
                    <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-steel">{featured.description}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-4 text-[12px] text-steel">
                      <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" /> {featured.location}</span>
                      <span className="inline-flex items-center gap-1.5"><Users className="size-3.5" /> {featured.capacity} places</span>
                      <span className="font-mono tabular-nums">{formatDzd(featured.price, locale)}</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ) : null}

            <div className="mt-10 divide-y divide-line border-t border-line">
              {rest.map((event) => (
                <Reveal key={event.id}>
                  <Link to={`/events/${event.slug}`} className="group grid grid-cols-[72px_1fr_auto] items-baseline gap-4 py-5 sm:grid-cols-[96px_1fr_auto]">
                    <div className="text-center">
                      <span className="font-mono block text-[11px] uppercase tracking-[0.14em] text-steel">
                        {new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-GB', { month: 'short' }).format(new Date(event.event_date))}
                      </span>
                      <span className="font-mono block text-[32px] font-semibold leading-none tabular-nums">
                        {new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-GB', { day: '2-digit' }).format(new Date(event.event_date))}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-[20px] leading-[1.05] group-hover:text-ember">{event.title}</h3>
                      <p className="mt-1 text-[12px] text-steel">{event.location} · {event.category}</p>
                    </div>
                    <span className="font-mono text-[12px] tabular-nums text-steel">{formatDzd(event.price, locale)}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </>
        ) : (
          <p className="py-10 text-[14px] text-steel">No events in this list.</p>
        )}
      </Container>
    </>
  )
}

export function EventDetail() {
  const { slug = '' } = useParams()
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ event: EventItem }>(`/events/${slug}`)

  useSeo({
    title: data?.event.title ?? 'Event',
    description: data?.event.description.slice(0, 155) ?? 'A STHENOS event.',
    image: data?.event.image_url,
    path: `/events/${slug}`,
  })

  if (loading) {
    return <RouteSkeleton />
  }
  if (error || !data) {
    return (
      <Container className="pt-28">
        <ErrorPanel message={error?.message ?? 'Event not found.'} onRetry={reload} />
      </Container>
    )
  }

  const { event } = data
  const isInternal = event.registration_link.startsWith('/')

  return (
    <>
      <div className="relative h-[60svh] min-h-[420px] overflow-hidden bg-midnight">
        {event.image_url ? <img src={event.image_url} alt={event.title} width={1600} height={900} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" /> : null}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/50 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-6 sm:p-10 lg:p-16">
          <Link to="/events" className="inline-flex items-center gap-1 text-[12px] text-bone/60 hover:text-bone">
            <ArrowLeft className="size-3.5 rtl:rotate-180" /> {t('events.title')}
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone={event.status === 'upcoming' ? 'ink' : 'neutral'} className="border-bone/20 text-bone">{t(event.status === 'upcoming' ? 'common.upcoming' : 'common.completed')}</Badge>
            <span className="label text-bone/50">{event.category}</span>
          </div>
          <h1 className="font-display mt-4 text-[clamp(40px,8vw,88px)] leading-[0.88] text-bone">{event.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-[12px] text-bone/70">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" /> {formatDate(event.event_date, locale, true)}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" /> {event.location}</span>
            <span className="inline-flex items-center gap-1.5"><Users className="size-3.5" /> {event.capacity} places</span>
          </div>
        </div>
      </div>

      {/* Sticky facts bar */}
      <div className="sticky top-16 z-30 border-b border-line bg-bone/[0.97] md:bg-bone/95 md:backdrop-blur">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-baseline gap-6">
            <div>
              <p className="label">Entry</p>
              <p className="font-mono text-[24px] font-semibold tabular-nums">{formatDzd(event.price, locale)}</p>
            </div>
            <div>
              <p className="label">{t('events.starts')}</p>
              <p className="font-mono text-[14px] tabular-nums">{formatDate(event.event_date, locale, true)}</p>
            </div>
          </div>
          {event.status === 'upcoming' ? (
            isInternal ? (
              <Link to={event.registration_link} className="inline-flex h-11 items-center justify-center rounded-full bg-ember px-6 text-[14px] font-medium text-white transition-colors hover:bg-ember-2">
                Registration
              </Link>
            ) : (
              <a href={event.registration_link} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-ember px-6 text-[14px] font-medium text-white transition-colors hover:bg-ember-2">
                Registration <ArrowUpRight className="size-4" />
              </a>
            )
          ) : (
            <span className="text-[12px] text-steel">Finished</span>
          )}
        </Container>
      </div>

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
          <div>
            <h2 className="font-display text-[30px]">{t('events.about')}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-steel">{event.description}</p>
            <div className="mt-8 rounded-2xl border border-line bg-paper p-6">
              <p className="label">{t('events.schedule')}</p>
              <dl className="mt-3 space-y-3 text-[13px]">
                <div className="flex justify-between gap-4"><dt className="text-steel">{t('events.starts')}</dt><dd className="font-mono tabular-nums">{formatDate(event.event_date, locale, true)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-steel">{t('events.ends')}</dt><dd className="font-mono tabular-nums">{formatDate(event.end_date, locale, true)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-steel">{t('common.location')}</dt><dd className="text-end">{event.location}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-steel">{t('common.organizer')}</dt><dd>{event.organizer}</dd></div>
              </dl>
            </div>
          </div>
          <aside className="space-y-5">
            <div className="rounded-2xl border border-line bg-paper p-6">
              <p className="label">{t('events.organisedBy')}</p>
              <p className="mt-2 text-[16px] font-medium">{event.organizer}</p>
              <p className="mt-2 text-[12px] leading-relaxed text-steel">{t('events.staffNote')}</p>
            </div>
          </aside>
        </div>
      </Container>
    </>
  )
}
