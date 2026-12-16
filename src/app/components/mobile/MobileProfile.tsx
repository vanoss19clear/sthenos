import { Award, Calendar, Heart, Play, Settings, Zap } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { AuthUser, ProgressRecord } from '../../../shared/types'
import type { DashboardData } from '../../pages/Athlete'
import { Avatar } from '../ui'
import { contentName } from '../../lib/content-i18n'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { relativeDays } from '../../lib/api'
import { motion } from 'motion/react'

type Props = {
  user: AuthUser | null
  data: DashboardData | null
  loading: boolean
  error: Error | null
  reload: () => void
  progressData: { records: ProgressRecord[] } | null
  streak: number
  sessionsWeek: number
  bestLift: string
  estimatedMinutes: number
  checking: boolean
  checkedIn: boolean
  onCheckIn: () => void
}

export function MobileProfile(props: Props) {
  const { logout } = useAuth()
  const { t, locale } = useI18n()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'activity' | 'sessions' | 'achievements'>('activity')
  const user = props.user
  const data = props.data
  const handle = user ? user.email.split('@')[0] : ''
  const records = props.progressData?.records ?? []

  const chartPoints = useMemo(() => {
    const pts = records
      .filter((r) => r.pullup_max !== null && r.pullup_max !== undefined)
      .map((r) => ({ date: r.record_date, value: Number(r.pullup_max) }))
      .sort((a, b) => a.date.localeCompare(b.date))
    return pts
  }, [records])

  const tabs: { id: 'activity' | 'sessions' | 'achievements'; label: string }[] = [
    { id: 'activity', label: t('mobile.profile.activity') },
    { id: 'sessions', label: t('mobile.profile.mySessions') },
    { id: 'achievements', label: t('mobile.profile.achievements') },
  ]

  return (
    <div className="min-h-screen bg-midnight text-bone md:hidden">
      {/* top gradient glow */}
      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-64"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(191,70,31,0.45) 0%, rgba(191,70,31,0.12) 40%, transparent 70%)' }}
          aria-hidden
        />
        <div className="relative px-5 pt-[calc(env(safe-area-inset-top,0px)+16px)] pb-6">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-[34px] leading-none tracking-tight">{t('mobile.profile')}</h1>
            <div className="flex items-center gap-2">
              <Link to="/customize-today" aria-label="Customize" className="grid size-10 place-items-center rounded-full bg-white/5 text-bone/80">
                <Settings className="size-5" />
              </Link>
            </div>
          </div>

          {/* athlete row */}
          <div className="mt-6 flex items-center gap-4">
            <div className="relative">
              <Avatar name={user?.name ?? 'Athlete'} src={undefined} size={72} />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-ember px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow">
                STHENOS
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[18px] font-semibold">{user?.name ?? 'Athlete'}</p>
              <p className="truncate text-[13px] text-bone/60">@{handle}</p>
            </div>
          </div>

          {/* segmented tabs */}
          <div className="mt-6">
            <div className="relative flex items-center gap-6 border-b border-white/10 pb-2">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative pb-2 text-[14px] font-medium transition-colors ${tab === item.id ? 'text-ember' : 'text-bone/60'}`}
                >
                  {item.label}
                  {tab === item.id ? (
                    <motion.span
                      layoutId="mobile-profile-tab-pill"
                      className="absolute inset-x-0 -bottom-2 h-0.5 rounded-full bg-ember"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
        {tab === 'activity' ? (
          <div className="space-y-4">
            {/* This week card */}
            <div className="rounded-2xl border border-white/10 bg-[#141411] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-bone/50">{t('mobile.profile.thisWeek')}</span>
                <button type="button" className="text-[12px] text-ember">{t('mobile.profile.showMore')} &gt;</button>
              </div>
              <p className="mt-2 text-[26px] font-bold">
                {t('mobile.profile.load')}: {props.sessionsWeek}
              </p>
              <p className="mt-1 text-[12px] text-bone/50">
                {t('mobile.profile.nextTarget')} {props.bestLift === '—' ? '0-5' : props.bestLift}
              </p>
              {/* chart */}
              <div className="mt-4">
                <svg viewBox="0 0 320 120" className="h-auto w-full" role="img" aria-label="activity">
                  {/* target band */}
                  <rect x="0" y="20" width="320" height="40" fill="rgba(191,70,31,0.08)" />
                  {/* flat line at 0 if empty */}
                  {chartPoints.length === 0 ? (
                    <line x1="0" y1="100" x2="320" y2="100" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                  ) : (
                    <>
                      <polyline
                        points={chartPoints.map((p, i) => `${(i / Math.max(1, chartPoints.length - 1)) * 320},${120 - (p.value / (Math.max(...chartPoints.map((x) => x.value), 1))) * 80 - 20}`).join(' ')}
                        fill="none"
                        stroke="#bf461f"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </>
                  )}
                  {/* x-axis dates */}
                  {chartPoints.length > 0 ? (
                    <>
                      <text x="0" y="118" fontSize="9" fill="rgba(255,255,255,0.4)">{chartPoints[0].date.slice(5)}</text>
                      <text x="320" y="118" textAnchor="end" fontSize="9" fill="rgba(255,255,255,0.4)">{chartPoints[chartPoints.length - 1].date.slice(5)}</text>
                    </>
                  ) : (
                    <text x="160" y="118" textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.4)">—</text>
                  )}
                </svg>
              </div>
            </div>

            {data?.next_session ? (
              <button
                type="button"
                onClick={() => navigate('/workout')}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ember text-[14px] font-semibold text-white"
              >
                <Play className="size-4 fill-current" /> {t('dashboard.startSession')}
              </button>
            ) : null}

            {/* session feed */}
            <div className="space-y-3">
              {(data?.checkins ?? []).slice(0, 6).map((key, idx) => (
                <div key={key + idx} className="rounded-2xl border border-white/10 bg-[#141411] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={user?.name ?? 'Athlete'} size={36} />
                      <div>
                        <p className="text-[13px] font-medium">@{handle}</p>
                        <p className="text-[11px] text-bone/50">{relativeDays(key)}</p>
                      </div>
                    </div>
                    <span className="rounded-full border border-white/20 px-2 py-0.5 text-[10px] text-bone/70">{t('mobile.profile.program')}</span>
                  </div>
                  <p className="mt-3 text-[15px] font-bold">{data?.next_session?.title ?? t('dashboard.todayBand')}</p>
                  <div className="mt-3 flex items-center gap-4 text-[11px] text-bone/60">
                    <span className="flex items-center gap-1"><Calendar className="size-3.5 text-ember" /> {data?.next_session ? `${props.estimatedMinutes} min` : '—'}</span>
                    <span className="flex items-center gap-1"><Zap className="size-3.5 text-ember" /> {records.length > 0 ? records[records.length - 1].pullup_max ?? 0 : 0}</span>
                    <span className="flex items-center gap-1"><Award className="size-3.5 text-ember" /> {props.streak}</span>
                    <Heart className="ms-auto size-4 text-bone/40" />
                  </div>
                </div>
              ))}
              {(data?.checkins ?? []).length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#141411] p-6 text-center text-[13px] text-bone/50">
                  {t('chart.empty')}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {tab === 'sessions' ? (
          <div className="space-y-3">
            {(data?.enrollments ?? []).length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141411] p-6 text-center text-[13px] text-bone/50">
                {t('myPrograms.empty')}
              </div>
            ) : (
              data?.enrollments.map((p) => (
                <Link
                  key={p.id}
                  to={`/programs/${p.slug}`}
                  className="block rounded-2xl border border-white/10 bg-[#141411] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[15px] font-bold">{contentName('program', p, locale)}</p>
                    <span className="text-[11px] text-bone/50">{p.progress}%</span>
                  </div>
                  <p className="mt-1 text-[12px] text-bone/50">{p.completed_sessions} / {p.total_sessions} {t('common.sessions')}</p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-ember" style={{ width: `${p.progress}%` }} />
                  </div>
                </Link>
              ))
            )}
          </div>
        ) : null}

        {tab === 'achievements' ? (
          <div className="space-y-3">
            {[
              { label: t('mobile.profile.totalSessions'), value: data?.checkins.length ?? 0 },
              { label: t('mobile.profile.streak'), value: props.streak },
              { label: t('dashboard.bestLift'), value: props.bestLift },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#141411] p-4">
                <span className="text-[13px] text-bone/70">{item.label}</span>
                <span className="text-[18px] font-bold text-ember">{item.value}</span>
              </div>
            ))}
            {(data?.checkins.length ?? 0) === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141411] p-6 text-center text-[13px] text-bone/50">
                {t('mobile.profile.achievements.empty')}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* secondary links */}
        <div className="mt-6 grid grid-cols-2 gap-2">
          {[
            { to: '/coaches', label: t('nav.coaches') },
            { to: '/events', label: t('nav.events') },
            { to: '/blog', label: t('nav.blog') },
            { to: '/pricing', label: t('nav.pricing') },
            { to: '/about', label: t('nav.about') },
            { to: '/contact', label: t('nav.contact') },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-[12px] font-medium text-bone/80">
              {item.label}
            </Link>
          ))}
        </div>
        <a href="/STHENOS.apk" target="_blank" rel="noopener" className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-white/15 px-3 text-[12px] text-bone/80">
          {t('common.getTheApp')}
        </a>
        {props.user ? (
          <button type="button" onClick={() => void logout()} className="mt-3 w-full text-[12px] text-bone/60">
            {t('nav.logout')}
          </button>
        ) : null}
      </div>
    </div>
  )
}

