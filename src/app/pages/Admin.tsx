import { ArrowUpRight, Check, CreditCard, ExternalLink, ShieldCheck, Trash2, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { NavLink, Link } from 'react-router'
import type { CoachProfile, PaymentOrder, PaymentSettings } from '../../shared/types'
import { Badge, Button, Container, EmptyState, ErrorPanel, Field, Input, LinkButton, SkeletonRows, Textarea } from '../components/ui'
import { api, formatDate, formatDzd } from '../lib/api'
import { cx } from '../lib/cx'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'
import { statusBadge } from './Athlete'

const accountNav = [
  { to: '/admin', key: 'admin.overview' },
  { to: '/admin/orders', key: 'admin.orders' },
  { to: '/admin/programs', key: 'nav.programs' },
  { to: '/admin/exercises', key: 'nav.exercises' },
  { to: '/admin/events', key: 'nav.events' },
  { to: '/admin/articles', key: 'admin.articles' },
  { to: '/admin/coaches', key: 'nav.coaches' },
  { to: '/admin/subscriptions', key: 'admin.subsNav' },
  { to: '/admin/community', key: 'admin.community' },
  { to: '/admin/notifications', key: 'admin.notifyNav' },
  { to: '/admin/settings', key: 'admin.settings' },
]

export function AdminShell({ title, lead, action, children }: { title: string; lead?: string; action?: ReactNode; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <div className="pt-16 sm:pt-18">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-3 focus:py-2 focus:text-bone">Skip to content</a>
      <div className="border-b border-bone/10 bg-ink text-bone">
        <Container className="flex flex-col gap-5 py-8 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-ember">{t('nav.admin')}</p>
              <h1 className="font-display mt-1.5 text-[clamp(30px,4.5vw,48px)] leading-[1.02] tracking-tight text-bone">{title}</h1>
              {lead ? <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-bone/65">{lead}</p> : null}
            </div>
            {action}
          </div>
          <nav className="flex flex-wrap gap-1.5" aria-label="Admin">
            {accountNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin'}
                className={({ isActive }) =>
                  cx(
                    'inline-flex min-h-[44px] shrink-0 items-center rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors md:min-h-0',
                    isActive
                      ? 'border-bone bg-bone text-ink'
                      : 'border-bone/15 bg-bone/[0.04] text-bone/70 hover:border-bone/40 hover:text-bone',
                  )
                }
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>
        </Container>
      </div>
      <Container className="py-8 pb-24 sm:py-10 md:pb-12">{children}</Container>
    </div>
  )
}

type AdminStats = {
  counts: Record<string, number>
  revenue: { total: number; n: number }
  pending_orders: number
  pending_coaches: number
  recent_orders: PaymentOrder[]
  recent_users: { id: string; name: string; email: string; role: string; created_at: string }[]
}

export function AdminOverview() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<AdminStats>('/admin/stats')
  useSeo({ title: 'Admin overview', description: 'STHENOS administration.' })

  const verify = async (id: string, status: 'paid' | 'rejected') => {
    await api(`/admin/orders/${id}`, { method: 'PATCH', body: { status } })
    reload()
  }

  return (
    <AdminShell title={t('admin.overview')} lead="The state of the platform. Verification first.">
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-paper p-6 sm:grid-cols-3 sm:divide-x sm:divide-line">
            <div className="sm:pe-6">
              <p className="label">{t('admin.revenue')}</p>
              <p className="font-display mt-2 text-[clamp(28px,4.5vw,44px)] leading-none tabular-nums">{formatDzd(data.revenue.total, locale)}</p>
              <p className="mt-2 text-[12px] text-steel">{data.revenue.n} paid orders</p>
            </div>
            <div className="sm:px-6">
              <p className="label">{t('admin.pendingOrders')}</p>
              <p className="font-display mt-2 text-[clamp(28px,4.5vw,44px)] leading-none tabular-nums text-ember">{data.pending_orders}</p>
              <p className="mt-2 text-[12px] text-steel">{t('admin.needReceipt')}</p>
            </div>
            <div className="sm:ps-6">
              <p className="label">{t('admin.pendingCoaches')}</p>
              <p className="font-display mt-2 text-[clamp(28px,4.5vw,44px)] leading-none tabular-nums">{data.pending_coaches}</p>
              <p className="mt-2 text-[12px] text-steel">{t('admin.waitingApproval')}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-paper p-6">
            <p className="label">{t('admin.needsYouNow') ?? 'Needs you now'}</p>
            <ul className="mt-3 divide-y divide-line">
              <li className="flex items-center justify-between gap-3 py-3">
                <span className="text-[13.5px] font-medium">{t('admin.pendingOrders')}</span>
                <Link to="/admin/orders" className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-3.5 text-[12px] font-medium transition-colors hover:border-ink hover:bg-bone-2 md:h-9">{data.pending_orders} →</Link>
              </li>
              <li className="flex items-center justify-between gap-3 py-3">
                <span className="text-[13.5px] font-medium">{t('admin.pendingCoaches')}</span>
                <Link to="/admin/coaches" className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-3.5 text-[12px] font-medium transition-colors hover:border-ink hover:bg-bone-2 md:h-9">{data.pending_coaches} →</Link>
              </li>
              <li className="flex items-center justify-between gap-3 py-3">
                <span className="text-[13.5px] font-medium">{t('admin.expiringSubs')}</span>
                <Link to="/admin/subscriptions?tab=expiring" className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-3.5 text-[12px] font-medium transition-colors hover:border-ink hover:bg-bone-2 md:h-9">Review →</Link>
              </li>
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            {[
              [t('admin.programs'), data.counts.programs],
              [t('admin.exercises'), data.counts.exercises],
              [t('admin.articles'), data.counts.articles],
              [t('admin.posts'), data.counts.posts],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex items-baseline justify-between rounded-2xl border border-line bg-paper px-5 py-4">
                <span className="label">{label}</span>
                <span className="font-display text-[22px] font-medium tabular-nums">{value}</span>
              </div>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <section className="overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="font-display text-[24px]">{t('admin.orders')}</h2>
                <Link to="/admin/orders" className="text-[12px] font-medium text-steel transition-colors hover:text-ink">{t('admin.allOrders')}</Link>
              </div>
              <ul className="divide-y divide-line">
                {data.recent_orders.map((order) => (
                  <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                    <div>
                      <p className="text-[13.5px] font-medium">{order.program_title}</p>
                      <p className="text-[11.5px] text-steel">{order.id} · {order.client_name} · {formatDzd(order.amount, locale)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {statusBadge(order.status, t)}
                      {order.status === 'pending' ? (
                        <>
                          <Button size="sm" variant="outline" onClick={() => void verify(order.id, 'paid')} aria-label={`Approve ${order.id}`}>
                            <Check className="size-3.5" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => void verify(order.id, 'rejected')} aria-label={`Reject ${order.id}`}>
                            <X className="size-3.5" />
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            <section className="overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="border-b border-line px-5 py-4">
                <h2 className="font-display text-[24px]">{t('admin.newAccounts')}</h2>
              </div>
              <ul className="divide-y divide-line">
                {data.recent_users.map((user) => (
                  <li key={user.id} className="flex items-center justify-between gap-3 px-5 py-4">
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-medium">{user.name}</p>
                      <p className="truncate text-[11.5px] text-steel">{user.email}</p>
                    </div>
                    <Badge tone={user.role === 'admin' ? 'ink' : user.role === 'coach' ? 'paid' : 'neutral'}>{user.role}</Badge>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      ) : null}
    </AdminShell>
  )
}

export function AdminOrders() {
  const { t, locale } = useI18n()
  const [status, setStatus] = useState('')
  const { data, loading, error, reload } = useApi<{ orders: PaymentOrder[] }>(`/admin/orders${status ? `?status=${status}` : ''}`, [status])
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState('')
  const [flashed, setFlashed] = useState<Record<string, boolean>>({})
  const [confirmAction, setConfirmAction] = useState<{ id: string; next: string } | null>(null)
  useSeo({ title: 'Orders', description: 'Verify STHENOS payment orders.' })

  const update = async (id: string, next: string) => {
    setConfirmAction(null)
    setBusy(id)
    try {
      await api(`/admin/orders/${id}`, { method: 'PATCH', body: { status: next, admin_notes: notes[id] ?? '' } })
      setFlashed((current) => ({ ...current, [id]: true }))
      window.setTimeout(() => setFlashed((current) => ({ ...current, [id]: false })), 260)
      reload()
    } finally {
      setBusy('')
    }
  }

  return (
    <AdminShell title={t('admin.orders')} lead="Compare the receipt with the statement, then unlock or reject. A paid order creates the enrollment automatically.">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { value: '', label: t('common.all') },
          { value: 'pending', label: t('common.pending') },
          { value: 'paid', label: t('common.paid') },
          { value: 'rejected', label: t('common.rejected') },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setStatus(item.value)}
            className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-[12px] font-medium transition-colors md:min-h-0 ${status === item.value ? 'border-ink bg-ink text-bone' : 'border-line bg-paper text-steel hover:border-ink hover:text-ink'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.orders.length === 0 ? (
          <EmptyState title={t('admin.noOrders')} />
        ) : (
          <div className="space-y-4">
            {data?.orders.map((order) => (
              <article key={order.id} className={`grid gap-5 rounded-2xl border border-line bg-paper p-6 lg:grid-cols-[1fr_240px] ${flashed[order.id] ? 'row-flash' : ''}`}>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="label">{order.id}</span>
                    {statusBadge(order.status, t)}
                    <span className="text-[11px] text-steel">{formatDate(order.created_at, locale, true)}</span>
                  </div>
                  <h2 className="font-display mt-2 text-[26px]">{order.program_title}</h2>
                  <div className="mt-3 grid gap-x-8 gap-y-1.5 text-[12.5px] text-steel sm:grid-cols-2">
                    <p>{t('common.client')}: <span className="font-medium text-ink">{order.client_name}</span></p>
                    <p>{t('common.email')}: <span className="font-medium text-ink">{order.client_email}</span></p>
                    <p>{t('common.phone')}: <span className="font-medium text-ink">{order.client_phone}</span></p>
                    <p>{t('admin.amount')}: <span className="font-medium text-ink">{formatDzd(order.amount, locale)}</span></p>
                    <p>{t('admin.method')}: <span className="font-medium uppercase text-ink">{order.payment_method}</span></p>
                    <p>{order.user_id ? t('admin.account') : t('admin.guest')}</p>
                  </div>
                  {order.notes ? <p className="mt-3 border-t border-line pt-2.5 text-[12px] text-steel">{t('admin.clientNote')}: {order.notes}</p> : null}
                  {order.admin_notes ? <p className="mt-1 text-[12px] text-moss">{t('orders.adminNote')}: {order.admin_notes}</p> : null}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Input placeholder="Admin note (optional)" value={notes[order.id] ?? ''} onChange={(event) => setNotes((current) => ({ ...current, [order.id]: event.target.value }))} className="h-10 max-w-xs text-[12px]" />
                    {confirmAction?.id === order.id ? (
                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ember/30 bg-ember/5 px-3 py-1.5">
                        <span className="text-[12px] font-medium text-ink">
                          {confirmAction.next === 'paid' ? (t('admin.confirmApprove') ?? 'Approve?') : confirmAction.next === 'rejected' ? (t('admin.confirmReject') ?? 'Reject?') : (t('admin.confirmReset') ?? 'Reset?')}
                        </span>
                        <Button size="sm" loading={busy === order.id} onClick={() => void update(order.id, confirmAction.next)}>Confirm</Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirmAction(null)}>Cancel</Button>
                      </div>
                    ) : (
                      <>
                        <Button size="sm" className="h-10" loading={busy === order.id} onClick={() => setConfirmAction({ id: order.id, next: 'paid' })}>
                          <Check className="size-3.5" /> {t('admin.verify')}
                        </Button>
                        <Button size="sm" variant="outline" className="h-10" onClick={() => setConfirmAction({ id: order.id, next: 'rejected' })}>
                          <X className="size-3.5" /> {t('admin.reject')}
                        </Button>
                        <Button size="sm" variant="ghost" className="h-10" onClick={() => setConfirmAction({ id: order.id, next: 'pending' })}>
                          {t('admin.resetPending')}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                <div>
                  <p className="label">{t('orders.receipt')}</p>
                  {order.receipt_url ? (
                    <a href={order.receipt_url} target="_blank" rel="noreferrer" className="mt-2 block overflow-hidden rounded-xl border border-line bg-bone p-1.5 transition-colors hover:border-ink">
                      <img src={order.receipt_url} alt={`Receipt for ${order.id}`} className="max-h-56 w-full rounded-lg object-contain" />
                    </a>
                  ) : (
                    <p className="mt-2 rounded-xl border border-dashed border-line-2 p-6 text-center text-[12px] text-steel">{t('admin.noReceipt')}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  )
}

export function AdminCoaches() {
  const { t, locale } = useI18n()
  const { data, loading, error, reload } = useApi<{ coaches: CoachProfile[] }>('/admin/coaches')
  useSeo({ title: 'Coach verification', description: 'Approve STHENOS coach applications.' })

  const setStatus = async (id: string, status: string) => {
    await api(`/admin/coaches/${id}/verify`, { method: 'PATCH', body: { status } })
    reload()
  }

  return (
    <AdminShell title={t('admin.coaches')} lead="Approving changes the account role to coach and adds the verified badge to the public profile.">
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : (
        <div className="space-y-4">
          {data?.coaches.map((coach) => (
            <article key={coach.id} className="rounded-2xl border border-line bg-paper p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex gap-4">
                  <div className="size-16 shrink-0 overflow-hidden rounded-2xl border border-line bg-bone-2">
                    {coach.image_url ? <img src={coach.image_url} alt={coach.full_name} referrerPolicy="no-referrer" className="h-full w-full object-cover object-top" /> : null}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[16px] font-medium">{coach.full_name}</h2>
                      <Badge tone={coach.verified === 'approved' ? 'paid' : coach.verified === 'pending' ? 'pending' : 'rejected'}>{coach.verified}</Badge>
                    </div>
                    <p className="text-[12px] text-steel">{coach.email} · {coach.city} · {coach.experience}</p>
                    <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-steel">{coach.bio}</p>
                    <p className="mt-2 text-[11px] text-steel">Specialties: {coach.specialties.join(', ') || '—'} · Rate: {formatDzd(coach.hourly_rate, locale)} · Applied {formatDate(coach.created_at, locale)}</p>
                    {(() => {
                      const missing: string[] = []
                      if (!coach.image_url) missing.push('photo')
                      if (!coach.bio || coach.bio.length < 80) missing.push('bio')
                      if (!coach.specialties || coach.specialties.length === 0) missing.push('specialties')
                      if (!coach.services || coach.services.length === 0) missing.push('services')
                      if (missing.length === 0) return null
                      return <p className="mt-1 text-[11px] text-ember">Missing: {missing.join(', ')}</p>
                    })()}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {coach.verified !== 'approved' ? (
                    <Button size="sm" className="h-10" onClick={() => void setStatus(coach.id, 'approved')}>
                      <ShieldCheck className="size-3.5" /> {t('admin.approve')}
                    </Button>
                  ) : null}
                  {coach.verified !== 'rejected' ? (
                    <Button size="sm" variant="outline" className="h-10" onClick={() => void setStatus(coach.id, 'rejected')}>
                      <X className="size-3.5" /> {t('admin.reject')}
                    </Button>
                  ) : null}
                  {coach.verified === 'approved' ? (
                    <LinkButton to={`/coaches/${coach.slug}`} size="sm" variant="ghost">
                      View <ExternalLink className="size-3" />
                    </LinkButton>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminShell>
  )
}

export function AdminSettings() {
  const { t } = useI18n()
  const { data, loading, error, reload } = useApi<{ settings: PaymentSettings }>('/admin/settings')
  const [form, setForm] = useState<PaymentSettings | null>(null)
  const [state, setState] = useState({ saving: false, message: '', error: '' })
  useSeo({ title: 'Payment settings', description: 'CCP, BaridiMob and Chargily settings.' })

  const settings = form ?? data?.settings
  const update = (key: keyof PaymentSettings, value: string | number) => {
    if (!settings) return
    setForm({ ...settings, [key]: value })
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!settings) return
    setState({ saving: true, message: '', error: '' })
    try {
      const result = await api<{ settings: PaymentSettings }>('/admin/settings', { method: 'PUT', body: { ...settings, chargily_enabled: Boolean(settings.chargily_enabled), stripe_enabled: Boolean(settings.stripe_enabled) } })
      setForm(result.settings)
      setState({ saving: false, message: t('admin.saved'), error: '' })
      reload()
    } catch (cause) {
      setState({ saving: false, message: '', error: cause instanceof Error ? cause.message : 'Could not save.' })
    }
  }

  return (
    <AdminShell title={t('admin.settings')} lead="These details appear on the checkout page. Change them here, not in the code.">
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : settings ? (
        <form onSubmit={save} className="max-w-3xl space-y-6 rounded-2xl border border-line bg-paper p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Account holder" htmlFor="holder">
              <Input id="holder" value={settings.account_holder_name} onChange={(event) => update('account_holder_name', event.target.value)} />
            </Field>
            <Field label="Bank and branch" htmlFor="bank">
              <Input id="bank" value={settings.bank_name} onChange={(event) => update('bank_name', event.target.value)} />
            </Field>
            <Field label="CCP number" htmlFor="ccp">
              <Input id="ccp" value={settings.ccp_number} onChange={(event) => update('ccp_number', event.target.value)} />
            </Field>
            <Field label="RIP number" htmlFor="rip">
              <Input id="rip" value={settings.rip_number} onChange={(event) => update('rip_number', event.target.value)} />
            </Field>
            <Field label="BaridiMob phone" htmlFor="baridi">
              <Input id="baridi" value={settings.baridi_phone} onChange={(event) => update('baridi_phone', event.target.value)} />
            </Field>
            <Field label="PayPal email" htmlFor="paypal">
              <Input id="paypal" type="email" value={settings.paypal_email} onChange={(event) => update('paypal_email', event.target.value)} />
            </Field>
          </div>
          <Field label={t('common.notes')} htmlFor="payment_notes" hint="Instructions shown at checkout.">
            <Textarea id="payment_notes" rows={4} value={settings.payment_notes} onChange={(event) => update('payment_notes', event.target.value)} />
          </Field>
          <div className="flex flex-wrap gap-6 rounded-xl border border-line bg-bone p-4">
            <label className="flex items-center gap-2 text-[13px]">
              <input type="checkbox" checked={Boolean(settings.chargily_enabled)} onChange={(event) => update('chargily_enabled', event.target.checked ? 1 : 0)} className="size-4 accent-ink" />
              Chargily enabled
            </label>
            <label className="flex items-center gap-2 text-[13px]">
              <input type="checkbox" checked={Boolean(settings.stripe_enabled)} onChange={(event) => update('stripe_enabled', event.target.checked ? 1 : 0)} className="size-4 accent-ink" />
              Stripe enabled
            </label>
            <p className="text-[11px] text-steel">Stripe is not connected in this build. Card capture needs a Stripe account and keys.</p>
          </div>
          <div className="flex items-center gap-3 border-t border-line pt-4">
            <Button type="submit" loading={state.saving}>
              <CreditCard className="size-4" /> {t('common.save')}
            </Button>
            {state.message ? <span role="status" className="text-[12px] text-moss">{state.message}</span> : null}
            {state.error ? <span role="alert" className="text-[12px] text-ember">{state.error}</span> : null}
          </div>
        </form>
      ) : null}
    </AdminShell>
  )
}

export function AdminCommunity() {
  const { t } = useI18n()
  const { data, loading, error, reload } = useApi<{ posts: { id: string; content: string; author_name: string; post_type: string; likes: number; created_at: string }[] }>('/admin/community')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  useSeo({ title: 'Community moderation', description: 'Review and remove STHENOS community posts.' })

  const remove = async (id: string) => {
    setConfirmId(null)
    await api(`/admin/community/${id}`, { method: 'DELETE' })
    reload()
  }

  return (
    <AdminShell title={t('admin.community')} lead="Remove spam and unsafe advice. The author and content stay visible until you delete.">
      {loading ? <SkeletonRows count={4} /> : error ? <ErrorPanel message={error.message} onRetry={reload} /> : data && data.posts.length === 0 ? <EmptyState title="No posts." /> : (
        <div className="space-y-3">
          {data?.posts.map((post) => (
            <article key={post.id} className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-line bg-paper p-5">
              <div className="max-w-3xl">
                <div className="flex items-center gap-2">
                  <p className="text-[13.5px] font-medium">{post.author_name}</p>
                  <Badge tone="neutral">{post.post_type}</Badge>
                  <span className="text-[11px] text-steel">{formatDate(post.created_at)} · {post.likes} likes</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed text-steel">{post.content}</p>
              </div>
              {confirmId === post.id ? (
                <div className="flex items-center gap-2 rounded-xl border border-ember/30 bg-ember/5 px-3 py-1.5">
                  <span className="text-[12px] font-medium text-ember">Delete post?</span>
                  <Button variant="danger" size="sm" onClick={() => void remove(post.id)}>Confirm</Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)}>Cancel</Button>
                </div>
              ) : (
                <Button variant="danger" size="sm" onClick={() => setConfirmId(post.id)}>
                  <Trash2 className="size-3.5" /> {t('common.delete')}
                </Button>
              )}
            </article>
          ))}
        </div>
      )}
    </AdminShell>
  )
}

export function AdminLink() {
  return (
    <Link to="/admin" className="inline-flex items-center gap-1 text-[13px] text-ember">
      Admin <ArrowUpRight className="size-3.5" />
    </Link>
  )
}
