import { Link } from 'react-router'
import type { AuthUser, ProgressRecord } from '../../../shared/types'
import type { DashboardData } from '../../pages/Athlete'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { MobileHeader } from './MobileHeader'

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
  const { t } = useI18n()
  const user = props.user
  const data = props.data

  return (
    <div className="min-h-screen bg-[#0A0908] text-bone md:hidden">
      <MobileHeader />
      <div className="px-5 pt-2 pb-6">
        <h1 className="text-center font-display text-[30px] uppercase leading-none tracking-tight text-bone">{t('mobile.profile')}</h1>
        <div className="mt-6 rounded-[20px] border border-white/8 bg-[#14120F] p-5 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-[#D2502A] to-[#C9962E] p-[2px]">
            <div className="grid size-full place-items-center rounded-full bg-[#14120F]">
              <span className="font-display text-[22px] uppercase text-bone">{user?.name?.split(' ').map((p) => p[0]).join('').slice(0, 2) ?? 'A'}</span>
            </div>
          </div>
          <p className="mt-4 font-display text-[22px] uppercase tracking-tight text-bone">{user?.name ?? 'Athlete'}</p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-bone/50">CALISTHENICS PERFORMANCE</p>
          <span className="mt-3 inline-flex rounded-full bg-[#D2502A]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D2502A]">BEGINNER</span>
          {!user ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link to="/login" className="flex h-11 items-center justify-center rounded-full bg-[#D2502A] text-[13px] font-semibold text-white">{t('common.signIn')}</Link>
              <Link to="/signup" className="flex h-11 items-center justify-center rounded-full border border-white/20 text-[13px] font-semibold text-bone">{t('nav.signup')}</Link>
            </div>
          ) : null}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-[16px] border border-white/8 bg-[#14120F] p-3 text-center">
            <p className="font-display text-[20px] font-bold text-[#C9962E]">{props.streak}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-bone/50">{t('dashboard.streak')}</p>
          </div>
          <div className="rounded-[16px] border border-[#C6F36B]/40 bg-[#14120F] p-3 text-center">
            <p className="font-display text-[20px] font-bold text-[#C6F36B]">{props.sessionsWeek}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-bone/50">{t('dashboard.sessionsWeek')}</p>
          </div>
          <div className="rounded-[16px] border border-white/8 bg-[#14120F] p-3 text-center">
            <p className="font-display text-[20px] font-bold text-[#C9962E]">{props.progressData?.records.length ?? 0}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-bone/50">Badges</p>
          </div>
        </div>
        <div className="mt-4 rounded-[20px] border border-white/8 bg-[#14120F] p-2">
          {[
            { to: '/my-programs', label: t('nav.myPrograms'), count: data?.enrollments?.length ?? 0 },
            { to: '/dashboard', label: t('common.bookmarks'), count: 0 },
            { to: '/progress', label: t('nav.progress'), count: props.progressData?.records.length ?? 0 },
          ].map((row) => (
            <Link key={row.label} to={row.to} className="flex items-center justify-between rounded-[16px] px-3 py-3">
              <span className="text-[14px] font-medium text-bone">{row.label}</span>
              <span className="text-[12px] text-bone/50">{row.count} ›</span>
            </Link>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            { to: '/coaches', label: t('nav.coaches') },
            { to: '/events', label: t('nav.events') },
            { to: '/blog', label: t('nav.blog') },
            { to: '/pricing', label: t('nav.pricing') },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-[12px] font-medium text-bone/80">{item.label}</Link>
          ))}
        </div>
        {user ? (
          <button type="button" onClick={() => void logout()} className="mt-4 w-full text-[12px] text-bone/60">{t('nav.logout')}</button>
        ) : null}
      </div>
    </div>
  )
}
