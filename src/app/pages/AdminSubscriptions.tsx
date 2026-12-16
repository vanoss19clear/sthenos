import { ArrowUpRight, CalendarPlus, Check, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { CoachPlan, CoachSubscription } from '../../shared/types'
import { AdminShell } from './Admin'
import { Button, EmptyState, ErrorPanel, Input, SkeletonRows } from '../components/ui'
import { api, formatDzd } from '../lib/api'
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

function needsAction(item: SubscriptionRow) {
  if (item.status === 'pending') return true
  if (item.status === 'expired') return true
  if (item.status === 'active' && item.days_left <= 7) return true
  return false
}

function StatusDot({ status, expiring }: { status: string; expiring: boolean }) {
  const color =
    status === 'active' && !expiring ? 'bg-moss' :
    status === 'pending' ? 'bg-[#b98a2c]' :
    status === 'rejected' ? 'bg-ember' :
    status === 'expired' ? 'bg-steel' : 'bg-steel'
  return <span className={`inline-block size-2 shrink-0 rounded-full ${color}`} aria-hidden="true" />
}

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
  const [flashed, setFlashed] = useState<Record<string, boolean>>({})
  const [confirmAction, setConfirmAction] = useState<{ id: string; body: Record<string, unknown>; label: string } | null>(null)
  useSeo({ title: 'Subscriptions', description: 'Verify coach membership payments.' })

  const act = async (id: string, body: Record<string, unknown>) => {
    setConfirmAction(null)
    setBusy(id)
    setErrors((current) => ({ ...current, [id]: '' }))
    try {
      await api(`/admin/subscriptions/${id}`, { method: 'PATCH', body })
      setNotes((current) => ({ ...current, [id]: '' }))
      setFlashed((current) => ({ ...current, [id]: true }))
      window.setTimeout(() => setFlashed((current) => ({ ...current, [id]: false })), 260)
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
  const selected = (data?.subscriptions ?? [])
    .filter((item) => {
      if (tab === 'all') return true
      if (tab === 'expiring') return item.expiring
      if (tab === 'active') return item.status === 'active' && !item.expiring
      return item.status === tab
    })
    .sort((a, b) => {
      const an = needsAction(a) ? 0 : 1
      const bn = needsAction(b) ? 0 : 1
      if (an !== bn) return an - bn
      return a.coach?.name?.localeCompare(b.coach?.name ?? '') ?? 0
    })
  const foundingLeft = data ? Math.max(0, data.founding.limit - data.founding.used) : 0

  return (
    <AdminShell title={t('admin.subscriptions')} lead={t('admin.subsLead')}>
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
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
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors md:min-h-0 ${tab === item ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}
                  >
                    {labels[item]}
                    <span className={`text-[10px] tabular-nums ${tab === item ? 'text-bone/65' : 'text-faint'}`}>{tabCount(item)}</span>
                  </button>
                )
              })}
            </div>
            <p className="text-[11.5px] text-steel">
              <span className="font-medium text-ink">{foundingLeft}</span> {t('admin.foundingLeft')} · {data.founding.used}/{data.founding.limit}
            </p>
          </div>

          {selected.length === 0 ? (
            <EmptyState title={t('admin.subsEmpty')} />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="hidden grid-cols-[1.6fr_1fr_0.9fr_0.9fr_0.7fr_1.2fr] gap-3 border-b border-line bg-bone px-5 py-3 text-[10px] sm:grid">
                <span className="label">{t('admin.coachCol') ?? 'Coach'}</span>
                <span className="label">{t('admin.planCol') ?? 'Plan'}</span>
                <span className="label text-end">{t('admin.amountCol') ?? 'Amount'}</span>
                <span className="label">{t('admin.statusCol') ?? 'Status'}</span>
                <span className="label">{t('admin.daysCol') ?? 'Days left'}</span>
                <span className="label">{t('admin.receiptCol') ?? 'Receipt'}</span>
              </div>
              <ul className="divide-y divide-line">
                {selected.map((item) => {
                  const isPending = item.status === 'pending'
                  const coachVerified = item.coach?.verified === 'approved'
                  const action = needsAction(item)
                  return (
                    <li key={item.id} className={`px-5 py-5 ${action ? 'border-s-2 border-ember bg-ember/[0.03]' : ''} ${flashed[item.id] ? 'row-flash' : ''}`}>
                      <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr_0.9fr_0.9fr_0.7fr_1.2fr] sm:items-center">
                        <div className="min-w-0">
                          <p className="text-[10px] text-steel sm:hidden">{t('admin.coachCol') ?? 'Coach'}</p>
                          <p className="text-[13.5px] font-medium">{item.coach?.name ?? item.coach_id}</p>
                          <p className="text-[11.5px] text-steel">{item.coach?.email} {item.coach?.city ? `· ${item.coach.city}` : ''}</p>
                          {action ? <p className="mt-1 text-[10px] font-medium text-ember">{t('admin.needsAction') ?? 'Needs action'}</p> : null}
                        </div>

                        <div>
                          <p className="text-[10px] text-steel sm:hidden">{t('admin.planCol') ?? 'Plan'}</p>
                          <p className="text-[12.5px] font-medium">{item.plan?.name ?? item.plan_id}</p>
                          <p className="text-[11px] text-steel">{item.period === 'yearly' ? t('plans.yearly') : t('plans.monthly')}</p>
                        </div>

                        <div className="sm:text-end">
                          <p className="text-[10px] text-steel sm:hidden">{t('admin.amountCol') ?? 'Amount'}</p>
                          <p className="text-[13px] font-medium tabular-nums">{formatDzd(item.amount, locale)}</p>
                        </div>

                        <div>
                          <p className="text-[10px] text-steel sm:hidden">{t('admin.statusCol') ?? 'Status'}</p>
                          <span className="inline-flex items-center gap-1.5 text-[12px]">
                            <StatusDot status={item.status} expiring={item.expiring} />
                            {item.status === 'active' && item.expiring ? t('admin.expiringSubs') : item.status}
                          </span>
                        </div>

                        <div>
                          <p className="text-[10px] text-steel sm:hidden">{t('admin.daysCol') ?? 'Days left'}</p>
                          <p className="text-[12.5px] tabular-nums">{item.status === 'active' ? `${item.days_left}` : '—'}</p>
                        </div>

                        <div className="flex flex-col gap-2">
                          <p className="text-[10px] text-steel sm:hidden">{t('admin.receiptCol') ?? 'Receipt'}</p>
                          {item.receipt_url ? (
                            <a href={item.receipt_url} target="_blank" rel="noreferrer" className="group flex items-center gap-2">
                              <img src={item.receipt_url} alt={t('admin.receipt')} width={56} height={64} loading="lazy" className="h-16 w-14 rounded-lg border border-line bg-bone object-cover" />
                              <span className="text-[11px] font-medium group-hover:underline">{t('admin.receipt')}</span>
                            </a>
                          ) : (
                            <p className="text-[11px] text-steel">{t('admin.noReceipt')}</p>
                          )}
                          {!coachVerified && item.status === 'pending' ? (
                            <p className="text-[10px] text-ember">{t('admin.coachNotVerified')}</p>
                          ) : null}
                          {item.admin_notes ? <p className="text-[10px] text-steel">{item.admin_notes}</p> : null}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                        {confirmAction?.id === item.id ? (
                          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ember/30 bg-ember/5 px-3 py-1.5">
                            <span className="text-[12px] font-medium text-ink">{confirmAction.label}</span>
                            <Button size="sm" loading={busy === item.id} onClick={() => void act(item.id, confirmAction.body)}>Confirm</Button>
                            <Button size="sm" variant="ghost" onClick={() => setConfirmAction(null)}>Cancel</Button>
                          </div>
                        ) : isPending ? (
                          <>
                            <Input
                              value={notes[item.id] ?? ''}
                              onChange={(event) => setNotes((current) => ({ ...current, [item.id]: event.target.value }))}
                              placeholder={t('admin.adminNote')}
                              aria-label={t('admin.adminNote')}
                              className="h-10 min-w-[180px] flex-1 text-[12px]"
                            />
                            <label className={`flex items-center gap-2 text-[11px] ${foundingLeft === 0 ? 'text-faint' : 'text-steel'}`}>
                              <input
                                type="checkbox"
                                checked={Boolean(founding[item.id])}
                                disabled={foundingLeft === 0}
                                onChange={(event) => setFounding((current) => ({ ...current, [item.id]: event.target.checked }))}
                                className="size-3.5 accent-[#12120f]"
                              />
                              {t('admin.foundingGrant')}
                            </label>
                            <Button
                              size="sm"
                              className="h-10"
                              loading={busy === item.id}
                              onClick={() => setConfirmAction({
                                id: item.id,
                                body: { action: 'approve', admin_notes: notes[item.id] ?? '', founding: Boolean(founding[item.id]) },
                                label: t('admin.confirmApprove') ?? 'Approve this payment?',
                              })}
                            >
                              <Check className="size-3.5" /> {t('admin.approve')}
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              className="h-10"
                              loading={busy === item.id}
                              onClick={() => setConfirmAction({
                                id: item.id,
                                body: { action: 'reject', admin_notes: notes[item.id] ?? '' },
                                label: t('admin.confirmReject') ?? 'Reject this payment?',
                              })}
                            >
                              <X className="size-3.5" /> {t('admin.reject')}
                            </Button>
                          </>
                        ) : (
                          <>
                            <Input
                              type="number"
                              inputMode="numeric"
                              min="1"
                              max="3650"
                              value={days[item.id] ?? '30'}
                              onChange={(event) => setDays((current) => ({ ...current, [item.id]: event.target.value }))}
                              aria-label={t('admin.extendDays')}
                              className="h-10 w-20 text-[12px]"
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-10"
                              loading={busy === item.id}
                              onClick={() => setConfirmAction({
                                id: item.id,
                                body: { action: 'extend', days: Number(days[item.id] ?? 30), admin_notes: notes[item.id] ?? '' },
                                label: t('admin.confirmExtend') ?? 'Extend this subscription?',
                              })}
                            >
                              <CalendarPlus className="size-3.5" /> {t('admin.extend')}
                            </Button>
                            {item.coach ? (
                              <Link to={`/coaches/${item.coach.slug}`} className="inline-flex h-10 items-center gap-1 text-[12px] font-medium text-steel hover:text-ink hover:underline">
                                {t('common.viewProfile')} <ArrowUpRight className="size-3.5" />
                              </Link>
                            ) : null}
                          </>
                        )}
                        {errors[item.id] ? <p role="alert" className="w-full rounded-xl border border-ember/30 bg-ember/5 p-2.5 text-[12px] text-ember">{errors[item.id]}</p> : null}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      ) : null}
    </AdminShell>
  )
}
