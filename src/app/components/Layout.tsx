import { ArrowUpRight, ChevronDown, LogOut, UserPlus } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import type { Locale } from '../../shared/types'
import { useAuth } from '../lib/auth'
import { cx } from '../lib/cx'
import { useI18n } from '../lib/i18n'
import { MobileBottomPill } from './MobileBottomPill'
import { NotificationsBell } from './NotificationsBell'
import { Avatar, Container } from './ui'

const navItems = [
  { to: '/programs', key: 'nav.programs' },
  { to: '/exercises', key: 'nav.exercises' },
  { to: '/coaches', key: 'nav.coaches' },
  { to: '/events', key: 'nav.events' },
  { to: '/pricing', key: 'nav.pricing' },
]

function Wordmark({ onDark = false, variant = 'horizontal' }: { onDark?: boolean; variant?: 'horizontal' | 'stacked' }) {
  void onDark
  if (variant === 'stacked') {
    return (
      <Link to="/" dir="ltr" className="group inline-flex shrink-0 items-center" aria-label="STHENOS">
        <img
          src="/brand/logo-tile-stacked.png"
          alt="STHENOS"
          width={900}
          height={493}
          decoding="async"
          className="h-auto w-[190px] sm:w-[220px]"
        />
      </Link>
    )
  }

  if (!onDark) {
    return (
      <Link to="/" dir="ltr" className="group inline-flex min-h-[44px] shrink-0 items-center gap-2" aria-label="STHENOS">
        <img
          src="/brand/logo-badge-512.png"
          alt=""
          aria-hidden
          width={512}
          height={512}
          decoding="async"
          className="h-9 w-9 shrink-0 rounded-md sm:h-11 sm:w-11"
        />
        <span className="font-display text-[20px] font-bold tracking-[-0.02em] leading-none text-ink sm:text-[22px]">
          STHENOS
        </span>
      </Link>
    )
  }

  return (
    <Link to="/" dir="ltr" className="group inline-flex min-h-[44px] shrink-0 items-center" aria-label="STHENOS">
      <img
        src="/brand/logo-horizontal.png"
        alt="STHENOS"
        width={960}
        height={207}
        decoding="async"
        className="hidden h-7 w-auto min-[380px]:block sm:h-8 md:h-9"
      />
      <img
        src="/brand/logo-mark.png"
        alt="STHENOS"
        width={827}
        height={512}
        decoding="async"
        className="block h-7 w-auto min-[380px]:hidden"
      />
    </Link>
  )
}

export function LocaleSwitch({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useI18n()
  const locales: Locale[] = ['en', 'fr', 'ar']
  return (
    <div
      className={cx(
        'inline-flex shrink-0 items-center gap-0.5 rounded-full border border-line/80 p-0.5',
        compact && 'border-bone/20',
      )}
      role="group"
      aria-label="Language"
    >
      {locales.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => setLocale(item)}
          aria-pressed={locale === item}
          className={cx(
            'min-h-[44px] min-w-[40px] rounded-full px-2 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 md:min-h-[32px] md:min-w-[34px]',
            locale === item
              ? compact
                ? 'bg-bone text-ink'
                : 'bg-ink text-bone'
              : compact
                ? 'text-bone/65 hover:text-bone'
                : 'text-steel hover:text-ink',
          )}
        >
          {item}
        </button>
      ))}
    </div>
  )
}

function AccountMenu() {
  const { user, logout } = useAuth()
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])

  if (!user) {
    return (
      <Link
        to="/signup"
        aria-label={t('nav.signup')}
        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-ink px-3.5 text-[12.5px] font-medium text-bone transition-colors hover:bg-ember whitespace-nowrap sm:px-4"
      >
        <UserPlus className="size-4 sm:hidden" />
        <span className="hidden sm:inline">{t('nav.signup')}</span>
      </Link>
    )
  }

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-paper py-1 pe-2.5 ps-1.5 transition-colors hover:border-ink whitespace-nowrap"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Avatar name={user.name} size={26} />
        <span className="hidden max-w-24 truncate text-[12.5px] font-medium sm:block">
          {user.name.split(' ')[0]}
        </span>
        <ChevronDown className="size-3.5 text-steel" />
      </button>

      {open ? (
        <div
          className="absolute end-0 z-50 mt-2 w-60 rounded-xl border border-line bg-paper p-1.5 shadow-menu animate-sheet"
          role="menu"
        >
          <p className="truncate px-3 py-2 text-[12px] text-steel">{user.email}</p>
          <div className="my-1 h-px bg-line" />
          {[
            { to: '/dashboard', label: t('nav.dashboard') },
            { to: '/today', label: t('nav.today') },
            { to: '/my-programs', label: t('nav.myPrograms') },
            { to: '/progress', label: t('nav.progress') },
            { to: '/community', label: t('nav.community') },
            { to: '/orders', label: t('nav.orders') },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-[13px] transition-colors hover:bg-bone-2 md:min-h-0"
              role="menuitem"
            >
              {item.label}
            </Link>
          ))}
          <div className="my-1 h-px bg-line" />
          {user.role === 'coach' || user.coach_status ? (
            <Link
              to="/coach"
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-[13px] transition-colors hover:bg-bone-2 md:min-h-0"
              role="menuitem"
            >
              {t('nav.coachArea')}
            </Link>
          ) : (
            <Link
              to="/coach/apply"
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-[13px] transition-colors hover:bg-bone-2 md:min-h-0"
              role="menuitem"
            >
              {t('coach.apply')}
            </Link>
          )}
          {user.role === 'admin' ? (
            <Link
              to="/admin"
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-[13px] font-medium transition-colors hover:bg-bone-2 md:min-h-0"
              role="menuitem"
            >
              {t('nav.admin')}
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => void logout()}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-[13px] text-steel transition-colors hover:bg-bone-2 hover:text-ink md:min-h-0"
            role="menuitem"
          >
            <LogOut className="size-3.5" />
            {t('nav.logout')}
          </button>
        </div>
      ) : null}
    </div>
  )
}

