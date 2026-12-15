import { ArrowUpRight, ChevronDown, LogOut, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import type { Locale } from '../../shared/types'
import { useAuth } from '../lib/auth'
import { cx } from '../lib/cx'
import { useI18n } from '../lib/i18n'
import { NotificationsBell } from './NotificationsBell'
import { Avatar, Container } from './ui'

const navItems = [
  { to: '/programs', key: 'nav.programs' },
  { to: '/exercises', key: 'nav.exercises' },
  { to: '/coaches', key: 'nav.coaches' },
  { to: '/events', key: 'nav.events' },
  { to: '/blog', key: 'nav.blog' },
  { to: '/pricing', key: 'nav.pricing' },
]

function Wordmark({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="STHENOS home">
      <span className={cx('grid size-7 place-items-center border', onDark ? 'border-bone/40' : 'border-ink')} aria-hidden>
        <span className={cx('size-2.5 rotate-45', onDark ? 'bg-bone' : 'bg-ember')} />
      </span>
      <span className="leading-none">
        <span className={cx('font-display block text-[20px] tracking-[-0.02em]', onDark ? 'text-bone' : 'text-ink')}>STHENOS</span>
        <span className={cx('label mt-0.5 block text-[8px] tracking-[0.24em]', onDark ? 'text-bone/55' : 'text-steel')}>APEX CALISTHENICS</span>
      </span>
    </Link>
  )
}

export function LocaleSwitch({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useI18n()
  const locales: Locale[] = ['en', 'fr', 'ar']
  return (
    <div className={cx('flex items-center gap-0.5 border border-line p-0.5', compact && 'border-0 p-0')} role="group" aria-label="Language">
      {locales.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => setLocale(item)}
          aria-pressed={locale === item}
          className={cx('px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors', locale === item ? 'bg-ink text-bone' : 'text-steel hover:text-ink')}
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
      <div className="flex items-center gap-2">
        <Link to="/login" className="hidden px-2 text-[13px] font-medium text-steel hover:text-ink sm:block">
          {t('nav.login')}
        </Link>
        <Link to="/signup" className="h-9 border border-ink bg-ink px-4 text-[13px] font-medium leading-[34px] text-bone transition-colors hover:bg-ink-2">
          {t('nav.signup')}
        </Link>
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 border border-line bg-paper py-1 pe-2 ps-1 hover:border-line-2"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Avatar name={user.name} size={26} />
        <span className="hidden max-w-24 truncate text-[13px] font-medium sm:block">{user.name.split(' ')[0]}</span>
        <ChevronDown className="size-3.5 text-steel" />
      </button>
      {open ? (
        <div className="absolute end-0 z-50 mt-2 w-60 border border-line bg-paper p-1.5 shadow-menu animate-sheet" role="menu">
          <p className="px-3 py-2 text-[12px] text-steel">{user.email}</p>
          <div className="my-1 h-px bg-line" />
          {[
            { to: '/dashboard', label: t('nav.dashboard') },
            { to: '/my-programs', label: t('nav.myPrograms') },
            { to: '/progress', label: t('nav.progress') },
            { to: '/community', label: t('nav.community') },
            { to: '/orders', label: t('nav.orders') },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="block px-3 py-2 text-[13px] hover:bg-bone-2" role="menuitem">
              {item.label}
            </Link>
          ))}
          <div className="my-1 h-px bg-line" />
          {(user.role === 'coach' || user.coach_status) ? (
            <Link to="/coach" className="block px-3 py-2 text-[13px] hover:bg-bone-2" role="menuitem">
              {t('nav.coachArea')}
            </Link>
          ) : (
            <Link to="/coach/apply" className="block px-3 py-2 text-[13px] hover:bg-bone-2" role="menuitem">
              {t('coach.apply')}
            </Link>
          )}
          {user.role === 'admin' ? (
            <Link to="/admin" className="block px-3 py-2 text-[13px] font-medium hover:bg-bone-2" role="menuitem">
              {t('nav.admin')}
            </Link>
          ) : null}
          <button type="button" onClick={() => void logout()} className="flex w-full items-center gap-2 px-3 py-2 text-start text-[13px] text-steel hover:bg-bone-2" role="menuitem">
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
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-bone">
        {t('common.skipToContent')}
      </a>
      <header className={cx('fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-[var(--dur-3)]', scrolled ? 'border-line/60 bg-bone/80 backdrop-blur-xl' : 'border-transparent bg-bone/70 backdrop-blur-md')}>
        <Container className="flex h-16 items-center justify-between gap-6 sm:h-18">
          <Wordmark />
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => cx('relative pb-1 text-[13px] transition-colors hover:text-ink', isActive ? 'font-medium text-ink after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-acid' : 'text-steel')}
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <LocaleSwitch />
            </div>
            <div className="hidden sm:block">
              <AccountMenu />
            </div>
            <div className="hidden sm:block">
              <NotificationsBell />
            </div>
            <button type="button" onClick={() => setOpen(true)} className="grid size-9 place-items-center border border-line lg:hidden" aria-label={t('nav.menu')}>
              <Menu className="size-4" />
            </button>
          </div>
        </Container>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-bone lg:hidden animate-sheet">
          <div className="flex h-16 items-center justify-between border-b border-line px-5 sm:h-18 sm:px-8">
            <Wordmark />
            <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center border border-line" aria-label={t('nav.close')}>
              <X className="size-4" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto overscroll-contain px-5 py-8 sm:px-8" aria-label="Mobile">
            <ul className="divide-y divide-line">
              {navItems.map((item, index) => (
                <li key={item.to}>
                  <NavLink to={item.to} onClick={() => setOpen(false)} className="flex items-baseline justify-between py-4">
                    <span className="font-display text-[30px]">{t(item.key)}</span>
                    <span className="label tabular-nums">0{index + 1}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid gap-2 sm:hidden">
              {user ? (
                <>
                  <Link to="/dashboard" onClick={() => setOpen(false)} className="border border-line px-4 py-3 text-[14px]">
                    {t('nav.dashboard')}
                  </Link>
                  <Link to="/my-programs" onClick={() => setOpen(false)} className="border border-line px-4 py-3 text-[14px]">
                    {t('nav.myPrograms')}
                  </Link>
                  <button type="button" onClick={() => { void logout(); setOpen(false) }} className="border border-line px-4 py-3 text-start text-[14px] text-steel">
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="border border-line px-4 py-3 text-[14px]">
                    {t('nav.login')}
                  </Link>
                  <Link to="/signup" onClick={() => setOpen(false)} className="bg-ink px-4 py-3 text-[14px] text-bone">
                    {t('nav.signup')}
                  </Link>
                </>
              )}
            </div>
            <div className="mt-6 sm:hidden">
              <NotificationsBell />
            </div>
            <div className="mt-8">
              <LocaleSwitch />
            </div>
          </nav>
        </div>
      ) : null}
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
    <footer className="mt-24 border-t border-line bg-ink text-bone">
      <Container className="py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_repeat(3,1fr)]">
          <div>
            <Wordmark onDark />
            <p className="mt-6 max-w-xs text-[14px] leading-relaxed text-bone/60">{t('footer.tagline')}</p>
            <p className="mt-6 text-[13px] text-bone/45">{t('footer.location')}</p>
            <a href="mailto:hello@sthenos.dz" className="mt-1 inline-flex items-center gap-1 text-[13px] text-bone/80 hover:text-bone">
              hello@sthenos.dz <ArrowUpRight className="size-3" />
            </a>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="label text-bone/45">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link to={link.to} className="text-[13px] text-bone/75 transition-colors hover:text-bone">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t border-bone/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-bone/40">© {new Date().getFullYear()} STHENOS. {t('footer.rights')}</p>
          <div className="flex items-center gap-2">
            {['CCP', 'BaridiMob', 'Chargily'].map((method) => (
              <span key={method} className="border border-bone/20 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-bone/60">
                {method}
              </span>
            ))}
            <LocaleSwitch compact />
          </div>
        </div>
      </Container>
    </footer>
  )
}
