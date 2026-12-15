import { Check, Play, Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n'

export function SessionBand({
  programTitle,
  week,
  focus,
  estimatedMinutes,
  sessionTitle,
  sessionIndex,
  total,
  onStart,
  startLabel,
}: {
  programTitle: string
  week: string
  focus: string
  estimatedMinutes: number
  sessionTitle: string
  sessionIndex: number
  total: number
  onStart: () => void
  startLabel: string
}) {
  const { t } = useI18n()
  return (
    <section className="relative overflow-hidden rounded-2xl border border-midnight-line bg-midnight p-6 text-bone animate-rise sm:p-8">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-35" aria-hidden />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label text-bone/55">{t('dashboard.todayBand')}</p>
          {total > 0 ? (
            <span className="font-mono text-[11.5px] tabular-nums text-bone/60">
              {sessionIndex + 1} / {total}
            </span>
          ) : null}
        </div>
        <p className="mt-4 text-[12.5px] text-bone/60">
          {programTitle} · {t('dashboard.weekLabel')} {week}
        </p>
        <h2 className="font-display mt-1.5 text-[clamp(32px,6vw,52px)] leading-[0.94] text-bone">
          {sessionTitle}
        </h2>
        <p className="mt-2.5 max-w-2xl text-[14px] text-bone/70">{focus}</p>
        <p className="mt-3 font-mono text-[11.5px] tabular-nums text-bone/50">
          {t('dashboard.estimatedMinutes').replace('{n}', String(estimatedMinutes))}
        </p>
        <button
          type="button"
          onClick={onStart}
          className="mt-6 flex h-13 w-full items-center justify-center gap-2.5 rounded-full bg-ember text-[15px] font-medium text-white transition-[background-color,transform] duration-[var(--dur-2)] hover:bg-ember-2 active:scale-[0.99] motion-reduce:active:scale-100"
        >
          <Play className="size-4 fill-current" /> {startLabel}
        </button>
      </div>
    </section>
  )
}

export function ProgressTrack({
  progress,
  completed,
  total,
  nextStep,
}: {
  progress: number
  completed: number
  total: number
  nextStep: string
}) {
  const { t } = useI18n()
  const clamped = Math.max(0, Math.min(100, progress))
  return (
    <div className="rounded-2xl border border-line bg-paper p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="label">{t('dashboard.programProgress')}</p>
        <span className="font-mono text-[12px] tabular-nums text-steel">
          {completed} / {total}
        </span>
      </div>
      <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-bone-2">
        <div
          className="h-full rounded-full bg-ember transition-[width] duration-[var(--dur-3)] motion-reduce:transition-none"
          style={{ width: `${clamped}%` }}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <p className="mt-3.5 text-[12.5px] text-steel">
        <span className="font-medium text-ink">{t('dashboard.nextStep')}:</span> {nextStep}
      </p>
    </div>
  )
}

export function SetLogger({
  exercise,
  sets,
  reps,
  rest,
  notes,
  initialSet = 1,
  initialDone = false,
  onSetLogged,
  onExerciseComplete,
  allDone,
}: {
  exercise: string
  sets: number
  reps: string
  rest: string
  notes?: string
  initialSet?: number
  initialDone?: boolean
  onSetLogged: () => void
  onExerciseComplete: () => void
  allDone: boolean
}) {
  const { t } = useI18n()
  const [currentSet, setCurrentSet] = useState(initialSet)
  const [restLeft, setRestLeft] = useState(0)
  const [running, setRunning] = useState(false)
  const [exerciseDone, setExerciseDone] = useState(initialDone)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (!running) return
    intervalRef.current = window.setInterval(() => {
      setRestLeft((value) => {
        if (value <= 1) {
          setRunning(false)
          if (intervalRef.current) window.clearInterval(intervalRef.current)
          return 0
        }
        return value - 1
      })
    }, 1000)
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
    }
  }, [running])

  const parseRest = (value: string) => {
    const match = value.match(/(\d+)/)
    return match ? Number(match[1]) : 60
  }

  const logSet = () => {
    onSetLogged()
    if (currentSet < sets) {
      setCurrentSet((value) => value + 1)
      const seconds = parseRest(rest)
      setRestLeft(seconds)
      setRunning(true)
    } else {
      setExerciseDone(true)
      setRunning(false)
    }
  }

  const skipRest = () => {
    setRunning(false)
    setRestLeft(0)
    if (intervalRef.current) window.clearInterval(intervalRef.current)
  }

  if (allDone) return null

  return (
    <div className="space-y-5">
      <div>
        <p className="label">{t('session.cue')}</p>
        <h3 className="font-display mt-2 text-[clamp(28px,5vw,42px)] leading-tight">{exercise}</h3>
        <p className="mt-2 text-[15px] tabular-nums text-steel">
          {t('session.setTarget').replace('{sets}', String(sets)).replace('{reps}', reps)} · {t('session.rest')} {rest}
        </p>
        {notes ? <p className="mt-3 text-[13.5px] text-steel">{notes}</p> : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="label">{t('session.currentSet').replace('{n}', String(currentSet)).replace('{total}', String(sets))}</span>
        <span className="font-mono text-[12px] tabular-nums text-steel">
          {currentSet} / {sets}
        </span>
      </div>

      {running ? (
        <div className="rounded-2xl border border-ember/30 bg-ember/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-ember">
              <Timer className="size-4" />
              <span className="label text-ember">{t('session.restTimer')}</span>
            </div>
            <span className="font-display text-[32px] tabular-nums text-ember">{restLeft}s</span>
          </div>
          <button
            type="button"
            onClick={skipRest}
            className="mt-3 h-10 w-full rounded-full border border-ember/40 text-[13px] font-medium text-ember transition-colors hover:bg-ember/10"
          >
            {t('session.skip')}
          </button>
        </div>
      ) : null}

      {exerciseDone ? (
        <button
          type="button"
          onClick={onExerciseComplete}
          className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-ember text-[15.5px] font-medium text-white transition-transform duration-[var(--dur-1)] active:scale-[0.98] motion-reduce:active:scale-100"
        >
          {t('session.next')} <Check className="size-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={logSet}
          disabled={running}
          className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-ink text-[15.5px] font-medium text-bone transition-transform duration-[var(--dur-1)] active:scale-[0.98] motion-reduce:active:scale-100 disabled:opacity-50"
        >
          <Check className="size-5" /> {t('session.logSet')}
        </button>
      )}
    </div>
  )
}