export function Header() {
  const { t } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-bone"
      >
        {t('common.skipToContent')}
      </a>

      {/* Strict 3-zone Top Bar Contract; single blur rule keeps mobile header crisp while bottom pill holds glass */}
      <header
        className={cx(
          'fixed inset-x-0 top-0 z-40 border-b pt-[env(safe-area-inset-top,0px)] transition-[background-color,border-color] duration-[var(--dur-3)]',
          scrolled
            ? 'border-line/70 bg-bone/[0.97] md:bg-bone/85 md:backdrop-blur-xl'
            : 'border-transparent bg-bone/[0.94] md:bg-bone/75 md:backdrop-blur-md',
        )}
      >
        <Container className="flex h-14 items-center justify-between gap-3 sm:h-16 sm:gap-8">
          <Wordmark />

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
            {navItems.map((item) => {
              const active = pathname === item.to || pathname.startsWith(item.to + '/')
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={cx(
                    'relative py-1.5 text-[13px] whitespace-nowrap shrink-0 transition-colors',
                    active ? 'font-semibold text-ink' : 'font-medium text-steel hover:text-ink',
                  )}
                >
                  {t(item.key)}
                  {active ? (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-ember"
                    />
                  ) : null}
                </NavLink>
              )
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <LocaleSwitch />
            <div className="hidden sm:block">
              <NotificationsBell />
            </div>
            <AccountMenu />
          </div>
        </Container>
      </header>

      <MobileBottomPill />
    </>
  )
}

export function Footer() {
  const { t } = useI18n()
  const columns = [
    {
      title: t('footer.platform'),
      links: [
        { to: '/programs', label: t('nav.programs') },
        { to: '/exercises', label: t('nav.exercises') },
        { to: '/coaches', label: t('nav.coaches') },
        { to: '/events', label: t('nav.events') },
        { to: '/community', label: t('nav.community') },
      ],
    },
    {
      title: t('footer.company'),
      links: [
        { to: '/about', label: t('nav.about') },
        { to: '/blog', label: t('nav.blog') },
        { to: '/pricing', label: t('nav.pricing') },
        { to: '/contact', label: t('nav.contact') },
        { to: '/coach/apply', label: t('coach.apply') },
      ],
    },
    {
      title: t('footer.legal'),
      links: [
        { to: '/pricing', label: 'CCP · BaridiMob · Chargily' },
        { to: '/login', label: t('nav.login') },
        { to: '/signup', label: t('nav.signup') },
      ],
    },
  ]

  return (
    <footer className="mt-20 border-t border-midnight-line bg-midnight pb-[calc(7rem+env(safe-area-inset-bottom,0px))] text-bone md:pb-12">
      <Container className="py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_repeat(3,1fr)]">
          <div>
            <Wordmark onDark variant="stacked" />
            <p className="mt-6 max-w-xs text-[14px] leading-relaxed text-bone/65">
              {t('footer.tagline')}
            </p>
            <p className="mt-6 text-[13px] text-bone/45">{t('footer.location')}</p>
            <a
              href="mailto:hello@sthenos.dz"
              className="mt-1 inline-flex min-h-[44px] items-center gap-1 text-[13px] text-bone/85 transition-colors hover:text-ember md:min-h-0"
            >
              hello@sthenos.dz <ArrowUpRight className="size-3" />
            </a>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="label text-bone/45">{column.title}</p>
              <ul className="mt-4 space-y-1 md:space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link
                      to={link.to}
                      className="inline-flex min-h-[44px] items-center text-[13px] text-bone/75 transition-colors hover:text-bone md:min-h-0"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-bone/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-bone/45">
            © {new Date().getFullYear()} STHENOS. {t('footer.rights')}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-bone/60">
            <a
              href="https://github.com/vanoss19clear/sthenos/releases/download/android-v3/STHENOS.apk"
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-[44px] items-center text-[12px] text-bone/80 transition-colors hover:text-bone md:min-h-0"
            >
              {t('common.androidApp')}
            </a>
            <span aria-hidden>·</span>
            <span>CCP</span>
            <span aria-hidden>·</span>
            <span>BaridiMob</span>
            <span aria-hidden>·</span>
            <span>Chargily</span>
            <span className="ms-2">
              <LocaleSwitch compact />
            </span>
          </div>
        </div>
      </Container>
    </footer>
  )
}
