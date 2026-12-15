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
    <section className="border border-ink bg-ink p-6 text-bone animate-rise sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label text-bone/45">{t('dashboard.todayBand')}</p>
        {total > 0 ? <span className="text-[11px] tabular-nums text-bone/45">{sessionIndex + 1} / {total}</span> : null}
      </div>
      <p className="mt-4 text-[12px] text-bone/50">{programTitle} · {t('dashboard.weekLabel')} {week}</p>
      <h2 className="font-display mt-1 text-[clamp(30px,6vw,48px)] leading-none text-bone">{sessionTitle}</h2>
      <p className="mt-2 text-[13px] text-bone/60">{focus}</p>
      <p className="mt-3 text-[11px] tabular-nums text-bone/40">{t('dashboard.estimatedMinutes').replace('{n}', String(estimatedMinutes))}</p>
      <button
        type="button"
        onClick={onStart}
        className="mt-6 flex h-14 w-full items-center justify-center gap-2 bg-bone text-[15px] font-medium text-ink transition-colors duration-[var(--dur-2)] hover:bg-paper active:scale-[0.99] motion-reduce:active:scale-100"
      >
        <Play className="size-5" /> {startLabel}
      </button>
    </section>
  )
}

export function ProgressTrack({ progress, completed, total, nextStep }: { progress: number; completed: number; total: number; nextStep: string }) {
  const { t } = useI18n()
  const clamped = Math.max(0, Math.min(100, progress))
  return (
    <div className="border border-line bg-paper p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="label">{t('dashboard.programProgress')}</p>
        <span className="text-[11px] tabular-nums text-steel">{completed} / {total}</span>
      </div>
      <div className="mt-3 h-2 w-full bg-bone-2">
        <div
          className="h-full bg-ember transition-[width] duration-[var(--dur-3)] motion-reduce:transition-none"
          style={{ width: `${clamped}%` }}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <p className="mt-3 text-[12px] text-steel">
        <span className="text-ink">{t('dashboard.nextStep')}:</span> {nextStep}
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
  onSetLogged,
  onExerciseComplete,
  allDone,
}: {
  exercise: string
  sets: number
  reps: string
  rest: string
  notes?: string
  onSetLogged: () => void
  onExerciseComplete: () => void
  allDone: boolean
}) {
  const { t } = useI18n()
  const [currentSet, setCurrentSet] = useState(1)
  const [restLeft, setRestLeft] = useState(0)
  const [running, setRunning] = useState(false)
  const [exerciseDone, setExerciseDone] = useState(false)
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
        <h3 className="font-display mt-2 text-[clamp(26px,5vw,40px)] leading-tight">{exercise}</h3>
        <p className="mt-2 text-[15px] tabular-nums text-steel">
          {t('session.setTarget').replace('{sets}', String(sets)).replace('{reps}', reps)} · {t('session.rest')} {rest}
        </p>
        {notes ? <p className="mt-3 text-[13px] text-steel">{notes}</p> : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="label">{t('session.currentSet').replace('{n}', String(currentSet)).replace('{total}', String(sets))}</span>
        <span className="text-[12px] tabular-nums text-steel">{currentSet} / {sets}</span>
      </div>

      {running ? (
        <div className="border border-ember/30 bg-ember/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-ember">
              <Timer className="size-4" />
              <span className="label text-ember">{t('session.restTimer')}</span>
            </div>
            <span className="font-display text-[28px] tabular-nums text-ember">{restLeft}s</span>
          </div>
          <button
            type="button"
            onClick={skipRest}
            className="mt-3 h-10 w-full border border-ember/40 text-[13px] font-medium text-ember transition-colors hover:bg-ember/10"
          >
            {t('session.skip')}
          </button>
        </div>
      ) : null}

      {exerciseDone ? (
        <button
          type="button"
          onClick={onExerciseComplete}
          className="flex h-16 w-full items-center justify-center gap-3 bg-ember text-[16px] font-medium text-bone transition-transform duration-[var(--dur-1)] active:scale-[0.98] motion-reduce:active:scale-100"
        >
          {t('session.next')} <Check className="size-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={logSet}
          disabled={running}
          className="flex h-16 w-full items-center justify-center gap-3 bg-ink text-[16px] font-medium text-bone transition-transform duration-[var(--dur-1)] active:scale-[0.98] motion-reduce:active:scale-100 disabled:opacity-50"
        >
          <Check className="size-5" /> {t('session.logSet')}
        </button>
      )}
    </div>
  )
}
