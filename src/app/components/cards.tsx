import { ArrowRight, ArrowUpRight, Calendar, Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import type {
  Article,
  CoachProfile,
  CoachSubscriptionView,
  EventItem,
  Exercise,
  ProgramSummary,
  Testimonial,
} from '../../shared/types'
import { formatDate, formatDzd } from '../lib/api'
import { contentCategory, contentDifficulty, contentMuscle, contentName } from '../lib/content-i18n'
import { useI18n } from '../lib/i18n'
import { CoverImage, Stars } from './ui'

export function ProgramCard({
  program,
  index = 0,
  featured = false,
}: {
  program: ProgramSummary
  index?: number
  featured?: boolean
}) {
  const { t, locale } = useI18n()
  return (
    <Link
      to={`/programs/${program.slug}`}
      className="card-hover group flex flex-col overflow-hidden rounded-xl border border-line bg-paper"
    >
      <div className="relative overflow-hidden">
        <CoverImage
          src={program.image_url}
          alt={contentName('program', program, locale)}
          seed={program.slug}
          label={contentCategory(program.category, locale)}
          index={String(index + 1).padStart(2, '0')}
          className={featured ? 'aspect-[16/9] w-full' : 'aspect-[16/10] w-full'}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between text-[11px] font-medium text-white/95">
          <span>
            {contentDifficulty(program.difficulty, locale)} · {program.premium ? t('common.premium') : t('common.free')}
          </span>
          <span className="font-mono tabular-nums">{String(index + 1).padStart(2, '0')}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 text-[11.5px] text-steel">
          <span>
            {contentCategory(program.category, locale)} · {program.duration}
          </span>
          <span className="font-mono font-medium tabular-nums text-ink">
            {formatDzd(program.price, locale)}
          </span>
        </div>
        <h3 className="font-display mt-3 text-[28px] leading-[1.0] tracking-tight text-ink transition-colors group-hover:text-ember">
          {contentName('program', program, locale)}
        </h3>
        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-steel">
          {program.subtitle}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-[12px] text-steel">
          <span className="tabular-nums">
            {program.total_sessions ?? program.workout_blocks.length} {t('common.sessions')}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-ink transition-transform group-hover:translate-x-0.5">
            {t('common.viewProgram')} <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function ExerciseCard({
  exercise,
  index,
  dark = false,
}: {
  exercise: Exercise
  index: number
  dark?: boolean
}) {
  const { locale } = useI18n()
  return (
    <Link
      to={`/exercises/${exercise.slug}`}
      className={
        dark
          ? 'group flex flex-col justify-between rounded-xl border border-midnight-line bg-midnight-2 p-5 transition-colors hover:border-ember/60'
          : 'card-hover group flex flex-col justify-between rounded-xl border border-line bg-paper p-5'
      }
    >
      <div>
        <div className="flex items-center justify-between text-[11px]">
          <span className={dark ? 'text-bone/60' : 'text-steel'}>
            {contentCategory(exercise.category, locale)} · {contentDifficulty(exercise.difficulty, locale)}
          </span>
          <span className={dark ? 'font-mono tabular-nums text-bone/45' : 'font-mono tabular-nums text-faint'}>
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <h3
          className={
            dark
              ? 'font-display mt-4 text-[26px] leading-tight text-bone transition-colors group-hover:text-ember'
              : 'font-display mt-4 text-[26px] leading-tight text-ink transition-colors group-hover:text-ember'
          }
        >
          {contentName('exercise', exercise, locale)}
        </h3>
        <p className={dark ? 'mt-2 line-clamp-2 text-[13px] leading-relaxed text-bone/65' : 'mt-2 line-clamp-2 text-[13px] leading-relaxed text-steel'}>
          {exercise.description}
        </p>
      </div>
      <div
        className={
          dark
            ? 'mt-5 flex items-center justify-between gap-3 border-t border-midnight-line pt-3 text-[11.5px] text-bone/60'
            : 'mt-5 flex items-center justify-between gap-3 border-t border-line pt-3 text-[11.5px] text-steel'
        }
      >
        <span className="truncate">{exercise.target_muscles.slice(0, 2).map((m) => contentMuscle(m, locale)).join(' · ')}</span>
        <ArrowUpRight className="size-3.5 shrink-0 opacity-60 transition-opacity group-hover:opacity-100" />
      </div>
    </Link>
  )
}

export function CoachCard({
  coach,
}: {
  coach: CoachProfile & { subscription?: CoachSubscriptionView | null; views?: number }
}) {
  const { t, locale } = useI18n()
  const subscription = coach.subscription
  return (
    <Link
      to={`/coaches/${coach.slug}`}
      className="card-hover group flex flex-col overflow-hidden rounded-xl border border-line bg-paper"
    >
      <div className="relative">
        <CoverImage
          src={coach.image_url}
          alt={coach.full_name}
          seed={coach.slug}
          label={coach.city}
          className="aspect-[4/5] w-full"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-white">
          <div>
            <p className="text-[11px] text-white/75">
              {coach.city}
              {subscription?.pro ? ` · ${t('coaches.pro')}` : ''}
              {subscription?.founding ? ` · ${t('coaches.founding')}` : ''}
            </p>
            <h3 className="font-display mt-0.5 text-[28px] leading-none text-white">
              {coach.full_name}
            </h3>
          </div>
          <span className="font-mono text-[12px] tabular-nums text-white/90">
            ★ {coach.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[12.5px] text-steel">
          {coach.specialties.slice(0, 3).join(' · ')}
        </p>
        {coach.services.length > 0 ? (
          <ul className="mt-4 space-y-1.5 border-t border-line pt-3">
            {coach.services.slice(0, 2).map((service) => (
              <li key={service.name} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                <span className="line-clamp-1 text-steel">{service.name}</span>
                <span className="shrink-0 font-mono tabular-nums text-ink">
                  {formatDzd(service.price, locale)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <p className="label">{t('coaches.hourly')}</p>
            <p className="font-mono text-[14px] font-medium tabular-nums text-ink">
              {formatDzd(coach.hourly_rate, locale)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-ink transition-colors group-hover:text-ember">
            {t('common.viewProfile')} <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function EventCard({ event, compact = false }: { event: EventItem; compact?: boolean }) {
  const { locale } = useI18n()
  if (compact) {
    return (
      <Link
        to={`/events/${event.slug}`}
        className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-paper px-5 py-4 transition-colors hover:border-ink"
      >
        <div className="min-w-0">
          <p className="text-[11px] text-steel tabular-nums">
            {formatDate(event.event_date, locale)} · {event.location} · {event.category}
          </p>
          <p className="font-display mt-1 truncate text-[22px] leading-tight text-ink transition-colors group-hover:text-ember">
            {event.title}
          </p>
        </div>
        <span className="shrink-0 font-mono text-[12px] font-medium tabular-nums text-ink">
          {formatDzd(event.price, locale)}
        </span>
      </Link>
    )
  }

  return (
    <Link
      to={`/events/${event.slug}`}
      className="card-hover group flex flex-col overflow-hidden rounded-xl border border-line bg-paper"
    >
      <div className="relative">
        <CoverImage
          src={event.image_url}
          alt={event.title}
          seed={event.slug}
          label={event.category}
          className="aspect-[16/9] w-full"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between text-[11.5px] text-steel">
          <span>
            {event.category} · {event.location}
          </span>
          <span className="font-mono font-medium tabular-nums text-ink">
            {formatDzd(event.price, locale)}
          </span>
        </div>
        <h3 className="font-display mt-3 text-[28px] leading-[1.02] group-hover:text-ember">
          {event.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-steel">
          {event.description}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-[12px] text-steel">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="size-3.5 text-ember" /> {formatDate(event.event_date, locale)}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-ink">
            <MapPin className="size-3.5 text-steel" /> {event.location}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  const { t, locale } = useI18n()
  if (featured) {
    return (
      <Link
        to={`/blog/${article.slug}`}
        className="card-hover group grid overflow-hidden rounded-xl border border-line bg-paper lg:grid-cols-[1.2fr_1fr]"
      >
        <CoverImage
          src={article.image_url}
          alt={article.title}
          seed={article.slug}
          label={article.category}
          className="aspect-[16/10] w-full lg:aspect-auto lg:h-full"
        />
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <p className="text-[12px] text-steel">
            {article.category} · {article.read_time} min
          </p>
          <h3 className="font-display mt-4 text-balance text-[clamp(28px,3.4vw,44px)] leading-[0.98] group-hover:text-ember">
            {article.title}
          </h3>
          <p className="mt-4 text-[14px] leading-relaxed text-steel">{article.excerpt}</p>
          <p className="mt-6 text-[12px] text-steel">
            {article.author} · {formatDate(article.published_at, locale)}
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink">
            {t('common.readMore')} <ArrowRight className="size-3.5 rtl:rotate-180" />
          </span>
        </div>
      </Link>
    )
  }
  return (
    <Link
      to={`/blog/${article.slug}`}
      className="card-hover group flex flex-col overflow-hidden rounded-xl border border-line bg-paper"
    >
      <CoverImage
        src={article.image_url}
        alt={article.title}
        seed={article.slug}
        label={article.category}
        className="aspect-[16/10] w-full"
      />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-[11.5px] text-steel">
          <span>{article.category}</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="size-3" /> {article.read_time} min
          </span>
        </div>
        <h3 className="font-display mt-3 text-[24px] leading-[1.04] group-hover:text-ember">
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-steel">{article.excerpt}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-[12px] text-steel">
          <span>{article.author}</span>
          {article.premium ? <span className="text-ember font-medium">{t('common.premium')}</span> : null}
        </div>
      </div>
    </Link>
  )
}

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-xl border border-line bg-paper p-6">
      <Stars value={testimonial.rating} />
      <blockquote className="mt-4 flex-1 text-[14.5px] leading-relaxed text-ink">
        “{testimonial.content}”
      </blockquote>
      <figcaption className="mt-6 border-t border-line pt-4">
        <p className="text-[13px] font-medium">{testimonial.name}</p>
        <p className="text-[12px] text-steel">{testimonial.role}</p>
        <p className="mt-2 text-[11.5px] font-medium text-ember">{testimonial.achievement}</p>
      </figcaption>
    </figure>
  )
}
