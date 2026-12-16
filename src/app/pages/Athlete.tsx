import { ArrowRight, ArrowUpRight, CheckCircle2, Clock, Flame, Heart, Lock, Send, Trash2, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { CommunityPost, PaymentOrder, Program, ProgressRecord } from '../../shared/types'
import { AccountShell } from '../components/AppShell'
import { ProgressChart } from '../components/ProgressChart'
import { MobileProfile } from '../components/mobile/MobileProfile'
import { MobileToday } from '../components/mobile/MobileToday'
import { MobileProgress } from '../components/mobile/MobileProgress'
import { ProgressTrack, SessionBand, SetLogger } from '../components/training'
import { VerifyEmail } from '../components/VerifyEmail'
import { Badge, Button, EmptyState, ErrorPanel, Field, Input, LinkButton, Loader, Select, SkeletonRows, Stat, Textarea } from '../components/ui'
import { api, formatDate, formatDzd, relativeDays } from '../lib/api'
import { useAuth } from '../lib/auth'
import { calculateStreakDays, computeMetricDelta } from '../lib/trainingMath'
import { useApi } from '../lib/useApi'
import { contentName } from '../lib/content-i18n'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

type EnrolledProgram = Program & { completed_sessions: number; total_sessions: number; progress: number; started_at: string }

export type DashboardData = {
  enrollments: EnrolledProgram[]
  next_session: { program_title: string; program_slug: string; program_id?: string; title: string; block: string; weeks: string; focus: string; items: { exercise: string; sets: string; reps: string; rest: string; notes?: string }[]; index: number; total: number } | null
  latest_progress: ProgressRecord | null
  recent_orders: PaymentOrder[]
  post_count: number
  checkins: string[]
  checked_in_today: boolean
}

export function statusBadge(status: string, t: (key: string) => string) {
  const map: Record<string, { tone: string; label: string }> = {
    pending: { tone: 'pending', label: t('common.pending') },
    paid: { tone: 'paid', label: t('common.paid') },
    rejected: { tone: 'rejected', label: t('common.rejected') },
    refunded: { tone: 'neutral', label: t('common.refunded') },
    approved: { tone: 'paid', label: t('common.verified') },
  }
  const item = map[status] ?? { tone: 'neutral', label: status }
  return <Badge tone={item.tone}>{item.label}</Badge>
}

export function Dashboard() {
  const { t } = useI18n()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApi<DashboardData>('/me/dashboard')
  const { data: progressData } = useApi<{ records: ProgressRecord[] }>('/me/progress')
  const [checking, setChecking] = useState(false)
  useSeo({ title: t('dashboard.title'), description: 'Your STHENOS dashboard: next session, progress and orders.' })

  const checkIn = async () => {
    setChecking(true)
    try {
      await api('/me/checkins', { method: 'POST' })
      reload()
    } finally {
      setChecking(false)
    }
  }

  const streak = data ? calculateStreakDays(data.checkins) : 0

  const sessionsWeek = data ? data.checkins.filter((key) => {
    const d = new Date(key)
    const now = new Date()
    return now.getTime() - d.getTime() < 7 * 24 * 60 * 60 * 1000
  }).length : 0

  const weightedPull = progressData?.records ? computeMetricDelta(progressData.records, 'weighted_pullup_max') : { latest: null, delta: null }

  const bestLift = weightedPull.latest != null
    ? `+${weightedPull.latest} kg`
    : data?.latest_progress?.pullup_max != null
      ? `${data.latest_progress.pullup_max} reps`
      : '—'

  const estimatedMinutes = data?.next_session
    ? Math.max(20, data.next_session.items.length * 8 + 10)
    : 0

  return (
    <>
      <div className="md:hidden">
        <MobileProfile
          user={user}
          data={data}
          loading={loading}
          error={error}
          reload={reload}
          progressData={progressData}
          streak={streak}
          sessionsWeek={sessionsWeek}
          bestLift={bestLift}
          estimatedMinutes={estimatedMinutes}
          checking={checking}
          checkedIn={Boolean(data?.checked_in_today)}
          onCheckIn={() => void checkIn()}
        />
      </div>
      <div className="hidden md:block">
        <AccountShell
          eyebrow={t('nav.athleteArea')}
          title={`${t('dashboard.welcome')}, ${user?.name.split(' ')[0] ?? ''}`}
      lead={t('dashboard.lead')}
      action={
        <Button variant={data?.checked_in_today ? 'outline' : 'ember'} onClick={() => void checkIn()} loading={checking} disabled={data?.checked_in_today}>
          <Flame className="size-4" /> {data?.checked_in_today ? t('dashboard.checkedIn') : t('dashboard.checkin')}
        </Button>
      }
    >
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data ? (
        <div className="space-y-6">
          {user && user.email_verified === false ? <VerifyEmail compact /> : null}

          {data.next_session ? (
            <SessionBand
              programTitle={data.next_session.program_title}
              week={data.next_session.weeks}
              focus={data.next_session.focus}
              estimatedMinutes={estimatedMinutes}
              sessionTitle={data.next_session.title}
              sessionIndex={data.next_session.index}
              total={data.next_session.total}
              onStart={() => navigate('/today')}
              startLabel={t('dashboard.startSession')}
            />
          ) : (
            <section className="rounded-2xl border border-midnight-line bg-midnight p-7 text-bone">
              <h2 className="font-display text-[30px] text-bone">{t('dashboard.noPrograms')}</h2>
              <p className="mt-2 text-[13.5px] text-bone/65">Start with First Pull-Up or Handstand Basics. Both are free.</p>
              <Link to="/programs" className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-bone hover:text-ember">
                {t('dashboard.findProgram')} <ArrowRight className="size-3.5 rtl:rotate-180" />
              </Link>
            </section>
          )}

          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-line bg-paper p-6 sm:grid-cols-4">
            <Stat value={String(streak)} label={t('dashboard.streak')} />
            <Stat value={String(sessionsWeek)} label={t('dashboard.sessionsWeek')} />
            <Stat value={bestLift} label={t('dashboard.bestLift')} />
            <Stat value={data.latest_progress?.planche_level ?? '—'} label="Planche stage" />
          </div>

          {progressData?.records && progressData.records.length > 0 ? (
            <ProgressChart records={progressData.records} />
          ) : (
            <div className="rounded-2xl border border-line bg-paper p-6 text-center text-[13px] text-steel">{t('chart.empty')}</div>
          )}

          {data.enrollments.length > 0 ? (
            <ProgressTrack
              progress={data.enrollments[0].progress}
              completed={data.enrollments[0].completed_sessions}
              total={data.enrollments[0].total_sessions}
              nextStep={data.next_session?.title ?? data.enrollments[0].title}
            />
          ) : null}

          {data.recent_orders.length > 0 ? (
            <Link to={`/orders/${data.recent_orders[0].id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-5 py-4 text-[13px] transition-colors hover:border-ink">
              <span className="truncate">
                <span className="text-steel">{t('dashboard.membershipLine')} · </span>
                <span className="font-medium">{data.recent_orders[0].program_title}</span>
              </span>
              {statusBadge(data.recent_orders[0].status, t)}
            </Link>
          ) : null}
        </div>
                ) : null}
    </AccountShell>
      </div>
    </>
  )
}

export function MyPrograms() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ programs: EnrolledProgram[] }>('/me/programs')
  useSeo({ title: t('myPrograms.title'), description: 'Your active STHENOS programs and progress.' })

  return (
    <AccountShell eyebrow={t('nav.athleteArea')} title={t('myPrograms.title')} lead="Programs you started. Progress is saved to your account, not your browser.">
      {loading ? <SkeletonRows count={3} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.programs.length === 0 ? (
        <EmptyState title={t('myPrograms.empty')} body="First Pull-Up, Handstand Basics and Mobility Reset are free." action={<LinkButton to="/programs">{t('dashboard.findProgram')}</LinkButton>} />
      ) : (
        <div className="space-y-4">
          {data?.programs.map((program) => (
            <article key={program.id} className="grid gap-4 rounded-2xl border border-line bg-paper p-6 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={program.premium ? 'premium' : 'free'}>{program.premium ? t('common.premium') : t('common.free')}</Badge>
                  <span className="label">{program.difficulty} · {program.duration}</span>
                </div>
                <h2 className="font-display mt-2 text-[26px]">
                  <Link to={`/programs/${program.slug}`} className="hover:text-ember">{contentName('program', program, locale)}</Link>
                </h2>
                <p className="mt-1 text-[13px] text-steel">{program.subtitle}</p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-bone-2">
                    <div className="h-full rounded-full bg-ember" style={{ width: `${program.progress}%` }} />
                  </div>
                  <span className="text-[11px] font-medium tabular-nums text-steel">{program.progress}%</span>
                </div>
                <p className="mt-2 text-[11px] text-steel">
                  {program.completed_sessions} / {program.total_sessions} {t('common.sessions')} · started {formatDate(program.started_at, locale)}
                </p>
              </div>
              <div className="flex gap-2 sm:flex-col">
                <LinkButton to="/today" size="sm">Today</LinkButton>
                <LinkButton to={`/programs/${program.slug}`} variant="outline" size="sm">{t('common.viewProgram')}</LinkButton>
              </div>
            </article>
          ))}
        </div>
      )}
    </AccountShell>
  )
}

export function Today() {
  const { t } = useI18n()
  const { data, loading, error, reload } = useApi<DashboardData>('/me/dashboard')
  const [logging, setLogging] = useState(false)
  const [message, setMessage] = useState('')
  const [finished, setFinished] = useState(false)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [loggedSets, setLoggedSets] = useState(0)
  const [hydratedKey, setHydratedKey] = useState('')
  useSeo({ title: t('today.title'), description: 'Your next STHENOS training session.' })

  const draftKey = data?.next_session
    ? `sthenos_session_draft_${data.next_session.program_id ?? data.next_session.program_slug}_${data.next_session.index}`
    : ''

  useEffect(() => {
    if (!draftKey || hydratedKey === draftKey) return
    try {
      const raw = localStorage.getItem(draftKey)
      if (raw) {
        const parsed = JSON.parse(raw) as { currentIdx?: number; loggedSets?: number }
        if (typeof parsed.currentIdx === 'number') setCurrentIdx(parsed.currentIdx)
        if (typeof parsed.loggedSets === 'number') setLoggedSets(parsed.loggedSets)
      }
    } catch {
      // ignore storage errors
    }
    setHydratedKey(draftKey)
  }, [draftKey, hydratedKey])

  const saveDraft = (nextIdx: number, nextLogged: number) => {
    if (!draftKey) return
    try {
      localStorage.setItem(draftKey, JSON.stringify({ currentIdx: nextIdx, loggedSets: nextLogged }))
    } catch {
      // ignore storage errors
    }
  }

  const clearDraft = () => {
    if (!draftKey) return
    try {
      localStorage.removeItem(draftKey)
    } catch {
      // ignore storage errors
    }
  }

  const complete = async () => {
    if (!data?.next_session?.program_id) return
    setLogging(true)
    setMessage('')
    try {
      await api(`/me/programs/${data.next_session.program_id}/session`, { method: 'POST' })
      clearDraft()
      setMessage(t('today.done'))
      setFinished(true)
      reload()
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Could not log the session.')
    } finally {
      setLogging(false)
    }
  }

  if (loading) return <div className="hidden md:block"><AccountShell eyebrow={t('nav.athleteArea')} title={t('today.title')}><SkeletonRows count={3} /></AccountShell></div>
  if (error) return <div className="hidden md:block"><AccountShell eyebrow={t('nav.athleteArea')} title={t('today.title')}><ErrorPanel message={error.message} onRetry={reload} /></AccountShell></div>
  if (!data?.next_session) return <div className="hidden md:block"><AccountShell eyebrow={t('nav.athleteArea')} title={t('today.title')} lead="One session at a time. Log it before you leave."><EmptyState title={t('today.none')} body="Start a free program and the next session appears here." action={<LinkButton to="/programs">{t('dashboard.findProgram')}</LinkButton>} /></AccountShell></div>

  const items = data.next_session.items.map((item) => ({
    exercise: item.exercise,
    sets: Number(item.sets) || 1,
    reps: item.reps,
    rest: item.rest,
    notes: item.notes,
  }))
  const totalSets = items.reduce((sum, item) => sum + item.sets, 0)
  const progress = totalSets > 0 ? (loggedSets / totalSets) * 100 : 0
  const safeIdx = Math.min(currentIdx, Math.max(0, items.length - 1))
  const current = items[safeIdx]
  const allExercisesDone = currentIdx >= items.length
  const priorSets = items.slice(0, safeIdx).reduce((sum, item) => sum + item.sets, 0)
  const setsDoneInCurrent = Math.max(0, loggedSets - priorSets)
  const initialSet = current ? Math.min(current.sets, setsDoneInCurrent + 1) : 1
  const initialDone = current ? setsDoneInCurrent >= current.sets : false

  if (finished) {
    return (
      <div className="hidden md:block"><AccountShell eyebrow={t('nav.athleteArea')} title={t('session.finished')} lead={data.next_session.program_title}>
        <div className="space-y-6">
          <section className="rounded-2xl border border-moss/30 bg-moss/5 p-6">
            <p className="label text-moss">{t('session.finished')}</p>
            <p className="mt-2 text-[13px] text-steel">{t('session.logged')}: {loggedSets} sets</p>
            {message ? <p className="mt-1 text-[12px] text-moss">{message}</p> : null}
          </section>
          <div className="h-2 w-full overflow-hidden rounded-full bg-bone-2">
            <div className="h-full rounded-full bg-moss" style={{ width: '100%' }} />
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1 text-[13px] font-medium hover:text-ember">
            {t('session.nextSession')} <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </AccountShell></div>
    )
  }

  return (
    <>
      <div className="md:hidden"><MobileToday /></div>
      <div className="hidden md:block">
    <AccountShell eyebrow={t('nav.athleteArea')} title={t('today.title')} lead="One session at a time. Log it before you leave.">
      <div className="space-y-5">
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="label">{t('session.progress')}</p>
            <span className="text-[11px] font-medium tabular-nums text-steel">{loggedSets} / {totalSets}</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-bone-2">
            <div className="h-full rounded-full bg-ember transition-[width] duration-[var(--dur-2)] motion-reduce:transition-none" style={{ width: `${progress}%` }} role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} />
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-6">
          <p className="label">{data.next_session.program_title} · {data.next_session.weeks}</p>
          {current && !allExercisesDone ? (
            <SetLogger
              key={`${safeIdx}-${hydratedKey}`}
              exercise={current.exercise}
              sets={current.sets}
              reps={current.reps}
              rest={current.rest}
              notes={current.notes}
              initialSet={initialSet}
              initialDone={initialDone}
              onSetLogged={() => {
                const nextLogged = loggedSets + 1
                setLoggedSets(nextLogged)
                saveDraft(safeIdx, nextLogged)
              }}
              onExerciseComplete={() => {
                if (safeIdx + 1 >= items.length) {
                  void complete()
                } else {
                  const nextIdx = safeIdx + 1
                  setCurrentIdx(nextIdx)
                  saveDraft(nextIdx, loggedSets)
                }
              }}
              allDone={false}
            />
          ) : null}
        </div>

        {logging ? <Loader label={t('common.loading')} /> : null}
        {message && !finished ? <p role="status" aria-live="polite" className="text-[12px] text-moss">{message}</p> : null}
      </div>
    </AccountShell>
      </div>
    </>
  )
}

export function Progress() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ records: ProgressRecord[] }>('/me/progress')
  const [form, setForm] = useState({
    record_date: new Date().toISOString().slice(0, 10),
    body_weight: '',
    planche_level: 'None',
    front_lever_level: 'None',
    pullup_max: '',
    dip_max: '',
    muscleup_max: '',
    weighted_pullup_max: '',
    weighted_dip_max: '',
    notes: '',
  })
  const [state, setState] = useState({ saving: false, message: '', error: '' })
  useSeo({ title: t('progress.title'), description: 'Log body weight, pull-ups, dips, weighted work, planche and front lever levels.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setState({ saving: true, message: '', error: '' })
    try {
      await api('/me/progress', { method: 'POST', body: form })
      setState({ saving: false, message: 'Record saved.', error: '' })
      setForm((current) => ({ ...current, body_weight: '', pullup_max: '', dip_max: '', muscleup_max: '', weighted_pullup_max: '', weighted_dip_max: '', notes: '' }))
      reload()
    } catch (cause) {
      setState({ saving: false, message: '', error: cause instanceof Error ? cause.message : 'Could not save the record.' })
    }
  }

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }))

  return (
    <>
      <div className="md:hidden"><MobileProgress /></div>
      <div className="hidden md:block">
    <AccountShell eyebrow={t('nav.athleteArea')} title={t('progress.title')} lead={t('progress.lead')}>
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : (
        <div className="space-y-6">
          <ProgressChart records={data?.records ?? []} />

          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <form onSubmit={submit} className="min-w-0 rounded-2xl border border-line bg-paper p-6">
              <h2 className="font-display text-[26px]">{t('progress.add')}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field label={t('common.date')} htmlFor="record_date">
                  <Input id="record_date" type="date" value={form.record_date} onChange={(event) => update('record_date', event.target.value)} required />
                </Field>
                <Field label={t('progress.bodyWeight')} htmlFor="body_weight">
                  <Input id="body_weight" type="number" inputMode="decimal" step="0.1" min="30" max="250" value={form.body_weight} onChange={(event) => update('body_weight', event.target.value)} placeholder="77.4" />
                </Field>
                <Field label={t('progress.pullups')} htmlFor="pullup_max">
                  <Input id="pullup_max" type="number" inputMode="numeric" min="0" max="200" value={form.pullup_max} onChange={(event) => update('pullup_max', event.target.value)} />
                </Field>
                <Field label={t('progress.dips')} htmlFor="dip_max">
                  <Input id="dip_max" type="number" inputMode="numeric" min="0" max="300" value={form.dip_max} onChange={(event) => update('dip_max', event.target.value)} />
                </Field>
                <Field label={t('progress.weightedPullup')} htmlFor="weighted_pullup_max">
                  <Input id="weighted_pullup_max" type="number" inputMode="decimal" step="0.5" min="0" max="150" value={form.weighted_pullup_max} onChange={(event) => update('weighted_pullup_max', event.target.value)} />
                </Field>
                <Field label={t('progress.weightedDip')} htmlFor="weighted_dip_max">
                  <Input id="weighted_dip_max" type="number" inputMode="decimal" step="0.5" min="0" max="200" value={form.weighted_dip_max} onChange={(event) => update('weighted_dip_max', event.target.value)} />
                </Field>
                <Field label={t('progress.muscleUps')} htmlFor="muscleup_max">
                  <Input id="muscleup_max" type="number" inputMode="numeric" min="0" max="50" value={form.muscleup_max} onChange={(event) => update('muscleup_max', event.target.value)} />
                </Field>
                <Field label={t('progress.planche')} htmlFor="planche_level">
                  <Select id="planche_level" value={form.planche_level} onChange={(event) => update('planche_level', event.target.value)}>
                    {['None', 'Planche lean', 'Tuck', 'Advanced Tuck', 'Straddle', 'Full'].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                </Field>
                <Field label={t('progress.frontLever')} htmlFor="front_lever_level">
                  <Select id="front_lever_level" value={form.front_lever_level} onChange={(event) => update('front_lever_level', event.target.value)}>
                    {['None', 'Tuck', 'Advanced Tuck', 'Straddle', 'Full'].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label={t('common.notes')} htmlFor="progress-notes" className="mt-3">
                <Textarea id="progress-notes" value={form.notes} onChange={(event) => update('notes', event.target.value)} rows={2} placeholder="Sleep, pain, technique notes." />
              </Field>
              <div className="mt-4 flex items-center gap-3">
                <Button type="submit" loading={state.saving}>{t('common.save')}</Button>
                {state.message ? <span role="status" className="text-[12px] text-moss">{state.message}</span> : null}
                {state.error ? <span role="alert" className="text-[12px] text-ember">{state.error}</span> : null}
              </div>
            </form>

            <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="flex items-center justify-between border-b border-line p-5">
                <h2 className="font-display text-[26px]">{t('progress.records')}</h2>
                <span className="label">{data?.records.length ?? 0}</span>
              </div>
              {data && data.records.length === 0 ? (
                <p className="p-5 text-[13px] text-steel">{t('progress.noRecords')}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] text-[12px]">
                    <thead>
                      <tr className="border-b border-line text-start">
                        <th className="label px-4 py-2 text-start">{t('common.date')}</th>
                        <th className="label px-3 py-2 text-end">Kg</th>
                        <th className="label px-3 py-2 text-end">{t('progress.pullupsShort')}</th>
                        <th className="label px-3 py-2 text-end">{t('progress.dipsShort')}</th>
                        <th className="label px-3 py-2 text-end">+{t('progress.pullupsShort')}</th>
                        <th className="label px-4 py-2 text-start">Lever</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...(data?.records ?? [])].reverse().map((record) => (
                        <tr key={record.id} className="border-b border-line/70">
                          <td className="px-4 py-2.5">{formatDate(record.record_date, locale)}</td>
                          <td className="px-3 py-2.5 text-end tabular-nums">{record.body_weight ?? '—'}</td>
                          <td className="px-3 py-2.5 text-end tabular-nums">{record.pullup_max ?? '—'}</td>
                          <td className="px-3 py-2.5 text-end tabular-nums">{record.dip_max ?? '—'}</td>
                          <td className="px-3 py-2.5 text-end tabular-nums">{record.weighted_pullup_max ?? '—'}</td>
                          <td className="px-4 py-2.5 text-steel">{record.front_lever_level}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="border-t border-line p-4 text-[11px] leading-relaxed text-steel">{t('progress.chartNote')}</p>
            </div>
          </div>
        </div>
      )}
    </AccountShell>
      </div>
    </>
  )
}

export function Community() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { data, loading, error, reload, setData } = useApi<{ posts: CommunityPost[] }>('/me/community')
  const [composer, setComposer] = useState({ content: '', post_type: 'progress' })
  const [state, setState] = useState({ sending: false, error: '' })
  useSeo({ title: t('community.title'), description: 'The STHENOS community feed: questions, milestones and technique notes.' })

  const post = async (event: React.FormEvent) => {
    event.preventDefault()
    setState({ sending: true, error: '' })
    try {
      await api('/me/community', { method: 'POST', body: composer })
      setComposer({ content: '', post_type: 'progress' })
      setState({ sending: false, error: '' })
      reload()
    } catch (cause) {
      setState({ sending: false, error: cause instanceof Error ? cause.message : 'Could not post.' })
    }
  }

  const like = async (id: string) => {
    const result = await api<{ liked: boolean }>(`/me/community/${id}/like`, { method: 'POST' })
    setData((current) =>
      current
        ? {
            posts: current.posts.map((item) =>
              item.id === id ? { ...item, liked: result.liked, likes: item.likes + (result.liked ? 1 : -1) } : item,
            ),
          }
        : current,
    )
  }

  const remove = async (id: string) => {
    await api(`/me/community/${id}`, { method: 'DELETE' })
    reload()
  }

  return (
    <AccountShell eyebrow={t('nav.athleteArea')} title={t('community.title')} lead={t('community.lead')}>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr] [&>*]:min-w-0">
        <form onSubmit={post} className="h-fit rounded-2xl border border-line bg-paper p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-[26px]">{t('community.newPost')}</h2>
          <Field label="Type" htmlFor="post_type" className="mt-4">
            <Select id="post_type" value={composer.post_type} onChange={(event) => setComposer((current) => ({ ...current, post_type: event.target.value }))}>
              <option value="progress">Progress</option>
              <option value="question">Question</option>
              <option value="milestone">Milestone</option>
              <option value="technique">Technique</option>
            </Select>
          </Field>
          <Field label={t('contact.message')} htmlFor="post-content" className="mt-3">
            <Textarea id="post-content" value={composer.content} onChange={(event) => setComposer((current) => ({ ...current, content: event.target.value }))} required minLength={10} rows={5} placeholder={t('community.placeholder')} />
          </Field>
          {state.error ? <p role="alert" className="mt-2 text-[12px] text-ember">{state.error}</p> : null}
          <Button type="submit" className="mt-3 w-full" loading={state.sending}>
            <Send className="size-4" /> {t('community.post')}
          </Button>
          <p className="mt-3 text-[11px] leading-relaxed text-steel">Posted as {user?.name}. Be direct, be useful. Moderation removes spam and unsafe advice.</p>
        </form>

        <div>
          {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.posts.length === 0 ? (
            <EmptyState title={t('community.empty')} />
          ) : (
            <ul className="space-y-4">
              {data?.posts.map((item) => (
                <li key={item.id} className="rounded-2xl border border-line bg-paper p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[14px] font-medium">{item.author_name}</p>
                      <p className="text-[11px] text-steel">{relativeDays(item.created_at)} · {item.post_type}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="neutral">{item.post_type}</Badge>
                      {user && item.author_id === user.id ? (
                        <button type="button" onClick={() => void remove(item.id)} className="grid min-h-[44px] min-w-[44px] place-items-center text-faint hover:text-ember md:min-h-0 md:min-w-0" aria-label={t('common.delete')}>
                          <Trash2 className="size-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed">{item.content}</p>
                  <div className="mt-4 flex items-center gap-4 border-t border-line pt-3">
                    <button type="button" onClick={() => void like(item.id)} className={`inline-flex min-h-[44px] items-center gap-1.5 px-2 text-[12px] md:min-h-0 md:px-0 ${item.liked ? 'text-ember' : 'text-steel hover:text-ink'}`} aria-pressed={item.liked}>
                      <Heart className={`size-3.5 ${item.liked ? 'fill-ember' : ''}`} /> {item.likes}
                    </button>
                    <span className="text-[11px] text-faint">{formatDate(item.created_at, 'en', true)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AccountShell>
  )
}

export function Orders() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ orders: PaymentOrder[] }>('/me/orders')
  useSeo({ title: t('orders.title'), description: 'Your STHENOS orders, receipts and payment status.' })

  return (
    <AccountShell eyebrow={t('nav.athleteArea')} title={t('orders.title')} lead={t('orders.lead')}>
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.orders.length === 0 ? (
        <EmptyState title={t('orders.empty')} body={t('orders.emptyBody')} action={<LinkButton to="/programs">{t('nav.programs')}</LinkButton>} />
      ) : (
        <div className="space-y-3">
          {data?.orders.map((order) => (
            <Link key={order.id} to={`/orders/${order.id}`} className="card-hover flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-paper p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="label">{order.id}</span>
                  {statusBadge(order.status, t)}
                </div>
                <p className="mt-1 text-[15px] font-medium">{order.program_title}</p>
                <p className="mt-0.5 text-[12px] text-steel">
                  {formatDate(order.created_at, locale)} · {order.payment_method.toUpperCase()} · {formatDzd(order.amount, locale)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[12px] text-steel">
                {order.status === 'pending' ? <Clock className="size-3.5" /> : order.status === 'paid' ? <CheckCircle2 className="size-3.5 text-moss" /> : <Lock className="size-3.5" />}
                {t('common.view')} <ArrowUpRight className="size-3.5" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </AccountShell>
  )
}

export function OrderDetail() {
  const { id = '' } = useParams()
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ orders: PaymentOrder[] }>('/me/orders')
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  useSeo({ title: 'Order', description: 'Order status and receipt for your STHENOS purchase.' })

  const order = data?.orders.find((item) => item.id === id)

  const upload = async (file: File) => {
    setUploading(true)
    setMessage('')
    try {
      const { imageToDataUrl } = await import('../lib/upload')
      const receipt = await imageToDataUrl(file, 1200, 0.8)
      await api(`/me/orders/${id}/receipt`, { method: 'PATCH', body: { receipt_url: receipt } })
      setMessage('Receipt uploaded. The order is pending verification.')
      reload()
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Could not upload the receipt.')
    } finally {
      setUploading(false)
    }
  }

  if (loading) return <AccountShell eyebrow={t('nav.athleteArea')} title={t('orders.title')}><SkeletonRows count={3} /></AccountShell>
  if (error || !order) {
    return (
      <AccountShell eyebrow={t('nav.athleteArea')} title={t('orders.title')}>
        <ErrorPanel message={error?.message ?? 'Order not found.'} onRetry={reload} />
      </AccountShell>
    )
  }

  return (
          <AccountShell eyebrow={t('nav.athleteArea')} title={t('orders.title')} lead={`${order.id} · ${order.program_title}`}>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr] [&>*]:min-w-0">
        <div className="space-y-5">
          <div className="rounded-2xl border border-line bg-paper p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <p className="label">{t('common.status')}</p>
                {statusBadge(order.status, t)}
              </div>
              <p className="text-[12px] text-steel">{formatDate(order.created_at, locale, true)}</p>
            </div>
            {order.status === 'paid' ? (
              <p className="mt-4 flex items-center gap-2 rounded-xl border border-moss/25 bg-moss/5 p-3 text-[13px] text-moss">
                <CheckCircle2 className="size-4" /> {t('orders.verifiedNote')}
              </p>
            ) : order.status === 'pending' ? (
              <p className="mt-4 flex items-center gap-2 rounded-xl border border-[#b98a2c]/30 bg-[#b98a2c]/5 p-3 text-[13px] text-[#8a6416]">
                <Clock className="size-4" /> {t('orders.awaiting')} — admin checks it within one working day.
              </p>
            ) : (
              <p className="mt-4 rounded-xl border border-ember/25 bg-ember/5 p-3 text-[13px] text-ember">This order was not approved. Contact support with the order number.</p>
            )}
            <dl className="mt-5 divide-y divide-line text-[13px]">
              {[
                { label: t('common.program'), value: order.program_title },
                { label: t('admin.amount'), value: formatDzd(order.amount, locale) },
                { label: t('admin.method'), value: order.payment_method.toUpperCase() },
                { label: t('common.name'), value: order.client_name },
                { label: t('common.email'), value: order.client_email },
                { label: t('common.phone'), value: order.client_phone },
                { label: t('common.notes'), value: order.notes || '—' },
                ...(order.admin_notes ? [{ label: t('orders.adminNote'), value: order.admin_notes }] : []),
              ].map((item) => (
                <div key={item.label} className="flex justify-between gap-6 py-2.5">
                  <dt className="shrink-0 text-steel">{item.label}</dt>
                  <dd className="text-end">{item.value}</dd>
                </div>
              ))}
            </dl>
            {order.status === 'paid' ? (
              <LinkButton to={`/programs/${order.program_id.replace('pr-', '')}`} className="mt-4" size="sm">
                Open the program <ArrowRight className="size-3.5 rtl:rotate-180" />
              </LinkButton>
            ) : null}
          </div>

          <div className="rounded-2xl border border-line bg-paper p-6">
            <p className="label">{t('orders.uploadReceipt')}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-steel">Upload a photo or a screenshot of the transfer. An admin checks it within one working day.</p>
            <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line-2 bg-bone p-6 text-[13px] hover:border-ink">
              <Upload className="size-4" />
              {uploading ? t('common.loading') : t('orders.chooseImage')}
              <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file) }} />
            </label>
            {message ? <p className={`mt-3 text-[12px] ${message.includes('uploaded') ? 'text-moss' : 'text-ember'}`}>{message}</p> : null}
          </div>
        </div>
        <aside>
          <div className="rounded-2xl border border-line bg-paper p-6">
            <p className="label">{t('orders.receipt')}</p>
            {order.receipt_url ? (
              <a href={order.receipt_url} target="_blank" rel="noreferrer" className="mt-3 block overflow-hidden rounded-xl border border-line">
                <img src={order.receipt_url} alt="Payment receipt" className="max-h-80 w-full object-contain bg-bone" />
              </a>
            ) : (
              <div className="mt-3 grid h-48 place-items-center rounded-xl border border-dashed border-line-2 bg-bone text-[12px] text-steel">{t('admin.noReceipt')}</div>
            )}
            <div className="mt-4 border-t border-line pt-3">
              <p className="label">{t('orders.steps')}</p>
              <ol className="mt-3 space-y-3 text-[12px]">
                {[
                  { label: 'Order created', done: true },
                  { label: 'Receipt uploaded', done: Boolean(order.receipt_url) },
                  { label: 'Admin verified', done: order.status === 'paid' },
                  { label: 'Program unlocked', done: order.status === 'paid' },
                ].map((step, index) => (
                  <li key={step.label} className="flex items-center gap-2">
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full border text-[10px] ${step.done ? 'border-moss bg-moss text-white' : 'border-line text-faint'}`}>{step.done ? '✓' : index + 1}</span>
                    <span className={step.done ? 'text-ink' : 'text-steel'}>{step.label}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </aside>
      </div>
    </AccountShell>
  )
}
