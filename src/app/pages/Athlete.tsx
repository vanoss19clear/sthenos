import { ArrowRight, ArrowUpRight, Check, CheckCircle2, Clock, Flame, Heart, Lock, Play, Send, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import type { CommunityPost, PaymentOrder, Program, ProgressRecord } from '../../shared/types'
import { AccountShell } from '../components/AppShell'
import { ProgressChart } from '../components/ProgressChart'
import { VerifyEmail } from '../components/VerifyEmail'
import { Badge, Button, EmptyState, ErrorPanel, Field, Input, LinkButton, Loader, Select, Textarea } from '../components/ui'
import { api, formatDate, formatDzd, relativeDays } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

type EnrolledProgram = Program & { completed_sessions: number; total_sessions: number; progress: number; started_at: string }

type DashboardData = {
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
  const { t, locale } = useI18n()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<DashboardData>('/me/dashboard')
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

  return (
    <AccountShell
      eyebrow={t('nav.athleteArea')}
      title={`${t('dashboard.welcome')}, ${user?.name.split(' ')[0] ?? ''}`}
      lead={t('dashboard.lead')}
      action={
        <Button variant={data?.checked_in_today ? 'outline' : 'primary'} onClick={() => void checkIn()} loading={checking} disabled={data?.checked_in_today}>
          <Flame className="size-4" /> {data?.checked_in_today ? t('dashboard.checkedIn') : t('dashboard.checkin')}
        </Button>
      }
    >
      {loading ? <Loader label={t('common.loading')} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data ? (
        <div className="space-y-6">
          {user && user.email_verified === false ? <VerifyEmail compact /> : null}
          <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <section className="border border-ink bg-ink p-6 text-bone">
              <div className="flex items-center justify-between">
                <p className="label text-bone/45">{t('dashboard.nextSession')}</p>
                {data.next_session ? <span className="text-[11px] tabular-nums text-bone/45">{data.next_session.index + 1} / {data.next_session.total}</span> : null}
              </div>
              {data.next_session ? (
                <>
                  <p className="mt-4 text-[12px] text-bone/50">{data.next_session.program_title} · {data.next_session.weeks}</p>
                  <h2 className="font-display mt-1 text-[34px] text-bone">{data.next_session.title}</h2>
                  <p className="mt-1 text-[13px] text-bone/60">{data.next_session.focus}</p>
                  <ul className="mt-5 divide-y divide-bone/10 border-y border-bone/15">
                    {data.next_session.items.slice(0, 4).map((item) => (
                      <li key={item.exercise} className="flex items-center justify-between gap-4 py-2 text-[13px]">
                        <span className="text-bone/85">{item.exercise}</span>
                        <span className="shrink-0 tabular-nums text-bone/50">
                          {item.sets} × {item.reps}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/today" className="mt-5 flex h-11 w-full items-center justify-center gap-2 bg-bone text-[14px] font-medium text-ink hover:bg-paper">
                    <Play className="size-4" /> {t('dashboard.startSession')}
                  </Link>
                </>
              ) : (
                <div className="mt-6">
                  <h2 className="font-display text-[28px] text-bone">{t('dashboard.noPrograms')}</h2>
                  <p className="mt-2 text-[13px] text-bone/60">Start with First Pull-Up or Handstand Basics. Both are free.</p>
                  <Link to="/programs" className="mt-5 inline-flex items-center gap-1 text-[13px] text-bone hover:text-ember">
                    {t('dashboard.findProgram')} <ArrowRight className="size-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              )}
            </section>

            <section className="border border-line bg-paper p-6">
              <div className="flex items-center justify-between">
                <p className="label">{t('dashboard.latestMetrics')}</p>
                <Link to="/progress" className="text-[12px] text-steel hover:text-ink">{t('common.view')}</Link>
              </div>
              {data.latest_progress ? (
                <>
                  <p className="mt-2 text-[12px] text-steel">{formatDate(data.latest_progress.record_date, locale)}</p>
                  <dl className="mt-4 divide-y divide-line">
                    {[
                      { label: t('progress.bodyWeight'), value: data.latest_progress.body_weight ? `${data.latest_progress.body_weight} kg` : '—' },
                      { label: t('progress.pullups'), value: data.latest_progress.pullup_max ?? '—' },
                      { label: t('progress.dips'), value: data.latest_progress.dip_max ?? '—' },
                      { label: t('progress.planche'), value: data.latest_progress.planche_level },
                      { label: t('progress.frontLever'), value: data.latest_progress.front_lever_level },
                    ].map((item) => (
                      <div key={item.label} className="flex items-baseline justify-between gap-4 py-2 text-[13px]">
                        <dt className="text-steel">{item.label}</dt>
                        <dd className="font-medium tabular-nums">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link to="/progress" className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium hover:text-ember">
                    {t('dashboard.progressChart')} <ArrowUpRight className="size-3.5" />
                  </Link>
                </>
              ) : (
                <p className="mt-4 text-[13px] text-steel">No records yet. Add the first one to start the chart.</p>
              )}
            </section>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: t('dashboard.activePrograms'), value: String(data.enrollments.length), numeric: false },
              { label: t('dashboard.latestPullups'), value: data.latest_progress?.pullup_max != null ? `${data.latest_progress.pullup_max}` : '—', numeric: true },
              { label: t('dashboard.latestWeighted'), value: data.latest_progress?.weighted_pullup_max != null ? `${data.latest_progress.weighted_pullup_max} kg` : '—', numeric: true },
              { label: t('dashboard.checkinsWeek'), value: String(data.checkins.length), numeric: false },
            ].map((item) => (
              <div key={item.label} className="border border-line bg-paper p-5">
                <p className="label">{item.label}</p>
                <p className="font-display mt-2 text-[34px] tabular-nums">
                  {item.numeric ? <bdi>{item.value}</bdi> : item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <section className="border border-line bg-paper">
              <div className="flex items-center justify-between border-b border-line p-5">
                <p className="label">{t('nav.myPrograms')}</p>
                <Link to="/my-programs" className="text-[12px] text-steel hover:text-ink">{t('common.view')}</Link>
              </div>
              {data.enrollments.length === 0 ? (
                <div className="p-5">
                  <p className="text-[13px] text-steel">{t('myPrograms.empty')}</p>
                  <LinkButton to="/programs" size="sm" className="mt-3">
                    {t('dashboard.findProgram')}
                  </LinkButton>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {data.enrollments.map((program) => (
                    <li key={program.id} className="flex items-center gap-4 p-4">
                      <div className="min-w-0 flex-1">
                        <Link to={`/programs/${program.slug}`} className="truncate text-[14px] font-medium hover:text-ember">
                          {program.title}
                        </Link>
                        <div className="mt-2 h-1 w-full bg-bone-2">
                          <div className="h-full bg-ember" style={{ width: `${program.progress}%` }} />
                        </div>
                        <p className="mt-1 text-[11px] text-steel">
                          {program.completed_sessions} / {program.total_sessions} {t('common.sessions')} · {program.progress}%
                        </p>
                      </div>
                      <Link to="/today" className="shrink-0 text-[12px] font-medium text-ember">
                        {t('common.continueProgram')}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="border border-line bg-paper">
              <div className="flex items-center justify-between border-b border-line p-5">
                <p className="label">{t('nav.orders')}</p>
                <Link to="/orders" className="text-[12px] text-steel hover:text-ink">{t('common.view')}</Link>
              </div>
              {data.recent_orders.length === 0 ? (
                <p className="p-5 text-[13px] text-steel">{t('orders.empty')}</p>
              ) : (
                <ul className="divide-y divide-line">
                  {data.recent_orders.map((order) => (
                    <li key={order.id} className="flex items-center justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <Link to={`/orders/${order.id}`} className="truncate text-[13px] font-medium hover:text-ember">
                          {order.program_title}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-steel">{order.id} · {formatDzd(order.amount, locale)}</p>
                      </div>
                      {statusBadge(order.status, t)}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="border border-line bg-paper p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Flame className="size-5 text-ember" />
                <div>
                  <p className="label">{t('dashboard.lastCheckins')}</p>
                  <p className="mt-1 text-[13px] text-steel">{data.checked_in_today ? 'You trained or rested intentionally today.' : 'Log today to keep the streak honest.'}</p>
                </div>
              </div>
              <div className="flex gap-1.5">
                {Array.from({ length: 7 }).map((_, index) => {
                  const date = new Date()
                  date.setDate(date.getDate() - (6 - index))
                  const key = date.toISOString().slice(0, 10)
                  const active = data.checkins.includes(key)
                  return <span key={key} title={key} className={`size-7 border ${active ? 'border-ink bg-ink' : 'border-line bg-bone'}`} />
                })}
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </AccountShell>
  )
}

export function MyPrograms() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ programs: EnrolledProgram[] }>('/me/programs')
  useSeo({ title: t('myPrograms.title'), description: 'Your active STHENOS programs and progress.' })

  return (
    <AccountShell eyebrow={t('nav.athleteArea')} title={t('myPrograms.title')} lead="Programs you started. Progress is saved to your account, not your browser.">
      {loading ? <Loader label={t('common.loading')} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.programs.length === 0 ? (
        <EmptyState title={t('myPrograms.empty')} body="First Pull-Up, Handstand Basics and Mobility Reset are free." action={<LinkButton to="/programs">{t('dashboard.findProgram')}</LinkButton>} />
      ) : (
        <div className="space-y-4">
          {data?.programs.map((program) => (
            <article key={program.id} className="grid gap-4 border border-line bg-paper p-5 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={program.premium ? 'premium' : 'free'}>{program.premium ? t('common.premium') : t('common.free')}</Badge>
                  <span className="label">{program.difficulty} · {program.duration}</span>
                </div>
                <h2 className="font-display mt-2 text-[26px]">
                  <Link to={`/programs/${program.slug}`} className="hover:text-ember">{program.title}</Link>
                </h2>
                <p className="mt-1 text-[13px] text-steel">{program.subtitle}</p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1.5 flex-1 bg-bone-2">
                    <div className="h-full bg-ember" style={{ width: `${program.progress}%` }} />
                  </div>
                  <span className="text-[11px] tabular-nums text-steel">{program.progress}%</span>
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
  useSeo({ title: t('today.title'), description: 'Your next STHENOS training session.' })

  const complete = async () => {
    if (!data?.next_session?.program_id) return
    setLogging(true)
    setMessage('')
    try {
      await api(`/me/programs/${data.next_session.program_id}/session`, { method: 'POST' })
      setMessage(t('today.done'))
      reload()
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Could not log the session.')
    } finally {
      setLogging(false)
    }
  }

  return (
    <AccountShell eyebrow={t('nav.athleteArea')} title={t('today.title')} lead="One session at a time. Log it before you leave.">
      {loading ? <Loader label={t('common.loading')} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data?.next_session ? (
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
          <article className="border border-line bg-paper">
            <div className="border-b border-line bg-ink p-6 text-bone">
              <p className="label text-bone/45">{data.next_session.program_title} · {data.next_session.weeks}</p>
              <h2 className="font-display mt-2 text-[36px] text-bone">{data.next_session.title}</h2>
              <p className="mt-1 text-[13px] text-bone/60">{data.next_session.block}</p>
              <p className="mt-4 text-[12px] tabular-nums text-bone/40">
                Session {data.next_session.index + 1} of {data.next_session.total} · {data.next_session.focus}
              </p>
            </div>
            <ul className="divide-y divide-line">
              {data.next_session.items.map((item) => (
                <li key={item.exercise + item.reps} className="grid grid-cols-[1fr_auto] items-baseline gap-4 p-4">
                  <div>
                    <p className="text-[14px] font-medium">{item.exercise}</p>
                    {item.notes ? <p className="mt-0.5 text-[12px] text-steel">{item.notes}</p> : null}
                  </div>
                  <div className="text-end text-[13px] tabular-nums">
                    <p>{item.sets} × {item.reps}</p>
                    {item.rest && item.rest !== '—' ? <p className="text-[11px] text-steel">rest {item.rest}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-4 border-t border-line p-5">
              <Button onClick={() => void complete()} loading={logging}>
                <CheckCircle2 className="size-4" /> {t('today.complete')}
              </Button>
              {message ? <p className="text-[12px] text-moss">{message}</p> : null}
            </div>
          </article>
          <aside className="space-y-5">
            <div className="border border-line bg-paper p-5">
              <p className="label">Rules for this session</p>
              <ul className="mt-3 space-y-2 text-[13px] text-steel">
                {['Warm up the wrists and shoulders first.', 'Stop a set when the position breaks.', 'Log the session even if you cut it short.', 'Do not chase the next block early.'].map((item) => (
                  <li key={item} className="flex items-start gap-2"><Check className="mt-0.5 size-3.5 text-ember" /> {item}</li>
                ))}
              </ul>
            </div>
            <div className="border border-line bg-paper p-5">
              <p className="label">Need a correction?</p>
              <p className="mt-2 text-[13px] leading-relaxed text-steel">Send a form video to a verified coach. Technique reviews are usually 45 minutes.</p>
              <Link to="/coaches" className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium hover:text-ember">
                {t('nav.coaches')} <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            {data.next_session.program_slug ? (
              <Link to={`/programs/${data.next_session.program_slug}`} className="block border border-line bg-paper p-5 text-[13px] hover:border-ink">
                View the full program <ArrowUpRight className="ms-1 inline size-3.5" />
              </Link>
            ) : null}
          </aside>
        </div>
      ) : (
        <EmptyState title={t('today.none')} body="Start a free program and the next session appears here." action={<LinkButton to="/programs">{t('dashboard.findProgram')}</LinkButton>} />
      )}
    </AccountShell>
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
    <AccountShell eyebrow={t('nav.athleteArea')} title={t('progress.title')} lead={t('progress.lead')}>
      {loading ? <Loader label={t('common.loading')} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : (
        <div className="space-y-6">
          <ProgressChart records={data?.records ?? []} />

          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <form onSubmit={submit} className="min-w-0 border border-line bg-paper p-5">
              <h2 className="font-display text-[26px]">{t('progress.add')}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field label={t('common.date')} htmlFor="record_date">
                  <Input id="record_date" type="date" value={form.record_date} onChange={(event) => update('record_date', event.target.value)} required />
                </Field>
                <Field label={t('progress.bodyWeight')} htmlFor="body_weight">
                  <Input id="body_weight" type="number" step="0.1" min="30" max="250" value={form.body_weight} onChange={(event) => update('body_weight', event.target.value)} placeholder="77.4" />
                </Field>
                <Field label={t('progress.pullups')} htmlFor="pullup_max">
                  <Input id="pullup_max" type="number" min="0" max="200" value={form.pullup_max} onChange={(event) => update('pullup_max', event.target.value)} />
                </Field>
                <Field label={t('progress.dips')} htmlFor="dip_max">
                  <Input id="dip_max" type="number" min="0" max="300" value={form.dip_max} onChange={(event) => update('dip_max', event.target.value)} />
                </Field>
                <Field label={t('progress.weightedPullup')} htmlFor="weighted_pullup_max">
                  <Input id="weighted_pullup_max" type="number" min="0" max="150" value={form.weighted_pullup_max} onChange={(event) => update('weighted_pullup_max', event.target.value)} />
                </Field>
                <Field label={t('progress.weightedDip')} htmlFor="weighted_dip_max">
                  <Input id="weighted_dip_max" type="number" min="0" max="200" value={form.weighted_dip_max} onChange={(event) => update('weighted_dip_max', event.target.value)} />
                </Field>
                <Field label={t('progress.muscleUps')} htmlFor="muscleup_max">
                  <Input id="muscleup_max" type="number" min="0" max="50" value={form.muscleup_max} onChange={(event) => update('muscleup_max', event.target.value)} />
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

            <div className="min-w-0 border border-line bg-paper">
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
        <form onSubmit={post} className="h-fit border border-line bg-paper p-5 lg:sticky lg:top-24">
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
          {loading ? <Loader label={t('common.loading')} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.posts.length === 0 ? (
            <EmptyState title={t('community.empty')} />
          ) : (
            <ul className="space-y-4">
              {data?.posts.map((item) => (
                <li key={item.id} className="border border-line bg-paper p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[14px] font-medium">{item.author_name}</p>
                      <p className="text-[11px] text-steel">{relativeDays(item.created_at)} · {item.post_type}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="neutral">{item.post_type}</Badge>
                      {user && item.author_id === user.id ? (
                        <button type="button" onClick={() => void remove(item.id)} className="text-faint hover:text-ember" aria-label={t('common.delete')}>
                          <Trash2 className="size-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed">{item.content}</p>
                  <div className="mt-4 flex items-center gap-4 border-t border-line pt-3">
                    <button type="button" onClick={() => void like(item.id)} className={`inline-flex items-center gap-1.5 text-[12px] ${item.liked ? 'text-ember' : 'text-steel hover:text-ink'}`} aria-pressed={item.liked}>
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
      {loading ? <Loader label={t('common.loading')} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.orders.length === 0 ? (
        <EmptyState title={t('orders.empty')} body={t('orders.emptyBody')} action={<LinkButton to="/programs">{t('nav.programs')}</LinkButton>} />
      ) : (
        <div className="space-y-3">
          {data?.orders.map((order) => (
            <Link key={order.id} to={`/orders/${order.id}`} className="card-hover flex flex-wrap items-center justify-between gap-4 border border-line bg-paper p-5">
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

  if (loading) return <AccountShell eyebrow={t('nav.athleteArea')} title={t('orders.title')}><Loader /></AccountShell>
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
          <div className="border border-line bg-paper p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <p className="label">{t('common.status')}</p>
                {statusBadge(order.status, t)}
              </div>
              <p className="text-[12px] text-steel">{formatDate(order.created_at, locale, true)}</p>
            </div>
            {order.status === 'paid' ? (
              <p className="mt-4 flex items-center gap-2 border border-moss/25 bg-moss/5 p-3 text-[13px] text-moss">
                <CheckCircle2 className="size-4" /> {t('orders.verifiedNote')}
              </p>
            ) : order.status === 'pending' ? (
              <p className="mt-4 flex items-center gap-2 border border-[#b98a2c]/30 bg-[#b98a2c]/5 p-3 text-[13px] text-[#8a6416]">
                <Clock className="size-4" /> {t('orders.awaiting')} — admin checks it within one working day.
              </p>
            ) : (
              <p className="mt-4 border border-ember/25 bg-ember/5 p-3 text-[13px] text-ember">This order was not approved. Contact support with the order number.</p>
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

          <div className="border border-line bg-paper p-5">
            <p className="label">{t('orders.uploadReceipt')}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-steel">Upload a photo or a screenshot of the transfer. An admin checks it within one working day.</p>
            <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-line-2 bg-bone p-6 text-[13px] hover:border-ink">
              <Upload className="size-4" />
              {uploading ? t('common.loading') : t('orders.chooseImage')}
              <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file) }} />
            </label>
            {message ? <p className={`mt-3 text-[12px] ${message.includes('uploaded') ? 'text-moss' : 'text-ember'}`}>{message}</p> : null}
          </div>
        </div>
        <aside>
          <div className="border border-line bg-paper p-5">
            <p className="label">{t('orders.receipt')}</p>
            {order.receipt_url ? (
              <a href={order.receipt_url} target="_blank" rel="noreferrer" className="mt-3 block border border-line">
                <img src={order.receipt_url} alt="Payment receipt" className="max-h-80 w-full object-contain bg-bone" />
              </a>
            ) : (
              <div className="mt-3 grid h-48 place-items-center border border-dashed border-line-2 bg-bone text-[12px] text-steel">{t('admin.noReceipt')}</div>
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
                    <span className={`grid size-5 shrink-0 place-items-center border text-[10px] ${step.done ? 'border-moss bg-moss text-white' : 'border-line text-faint'}`}>{step.done ? '✓' : index + 1}</span>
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
