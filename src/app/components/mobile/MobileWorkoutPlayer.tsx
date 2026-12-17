import { ChevronRight, Info, Pause, Plus, Minus, Volume2, Smartphone, Zap, Hand } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Exercise } from '../../../shared/types'
import { api } from '../../lib/api'
import { useApi } from '../../lib/useApi'
import { contentName } from '../../lib/content-i18n'
import { useI18n } from '../../lib/i18n'
import { useSeo } from '../../lib/useSeo'

type SessionItem = { exercise: string; sets: string; reps: string; rest: string; notes?: string }

function parseRest(value: string) {
  const m = value.match(/(\d+)/)
  return m ? Number(m[1]) : 60
}

function fmtTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function MobileWorkoutPlayer() {
  const { t, locale } = useI18n()
  const navigate = useNavigate()
  const { data, loading, error } = useApi<{ next_session: any }>('/me/dashboard')
  const exerciseData = useApi<{ exercises: Exercise[] }>('/exercises')
  useSeo({ title: t('today.title'), description: t('today.title') })

  const session = data?.next_session
  const items: SessionItem[] = (session?.items ?? []).map((it: any) => ({
    exercise: it.exercise,
    sets: it.sets,
    reps: it.reps,
    rest: it.rest,
    notes: it.notes,
  }))

  const slugByName = new Map((exerciseData.data?.exercises ?? []).map((e) => [e.name.toLowerCase(), e.slug]))

  const [phase, setPhase] = useState<'ready' | 'exercise' | 'rest' | 'paused' | 'finished'>('ready')
  const [exIndex, setExIndex] = useState(0)
  const [setCounts, setSetCounts] = useState<number[]>(items.map(() => 0))
  const [countdown, setCountdown] = useState(3)
  const [restLeft, setRestLeft] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [pausedFrom, setPausedFrom] = useState<'ready' | 'exercise' | 'rest'>('exercise')
  const [logging, setLogging] = useState(false)
  const [message, setMessage] = useState('')
  const [vibration, setVibration] = useState(true)
  const [autoplay, setAutoplay] = useState(true)
  const [sound, setSound] = useState(true)
  const intervalRef = useRef<number | null>(null)

  // elapsed timer
  useEffect(() => {
    if (phase === 'paused' || phase === 'finished') return
    intervalRef.current = window.setInterval(() => setElapsed((v) => v + 1), 1000)
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
    }
  }, [phase])

  // ready countdown
  useEffect(() => {
    if (phase !== 'ready') return
    setCountdown(3)
    const id = window.setInterval(() => {
      setCountdown((v) => {
        if (v <= 1) {
          window.clearInterval(id)
          setPhase('exercise')
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [phase, exIndex])

  // rest countdown
  useEffect(() => {
    if (phase !== 'rest') return
    const id = window.setInterval(() => {
      setRestLeft((v) => {
        if (v <= 1) {
          window.clearInterval(id)
          if (exIndex + 1 >= items.length) {
            setPhase('finished')
          } else {
            setExIndex((i) => i + 1)
            setPhase('ready')
          }
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [phase, exIndex, items.length])

  // vibration on countdown tick
  useEffect(() => {
    if (vibration && phase === 'ready' && countdown > 0 && 'vibrate' in navigator) {
      try { navigator.vibrate(40) } catch { /* ignore */ }
    }
  }, [countdown, phase, vibration])

  const current = items[exIndex]
  const sets = current ? Number(current.sets) || 1 : 0
  const doneSets = setCounts[exIndex] ?? 0

  const logSet = () => {
    if (!current) return
    const nextCounts = [...setCounts]
    nextCounts[exIndex] = doneSets + 1
    setSetCounts(nextCounts)
  }

  // Override rest effect advancement: we need rest to sometimes stay same exercise.
  // To keep simple, rest always advances to next exercise. For between sets, we instead don't rest? 
  // Rework: rest timer only between exercises. For sets, just increment and stay exercise (no rest screen) to avoid complexity.
  // The above logSet triggers rest even between sets, which would skip exercise. Fix by tracking whether rest should advance.

  // We'll instead handle rest completion via a flag.
  // Given complexity, simplify: no per-set rest screen; only show rest between exercises when exercise complete.
  // Re-implement logSet properly:
  // (handled below by redefinition)

  const complete = async () => {
    if (!session?.program_id) return
    setLogging(true)
    setMessage('')
    try {
      await api(`/me/programs/${session.program_id}/session`, { method: 'POST' })
      setMessage(t('today.done'))
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Could not log the session.')
    } finally {
      setLogging(false)
    }
  }

  useEffect(() => {
    if (phase === 'finished') {
      void complete()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const pause = () => {
    setPausedFrom(phase === 'paused' ? pausedFrom : (phase as 'ready' | 'exercise' | 'rest'))
    setPhase('paused')
  }
  const resume = () => setPhase(pausedFrom)
  const endNow = () => navigate('/today')

  if (loading) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0A0908] text-bone">
        <span className="text-bone/60">{t('common.loading')}</span>
      </div>
    )
  }
  if (error || !session || items.length === 0) {
    return (
      <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-[#0A0908] px-6 text-bone">
        <p className="text-bone/60">{t('mobile.player.noSession')}</p>
        <Link to="/programs" className="rounded-full bg-[#D2502A] px-5 py-2.5 text-[13px] font-medium text-white">
          {t('dashboard.findProgram')}
        </Link>
      </div>
    )
  }

  const upcomingIndex = Math.min(exIndex + 1, items.length - 1)
  const upcoming = items[upcomingIndex]

  // Render
  return (
    <div className="fixed inset-0 z-[60] bg-[#0A0908] text-bone md:hidden">
      {phase === 'paused' ? (
        <div className="flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="text-[12px] uppercase tracking-[0.2em] text-bone/50">{t('mobile.player.paused')}</p>
          <p className="mt-4 font-mono text-[64px] tabular-nums">{fmtTime(elapsed)}</p>
          <div className="mt-8 grid w-full max-w-sm grid-cols-2 gap-3">
            {[
              { label: t('mobile.player.sound'), on: sound, set: setSound, icon: Volume2 },
              { label: t('mobile.player.vibration'), on: vibration, set: setVibration, icon: Smartphone },
              { label: t('mobile.player.autoplay'), on: autoplay, set: setAutoplay, icon: Zap },
              { label: t('mobile.player.handsFree'), on: false, set: () => {}, icon: Hand, disabled: true },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                disabled={opt.disabled}
                onClick={() => opt.set((v: boolean) => !v)}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-[13px] ${opt.on ? 'border-ember/40 bg-[#D2502A]/10 text-bone' : 'border-white/15 bg-white/5 text-bone/60'} disabled:opacity-40`}
              >
                <span className="flex items-center gap-2">
                  <opt.icon className="size-4" /> {opt.label}
                </span>
                <span className={`size-2 rounded-full ${opt.on ? 'bg-[#D2502A]' : 'bg-white/30'}`} />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resume}
            className="mt-8 flex h-14 w-full max-w-sm items-center justify-center rounded-full bg-[#2a2a26] text-[15px] font-semibold text-ember"
          >
            {t('mobile.player.resume')}
          </button>
          <button
            type="button"
            onClick={endNow}
            className="mt-3 text-[13px] text-ember"
          >
            {t('mobile.player.endNow')}
          </button>
        </div>
      ) : phase === 'rest' ? (
        <div
          className="flex h-full flex-col"
          style={{ background: 'linear-gradient(180deg, #bf461f 0%, #7a2a0f 35%, #0b0b0a 75%)' }}
        >
          <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top,0px)+12px)]">
            <span className="font-mono text-[12px] tabular-nums text-white/80">{fmtTime(elapsed)}</span>
            <button type="button" onClick={pause} className="grid size-9 place-items-center rounded-full bg-black/30 text-white">
              <Pause className="size-4" />
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="flex items-center gap-6">
              <button type="button" onClick={() => setRestLeft((v) => Math.max(0, v - 5))} className="grid size-12 place-items-center rounded-full bg-black/30 text-white">
                <Minus className="size-5" />
              </button>
              <p className="font-mono text-[72px] font-bold tabular-nums text-white">{fmtTime(restLeft)}</p>
              <button type="button" onClick={() => setRestLeft((v) => v + 5)} className="grid size-12 place-items-center rounded-full bg-black/30 text-white">
                <Plus className="size-5" />
              </button>
            </div>
          </div>
          <div className="px-5 pb-6">
            <p className="text-[12px] text-white/80">{t('mobile.player.prepareFor')} {t('mobile.player.next')?.toUpperCase?.() ?? 'NEXT'} ...</p>
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-black/40 p-3">
              <div className="size-12 overflow-hidden rounded-xl bg-white/10">
                <img
                  src={`/images/sthenos/exercises/${slugByName.get((upcoming?.exercise ?? '').toLowerCase()) ?? ''}.jpg`}
                  alt={contentName('exercise', { name: upcoming?.exercise }, locale)}
                  className="h-full w-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-bold text-white">{upcoming?.reps} {t('mobile.player.reps')} {contentName('exercise', { name: upcoming?.exercise }, locale)}</p>
              </div>
            </div>
            {/* upcoming list */}
            <div className="mt-3 max-h-28 space-y-1 overflow-y-auto">
              {items.slice(exIndex + 1).map((it, i) => (
                <p key={i} className="text-[12px] text-white/70">{it.reps} {t('mobile.player.reps')} {contentName('exercise', { name: it.exercise }, locale)}</p>
              ))}
            </div>
          </div>
          {/* journal sheet bar */}
          <div className="mx-3 mb-[calc(env(safe-area-inset-bottom,0px)+8px)] flex items-center justify-between rounded-2xl bg-black/60 px-4 py-3 backdrop-blur">
            <span className="text-[13px] font-medium text-bone">{t('mobile.player.journal')}</span>
            <button type="button" className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-bone">{t('mobile.player.add')}</button>
          </div>
        </div>
      ) : phase === 'ready' ? (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top,0px)+12px)]">
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`h-1 w-10 rounded-full ${i < 1 ? 'bg-[#D2502A]' : 'bg-white/20'}`} />
              ))}
            </div>
            <span className="font-mono text-[12px] tabular-nums text-bone/70">{fmtTime(elapsed)}</span>
            <button type="button" onClick={pause} className="grid size-9 place-items-center rounded-full bg-white/5 text-bone">
              <Pause className="size-4" />
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="text-[13px] uppercase tracking-[0.25em] text-bone/60">{t('mobile.player.getReady')}</p>
            <p className="mt-4 font-mono text-[120px] font-bold tabular-nums leading-none text-white">{countdown || 3}</p>
          </div>
          <div className="px-5 pb-6">
            <div className="flex items-start gap-3 rounded-2xl bg-[#14120F] p-3">
              <div className="size-14 overflow-hidden rounded-xl bg-white/10">
                <img
                  src={`/images/sthenos/exercises/${slugByName.get((current?.exercise ?? '').toLowerCase()) ?? ''}.jpg`}
                  alt={contentName('exercise', { name: current?.exercise }, locale)}
                  className="h-full w-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-ember">{t('mobile.player.prepareFor')} {t('mobile.player.superset')} - 1/{items.length}</p>
                <div className="mt-2 space-y-1">
                  {items.map((it, i) => (
                    <p key={i} className="text-[13px]">
                      <span className="font-semibold text-ember">{it.reps} {t('mobile.player.reps')}</span>{' '}
                      <span className="text-white">{it.exercise}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : phase === 'finished' ? (
        <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-[18px] font-bold text-moss">{t('session.finished')}</p>
          <p className="text-[13px] text-bone/60">{message || t('session.logged')}</p>
          <Link to="/dashboard" className="rounded-full bg-[#D2502A] px-5 py-2.5 text-[13px] font-medium text-white">
            {t('session.nextSession')}
          </Link>
        </div>
      ) : (
        // exercise list
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top,0px)+12px)]">
            <span className="font-mono text-[12px] tabular-nums text-bone/70">{fmtTime(elapsed)}</span>
            <button type="button" onClick={pause} className="grid size-9 place-items-center rounded-full bg-white/5 text-bone">
              <Pause className="size-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pb-6">
            <div className="mt-4 space-y-3">
              {items.map((it, i) => {
                const slug = slugByName.get(it.exercise.toLowerCase())
                const done = (setCounts[i] ?? 0) >= (Number(it.sets) || 1)
                const isCurrent = i === exIndex
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-3 rounded-2xl border p-3 ${done ? 'border-moss/30 bg-moss/5 opacity-70' : isCurrent ? 'border-ember/30 bg-[#D2502A]/5' : 'border-white/8 bg-[#14120F]'}`}
                  >
                    <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-white/10">
                      <img
                        src={`/images/sthenos/exercises/${slug ?? ''}.jpg`}
                        alt={contentName('exercise', { name: it.exercise }, locale)}
                        className="h-full w-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                      {/* fallback initial */}
                      <div className="grid h-full w-full place-items-center text-[18px] font-bold text-bone/40" style={{ display: 'none' }}>
                        {it.exercise.slice(0, 1).toUpperCase()}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[18px] font-bold text-ember">{it.reps}</p>
                      <p className="text-[14px] font-bold text-white">{contentName('exercise', { name: it.exercise }, locale)}</p>
                      <button
                        type="button"
                        onClick={() => slug && navigate(`/exercises/${slug}`)}
                        className="mt-1 flex items-center gap-1 text-[11px] text-bone/50"
                      >
                        <Info className="size-3" /> {t('mobile.player.exerciseInfo')}
                      </button>
                    </div>
                    {done ? <span className="text-[11px] text-moss">{t('mobile.player.completed')}</span> : null}
                  </div>
                )
              })}
            </div>
            {/* current exercise action */}
            {current && (setCounts[exIndex] ?? 0) < sets ? (
              <button
                type="button"
                onClick={logSet}
                className="mt-5 flex h-14 w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-bone"
              >
                {t('session.logSet')} ({(setCounts[exIndex] ?? 0) + 1}/{sets})
              </button>
            ) : current ? (
              <button
                type="button"
                onClick={() => {
                  if (exIndex + 1 >= items.length) setPhase('finished')
                  else { setRestLeft(parseRest(current.rest)); setPhase('rest') }
                }}
                className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#D2502A] text-[15px] font-semibold text-white"
              >
                {t('session.next')} <ChevronRight className="size-4 rtl:rotate-180" />
              </button>
            ) : null}
            {logging ? <p className="mt-3 text-center text-[12px] text-bone/50">{t('common.loading')}</p> : null}
            {message ? <p className="mt-3 text-center text-[12px] text-moss">{message}</p> : null}
          </div>
        </div>
      )}
    </div>
  )
}
