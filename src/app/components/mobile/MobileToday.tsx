import { Play } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { useMemo } from 'react'
import type { Program } from '../../../shared/types'
import { useAuth } from '../../lib/auth'
import { useApi } from '../../lib/useApi'
import { useI18n } from '../../lib/i18n'
import { contentName } from '../../lib/content-i18n'
import { formatDate, formatDzd } from '../../lib/api'
import { calculateStreakDays } from '../../lib/trainingMath'
import { MobileHeader } from './MobileHeader'

export const TODAY_SECTIONS = [
  'today-session',
  'upcoming-events',
  'this-week',
  'active-programs',
  'my-plan',
  'last-sessions',
  'my-sessions',
  'recently-viewed',
  'featured-programs',
  'bookmarks',
  'progress-activity',
  'quick-stats',
] as const

export type TodaySectionId = (typeof TODAY_SECTIONS)[number]

export type TodaySectionConfig = { id: TodaySectionId; visible: boolean }

export const DEFAULT_TODAY_SECTIONS: TodaySectionConfig[] = TODAY_SECTIONS.map((id) => ({ id, visible: true }))

export function loadTodaySections(userId?: string | null): TodaySectionConfig[] {
  const key = `sthenos_today_sections_${userId ?? 'guest'}`
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw) as TodaySectionConfig[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        const known = new Set(TODAY_SECTIONS)
        const valid = parsed.filter((s) => known.has(s.id as TodaySectionId))
        const missing = TODAY_SECTIONS.filter((id) => !valid.some((s) => s.id === id))
        return [...valid, ...missing.map((id) => ({ id, visible: true }))]
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_TODAY_SECTIONS.map((s) => ({ ...s }))
}

export function saveTodaySections(userId: string | null | undefined, sections: TodaySectionConfig[]) {
  const key = `sthenos_today_sections_${userId ?? 'guest'}`
  try {
    localStorage.setItem(key, JSON.stringify(sections))
  } catch {
    // ignore
  }
}

