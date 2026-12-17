import { GripVertical } from 'lucide-react'
import { MobileHeader } from './MobileHeader'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import {
  loadTodaySections,
  saveTodaySections,
  type TodaySectionConfig,
  type TodaySectionId,
} from './MobileToday'

const SECTION_LABELS: Record<TodaySectionId, string> = {
  'today-session': 'mobile.section.todaySession',
  'upcoming-events': 'mobile.section.upcomingEvents',
  'this-week': 'mobile.section.thisWeek',
  'active-programs': 'mobile.section.activePrograms',
  'my-plan': 'mobile.section.myPlan',
  'last-sessions': 'mobile.section.lastSessions',
  'my-sessions': 'mobile.section.mySessions',
  'recently-viewed': 'mobile.section.recentlyViewed',
  'featured-programs': 'mobile.section.featuredPrograms',
  bookmarks: 'mobile.section.bookmarks',
  'progress-activity': 'mobile.section.progressActivity',
  'quick-stats': 'mobile.section.quickStats',
}

export function MobileCustomizeToday() {
  const { user } = useAuth()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [items, setItems] = useState<TodaySectionConfig[]>(() => loadTodaySections(user?.id))
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    setItems(loadTodaySections(user?.id))
  }, [user?.id])

  const move = (from: number, to: number) => {
    if (from === to) return
    setItems((prev) => {
      const next = [...prev]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
  }

  const toggle = (index: number) => {
    setItems((prev) => prev.map((s, i) => (i === index ? { ...s, visible: !s.visible } : s)))
  }

  const handlePointerDown = (index: number, e: React.PointerEvent) => {
    e.preventDefault()
    setDragIndex(index)
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragIndex === null) return
    const el = document.elementFromPoint(e.clientX, e.clientY)
    const row = el?.closest('[data-row-index]') as HTMLElement | null
    if (row) {
      const idx = Number(row.dataset.rowIndex)
      if (!Number.isNaN(idx) && idx !== overIndex) setOverIndex(idx)
    }
  }

  const handlePointerUp = () => {
    if (dragIndex !== null && overIndex !== null && dragIndex !== overIndex) {
      move(dragIndex, overIndex)
    }
    setDragIndex(null)
    setOverIndex(null)
  }

  const save = () => {
    saveTodaySections(user?.id, items)
    navigate('/today')
  }

  const cancel = () => navigate('/today')

  return (
    <div className="min-h-screen bg-[#0A0908] text-bone md:hidden">
      <MobileHeader />
      <div className="px-5 pt-2 pb-4">
        <h1 className="font-display text-[26px] uppercase leading-none tracking-tight">{t('mobile.customize')}</h1>
      </div>
      <div className="space-y-2 rounded-[20px] border border-white/18 bg-white/5 px-3 py-3 backdrop-blur-xl mx-5 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
        {items.map((section, index) => (
          <div
            key={section.id}
            ref={(el) => { rowRefs.current[index] = el }}
            data-row-index={index}
            className={`flex items-center gap-3 rounded-2xl border p-3 transition-colors ${overIndex === index ? 'border-[#D2502A] bg-[#D2502A]/10' : 'border-white/8 bg-[#14120F]'} ${!section.visible ? 'opacity-50' : ''}`}
          >
            <button
              type="button"
              onPointerDown={(e) => handlePointerDown(index, e)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="grid size-10 touch-none place-items-center rounded-full bg-white/5 text-bone/70"
              aria-label="Drag to reorder"
            >
              <GripVertical className="size-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium">{t(SECTION_LABELS[section.id as TodaySectionId])}</p>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => move(index, Math.max(0, index - 1))} className="grid size-9 place-items-center rounded-full bg-white/5 text-bone/70" aria-label="Move up">↑</button>
              <button type="button" onClick={() => move(index, Math.min(items.length - 1, index + 1))} className="grid size-9 place-items-center rounded-full bg-white/5 text-bone/70" aria-label="Move down">↓</button>
              <button type="button" onClick={() => toggle(index)} className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-bone/80">
                {section.visible ? t('mobile.customize.hide') : t('mobile.customize.show')}
              </button>
            </div>
          </div>
        ))}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" onClick={cancel} className="flex h-12 items-center justify-center rounded-full border border-white/20 text-[13px] font-medium text-bone">
            {t('mobile.customize.cancel')}
          </button>
          <button type="button" onClick={save} className="flex h-12 items-center justify-center rounded-full bg-ember text-[13px] font-medium text-white">
            {t('mobile.customize.save')}
          </button>
        </div>
      </div>
    </div>
  )
}
