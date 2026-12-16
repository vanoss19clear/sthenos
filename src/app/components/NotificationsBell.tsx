import { Bell, Check, CheckCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { Notification } from '../../shared/types'
import { api, relativeDays } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { useApi } from '../lib/useApi'
import { cx } from '../lib/cx'
import { Sheet } from './Sheet'

type Payload = { notifications: Notification[]; unread: number }

/** Bell in the header. Shows in-app offers, events and account news. */
export function NotificationsBell() {
  const { user } = useAuth()
  const { t } = useI18n()
  const { data, reload } = useApi<Payload>(user ? '/me/notifications' : null)
  const [open, setOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!open || isMobile) return
    const onPointer = (event: MouseEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, isMobile])

  if (!user) return null
  const unread = data?.unread ?? 0

  const openPanel = () => {
    setOpen((value) => !value)
    if (!open) reload()
  }

  const markAll = async () => {
    await api('/me/notifications/read-all', { method: 'POST' })
    reload()
  }

  const listMarkup = (
    <>
      {unread > 0 ? (
        <div className="mb-3 flex justify-end">
          <button type="button" onClick={() => void markAll()} className="inline-flex min-h-[44px] items-center gap-1.5 text-[12px] text-steel hover:text-ink md:min-h-0">
            <CheckCheck className="size-3.5" /> {t('notifications.markAll')}
          </button>
        </div>
      ) : null}
      {data?.notifications.length ? (
        <ul className="max-h-[22rem] divide-y divide-line overflow-y-auto">
          {data.notifications.map((item) => {
            const read = Boolean(item.read)
            const content = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <p className={cx('text-[13px]', read ? 'text-steel' : 'font-medium text-ink')}>{item.title}</p>
                  {read ? <Check className="mt-0.5 size-3.5 shrink-0 text-moss" /> : <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ember" />}
                </div>
                <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-steel">{item.body}</p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                  {item.kind} · {relativeDays(item.created_at)}
                </p>
              </>
            )
            return (
              <li key={item.id}>
                {item.link ? (
                  <Link
                    to={item.link}
                    role="menuitem"
                    onClick={() => {
                      void api(`/me/notifications/${item.id}/read`, { method: 'POST' }).then(reload)
                      setOpen(false)
                    }}
                    className="block px-4 py-3 hover:bg-bone-2"
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void api(`/me/notifications/${item.id}/read`, { method: 'POST' }).then(reload)}
                    className="block w-full px-4 py-3 text-start hover:bg-bone-2"
                  >
                    {content}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="px-4 py-8 text-center text-[12px] leading-relaxed text-steel">{t('notifications.empty')}</p>
      )}
    </>
  )

  return (
    <div className="relative" ref={wrapper}>
      <button
        type="button"
        onClick={openPanel}
        className="relative grid min-h-[44px] min-w-[44px] place-items-center rounded-full border border-line bg-paper text-ink transition-colors hover:border-ink md:min-h-[38px] md:min-w-[38px]"
        aria-label={t('notifications.open')}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Bell className="size-4" />
        {unread > 0 ? (
          <span className="absolute -end-1 -top-1 grid min-w-4 place-items-center rounded-full bg-ember px-1 text-[10px] font-semibold leading-4 text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </button>

      {isMobile ? (
        <Sheet open={open} onClose={() => setOpen(false)} title={t('notifications.title')}>
          {listMarkup}
        </Sheet>
      ) : open ? (
        <div className="absolute end-0 z-50 mt-2 w-[min(22rem,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-line bg-paper shadow-menu animate-sheet" role="menu">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="label">{t('notifications.title')}</p>
            {unread > 0 ? (
              <button type="button" onClick={() => void markAll()} className="flex items-center gap-1 text-[11px] text-steel hover:text-ink">
                <CheckCheck className="size-3.5" /> {t('notifications.markAll')}
              </button>
            ) : null}
          </div>
          {data?.notifications.length ? (
            <ul className="max-h-[22rem] divide-y divide-line overflow-y-auto">
              {data.notifications.map((item) => {
                const read = Boolean(item.read)
                const content = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <p className={cx('text-[13px]', read ? 'text-steel' : 'font-medium text-ink')}>{item.title}</p>
                      {read ? <Check className="mt-0.5 size-3.5 shrink-0 text-moss" /> : <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ember" />}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-steel">{item.body}</p>
                    <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                      {item.kind} · {relativeDays(item.created_at)}
                    </p>
                  </>
                )
                return (
                  <li key={item.id}>
                    {item.link ? (
                      <Link
                        to={item.link}
                        role="menuitem"
                        onClick={() => {
                          void api(`/me/notifications/${item.id}/read`, { method: 'POST' }).then(reload)
                          setOpen(false)
                        }}
                        className="block px-4 py-3 hover:bg-bone-2"
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void api(`/me/notifications/${item.id}/read`, { method: 'POST' }).then(reload)}
                        className="block w-full px-4 py-3 text-start hover:bg-bone-2"
                      >
                        {content}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="px-4 py-8 text-center text-[12px] leading-relaxed text-steel">{t('notifications.empty')}</p>
          )}
        </div>
      ) : null}
    </div>
  )
}
