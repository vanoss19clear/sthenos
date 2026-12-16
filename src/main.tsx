import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './styles.css'

const isNativeApp = typeof window !== 'undefined' && (
  (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.() === true ||
  (window as { __STHENOS_NATIVE__?: boolean }).__STHENOS_NATIVE__ === true ||
  /STHENOS-Native/i.test(navigator.userAgent || '')
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (isNativeApp) {
  import('@capacitor/app').then(({ App: CapApp }) => {
    void CapApp.addListener('appUrlOpen', ({ url }) => {
      try {
        const parsed = new URL(url)
        if (parsed.protocol !== 'sthenos:') return
        const token = parsed.searchParams.get('token')
        const next = parsed.searchParams.get('next') || '/dashboard'
        if (!token) return
        localStorage.setItem('sthenos_token', token)
        import('@capacitor/browser').then(({ Browser }) => Browser.close().catch(() => null)).catch(() => null)
        window.location.href = next.startsWith('/') ? next : '/dashboard'
      } catch { /* ignore bad deep links */ }
    })
  }).catch(() => null)
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null
    const anchor = target?.closest?.('a') as HTMLAnchorElement | null
    if (!anchor) return
    const href = anchor.getAttribute('href')
    if (!href || href.startsWith('/') || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return
    let url: URL
    try {
      url = new URL(href, window.location.href)
    } catch {
      return
    }
    if (url.origin === window.location.origin) return
    event.preventDefault()
    import('@capacitor/browser').then(({ Browser }) => Browser.open({ url: url.href })).catch(() => {
      window.open(url.href, '_blank')
    })
  }, true)
}

if ('serviceWorker' in navigator && import.meta.env.PROD && !isNativeApp) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((registration) => {
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing
        if (!worker) return
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            // New version ready; activate and reload once.
            worker.postMessage({ type: 'SKIP_WAITING' })
          }
        })
      })
    }).catch(() => {})
    let refreshing = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return
      refreshing = true
      window.location.reload()
    })
  })
}
