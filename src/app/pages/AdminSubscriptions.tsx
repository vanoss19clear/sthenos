import { ArrowUpRight, CalendarPlus, Check, Clock, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { CoachPlan, CoachSubscription } from '../../shared/types'
import { AdminShell } from './Admin'
import { Badge, Button, EmptyState, ErrorPanel, Input, Loader } from '../components/ui'
import { api, formatDate, formatDzd } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

type SubscriptionRow = CoachSubscription & {
  plan: CoachPlan | null
  days_left: number
  expiring: boolean
  coach: { id: string; name: string; email: string; slug: string; city: string; verified: string } | null
}

type SubscriptionData = {
  subscriptions: SubscriptionRow[]
  counts: { pending: number; active: number; expiring: number; expired: number; rejected: number }
  founding: { used: number; limit: number }
}

const tabs = ['pending', 'active', 'expiring', 'expired', 'rejected', 'all'] as const
type Tab = (typeof tabs)[number]

export function AdminSubscriptions() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<SubscriptionData>('/admin/subscriptions')
  const [params, setParams] = useSearchParams()
  const requested = params.get('tab')
  const tab: Tab = tabs.includes((requested ?? '') as Tab) ? (requested as Tab) : 'pending'
  const setTab = (next: Tab) => setParams(next === 'pending' ? {} : { tab: next }, { replace: true })
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [days, setDays] = useState<Record<string, string>>({})
  const [founding, setFounding] = useState<Record<string, boolean>>({})
  const [busy, setBusy] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  useSeo({ title: 'Subscriptions', description: 'Verify coach membership payments.' })

  const act = async (id: string, body: Record<string, unknown>) => {
    setBusy(id)
    setErrors((current) => ({ ...current, [id]: '' }))
    try {
      await api(`/admin/subscriptions/${id}`, { method: 'PATCH', body })
      setNotes((current) => ({ ...current, [id]: '' }))
      reload()
    } catch (cause) {
      setErrors((current) => ({ ...current, [id]: cause instanceof Error ? cause.message : 'Could not update this subscription.' }))
    } finally {
      setBusy('')
    }
  }

  const counts = data?.counts
  const tabCount = (item: Tab) => {
    if (!counts) return 0
    if (item === 'all') return counts.pending + counts.active + counts.expired + counts.rejected
    return counts[item]
  }
  const selected = (data?.subscriptions ?? []).filter((item) => {
    if (tab === 'all') return true
    if (tab === 'expiring') return item.expiring
    if (tab === 'active') return item.status === 'active' && !item.expiring
    return item.status === tab
  })
  const foundingLeft = data ? Math.max(0, data.founding.limit - data.founding.used) : 0

  return (
    <AdminShell title={t('admin.subscriptions')} lead={t('admin.subsLead')}>
      {loading ? <Loader /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1">
              {tabs.map((item) => {
                const labels: Record<Tab, string> = {
                  pending: t('admin.pendingSubs'),
                  active: t('admin.activeSubs'),
                  expiring: t('admin.expiringSubs'),
                  expired: t('admin.expiredSubs'),
                  rejected: t('admin.rejectedSubs'),
                  all: t('admin.allSubs'),
                }
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTab(item)}
                    className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[12px] ${tab === item ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}
                  >
                    {labels[item]}
                    <span className={`text-[10px] tabular-nums ${tab === item ? 'text-bone/60' : 'text-faint'}`}>{tabCount(item)}</span>
                  </button>
                )
              })}
            </div>
            <p className="text-[11px] text-steel">
              <span className="font-medium text-ink">{foundingLeft}</span> {t('admin.foundingLeft')} · {data.founding.used}/{data.founding.limit}
            </p>
          </div>

          {selected.length === 0 ? (
            <EmptyState title={t('admin.subsEmpty')} />
          ) : (
            <ul className="space-y-3">
              {selected.map((item) => {
                const isPending = item.status === 'pending'
                const coachVerified = item.coach?.verified === 'approved'
                return (
                  <li key={item.id} className="border border-line bg-paper">
                    <div className="grid gap-4 p-5 lg:grid-cols-[1.4fr_1fr]">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={item.status === 'active' ? 'paid' : item.status === 'pending' ? 'pending' : item.status === 'rejected' ? 'rejected' : 'neutral'}>
                            {item.status === 'active' && item.expiring ? t('admin.expiringSubs') : item.status}
                          </Badge>
                          {item.plan?.pro ? <Badge tone="pro">{t('coaches.pro')}</Badge> : item.plan ? <Badge tone="ink">{item.plan.name}</Badge> : null}
                          {item.founding ? <Badge tone="founding">{t('coaches.founding')}</Badge> : null}
                          {item.coach?.verified === 'approved' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-moss">
                              <ShieldCheck className="size-3" /> {t('coaches.verifiedBadge')}
                            </span>
                          ) : null}
                        </div>
                        <p className="font-display mt-3 text-[24px] leading-none">{item.coach?.name ?? item.coach_id}</p>
                        <p className="mt-1 text-[12px] text-steel">
                          {item.coach?.email} {item.coach?.city ? `· ${item.coach.city}` : ''} · {item.plan?.name ?? item.plan_id} · {item.period === 'yearly' ? t('plans.yearly') : t('plans.monthly')} · {formatDzd(item.amount, locale)}
                        </p>
                        <dl className="mt-3 grid gap-x-6 gap-y-1 text-[12px] sm:grid-cols-2">
                          <div className="flex justify-between gap-3 border-b border-line py-1">
                            <dt className="text-steel">{t('admin.started')}</dt>
                            <dd>{item.started_at ? formatDate(item.started_at, locale) : '—'}</dd>
                          </div>
                          <div className="flex justify-between gap-3 border-b border-line py-1">
                            <dt className="text-steel">{t('admin.expires')}</dt>
                            <dd>{item.expires_at ? `${formatDate(item.expires_at, locale)}${item.status === 'active' ? ` · ${item.days_left} ${item.days_left === 1 ? t('common.day') : t('common.days')}` : ''}` : '—'}</dd>
                          </div>
                          <div className="flex justify-between gap-3 border-b border-line py-1">
                            <dt className="text-steel">{t('admin.period')}</dt>
                            <dd>{item.period === 'yearly' ? t('plans.yearly') : t('plans.monthly')}</dd>
                          </div>
                          <div className="flex justify-between gap-3 border-b border-line py-1">
                            <dt className="text-steel">{t('plans.method')}</dt>
                            <dd>{item.payment_method.toUpperCase()} · {formatDate(item.created_at, locale)}</dd>
                          </div>
                        </dl>
                        {item.admin_notes ? <p className="mt-3 border-s-2 border-line ps-3 text-[12px] text-steel">{item.admin_notes}</p> : null}
                        {!coachVerified && item.status === 'pending' ? (
                          <p className="mt-3 border border-[#b98a2c]/40 bg-[#b98a2c]/5 p-2.5 text-[12px] text-[#8a6416]">{t('admin.coachNotVerified')}</p>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-3 border-t border-line pt-4 lg:border-s lg:border-t-0 lg:ps-5 lg:pt-0">
                        {item.receipt_url ? (
                          <a href={item.receipt_url} target="_blank" rel="noreferrer" className="group flex items-start gap-3">
                            <img src={item.receipt_url} alt={t('admin.receipt')} width={80} height={96} loading="lazy" className="h-24 w-20 border border-line bg-bone object-cover" />
                            <span className="inline-flex items-center gap-1 text-[12px] font-medium group-hover:underline">
                              {t('admin.receipt')} <ArrowUpRight className="size-3.5" />
                            </span>
                          </a>
                        ) : (
                          <p className="text-[12px] text-steel">{t('admin.receipt')}: —</p>
                        )}

                        {isPending ? (
                          <>
                            <Input
                              value={notes[item.id] ?? ''}
                              onChange={(event) => setNotes((current) => ({ ...current, [item.id]: event.target.value }))}
                              placeholder={t('admin.adminNote')}
                              aria-label={t('admin.adminNote')}
                            />
                            <label className={`flex items-start gap-2 text-[12px] ${foundingLeft === 0 ? 'text-faint' : 'text-steel'}`}>
                              <input
                                type="checkbox"
                                checked={Boolean(founding[item.id])}
                                disabled={foundingLeft === 0}
                                onChange={(event) => setFounding((current) => ({ ...current, [item.id]: event.target.checked }))}
                                className="mt-0.5 size-3.5 accent-[#12120f]"
                              />
                              <span>
                                {t('admin.foundingGrant')} <span className="text-faint">({foundingLeft} {t('admin.foundingLeft')})</span>
                              </span>
                            </label>
                            <div className="flex flex-wrap gap-2">
                              <Button size="sm" loading={busy === item.id} onClick={() => void act(item.id, { action: 'approve', admin_notes: notes[item.id] ?? '', founding: Boolean(founding[item.id]) })}>
                                <Check className="size-3.5" /> {t('admin.approve')}
                              </Button>
                              <Button size="sm" variant="danger" loading={busy === item.id} onClick={() => void act(item.id, { action: 'reject', admin_notes: notes[item.id] ?? '' })}>
                                <X className="size-3.5" /> {t('admin.reject')}
                              </Button>
                            </div>
                            <p className="text-[11px] leading-relaxed text-steel">{t('admin.rejectNote')}</p>
                          </>
                        ) : (
                          <>
                            <div className="flex items-end gap-2">
                              <div className="flex-1">
                                <p className="label mb-1">{t('admin.extendDays')}</p>
                                <Input
                                  type="number"
                                  min="1"
                                  max="3650"
                                  value={days[item.id] ?? '30'}
                                  onChange={(event) => setDays((current) => ({ ...current, [item.id]: event.target.value }))}
                                  aria-label={t('admin.extendDays')}
                                />
                              </div>
                              <Button size="sm" variant="outline" loading={busy === item.id} onClick={() => void act(item.id, { action: 'extend', days: Number(days[item.id] ?? 30), admin_notes: notes[item.id] ?? '' })}>
                                <CalendarPlus className="size-3.5" /> {t('admin.extend')}
                              </Button>
                            </div>
                            {item.status !== 'rejected' ? (
                              <p className="flex items-center gap-1 text-[11px] text-steel">
                                <Clock className="size-3" /> {item.coach ? <Link to={`/coaches/${item.coach.slug}`} className="hover:underline">{t('common.viewProfile')}</Link> : null}
                              </p>
                            ) : null}
                          </>
                        )}
                        {errors[item.id] ? <p role="alert" className="border border-ember/30 bg-ember/5 p-2 text-[12px] text-ember">{errors[item.id]}</p> : null}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      ) : null}
    </AdminShell>
  )
}
