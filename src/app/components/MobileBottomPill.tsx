import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Compass,
  CreditCard,
  Download,
  Dumbbell,
  Flame,
  Home as HomeIcon,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Shield,
  Users,
  X,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react'
import { Link, useLocation, useNavigate } from 'react-router'
import { LiquidGlass } from '@/components/ui/liquid-glass'
import type { Locale } from '../../shared/types'
import { useAuth } from '../lib/auth'
import { cx } from '../lib/cx'
import { useI18n } from '../lib/i18n'

type PillTab = {
  id: 'home' | 'programs' | 'exercises' | 'train' | 'menu'
  to?: string
  label: string
  icon: typeof HomeIcon
}

export function MobileBottomPill() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { t, locale, setLocale } = useI18n()
  const reduceMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrubIndex, setScrubIndex] = useState<number | null>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const isScrubbingRef = useRef(false)
  const skipClickRef = useRef(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const previousFocus = document.activeElement as HTMLElement | null
    const container = sheetRef.current
    const focusables = container
      ? Array.from(container.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      : []
    focusables[0]?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        return
      }
      if (e.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus?.()
    }
  }, [menuOpen])

  const tabs: PillTab[] = [
    { id: 'home', to: '/', label: t('nav.home') === 'nav.home' ? 'Home' : t('nav.home'), icon: HomeIcon },
    { id: 'programs', to: '/programs', label: t('nav.programs'), icon: Compass },
    { id: 'exercises', to: '/exercises', label: t('nav.exercises'), icon: Dumbbell },
    {
      id: 'train',
      to: user ? '/dashboard' : '/login',
      label: user ? t('nav.dashboard') : t('nav.login'),
      icon: user ? Flame : LogIn,
    },
    { id: 'menu', label: t('nav.menu'), icon: menuOpen ? X : Menu },
  ]

  const resolveActiveIndex = () => {
    if (menuOpen) return 4
    if (pathname === '/') return 0
    if (pathname.startsWith('/programs')) return 1
    if (pathname.startsWith('/exercises')) return 2
    if (
      pathname.startsWith('/dashboard') ||
      pathname.startsWith('/today') ||
      pathname.startsWith('/progress') ||
      pathname.startsWith('/my-programs') ||
      pathname.startsWith('/login') ||
      pathname.startsWith('/signup') ||
      pathname.startsWith('/coach') ||
      pathname.startsWith('/admin')
    ) {
      return 3
    }
    return 4
  }

  const activeIndex = scrubIndex ?? resolveActiveIndex()

  const indexFromPointer = (clientX: number) => {
    const el = railRef.current
    if (!el) return null
    const rect = el.getBoundingClientRect()
    const rel = Math.max(0, Math.min(rect.width - 1, clientX - rect.left))
    const rawIndex = Math.floor((rel / rect.width) * tabs.length)
    const isRtl = document.documentElement.dir === 'rtl'
    return isRtl ? tabs.length - 1 - rawIndex : rawIndex
  }

  const handleTabActivate = (tab: PillTab) => {
    if (tab.id === 'menu') {
      setMenuOpen((prev) => !prev)
      return
    }
    setMenuOpen(false)
    if (tab.to) navigate(tab.to)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isScrubbingRef.current = false
    skipClickRef.current = false
    const idx = indexFromPointer(e.clientX)
    if (idx !== null) setScrubIndex(idx)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return
    isScrubbingRef.current = true
    const idx = indexFromPointer(e.clientX)
    if (idx !== null && idx !== scrubIndex) {
      setScrubIndex(idx)
    }
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const idx = indexFromPointer(e.clientX)
    setScrubIndex(null)
    if (isScrubbingRef.current && idx !== null) {
      skipClickRef.current = true
      handleTabActivate(tabs[idx])
    }
    isScrubbingRef.current = false
  }

  const handleSheetDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 80 || info.velocity.y > 400) {
      setMenuOpen(false)
    }
  }

  const locales: Locale[] = ['en', 'fr', 'ar']

  return (
    <>
      <AnimatePresence>
        {menuOpen ? (
          <>
            <motion.div
              key="glass-menu-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-midnight/65 md:hidden"
              aria-hidden
            />
            <motion.div
              ref={sheetRef}
              key="glass-menu-sheet"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
              drag={reduceMotion ? false : 'y'}
              dragConstraints={{ top: 0 }}
              dragElastic={{ top: 0, bottom: 0.45 }}
              onDragEnd={handleSheetDragEnd}
              className="fixed inset-x-3 bottom-[calc(max(12px,env(safe-area-inset-bottom))+72px)] z-50 md:hidden"
              role="dialog"
              aria-modal="true"
              aria-label={t('nav.menu')}
            >
              <div className="overflow-hidden rounded-[26px] border border-white/20 bg-[#11110e] text-bone shadow-[0_24px_60px_-12px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.22)]">
                <div className="flex justify-center pt-2.5" aria-hidden>
                  <span className="h-1 w-10 rounded-full bg-white/25" />
                </div>
                <div className="p-5 pt-3">
                  <div className="flex items-center justify-between border-b border-white/12 pb-3.5">
                    <img
                      src="/brand/logo-mark.png"
                      alt="STHENOS"
                      width={827}
                      height={512}
                      decoding="async"
                      dir="ltr"
                      className="h-7 w-auto"
                    />
                    <div className="flex items-center gap-1 rounded-full bg-white/10 p-0.5" role="group" aria-label="Language">
                      {locales.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setLocale(item)}
                          aria-pressed={locale === item}
                          className={cx(
                            'min-h-[44px] min-w-[44px] rounded-full px-2.5 text-[11px] font-semibold uppercase tracking-wider transition-colors',
                            locale === item ? 'bg-bone text-ink' : 'text-bone/70 hover:text-bone',
                          )}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {[
                      { to: '/coaches', label: t('nav.coaches'), icon: Users },
                      { to: '/events', label: t('nav.events'), icon: Calendar },
                      { to: '/blog', label: t('nav.blog'), icon: BookOpen },
                      { to: '/pricing', label: t('nav.pricing'), icon: CreditCard },
                      { to: '/about', label: t('nav.about'), icon: LayoutGrid },
                      { to: '/contact', label: t('nav.contact'), icon: ArrowUpRight },
                    ].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMenuOpen(false)}
                        className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-[13px] font-medium text-bone transition-colors hover:bg-white/12 active:scale-[0.98]"
                      >
                        <item.icon className="size-4 text-ember" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-4 border-t border-white/12 pt-4">
                    <a
                      href="https://github.com/vanoss19clear/sthenos/releases/download/android-v2/STHENOS.apk"
                      target="_blank"
                      rel="noopener"
                      onClick={() => setMenuOpen(false)}
                      className="mb-3 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-white/15 px-3 text-[12.5px] font-medium text-bone/85 transition-colors hover:bg-white/10 hover:text-bone"
                    >
                      <Download className="size-3.5 text-ember" />
                      {t('common.getTheApp')} · {t('common.androidApp')}
                    </a>

                    {user ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            to="/today"
                            onClick={() => setMenuOpen(false)}
                            className="flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ember px-4 text-[13px] font-medium text-white"
                          >
                            <Activity className="size-4" />
                            <span className="truncate">{t('nav.today')}</span>
                          </Link>
                          <Link
                            to="/progress"
                            onClick={() => setMenuOpen(false)}
                            className="flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-[13px] font-medium text-bone"
                          >
                            {t('nav.progress')}
                          </Link>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {(user.role === 'coach' || user.coach_status) && (
                            <Link
                              to="/coach"
                              onClick={() => setMenuOpen(false)}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 px-3 text-[12px] text-bone/80"
                            >
                              <Shield className="size-3.5 text-acid" />
                              {t('nav.coachArea')}
                            </Link>
                          )}
                          {user.role === 'admin' && (
                            <Link
                              to="/admin"
                              onClick={() => setMenuOpen(false)}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 px-3 text-[12px] text-bone/80"
                            >
                              {t('nav.admin')}
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              void logout()
                              setMenuOpen(false)
                            }}
                            className="ms-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 px-3 text-[12px] text-bone/75 hover:text-bone"
                          >
                            <LogOut className="size-3.5" />
                            {t('nav.logout')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to="/login"
                          onClick={() => setMenuOpen(false)}
                          className="flex min-h-[44px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-4 text-[13px] font-medium text-bone"
                        >
                          {t('nav.login')}
                        </Link>
                        <Link
                          to="/signup"
                          onClick={() => setMenuOpen(false)}
                          className="flex min-h-[44px] items-center justify-center rounded-full bg-ember px-4 text-[13px] font-medium text-white"
                        >
                          {t('nav.signup')}
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      {/* Single active blurred layer on mobile: Floating Liquid Glass Bottom Pill */}
      <nav
        className="pointer-events-none fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="pointer-events-auto mx-auto max-w-md">
          <LiquidGlass
            radius={999}
            scale={42}
            aberration={6}
            bevelDepth={14}
            frost={0.45}
            tint={0.14}
            style={{ backgroundColor: 'rgba(16, 16, 13, 0.86)' }}
            className="border border-white/25 p-1.5 shadow-[0_16px_40px_-8px_rgba(12,12,10,0.55),inset_0_1px_0_rgba(255,255,255,0.38)]"
          >
            <div
              ref={railRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => setScrubIndex(null)}
              className="relative grid grid-cols-5 items-center touch-pan-y select-none"
            >
              {tabs.map((tab, idx) => {
                const isActive = activeIndex === idx
                const Icon = tab.icon
                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    whileTap={reduceMotion ? undefined : { scale: 0.92 }}
                    onClick={() => {
                      if (skipClickRef.current) {
                        skipClickRef.current = false
                        return
                      }
                      handleTabActivate(tab)
                    }}
                    aria-current={isActive && tab.id !== 'menu' ? 'page' : undefined}
                    aria-expanded={tab.id === 'menu' ? menuOpen : undefined}
                    aria-label={tab.label}
                    className={cx(
                      'relative z-10 flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full px-0.5 py-1 text-[9.5px] font-medium tracking-tight transition-colors touch-manipulation',
                      isActive ? 'text-ink' : 'text-bone/75 hover:text-bone',
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="sthenos-mobile-pill-thumb"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 460, damping: 34, mass: 0.7 }
                        }
                        className="absolute inset-0 -z-10 rounded-full bg-bone shadow-[0_2px_10px_rgba(0,0,0,0.22)]"
                      />
                    ) : null}
                    <Icon className={cx('size-[18px]', isActive && tab.id === 'train' ? 'text-ember' : '')} />
                    <span className="max-w-full truncate leading-none">{tab.label}</span>
                  </motion.button>
                )
              })}
            </div>
          </LiquidGlass>
        </div>
      </nav>
    </>
  )
}
