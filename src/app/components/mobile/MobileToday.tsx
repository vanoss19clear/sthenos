import { Play } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { useMemo } from 'react'
import type { Program } from '../../../shared/types'
import { useAuth } from '../../lib/auth'
import { useApi } from '../../lib/useApi'
import { useI18n } from '../../lib/i18n'
import { calculateStreakDays } from '../../lib/trainingMath'
import { contentName } from '../../lib/content-i18n'

export const TODAY_SECTIONS = [
  'today-session',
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
  const sections = useMemo(() => loadTodaySections(user?.id), [user?.id])

  if (!user) {
    return (
      <div className="min-h-screen bg-midnight text-bone md:hidden">
        <div className="px-5 pt-[calc(env(safe-area-inset-top,0px)+20px)] pb-6">
          <h1 className="font-display text-[34px] leading-none tracking-tight">{t('common.today')}</h1>
          <p className="mt-3 text-[14px] text-bone/60">{t('dashboard.noPrograms')}</p>
          <div className="mt-6 grid gap-3">
            <Link to="/login" className="flex h-12 items-center justify-center rounded-full bg-ember text-[14px] font-semibold text-white">
              {t('nav.login')}
            </Link>
            <Link to="/signup" className="flex h-12 items-center justify-center rounded-full border border-white/20 text-[14px] font-semibold text-bone">
              {t('nav.signup')}
            </Link>
          </div>
          <div className="mt-8 space-y-3">
            {(programsApi.data?.programs ?? []).slice(0, 4).map((program) => (
              <Link key={program.id} to={`/programs/${program.slug}`} className="block rounded-2xl border border-white/10 bg-[#141411] p-4">
                <p className="text-[15px] font-bold">{contentName('program', program, locale)}</p>
                <p className="mt-1 text-[12px] text-bone/60">{program.subtitle}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const visible = sections.filter((s) => s.visible)

  const renderSection = (id: TodaySectionId) => {
    switch (id) {
      case 'today-session':
        return data?.next_session ? (
          <div key={id} className="rounded-2xl border border-white/10 bg-[#141411] p-4">
            <p className="text-[11px] text-bone/50">{t('dashboard.nextSession')}</p>
            <p className="mt-1 text-[16px] font-bold">{contentName('program', { id: data.next_session.program_id, title: data.next_session.program_title }, locale)}</p>
            <p className="mt-1 text-[12px] text-bone/60">{data.next_session.title} · {data.next_session.weeks}</p>
            <button type="button" onClick={() => navigate('/workout')} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ember text-[13px] font-semibold text-white">
              <Play className="size-4 fill-current" /> {t('dashboard.startSession')}
            </button>
          </div>
        ) : (
          <div key={id} className="rounded-2xl border border-white/10 bg-[#141411] p-4 text-center text-[13px] text-bone/50">
            {t('today.none')}
          </div>
        )
      case 'my-plan':
        return (
          <div key={id} className="space-y-2">
            <p className="text-[12px] font-semibold text-bone/70">{t('dashboard.activePrograms')}</p>
            {(data?.enrollments ?? []).length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141411] p-4 text-center text-[13px] text-bone/50">{t('myPrograms.empty')}</div>
            ) : (
              data.enrollments.map((p: any) => (
                <Link key={p.id} to={`/programs/${p.slug}`} className="block rounded-2xl border border-white/10 bg-[#141411] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[14px] font-bold">{contentName('program', p, locale)}</p>
                    <span className="text-[11px] text-bone/50">{p.progress}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-ember" style={{ width: `${p.progress}%` }} />
                  </div>
                </Link>
              ))
            )}
          </div>
        )
      case 'last-sessions':
      case 'my-sessions':
        return (
          <div key={id} className="space-y-2">
            <p className="text-[12px] font-semibold text-bone/70">{t('mobile.profile.mySessions')}</p>
            {(data?.checkins ?? []).slice(0, 6).length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141411] p-4 text-center text-[13px] text-bone/50">{t('chart.empty')}</div>
            ) : (
              (data.checkins as string[]).slice(0, 6).map((key: string, idx: number) => (
                <div key={key + idx} className="rounded-2xl border border-white/10 bg-[#141411] p-4">
                  <p className="text-[13px] font-medium">{data?.next_session?.title ?? t('dashboard.todayBand')}</p>
                  <p className="mt-1 text-[11px] text-bone/50">{key}</p>
                </div>
              ))
            )}
          </div>
        )
      case 'recently-viewed':
        return (
          <div key={id} className="rounded-2xl border border-white/10 bg-[#141411] p-4 text-center text-[13px] text-bone/50">
            {t('common.noResults')}
          </div>
        )
      case 'featured-programs':
        return (
          <div key={id} className="space-y-2">
            <p className="text-[12px] font-semibold text-bone/70">{t('home.featuredPrograms')}</p>
            {(programsApi.data?.programs ?? []).filter((p) => p.featured).slice(0, 4).map((program) => (
              <Link key={program.id} to={`/programs/${program.slug}`} className="block rounded-2xl border border-white/10 bg-[#141411] p-4">
                <p className="text-[14px] font-bold">{contentName('program', program, locale)}</p>
                <p className="mt-1 text-[12px] text-bone/60">{program.subtitle}</p>
              </Link>
            ))}
          </div>
        )
      case 'bookmarks':
        return (
          <div key={id} className="rounded-2xl border border-white/10 bg-[#141411] p-4 text-center text-[13px] text-bone/50">
            {t('common.noResults')}
          </div>
        )
      case 'progress-activity':
        return (
          <div key={id} className="rounded-2xl border border-white/10 bg-[#141411] p-4">
            <p className="text-[12px] text-bone/50">{t('dashboard.streak')}</p>
            <p className="mt-1 text-[22px] font-bold text-ember">{data?.checkins?.length ?? 0}</p>
          </div>
        )
      case 'quick-stats':
        return (
          <div key={id} className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-[#141411] p-4">
              <p className="text-[11px] text-bone/50">{t('dashboard.streak')}</p>
              <p className="mt-1 text-[18px] font-bold text-ember">{data ? calculateStreakDays(data.checkins ?? []) : 0}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#141411] p-4">
              <p className="text-[11px] text-bone/50">{t('dashboard.sessionsWeek')}</p>
              <p className="mt-1 text-[18px] font-bold text-ember">{data?.checkins?.length ?? 0}</p>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-midnight text-bone md:hidden">
      <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top,0px)+16px)] pb-4">
        <h1 className="font-display text-[34px] leading-none tracking-tight">{t('common.today')}</h1>
        <Link to="/customize-today" className="rounded-full border border-white/15 px-3 py-1.5 text-[12px] text-bone/80">
          {t('common.edit')}
        </Link>
      </div>
      <div className="space-y-4 px-5 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
        {visible.map((s) => renderSection(s.id as TodaySectionId))}
      </div>
    </div>
  )
}
