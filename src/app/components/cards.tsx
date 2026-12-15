import { ArrowRight, ArrowUpRight, Clock, MapPin, Target } from 'lucide-react'
import { Link } from 'react-router'
import type { Article, CoachProfile, CoachSubscriptionView, EventItem, Exercise, Program, Testimonial } from '../../shared/types'
import { formatDate, formatDzd } from '../lib/api'
import { cx } from '../lib/cx'
import { useI18n } from '../lib/i18n'
import { Badge, CoverImage, DifficultyBadge, Stars } from './ui'

type ProgramSummary = Program & { total_sessions?: number }

export function ProgramCard({ program, index = 0 }: { program: ProgramSummary; index?: number }) {
  const { t, locale } = useI18n()
  return (
    <Link to={`/programs/${program.slug}`} className="card-hover group flex flex-col border border-line bg-paper">
      <div className="relative">
        <CoverImage
          src={program.image_url}
          alt={program.title}
          seed={program.slug}
          label={program.category}
          index={String(index + 1).padStart(2, '0')}
          className="aspect-[16/10] w-full"
        />
        <div className="absolute start-3 top-3 flex gap-1.5">
          <DifficultyBadge level={program.difficulty} solid />
          <Badge tone={program.premium ? 'premium' : 'free'} solid>
            {program.premium ? t('common.premium') : t('common.free')}
          </Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="label">
            {program.category} · {program.duration}
          </p>
          <span className="text-[13px] font-medium tabular-nums">{formatDzd(program.price, locale)}</span>
        </div>
        <h3 className="font-display mt-3 text-[26px] leading-[1.02] group-hover:text-ember">{program.title}</h3>
        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-steel">{program.subtitle}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-[12px] text-steel">
          <span>
            {program.total_sessions ?? program.workout_blocks.length} {t('common.sessions')}
          </span>
          <span className="inline-flex items-center gap-1 text-ink">
            {t('common.viewProgram')} <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function ExerciseCard({ exercise, index }: { exercise: Exercise; index: number }) {
  return (
    <Link to={`/exercises/${exercise.slug}`} className="card-hover group flex flex-col justify-between border border-line bg-paper p-5">
      <div>
        <div className="flex items-center justify-between">
          <p className="label">{exercise.category}</p>
          <span className="label tabular-nums text-faint">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <h3 className="font-display mt-4 text-[24px] leading-tight group-hover:text-ember">{exercise.name}</h3>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-steel">{exercise.description}</p>
      </div>
      <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-3">
        <div className="flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-steel">
          <Target className="mt-0.5 size-3 text-faint" />
          {exercise.target_muscles.slice(0, 2).join(' · ')}
        </div>
        <DifficultyBadge level={exercise.difficulty} />
      </div>
    </Link>
  )
}

export function CoachCard({ coach }: { coach: CoachProfile & { subscription?: CoachSubscriptionView | null; views?: number } }) {
  const { t, locale } = useI18n()
  const subscription = coach.subscription
  return (
    <Link to={`/coaches/${coach.slug}`} className="card-hover group flex flex-col border border-line bg-paper">
      <div className="relative">
        <CoverImage src={coach.image_url} alt={coach.full_name} seed={coach.slug} label={coach.city} className="aspect-[4/5] w-full" />
        {subscription?.pro || subscription?.founding ? (
          <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
            {subscription.pro ? <Badge tone="pro" solid><bdi dir="ltr" lang="en">{t('coaches.pro')}</bdi></Badge> : null}
            {subscription.founding ? <Badge tone="founding" solid><bdi dir="ltr" lang="en">{t('coaches.founding')}</bdi></Badge> : null}
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[26px] leading-none">{coach.full_name}</h3>
          {coach.verified === 'approved' ? <Badge tone="verified">{t('coaches.verifiedBadge')}</Badge> : null}
        </div>
        <p className="mt-2 flex items-center gap-1 text-[13px] text-steel">
          <MapPin className="size-3.5" /> {coach.city}
        </p>
        <div className="mt-3 flex items-center gap-2 text-[12px]">
          <Stars value={coach.rating} size={11} />
          <span className="font-medium">{coach.rating.toFixed(1)}</span>
          <span className="text-steel">({coach.review_count})</span>
        </div>
        {coach.services.length > 0 ? (
          <ul className="mt-4 space-y-1 border-t border-line pt-3">
            {coach.services.slice(0, 2).map((service) => (
              <li key={service.name} className="flex items-baseline justify-between gap-3 text-[12px]">
                <span className="line-clamp-1 text-steel">{service.name}</span>
                <span className="shrink-0 tabular-nums">{formatDzd(service.price, locale)}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <p className="label">{t('coaches.hourly')}</p>
            <p className="text-[14px] font-medium tabular-nums">{formatDzd(coach.hourly_rate, locale)}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[12px] text-ink">
            {t('common.viewProfile')} <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function EventCard({ event, compact = false }: { event: EventItem; compact?: boolean }) {
  const { locale, t } = useI18n()
  const date = new Date(event.event_date)
  const day = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-GB', { day: '2-digit' }).format(date)
  const month = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-GB', { month: 'short' }).format(date)
  const isUpcoming = event.status === 'upcoming'
  return (
    <Link to={`/events/${event.slug}`} className={cx('card-hover group min-w-0 border border-line bg-paper', compact ? 'flex items-center gap-4 overflow-hidden p-4' : 'block')}>
      {compact ? (
        <>
          <div className={cx('grid w-14 shrink-0 place-items-center border py-2 text-center', isUpcoming ? 'border-ink bg-ink text-bone' : 'border-line text-steel')}>
            <span className="font-display text-2xl leading-none tabular-nums">{day}</span>
            <span className="mt-1 text-[10px] uppercase tracking-[0.12em]">{month}</span>
          </div>
          <div className="min-w-0">
            <p className="label">{event.category}</p>
            <h3 className="mt-1 truncate text-[15px] font-medium group-hover:text-ember">{event.title}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-[12px] text-steel">
              <MapPin className="size-3" /> {event.location}
            </p>
          </div>
          <span className="ms-auto shrink-0 text-[12px] tabular-nums text-steel">{formatDzd(event.price, locale)}</span>
          <span className="sr-only">{event.status}</span>
        </>
      ) : (
        <>
          <CoverImage src={event.image_url} alt={event.title} seed={event.slug} label={event.category} className="aspect-[16/9] w-full" />
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="label">
                {formatDate(event.event_date, locale)} · {event.location.split(',')[0]}
              </p>
              <Badge tone={event.status === 'upcoming' ? 'ink' : event.status === 'completed' ? 'neutral' : 'rejected'}>
                {t(event.status === 'upcoming' ? 'common.upcoming' : event.status === 'completed' ? 'common.completed' : 'common.cancelled')}
              </Badge>
            </div>
            <h3 className="font-display mt-3 text-[26px] leading-[1.03]">{event.title}</h3>
            <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-steel">{event.description}</p>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[12px]">
              <span className="inline-flex items-center gap-1 text-steel">
                <MapPin className="size-3.5" /> {event.location}
              </span>
              <span className="font-medium">{formatDzd(event.price, locale)}</span>
            </div>
          </div>
        </>
      )}
    </Link>
  )
}

export function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  const { locale, t } = useI18n()
  if (featured) {
    return (
      <Link to={`/blog/${article.slug}`} className="group grid border border-line bg-paper lg:grid-cols-2">
        <CoverImage src={article.image_url} alt={article.title} seed={article.slug} label={article.category} className="aspect-[16/10] w-full lg:aspect-auto lg:h-full" />
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <div className="flex items-center gap-2">
            <Badge tone="category">{article.category}</Badge>
            <span className="label">{article.read_time} min</span>
          </div>
          <h3 className="font-display mt-5 text-balance text-[clamp(28px,3.4vw,42px)] leading-[1.02] group-hover:text-ember">{article.title}</h3>
          <p className="mt-4 text-[14px] leading-relaxed text-steel">{article.excerpt}</p>
          <p className="mt-6 flex items-center gap-1 text-[12px] text-steel">
            {article.author} · {formatDate(article.published_at, locale)}
          </p>
          <span className="mt-6 inline-flex items-center gap-1 text-[13px] font-medium">
            {t('common.readMore')} <ArrowRight className="size-3.5 rtl:rotate-180" />
          </span>
        </div>
      </Link>
    )
  }
  return (
    <Link to={`/blog/${article.slug}`} className="card-hover group flex flex-col border border-line bg-paper">
      <CoverImage src={article.image_url} alt={article.title} seed={article.slug} label={article.category} className="aspect-[16/10] w-full" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between">
          <p className="label">{article.category}</p>
          <span className="inline-flex items-center gap-1 text-[11px] text-steel">
            <Clock className="size-3" /> {article.read_time} min
          </span>
        </div>
        <h3 className="font-display mt-3 text-[24px] leading-[1.04] group-hover:text-ember">{article.title}</h3>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-steel">{article.excerpt}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-[12px] text-steel">
          <span>{article.author}</span>
          {article.premium ? <Badge tone="premium">{t('common.premium')}</Badge> : null}
        </div>
      </div>
    </Link>
  )
}

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col border border-line bg-paper p-6">
      <Stars value={testimonial.rating} />
      <blockquote className="mt-4 flex-1 text-[14.5px] leading-relaxed text-ink">“{testimonial.content}”</blockquote>
      <figcaption className="mt-6 border-t border-line pt-4">
        <p className="text-[13px] font-medium">{testimonial.name}</p>
        <p className="text-[12px] text-steel">{testimonial.role}</p>
        <p className="label mt-2 text-ember">{testimonial.achievement}</p>
      </figcaption>
    </figure>
  )
}
