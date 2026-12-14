import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, Users } from 'lucide-react'
import { Link, useParams } from 'react-router'
import type { EventItem } from '../../shared/types'
import { EventCard } from '../components/cards'
import { Badge, Container, ErrorPanel, Loader, PageHead } from '../components/ui'
import { formatDate, formatDzd } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

const statuses = ['upcoming', 'completed'] as const
const categories = ['meetup', 'workshop', 'competition', 'camp', 'online'] as const

export function Events() {
  const { t } = useI18n()
  const params = new URLSearchParams()
  const status = new URLSearchParams(window.location.search).get('status') ?? ''
  if (status) params.set('status', status)
  const { data, loading, error, reload } = useApi<{ events: EventItem[]; total: number }>(`/events?${params.toString()}`, [status])

  useSeo({
    title: t('events.title'),
    description: 'STHENOS meetups, workshops, camps and street workout competitions in Algiers, Oran and Constantine.',
    path: '/events',
  })

  return (
    <>
      <PageHead eyebrow={`04 / ${t('nav.events')}`} title={t('events.title')} lead={t('events.lead')} />
      <Container className="py-8 sm:py-12">
        <div className="flex flex-wrap gap-2 border-b border-line pb-6">
          <Link to="/events" className={`border px-3 py-1.5 text-[12px] ${!status ? 'border-ink bg-ink text-bone' : 'border-line text-steel hover:border-ink'}`}>
            {t('common.all')}
          </Link>
          {statuses.map((item) => (
            <Link key={item} to={`/events?status=${item}`} className={`border px-3 py-1.5 text-[12px] ${status === item ? 'border-ink bg-ink text-bone' : 'border-line text-steel hover:border-ink'}`}>
              {t(item === 'upcoming' ? 'common.upcoming' : 'common.completed')}
            </Link>
          ))}
        </div>

        <div className="mt-8">
          {loading ? (
            <Loader label={t('common.loading')} />
          ) : error ? (
            <ErrorPanel message={error.message} onRetry={reload} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data?.events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>

        {data && data.events.length === 0 ? <p className="py-10 text-[14px] text-steel">No events in this list.</p> : null}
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
    return (
      <Container className="pt-28">
        <Loader label={t('common.loading')} />
      </Container>
    )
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
      <div className="border-b border-line bg-ink pb-12 pt-24 text-bone sm:pb-16 sm:pt-32">
        <Container>
          <Link to="/events" className="inline-flex items-center gap-1 text-[12px] text-bone/55 hover:text-bone">
            <ArrowLeft className="size-3.5 rtl:rotate-180" /> {t('events.title')}
          </Link>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="premium-ish" className="border-bone/25 text-bone/70">
                  {event.category}
                </Badge>
                <Badge tone={event.status === 'upcoming' ? 'free' : 'neutral'}>{event.status}</Badge>
              </div>
              <h1 className="font-display mt-5 text-balance text-[clamp(36px,6vw,72px)]">{event.title}</h1>
              <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-bone/60">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" /> {formatDate(event.event_date, locale, true)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" /> {event.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5" /> {event.capacity} places
                </span>
              </p>
            </div>
            <div className="border border-bone/20 bg-bone/[0.04] p-5">
              <p className="label text-bone/40">Entry</p>
              <p className="font-display mt-1 text-[38px] tabular-nums">{formatDzd(event.price, locale)}</p>
              {event.status === 'upcoming' ? (
                isInternal ? (
                  <Link to={event.registration_link} className="mt-4 flex h-11 items-center justify-center bg-bone text-[14px] font-medium text-ink hover:bg-paper">
                    Registration
                  </Link>
                ) : (
                  <a href={event.registration_link} target="_blank" rel="noreferrer" className="mt-4 flex h-11 items-center justify-center gap-1 bg-bone text-[14px] font-medium text-ink hover:bg-paper">
                    Registration <ArrowUpRight className="size-4" />
                  </a>
                )
              ) : (
                <p className="mt-4 border-t border-bone/15 pt-3 text-[12px] text-bone/50">This event has finished.</p>
              )}
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
          <div>
            <h2 className="font-display text-[30px]">About this event</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-steel">{event.description}</p>
            <div className="mt-8 border border-line bg-paper p-6">
              <p className="label">Schedule</p>
              <dl className="mt-3 space-y-3 text-[13px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-steel">Starts</dt>
                  <dd>{formatDate(event.event_date, locale, true)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-steel">Ends</dt>
                  <dd>{formatDate(event.end_date, locale, true)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-steel">{t('common.location')}</dt>
                  <dd className="text-end">{event.location}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-steel">{t('common.organizer')}</dt>
                  <dd>{event.organizer}</dd>
                </div>
              </dl>
            </div>
          </div>
          <aside className="space-y-5">
            <div className="border border-line bg-paper p-5">
              <p className="label">Organised by</p>
              <p className="mt-2 text-[16px] font-medium">{event.organizer}</p>
              <p className="mt-2 text-[12px] leading-relaxed text-steel">
                STHENOS events are staffed by verified coaches. Payment is collected on arrival or by transfer for paid events.
              </p>
            </div>
            <div className="border border-line bg-paper p-5">
              <p className="label">Category</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {categories.map((item) => (
                  <Link
                    key={item}
                    to={`/events?category=${item}`}
                    className={`border px-2 py-1 text-[11px] ${item === event.category ? 'border-ink bg-ink text-bone' : 'border-line text-steel hover:border-ink'}`}
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </>
  )
}
