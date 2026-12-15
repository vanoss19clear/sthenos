import { LayoutDashboard, ListChecks, Activity, BarChart3, Users, ReceiptText, CalendarCheck, CreditCard, LineChart } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { cx } from '../lib/cx'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { Container } from './ui'

const athleteNav = [
  { to: '/dashboard', key: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/my-programs', key: 'nav.myPrograms', icon: ListChecks },
  { to: '/today', key: 'nav.today', icon: CalendarCheck },
  { to: '/progress', key: 'nav.progress', icon: BarChart3 },
  { to: '/community', key: 'nav.community', icon: Users },
  { to: '/orders', key: 'nav.orders', icon: ReceiptText },
]

export function AccountShell({ eyebrow, title, lead, action, children }: { eyebrow: string; title: string; lead?: string; action?: ReactNode; children: ReactNode }) {
  const { t } = useI18n()
  const { user } = useAuth()
  return (
    <div className="pt-16 sm:pt-18">
      <div className="border-b border-line bg-paper">
        <Container className="flex flex-col gap-6 py-8 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label">{eyebrow}</p>
              <h1 className="font-display mt-2 text-[clamp(32px,4.5vw,48px)]">{title}</h1>
              {lead ? <p className="mt-2 max-w-2xl text-[14px] text-steel">{lead}</p> : null}
            </div>
            {action}
          </div>
          <nav className="no-scrollbar -mb-1 hidden gap-1 overflow-x-auto border-t border-line pt-4 md:flex" aria-label="Athlete area">
            {athleteNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cx(
                    'inline-flex shrink-0 items-center gap-2 border px-3 py-2 text-[12.5px] transition-colors',
                    isActive ? 'border-ink bg-ink text-bone' : 'border-transparent text-steel hover:border-line hover:text-ink',
                  )
                }
              >
                <item.icon className="size-3.5" />
                {t(item.key)}
              </NavLink>
            ))}
            {user?.role === 'admin' ? (
              <NavLink to="/admin" className="ms-auto hidden shrink-0 px-3 py-2 text-[12px] text-steel hover:text-ink sm:block">
                Admin →
              </NavLink>
            ) : null}
          </nav>
        </Container>
      </div>
      <Container className="py-8 sm:py-12">{children}</Container>

      {/* Floating pill bottom nav on mobile. */}
      <nav className="fixed inset-x-3 bottom-3 z-40 md:hidden" aria-label="Athlete area mobile">
        <div className="flex items-center justify-between rounded-full border border-bone/15 bg-ink/85 px-2 py-2 shadow-sheet backdrop-blur-xl">
          {athleteNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cx(
                  'flex flex-1 flex-col items-center gap-0.5 rounded-full px-2 py-1.5 text-[10px] transition-colors',
                  isActive ? 'bg-bone/90 text-ink' : 'text-bone/70',
                )
              }
            >
              <item.icon className="size-4" />
              <span className="truncate">{t(item.key)}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

const coachNav = [
  { to: '/coach', key: 'coach.profile', icon: Users },
  { to: '/coach/stats', key: 'coach.stats', icon: LineChart },
  { to: '/coach/plans', key: 'coach.plans', icon: CreditCard },
  { to: '/coach/enquiries', key: 'coach.enquiries', icon: ReceiptText },
  { to: '/coach/reviews', key: 'common.reviews', icon: Activity },
]

export function CoachShell({ title, lead, action, children }: { title: string; lead?: string; action?: ReactNode; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <div className="pt-16 sm:pt-18">
      <div className="border-b border-line bg-midnight text-bone">
        <Container className="flex flex-col gap-6 py-8 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-bone/40">{t('coach.title')}</p>
              <h1 className="font-display mt-2 text-[clamp(32px,4.5vw,48px)] text-bone">{title}</h1>
              {lead ? <p className="mt-2 max-w-2xl text-[14px] text-bone/60">{lead}</p> : null}
            </div>
            {action}
          </div>
          <nav className="flex flex-wrap gap-1 border-t border-bone/15 pt-4" aria-label="Coach area">
            {coachNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/coach'}
                className={({ isActive }) =>
                  cx(
                    'inline-flex shrink-0 items-center gap-2 border px-3 py-2 text-[12.5px] transition-colors',
                    isActive ? 'border-bone bg-bone text-ink' : 'border-bone/20 text-bone/65 hover:border-bone/50 hover:text-bone',
                  )
                }
              >
                <item.icon className="size-3.5" />
                {t(item.key)}
              </NavLink>
            ))}
          </nav>
        </Container>
      </div>
      <Container className="py-8 sm:py-12">{children}</Container>
    </div>
  )
}
