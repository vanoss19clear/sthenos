import { Menu } from 'lucide-react'
import { useI18n } from '../../lib/i18n'

type Props = {
  onMenu?: () => void
  showLanguage?: boolean
}

export function MobileHeader({ onMenu, showLanguage = true }: Props) {
  const { locale, setLocale } = useI18n()
  const cycle = () => {
    const next = locale === 'en' ? 'fr' : locale === 'fr' ? 'ar' : 'en'
    setLocale(next)
  }
  return (
    <header className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top,0px)+12px)] pb-3">
      <div className="flex items-center gap-2">
        {onMenu ? (
          <button type="button" onClick={onMenu} aria-label="Menu" className="grid size-11 place-items-center rounded-full border border-white/18 bg-white/10 text-bone backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
            <Menu className="size-5" />
          </button>
        ) : (
          <span className="size-11" aria-hidden />
        )}
      </div>
      <div className="flex items-center gap-2">
        <img src="/brand/logo-mark.png" alt="" className="h-8 w-8" />
        <img src="/brand/logo-wordmark.png" alt="STHENOS" className="h-5 w-auto" />
      </div>
      <div className="flex items-center gap-2">
        {showLanguage ? (
          <button
            type="button"
            onClick={cycle}
            aria-label="Language"
            className="grid size-11 place-items-center rounded-full border border-white/18 bg-white/10 text-[12px] font-bold tracking-wide text-bone backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
          >
            {locale.toUpperCase()}
          </button>
        ) : (
          <span className="size-11" aria-hidden />
        )}
      </div>
    </header>
  )
}
