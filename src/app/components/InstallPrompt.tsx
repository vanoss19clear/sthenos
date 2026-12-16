import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { useI18n } from '../lib/i18n'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function InstallPrompt() {
  const { t } = useI18n()
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    if (standalone) return
    if (localStorage.getItem('sthenos-install-dismissed') === '1') return

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
      setVisible(true)
    }

    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!visible || !deferred) return null

  const dismiss = () => {
    localStorage.setItem('sthenos-install-dismissed', '1')
    setVisible(false)
  }

  const install = async () => {
    try {
      await deferred.prompt()
      const choice = await deferred.userChoice
      if (choice.outcome === 'accepted') setVisible(false)
      else dismiss()
    } catch {
      dismiss()
    }
  }

  return (
    <div className="fixed inset-x-3 bottom-[calc(max(96px,env(safe-area-inset-bottom)+88px))] z-[60] md:bottom-6 md:left-auto md:right-6 md:w-80">
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-paper p-3.5 shadow-menu">
        <div className="flex items-center gap-3">
          <img
            src="/brand/logo-badge-512.png"
            alt=""
            aria-hidden
            width={40}
            height={40}
            dir="ltr"
            className="size-10 shrink-0 rounded-lg"
          />
          <p className="min-w-0 flex-1 text-[13px] font-medium text-ink">{t('install.title')}</p>
          <button
            type="button"
            onClick={dismiss}
            aria-label={t('common.close')}
            className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-full text-steel hover:bg-bone-2 hover:text-ink md:min-h-[36px] md:min-w-[36px]"
          >
            <X className="size-4" />
          </button>
        </div>
        <p dir="auto" className="text-[12px] text-steel">
          {t('install.description')}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void install()}
            className="inline-flex min-h-[44px] min-w-[120px] flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-3 text-[12px] font-medium text-bone transition-colors hover:bg-ember sm:min-w-[112px] sm:flex-none"
          >
            <Download className="size-3.5" /> {t('install.button')}
          </button>
          <a
            href="https://github.com/vanoss19clear/sthenos/releases/download/android-v3/STHENOS.apk"
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-[44px] min-w-[120px] flex-1 items-center justify-center gap-1.5 rounded-full border border-line px-3 text-[12px] font-medium text-ink transition-colors hover:bg-bone-2 sm:min-w-[112px] sm:flex-none"
          >
            <Download className="size-3.5" /> {t('common.androidApp')}
          </a>
        </div>
      </div>
    </div>
  )
}
