import { ArrowUpRight, Check, Clock, CreditCard, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { CoachPlan, CoachSubscription, CoachSubscriptionView, PaymentSettings } from '../../shared/types'
import { CoachShell } from '../components/AppShell'
import { Badge, Button, EmptyState, ErrorPanel, Field, LinkButton, Select, SkeletonRows } from '../components/ui'
import { api, formatDate, formatDzd } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

type PlansData = {
  plans: CoachPlan[]
  current: CoachSubscriptionView | null
  pending: CoachSubscription | null
  history: CoachSubscription[]
  service_limit: number
  has_profile: boolean
  founding: { used: number; limit: number }
}

type StatsData = {
  views: number
  views_7d: number
  enquiries: { total: number; new: number }
  reviews: { count: number; rating: number }
  current: CoachSubscriptionView | null
  pending: CoachSubscription | null
}

const methods = ['ccp', 'baridimob'] as const

function statusLabel(status: string, t: (key: string) => string) {
  if (status === 'active') return t('plans.activeBadge')
  if (status === 'pending') return t('plans.awaiting')
  if (status === 'rejected') return t('plans.rejected')
  return t('plans.expired')
}

export function CoachPlans() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<PlansData>('/coach/plans')
  const settingsData = useApi<{ settings: PaymentSettings }>('/payment-settings')
  const [planId, setPlanId] = useState<'coach' | 'pro'>('coach')
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly')
  const [method, setMethod] = useState<'ccp' | 'baridimob'>('ccp')
  const [receipt, setReceipt] = useState('')
  const [state, setState] = useState({ sending: false, message: '', error: '' })
  useSeo({ title: t('coach.plans'), description: 'Your STHENOS coach membership, receipts and renewal dates.' })

  if (loading) return <CoachShell title={t('coach.plans')}><SkeletonRows count={4} /></CoachShell>
  if (error) return <CoachShell title={t('coach.plans')}><ErrorPanel message={error.message} onRetry={reload} /></CoachShell>
  if (!data) return null
  if (!data.has_profile) {
    return (
      <CoachShell title={t('coach.plans')}>
        <EmptyState title={t('plans.noProfile')} body={t('coach.applyNote')} action={<LinkButton to="/coach/apply">{t('coach.apply')}</LinkButton>} />
      </CoachShell>
    )
  }

  const selected = data.plans.find((plan) => plan.id === planId) ?? data.plans[0]
  const monthly = period === 'monthly'
  const amount = selected ? (monthly ? selected.monthly_price : selected.yearly_price) : 0
  const settings = settingsData.data?.settings
  const current = data.current
  const pending = data.pending
  const warning = current && current.days_left <= 7

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setState({ sending: true, message: '', error: '' })
    try {
      await api('/coach/subscriptions', {
        method: 'POST',
        body: { plan_id: planId, period, payment_method: method, receipt_url: receipt },
      })
      setReceipt('')
      setState({ sending: false, message: 'Receipt received. An admin checks it within one working day.', error: '' })
      reload()
    } catch (cause) {
      setState({ sending: false, message: '', error: cause instanceof Error ? cause.message : 'Could not send the payment.' })
    }
  }

  const paymentRows =
    method === 'ccp'
      ? [
          { label: t('payment.accountHolder'), value: settings?.account_holder_name ?? '—' },
          { label: 'CCP', value: settings?.ccp_number ?? '—' },
          { label: 'RIP', value: settings?.rip_number ?? '—' },
        ]
      : [
          { label: t('payment.accountHolder'), value: settings?.account_holder_name ?? '—' },
          { label: t('payment.baridiPhone'), value: settings?.baridi_phone ?? '—' },
          { label: 'RIP', value: settings?.rip_number ?? '—' },
        ]

  return (
    <CoachShell
      title={t('coach.plans')}
      lead={t('plans.lead')}
      action={
        <div className="flex flex-wrap items-center gap-2">
          {current?.pro ? <Badge tone="pro"><bdi dir="ltr" lang="en">{t('coaches.pro')}</bdi></Badge> : null}
          {current?.founding ? <Badge tone="founding">{t('coaches.founding')}</Badge> : null}
          {current ? (
            <Badge tone={warning ? 'pending' : 'paid'}>{current.days_left === 1 ? t('plans.dayLeft') : `${current.days_left} ${t('plans.daysLeft')}`}</Badge>
          ) : pending ? (
            <Badge tone="pending">{t('plans.pending')}</Badge>
          ) : null}
        </div>
      }
    >
      <div className="space-y-8">
        {current ? (
          <section className={`rounded-2xl border bg-paper p-6 ${warning ? 'border-[#b98a2c]/50' : 'border-line'}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="label">{t('plans.active')}</p>
                <p className="font-display mt-2 text-[30px] leading-none">
                  {current.plan.name}
                  <span className="ms-2 text-[16px] text-steel">· {current.subscription.period === 'yearly' ? t('plans.yearly') : t('plans.monthly')}</span>
                </p>
                <p className="mt-2 text-[13px] text-steel">
                  {t('plans.endsOn')} {formatDate(current.subscription.expires_at, locale)} · {t('plans.startedOn')} {formatDate(current.subscription.started_at, locale)}
                </p>
              </div>
              <div className="text-end">
                <p className="font-display text-[clamp(36px,6vw,56px)] leading-none tabular-nums">{current.days_left}</p>
                <p className="label mt-1">{current.days_left === 1 ? t('plans.dayLeft') : t('plans.daysLeft')}</p>
              </div>
            </div>
            {pending ? (
              <p className="mt-4 flex items-start gap-2 border-t border-line pt-4 text-[13px] text-steel">
                <Clock className="mt-0.5 size-4 shrink-0" /> {t('plans.pendingKeeps')}
              </p>
            ) : warning ? (
              <p className="mt-4 flex items-start gap-2 border-t border-[#b98a2c]/30 pt-4 text-[13px] text-[#8a6416]">
                <Clock className="mt-0.5 size-4 shrink-0" /> {current.days_left <= 1 ? t('plans.warning1') : t('plans.warning')}
              </p>
            ) : null}
            {current.founding ? (
              <p className="mt-3 flex items-center gap-2 text-[12px] text-steel">
                <ShieldCheck className="size-3.5 text-[#8a6416]" /> {t('plans.foundingGranted')}
              </p>
            ) : null}
            <p className="mt-3 text-[12px] leading-relaxed text-steel">{t('plans.renewNote')}</p>
          </section>
        ) : (
          <section className="rounded-2xl border border-line bg-paper p-6">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 size-5 text-steel" />
              <div>
                <p className="text-[14px] font-medium">{t('stats.noSubscription')}</p>
                <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-steel">{t('plans.expiredNote')}</p>
              </div>
            </div>
          </section>
        )}

        {pending ? (
          <section className="rounded-2xl border border-[#b98a2c]/40 bg-[#b98a2c]/5 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="label text-[#8a6416]">{t('plans.pendingTitle')}</p>
                <p className="font-display mt-2 text-[26px] leading-none">{pending.plan_id === 'pro' ? <bdi dir="ltr" lang="en">Pro</bdi> : 'Coach'} · {pending.period === 'yearly' ? t('plans.yearly') : t('plans.monthly')}</p>
                <p className="mt-2 text-[13px] text-steel">{formatDzd(pending.amount, locale)} · {t('plans.pendingAmount')} · {formatDate(pending.created_at, locale)}</p>
                <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-steel">{t('plans.pendingBody')}</p>
              </div>
              {pending.receipt_url ? <img src={pending.receipt_url} alt={t('plans.receipt')} width={96} height={128} className="h-32 w-24 rounded-xl border border-line bg-paper object-contain" /> : null}
            </div>
          </section>
        ) : null}

        {!pending ? <section className="overflow-hidden rounded-2xl border border-line bg-paper">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
            <div>
              <p className="label">{current ? t('plans.renew') : t('plans.choose')}</p>
              <p className="mt-1 text-[12px] text-steel">{t('plans.renewNote')}</p>
            </div>
            <div className="inline-flex overflow-hidden rounded-full border border-line p-0.5 bg-bone">
              {(['monthly', 'yearly'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPeriod(value)}
                  className={`min-h-[44px] rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors md:min-h-0 ${period === value ? 'bg-ink text-bone' : 'text-steel hover:text-ink'}`}
                  aria-pressed={period === value}
                >
                  {value === 'monthly' ? t('plans.monthly') : t('plans.yearly')}
                  {value === 'yearly' ? <span className="ms-2 text-[10px] text-moss">{t('plans.twoMonthsFree')}</span> : null}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-px bg-line sm:grid-cols-2">
            {data.plans.map((plan) => {
              const isSelected = plan.id === planId
              const price = monthly ? plan.monthly_price : plan.yearly_price
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setPlanId(plan.id === 'pro' ? 'pro' : 'coach')}
                  className={`relative flex flex-col p-5 text-start transition-colors ${
                    plan.pro ? 'bg-ink text-bone' : 'bg-paper text-ink'
                  } ${isSelected ? 'outline outline-2 -outline-offset-2 outline-ember' : ''}`}
                  aria-pressed={isSelected}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className={`label ${plan.pro ? 'text-bone/50' : ''}`}>{plan.pro ? t('plans.proKicker') : t('plans.includes')}</p>
                      <p className="font-display mt-2 text-[28px] leading-none">{plan.name}</p>
                    </div>
                    {isSelected ? <Badge tone={plan.pro ? 'pro' : 'ink'}>{t('plans.selected')}</Badge> : null}
                  </div>
                  <p className={`mt-2 text-[12.5px] ${plan.pro ? 'text-bone/65' : 'text-steel'}`}>{t(plan.pro ? 'plans.taglinePro' : 'plans.taglineCoach')}</p>
                  <p className="font-display mt-5 text-[34px] leading-none tabular-nums">
                    {formatDzd(price, locale)}
                    <span className={`ms-2 text-[12px] font-normal ${plan.pro ? 'text-bone/60' : 'text-steel'}`}>{monthly ? t('plans.perMonth') : t('plans.perYear')}</span>
                  </p>
                  <ul className={`mt-5 space-y-2 border-t pt-4 text-[12.5px] ${plan.pro ? 'border-bone/15 text-bone/75' : 'border-line text-steel'}`}>
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className={`mt-0.5 size-3.5 shrink-0 ${plan.pro ? 'text-bone' : 'text-moss'}`} /> <span>{feature.startsWith('plan.') ? t(feature) : feature}</span>
                      </li>
                    ))}
                  </ul>
                  <p className={`mt-5 border-t pt-3 text-[12px] ${plan.pro ? 'border-bone/15 text-bone/60' : 'border-line text-steel'}`}>
                    {plan.service_limit} {t('plans.services')}
                  </p>
                </button>
              )
            })}
          </div>
        </section> : null}

        {!pending && selected ? (
          <form onSubmit={submit} className="grid gap-6 rounded-2xl border border-line bg-paper p-6 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="label">{t('plans.method')}</p>
              <div className="mt-2">
                <Select value={method} onChange={(event) => setMethod(event.target.value === 'baridimob' ? 'baridimob' : 'ccp')} aria-label={t('plans.method')}>
                  {methods.map((item) => (
                    <option key={item} value={item}>
                      {item === 'ccp' ? t('plans.ccpTransfer') : 'BaridiMob'}
                    </option>
                  ))}
                </Select>
              </div>
              <dl className="mt-4 divide-y divide-line border border-line p-3">
                {paymentRows.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-4 py-1.5">
                    <dt className="text-[12px] text-steel">{row.label}</dt>
                    <dd className="text-end text-[12.5px] font-medium">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[12px] leading-relaxed text-steel">
                {t('plans.reference')}: <span className="font-medium text-ink">{t('plans.referenceHint')}</span>
              </p>

              <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
                <span className="label">{selected.name} · {monthly ? t('plans.monthly') : t('plans.yearly')}</span>
                <span className="font-display text-[28px] tabular-nums">{formatDzd(amount, locale)}</span>
              </div>

              <Field label={t('plans.receipt')} className="mt-4">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (event) => {
                    const file = event.target.files?.[0]
                    if (!file) return
                    try {
                      const { imageToDataUrl } = await import('../lib/upload')
                      setReceipt(await imageToDataUrl(file, 1200, 0.8))
                    } catch (cause) {
                      setState({ sending: false, message: '', error: cause instanceof Error ? cause.message : 'Could not read the image.' })
                    }
                  }}
                  className="block w-full cursor-pointer border border-line bg-paper p-2.5 text-[13px] file:me-3 file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-bone"
                  aria-label={t('plans.uploadReceipt')}
                />
              </Field>
              {receipt ? <img src={receipt} alt={t('plans.receipt')} width={96} height={128} className="mt-3 h-28 w-auto border border-line object-contain" /> : null}

              {state.error ? <p role="alert" className="mt-3 border border-ember/30 bg-ember/5 p-3 text-[12.5px] text-ember">{state.error}</p> : null}
              {state.message ? <p role="status" className="mt-3 border border-moss/30 bg-moss/5 p-3 text-[12.5px] text-moss">{state.message}</p> : null}
              <Button type="submit" className="mt-4 w-full" loading={state.sending} disabled={!receipt}>
                <CreditCard className="size-4" /> {t('plans.submit')}
              </Button>
            </div>

            <aside className="border-s-0 border-line lg:border-s lg:ps-6">
              <p className="label">{t('plans.foundingTitle')}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-steel">{t('plans.foundingBody')}</p>
              <p className="font-display mt-3 text-[30px] leading-none tabular-nums">
                {Math.max(0, data.founding.limit - data.founding.used)}
                <span className="ms-2 text-[12px] font-normal text-steel">{t('plans.foundingLeft')}</span>
              </p>
              <div className="mt-5 space-y-3 border-t border-line pt-4 text-[12px] leading-relaxed text-steel">
                <p className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-moss" /> {t('coaches.verifiedBadge')}
                </p>
                <p className="flex items-start gap-2">
                  <ArrowUpRight className="mt-0.5 size-3.5 shrink-0" /> {t('plans.renewNote')}
                </p>
              </div>
            </aside>
          </form>
        ) : null}

        <section>
          <div className="flex items-baseline justify-between border-b border-line pb-3">
            <h2 className="font-display text-[24px]">{t('plans.history')}</h2>
            <span className="label">{data.history.length}</span>
          </div>
          {data.history.length === 0 ? (
            <p className="py-5 text-[13px] text-steel">{t('plans.noHistory')}</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.history.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-[13px] font-medium">
                      {item.plan_id === 'pro' ? 'Pro' : 'Coach'} · {item.period === 'yearly' ? t('plans.yearly') : t('plans.monthly')}
                      {item.founding ? <span className="ms-2 text-[11px] text-[#8a6416]">{t('coaches.founding')}</span> : null}
                    </p>
                    <p className="mt-0.5 text-[11px] text-steel">
                      {formatDate(item.created_at, locale)} · {formatDzd(item.amount, locale)}
                      {item.expires_at ? ` · ${t('plans.endsOn')} ${formatDate(item.expires_at, locale)}` : ''}
                    </p>
                  </div>
                  <Badge tone={item.status === 'active' ? 'paid' : item.status === 'pending' ? 'pending' : item.status === 'rejected' ? 'rejected' : 'neutral'}>
                    {statusLabel(item.status, t)}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </CoachShell>
  )
}

export function CoachStats() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<StatsData>('/coach/stats')
  useSeo({ title: t('coach.stats'), description: 'Profile views, enquiries, reviews and membership status for your STHENOS coach profile.' })

  if (loading) return <CoachShell title={t('coach.stats')}><SkeletonRows count={3} /></CoachShell>
  if (error) return <CoachShell title={t('coach.stats')}><ErrorPanel message={error.message} onRetry={reload} /></CoachShell>
  if (!data) return null

  const current = data.current
  const days = current?.days_left ?? 0
  const conversion = data.enquiries.total > 0 ? Math.round((data.enquiries.new / data.enquiries.total) * 100) : 0
  const membershipPct = current ? Math.max(0, Math.min(100, 100 - (days / 30) * 100)) : 0

  return (
    <CoachShell title={t('coach.stats')} lead={t('stats.lead')}>
      {/* Midnight band: today at a glance */}
      <section className="rounded-2xl border border-line bg-midnight p-6 text-bone sm:p-8">
        <p className="label text-bone/40">Today</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="font-display text-[clamp(32px,5vw,48px)] leading-none tabular-nums">{data.enquiries.new}</p>
            <p className="label mt-2 text-bone/50">{t('stats.newEnquiries')}</p>
          </div>
          <div>
            <p className="font-display text-[clamp(32px,5vw,48px)] leading-none tabular-nums">{days}</p>
            <p className="label mt-2 text-bone/50">{days === 1 ? t('plans.dayLeft') : t('plans.daysLeft')}</p>
          </div>
          <div>
            <p className="font-display text-[clamp(32px,5vw,48px)] leading-none tabular-nums">{data.views_7d}</p>
            <p className="label mt-2 text-bone/50">{t('stats.views7')}</p>
          </div>
        </div>
      </section>

      {/* Three large figures */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-paper p-6">
          <p className="label">{t('stats.enquiries')}</p>
          <p className="font-display mt-3 text-[clamp(40px,6vw,64px)] leading-none tabular-nums">{data.enquiries.total}</p>
          <p className="mt-2 text-[11px] text-steel">{conversion}% {t('stats.conversion')}</p>
        </div>
        <div className="rounded-2xl border border-line bg-paper p-6">
          <p className="label">{t('stats.views')}</p>
          <p className="font-display mt-3 text-[clamp(40px,6vw,64px)] leading-none tabular-nums">{data.views}</p>
          <p className="mt-2 text-[11px] text-steel">{data.views_7d} {t('stats.views7')}</p>
        </div>
        <div className="rounded-2xl border border-line bg-paper p-6">
          <p className="label">{t('stats.reviews')}</p>
          <p className="font-display mt-3 text-[clamp(40px,6vw,64px)] leading-none tabular-nums">{data.reviews.rating.toFixed(1)}</p>
          <p className="mt-2 text-[11px] text-steel">{data.reviews.count} reviews</p>
        </div>
      </div>

      {/* Membership progress track */}
      {current ? (
        <section className="mt-6 rounded-2xl border border-line bg-paper p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="label">{t('stats.subscription')}</p>
              <p className="font-display mt-2 text-[24px] leading-none">{current.plan.name}</p>
              <p className="mt-1 text-[12px] text-steel">{t('plans.endsOn')} {formatDate(current.subscription.expires_at, locale)}</p>
            </div>
            <div className="text-end">
              <p className="font-display text-[clamp(32px,5vw,48px)] leading-none tabular-nums">{days}</p>
              <p className="label mt-1">{days === 1 ? t('plans.dayLeft') : t('plans.daysLeft')}</p>
            </div>
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-bone-2">
            <div className="h-full rounded-full bg-ember transition-[width] duration-[var(--dur-2)] motion-reduce:transition-none" style={{ width: `${membershipPct}%` }} />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <LinkButton to="/coach/plans" size="sm" variant="outline">{t('coach.plans')}</LinkButton>
            <Link to="/coach/enquiries" className="inline-flex items-center gap-1 text-[12px] text-steel hover:text-ink">{t('stats.seeEnquiries')} <ArrowUpRight className="size-3" /></Link>
          </div>
        </section>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <LinkButton to="/coach/enquiries" variant="outline" size="sm">{t('stats.seeEnquiries')}</LinkButton>
        <Link to="/coach" className="inline-flex items-center gap-1 text-[12px] text-steel hover:text-ink">{t('coach.profile')} <ArrowUpRight className="size-3" /></Link>
      </div>
    </CoachShell>
  )
}