export function MobileToday() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const navigate = useNavigate()
  const { data } = useApi<any>('/me/dashboard')
  const programsApi = useApi<{ programs: Program[] }>('/programs')
  const eventsApi = useApi<{ events: any[]; total: number }>('/events?status=upcoming')
  const sections = useMemo(() => loadTodaySections(user?.id), [user?.id])

  const renderSection = (id: TodaySectionId) => {
    switch (id) {
      case 'today-session':
        return (
          <div key={id} className="relative overflow-hidden rounded-[20px] border border-white/8 bg-[#14120F]">
            <img src="/images/sthenos/hero_planche.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0908] via-[#0A0908]/60 to-transparent" />
            <div className="relative p-5">
              <span className="inline-flex rounded-full bg-[#D2502A] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">STHENOS</span>
              <h2 className="mt-3 font-display text-[28px] uppercase leading-none tracking-tight text-bone">{t('today.title')}</h2>
              <p className="mt-2 text-[13px] text-bone/70">
                {user ? t('dashboard.nextSession') : 'Sign in to sync programs, streaks, community posts, and progress.'}
              </p>
              {user && data?.next_session ? (
                <>
                  <p className="mt-3 text-[14px] font-bold text-bone">{contentName('program', { id: data.next_session.program_id, title: data.next_session.program_title }, locale)}</p>
                  <p className="text-[12px] text-bone/60">{data.next_session.title} · {data.next_session.weeks}</p>
                  <button type="button" onClick={() => navigate('/workout')} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#D2502A] text-[13px] font-semibold text-white">
                    <Play className="size-4 fill-current" /> {t('dashboard.startSession')}
                  </button>
                </>
              ) : !user ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Link to="/login" className="flex h-11 items-center justify-center rounded-full bg-[#D2502A] text-[13px] font-semibold text-white">{t('common.signIn')}</Link>
                  <Link to="/signup" className="flex h-11 items-center justify-center rounded-full border border-white/20 text-[13px] font-semibold text-bone">{t('nav.signup')}</Link>
                </div>
              ) : (
                <p className="mt-4 text-[13px] text-bone/50">{t('today.none')}</p>
              )}
            </div>
          </div>
        )
      case 'upcoming-events':
        return (
          <div key={id} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] uppercase tracking-tight text-bone">{t('common.upcoming')} {t('nav.events')}</h3>
              <Link to="/events" className="text-[12px] font-medium text-[#C9962E]">{t('common.view')}</Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {(eventsApi.data?.events ?? []).slice(0, 6).map((ev: any) => (
                <Link key={ev.id} to={`/events/${ev.slug}`} className="w-[240px] shrink-0 rounded-[20px] border border-white/8 bg-[#14120F] p-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#D2502A]/15 px-2 py-0.5 text-[10px] font-semibold text-[#D2502A]">{ev.category}</span>
                    {ev.price ? <span className="rounded-full border border-[#C9962E]/40 px-2 py-0.5 text-[10px] text-[#C9962E]">{formatDzd(ev.price, locale)}</span> : null}
                  </div>
                  <p className="mt-3 text-[14px] font-bold text-bone">{ev.title}</p>
                  <p className="mt-2 text-[11px] text-bone/50">{formatDate(ev.event_date, locale)} · {ev.location}</p>
                </Link>
              ))}
              {(eventsApi.data?.events ?? []).length === 0 ? (
                <div className="w-full rounded-[20px] border border-white/8 bg-[#14120F] p-6 text-center text-[13px] text-bone/50">{t('common.noResults')}</div>
              ) : null}
            </div>
          </div>
        )
      case 'this-week':
      case 'quick-stats':
      case 'progress-activity':
        return (
          <div key={id} className="space-y-3">
            <h3 className="font-display text-[18px] uppercase tracking-tight text-bone">{t('mobile.profile.thisWeek')}</h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-[16px] border border-white/8 bg-[#14120F] p-3">
                <p className="font-display text-[22px] font-bold text-[#C9962E]">{data ? calculateStreakDays(data.checkins ?? []) : 0}</p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-bone/50">{t('dashboard.streak')}</p>
              </div>
              <div className="rounded-[16px] border border-[#C6F36B]/40 bg-[#14120F] p-3">
                <p className="font-display text-[22px] font-bold text-[#C6F36B]">{data?.checkins?.length ?? 0}</p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-bone/50">{t('dashboard.sessionsWeek')}</p>
              </div>
              <div className="rounded-[16px] border border-white/8 bg-[#14120F] p-3">
                <p className="font-display text-[22px] font-bold text-[#C9962E]">{(programsApi.data?.programs ?? []).length}</p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-bone/50">{t('nav.programs')}</p>
              </div>
            </div>
          </div>
        )
      case 'active-programs':
      case 'featured-programs':
      case 'my-plan':
        return (
          <div key={id} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] uppercase tracking-tight text-bone">{t('dashboard.activePrograms')}</h3>
              <Link to="/explore" className="text-[12px] font-medium text-[#C9962E]">{t('common.view')}</Link>
            </div>
            <div className="space-y-3">
              {(user ? data?.enrollments ?? [] : (programsApi.data?.programs ?? []).slice(0, 4)).map((program: any) => (
                <Link key={program.id ?? program.slug} to={`/programs/${program.slug}`} className="block overflow-hidden rounded-[20px] border border-white/8 bg-[#14120F]">
                  <div className="flex gap-3 p-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[12px]">
                      <img src={program.cover_url ?? '/images/sthenos/hero_planche.jpg'} alt="" className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/images/sthenos/hero_planche.jpg' }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-bold text-bone">{contentName('program', program, locale)}</p>
                      <p className="mt-1 text-[12px] text-bone/60">{program.subtitle ?? ''}</p>
                      {program.progress !== undefined ? (
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-[#D2502A]" style={{ width: `${program.progress}%` }} />
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )
      case 'last-sessions':
      case 'my-sessions':
        return (
          <div key={id} className="space-y-2">
            <h3 className="font-display text-[18px] uppercase tracking-tight text-bone">{t('mobile.profile.mySessions')}</h3>
            {(data?.checkins ?? []).slice(0, 6).length === 0 ? (
              <div className="rounded-[20px] border border-white/8 bg-[#14120F] p-4 text-center text-[13px] text-bone/50">{t('chart.empty')}</div>
            ) : (
              (data.checkins as string[]).slice(0, 6).map((key: string, idx: number) => (
                <div key={key + idx} className="rounded-[20px] border border-white/8 bg-[#14120F] p-4">
                  <p className="text-[13px] font-medium text-bone">{data?.next_session?.title ?? t('dashboard.todayBand')}</p>
                  <p className="mt-1 text-[11px] text-bone/50">{key}</p>
                </div>
              ))
            )}
          </div>
        )
      case 'recently-viewed':
      case 'bookmarks':
        return null
      default:
        return null
    }
  }

  const visible = sections.filter((s) => s.visible)

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0A0908] text-bone md:hidden">
        <MobileHeader />
        <div className="px-5 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
          {visible.map((s) => renderSection(s.id as TodaySectionId))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0A0908] text-bone md:hidden">
      <MobileHeader />
      <div className="space-y-5 px-5 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
        {visible.map((s) => renderSection(s.id as TodaySectionId))}
      </div>
    </div>
  )
}
