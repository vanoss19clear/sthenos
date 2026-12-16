import { useEffect, useState } from 'react'

const SESSION_KEY = 'sthenos-launch-seen'

export function LaunchSplash() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done'
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') return 'done'
    } catch {
      return 'done'
    }
    return 'visible'
  })

  const [reduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (phase === 'done') return
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1')
    } catch {
      // ignore storage errors
    }

    if (reduced) {
      const doneTimer = window.setTimeout(() => setPhase('done'), 300)
      return () => window.clearTimeout(doneTimer)
    }

    const exitTimer = window.setTimeout(() => setPhase('exiting'), 780)
    const doneTimer = window.setTimeout(() => setPhase('done'), 1120)
    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(doneTimer)
    }
  }, [phase, reduced])

  if (phase === 'done') return null

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className={[
        'fixed inset-0 z-[100] flex items-center justify-center bg-[#0e0d0b] px-6 select-none',
        phase === 'exiting' ? 'pointer-events-none splash-exit' : 'pointer-events-auto',
      ].join(' ')}
    >
      <div className="flex flex-col items-center gap-4">
        <div className={reduced ? 'relative overflow-hidden' : 'relative overflow-hidden splash-mark'}>
          <img
            src="/brand/logo-mark.png"
            alt=""
            width={827}
            height={512}
            decoding="sync"
            className="h-14 w-auto sm:h-16"
          />
          {!reduced ? (
            <span
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent splash-sweep"
              aria-hidden="true"
            />
          ) : null}
        </div>
        <img
          src="/brand/logo-wordmark.png"
          alt="STHENOS"
          width={900}
          height={180}
          decoding="sync"
          className={reduced ? 'h-5 w-auto sm:h-6' : 'h-5 w-auto sm:h-6 splash-wordmark'}
        />
      </div>
    </div>
  )
}
