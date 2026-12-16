import { ArrowLeft, Bookmark, Info, MoreHorizontal, Play } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { Program } from '../../../shared/types'
import { CoverImage } from '../ui'
import { contentCategory, contentName } from '../../lib/content-i18n'
import { useI18n } from '../../lib/i18n'

type Props = {
  program: Program & { total_sessions: number; locked_blocks: number }
  unlocked: boolean
  enrollment: { id: string; completed_sessions: number; started_at: string } | null
  onStart: () => void
  starting: boolean
}

export function MobileProgramDetail({ program, unlocked, enrollment, onStart, starting }: Props) {
  const { t, locale } = useI18n()
  const [descOpen, setDescOpen] = useState(false)
  const total = program.total_sessions || 1
  const completed = enrollment?.completed_sessions ?? 0
  const progress = enrollment ? Math.round((completed / total) * 100) : 0
  const phase = program.workout_blocks[0]
  const phaseCount = program.workout_blocks.length + program.locked_blocks

  // build session list from first block
  const sessions = phase?.sessions ?? []
  const currentSessionIndex = completed

  return (
    <div className="min-h-screen bg-midnight text-bone md:hidden">
      {/* hero */}
      <div className="relative h-[46vh] min-h-[300px] w-full overflow-hidden">
        <CoverImage src={program.image_url} alt={contentName('program', program, locale)} seed={program.slug} label={contentCategory(program.category, locale)} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-midnight" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-[calc(env(safe-area-inset-top,0px)+12px)]">
          <Link to="/programs" className="grid size-10 place-items-center rounded-full border border-white/20 bg-black/40 text-bone backdrop-blur">
            <ArrowLeft className="size-5 rtl:rotate-180" />
          </Link>
          <button type="button" className="grid size-10 place-items-center rounded-full border border-white/20 bg-black/40 text-bone backdrop-blur" aria-label="More">
            <MoreHorizontal className="size-5" />
          </button>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ember">
            {phaseCount} {t('mobile.program.phases')}
          </p>
          <h1 className="font-display mt-2 text-[clamp(34px,9vw,52px)] leading-[0.9] uppercase tracking-tight">
            {contentName('program', program, locale)}
          </h1>
        </div>
      </div>

      <div className="px-5 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
        {/* progress row */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-bone/70">{t('mobile.program.progress')}</span>
            <span className="font-mono tabular-nums text-bone">{progress}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-ember via-amber-500 to-ember shadow-[0_0_12px_rgba(191,70,31,0.6)]" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-1 h-0.5 w-full">
            <div className="h-0.5 w-1.5 rounded-full bg-ember" style={{ marginLeft: `${progress}%` }} />
          </div>
        </div>

        {/* actions */}
        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            disabled={starting}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ember text-[14px] font-semibold text-white transition-colors hover:bg-ember-2 disabled:opacity-50"
          >
            <Play className="size-4 fill-current" /> {enrollment ? t('common.continueProgram') : t('common.startProgram')}
          </button>
          <button type="button" className="grid size-12 place-items-center rounded-full border border-white/20 bg-white/5 text-bone">
            <Info className="size-5" />
          </button>
        </div>

        {/* phase block */}
        {phase ? (
          <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-[#141411] p-4">
            <div>
              <p className="text-[11px] text-bone/50">{t('mobile.program.phase')} {1} <Info className="ms-1 inline size-3 text-bone/40" /></p>
              <p className="mt-1 text-[15px] font-bold">{phase.title}</p>
            </div>
            <span className="text-[12px] text-bone/60">
              {t('mobile.program.week')} {phase.weeks}
            </span>
          </div>
        ) : null}

        {/* description card */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#141411] p-4">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ember/15 text-ember">
              <Info className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-[13px] leading-relaxed text-bone/80 ${descOpen ? '' : 'line-clamp-2'}`}>
                {program.description}
              </p>
              {!descOpen ? (
                <button type="button" onClick={() => setDescOpen(true)} className="mt-1 text-[12px] text-ember">
                  {t('mobile.program.showMore')}
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* this week sessions */}
        <div className="mt-6">
          <h2 className="text-[16px] font-bold">{t('mobile.program.thisWeekSessions')}</h2>
          <div className="mt-3 space-y-3">
            {sessions.map((session, sIdx) => {
              const isCurrent = sIdx === (currentSessionIndex >= sessions.length ? sessions.length - 1 : Math.min(currentSessionIndex, sessions.length - 1))
              const status = !unlocked ? 'locked' : (currentSessionIndex > sIdx ? 'done' : 'pending')
              const statusLabel = status === 'done' ? t('mobile.program.done') : status === 'locked' ? t('mobile.program.locked') : t('mobile.program.pending')
              const statusTone = status === 'done' ? 'text-moss border-moss/30 bg-moss/10' : status === 'locked' ? 'text-bone/50 border-white/15 bg-white/5' : 'text-amber-ink border-amber/30 bg-amber/10'
              const minutes = Math.max(20, session.items.length * 8 + 10)
              return (
                <div
                  key={session.title + sIdx}
                  className={`rounded-2xl border p-4 ${isCurrent ? 'border-ember/30 bg-ember/5' : 'border-white/10 bg-[#141411]'}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] text-bone/50">{session.day}</p>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] ${statusTone}`}>{statusLabel}</span>
                  </div>
                  <p className="mt-1 text-[15px] font-bold">{session.title}</p>
                  <div className="mt-3 flex items-center justify-between text-[12px] text-bone/60">
                    <span>{session.focus}</span>
                    <span className="font-mono tabular-nums">{minutes} min</span>
                  </div>
                </div>
              )
            })}
            {sessions.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141411] p-6 text-center text-[13px] text-bone/50">
                {t('chart.empty')}
              </div>
            ) : null}
          </div>
        </div>

        {/* floating bookmark FAB */}
        <button
          type="button"
          aria-label="Bookmark"
          className="fixed bottom-[calc(7rem+env(safe-area-inset-bottom,0px))] end-5 z-40 grid size-12 place-items-center rounded-full bg-ember text-white shadow-lg md:hidden"
        >
          <Bookmark className="size-5" />
        </button>
      </div>
    </div>
  )
}
