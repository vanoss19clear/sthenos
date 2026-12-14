import { ArrowLeft, Check, Info } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import type { PaymentSettings, Program } from '../../shared/types'
import { Badge, Button, Container, ErrorPanel, Field, Input, Loader, Select, Textarea } from '../components/ui'
import { api, formatDzd } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

type Detail = { program: Program; unlocked: boolean; enrollment: unknown }

const methods = [
  { value: 'ccp', label: 'CCP transfer', hint: 'Algeria Post current account' },
  { value: 'baridimob', label: 'BaridiMob', hint: 'Mobile transfer' },
  { value: 'chargily', label: 'Chargily', hint: 'Card or Edahabia' },
] as const

export function Checkout() {
  const { slug = '' } = useParams()
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const navigate = useNavigate()
  const detail = useApi<Detail>(`/programs/${slug}`)
  const settingsData = useApi<{ settings: PaymentSettings }>('/payment-settings')
  const [form, setForm] = useState({ client_name: user?.name ?? '', client_email: user?.email ?? '', client_phone: '', notes: '', payment_method: 'ccp' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [receipt, setReceipt] = useState('')

  useSeo({ title: 'Checkout', description: 'Complete your STHENOS program purchase with CCP, BaridiMob or Chargily.' })

  const settings = settingsData.data?.settings

  if (detail.loading) {
    return (
      <Container className="pt-28">
        <Loader label={t('common.loading')} />
      </Container>
    )
  }
  if (detail.error || !detail.data) {
    return (
      <Container className="pt-28">
        <ErrorPanel message={detail.error?.message ?? 'Program not found.'} onRetry={detail.reload} retryLabel={t('common.retry')} />
      </Container>
    )
  }
  const program = detail.data.program
  if (!program.premium || detail.data.unlocked) return <Navigate to={`/programs/${program.slug}`} replace />

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }))

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return
    setError('')
    setSubmitting(true)
    try {
      const data = await api<{ order: { id: string } }>('/me/orders', { method: 'POST', body: { ...form, program_id: program.id, receipt_url: receipt } })
      navigate(`/orders/${data.order.id}`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create the order.')
    } finally {
      setSubmitting(false)
    }
  }

  const instructions =
    form.payment_method === 'ccp'
      ? [
          { label: 'Account holder', value: settings?.account_holder_name ?? '—' },
          { label: 'CCP number', value: settings?.ccp_number ?? '—' },
          { label: 'RIP', value: settings?.rip_number ?? '—' },
          { label: 'Bank', value: settings?.bank_name ?? '—' },
        ]
      : form.payment_method === 'baridimob'
        ? [
            { label: 'Account holder', value: settings?.account_holder_name ?? '—' },
            { label: 'BaridiMob phone', value: settings?.baridi_phone ?? '—' },
            { label: 'RIP', value: settings?.rip_number ?? '—' },
          ]
        : [
            { label: 'Method', value: 'Chargily checkout' },
            { label: 'Note', value: 'A payment link is sent by email after the order is created.' },
          ]

  return (
    <div className="pt-24">
      <Container className="py-10 sm:py-14">
        <Link to={`/programs/${program.slug}`} className="inline-flex items-center gap-1 text-[12px] text-steel hover:text-ink">
          <ArrowLeft className="size-3.5 rtl:rotate-180" /> {program.title}
        </Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_0.8fr] lg:gap-16">
          <div>
            <p className="label">Checkout</p>
            <h1 className="font-display mt-3 text-[clamp(34px,5vw,52px)]">{t('checkout.title')}</h1>
            <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-steel">
              Your order stays pending until an admin checks the transfer. Then the program unlocks in your account.
            </p>

            <form onSubmit={submit} className="mt-8 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('common.name')} htmlFor="client_name">
                  <Input id="client_name" value={form.client_name} onChange={(event) => update('client_name', event.target.value)} required autoComplete="name" />
                </Field>
                <Field label={t('common.email')} htmlFor="client_email">
                  <Input id="client_email" type="email" value={form.client_email} onChange={(event) => update('client_email', event.target.value)} required autoComplete="email" />
                </Field>
                <Field label={t('common.phone')} htmlFor="client_phone" hint="Used only if there is a problem with the receipt.">
                  <Input id="client_phone" type="tel" value={form.client_phone} onChange={(event) => update('client_phone', event.target.value)} required autoComplete="tel" placeholder="0550 00 00 00" />
                </Field>
                <Field label={t('checkout.payWith')} htmlFor="payment_method">
                  <Select id="payment_method" value={form.payment_method} onChange={(event) => update('payment_method', event.target.value)}>
                    {methods.map((method) => (
                      <option key={method.value} value={method.value}>
                        {method.label} — {method.hint}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label={t('common.notes')} htmlFor="notes" hint="Optional. Add the transfer reference or the time you sent it.">
                <Textarea id="notes" value={form.notes} onChange={(event) => update('notes', event.target.value)} rows={3} />
              </Field>

              <div className="border border-line bg-paper p-5">
                <div className="flex items-center gap-2">
                  <Info className="size-4 text-ember" />
                  <p className="label">{t('checkout.bankDetails')}</p>
                </div>
                <dl className="mt-4 divide-y divide-line">
                  {instructions.map((item) => (
                    <div key={item.label} className="flex items-baseline justify-between gap-4 py-2">
                      <dt className="text-[12px] text-steel">{item.label}</dt>
                      <dd className="text-end text-[13px] font-medium">{item.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 border-t border-line pt-3 text-[12px] leading-relaxed text-steel">{settings?.payment_notes ?? t('checkout.orderNote')}</p>
              </div>

              <Field label={t('orders.receipt')} hint={t('checkout.receiptLater')}>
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
                      setError(cause instanceof Error ? cause.message : 'Could not read the image.')
                    }
                  }}
                  className="block w-full cursor-pointer border border-line bg-paper p-2.5 text-[13px] file:me-3 file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-bone"
                />
              </Field>
              {receipt ? (
                <div className="flex items-center gap-2 text-[12px] text-moss">
                  <Check className="size-4" /> Receipt attached. It is sent with the order.
                </div>
              ) : null}

              {error ? <p className="border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}

              <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
                <Button type="submit" size="lg" loading={submitting}>
                  {t('checkout.place')} — {formatDzd(program.price, locale)}
                </Button>
                <p className="text-[12px] text-steel">No card is charged automatically. This is a transfer, checked by a person.</p>
              </div>
            </form>
          </div>

          <aside className="lg:pt-16">
            <div className="border border-line bg-paper p-5">
              <p className="label">{t('checkout.summary')}</p>
              <h2 className="font-display mt-3 text-[26px] leading-tight">{program.title}</h2>
              <p className="mt-1 text-[13px] text-steel">{program.subtitle}</p>
              <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-steel">Program</dt>
                  <dd className="tabular-nums">{formatDzd(program.price, locale)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-steel">Duration</dt>
                  <dd>{program.duration}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-steel">Sessions</dt>
                  <dd>{program.workout_blocks.reduce((total, block) => total + block.sessions.length, 0)}+</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                <span className="label">{t('common.total')}</span>
                <span className="font-display text-[28px] tabular-nums">{formatDzd(program.price, locale)}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <Badge tone="neutral">CCP</Badge>
                <Badge tone="neutral">BaridiMob</Badge>
                <Badge tone="neutral">Chargily</Badge>
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  )
}
