import {
  Activity,
  BarChart3,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  LineChart,
  ListChecks,
  ReceiptText,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { useAuth } from '../lib/auth'
import { cx } from '../lib/cx'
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

export function AccountShell({
  eyebrow,
  title,
  lead,
  action,
  children,
}: {
  eyebrow: string
  title: string
  lead?: string
  action?: ReactNode
  children: ReactNode
}) {
  const { t } = useI18n()
  const { user } = useAuth()
  return (
    <div className="pt-14 sm:pt-16">
      <div className="border-b border-line bg-paper">
        <Container className="flex flex-col gap-5 py-8 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label">{eyebrow}</p>
              <h1 className="font-display mt-2 text-[clamp(32px,4.5vw,52px)] leading-[0.95] text-balance">
                {title}
              </h1>
              {lead ? <p className="mt-2 max-w-2xl text-[14px] text-steel">{lead}</p> : null}
            </div>
            {action}
          </div>

          <nav
            className="no-scrollbar -mb-1 flex gap-1.5 overflow-x-auto border-t border-line pt-4"
            aria-label="Athlete area"
          >
            {athleteNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cx(
                    'inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[12.5px] whitespace-nowrap transition-colors md:min-h-0',
                    isActive
                      ? 'border-ink bg-ink text-bone'
                      : 'border-line bg-bone/60 text-steel hover:border-ink hover:text-ink',
                  )
                }
              >
                <item.icon className="size-3.5" />
                {t(item.key)}
              </NavLink>
            ))}
            {user?.role === 'coach' || user?.coach_status ? (
              <NavLink
                to="/coach"
                className="ms-auto hidden shrink-0 items-center gap-1 rounded-full border border-line px-3.5 py-2 text-[12px] text-steel hover:border-ink hover:text-ink sm:inline-flex"
              >
                {t('nav.coachArea')} →
              </NavLink>
            ) : null}
            {user?.role === 'admin' ? (
              <NavLink
                to="/admin"
                className="ms-2 hidden shrink-0 items-center gap-1 rounded-full border border-line px-3.5 py-2 text-[12px] text-steel hover:border-ink hover:text-ink sm:inline-flex"
              >
                {t('nav.admin')} →
              </NavLink>
            ) : null}
          </nav>
        </Container>
      </div>
      <Container className="py-8 sm:py-12">{children}</Container>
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

export function CoachShell({
  title,
  lead,
  action,
  children,
}: {
  title: string
  lead?: string
  action?: ReactNode
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="pt-14 sm:pt-16">
      <div className="border-b border-midnight-line bg-midnight text-bone">
        <Container className="flex flex-col gap-5 py-8 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-bone/45">{t('coach.title')}</p>
              <h1 className="font-display mt-2 text-[clamp(32px,4.5vw,52px)] leading-[0.95] text-bone">
                {title}
              </h1>
              {lead ? <p className="mt-2 max-w-2xl text-[14px] text-bone/65">{lead}</p> : null}
            </div>
            {action}
          </div>
          <nav
            className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-bone/15 pt-4"
            aria-label="Coach area"
          >
            {coachNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/coach'}
                className={({ isActive }) =>
                  cx(
                    'inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[12.5px] whitespace-nowrap transition-colors md:min-h-0',
                    isActive
                      ? 'border-bone bg-bone text-ink'
                      : 'border-bone/20 text-bone/70 hover:border-bone/50 hover:text-bone',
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
