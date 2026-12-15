import { BellRing, Mail, Send } from 'lucide-react'
import { useState } from 'react'
import type { Announcement } from '../../shared/types'
import { Badge, Button, Field, Input, Select, Textarea } from '../components/ui'
import { api, formatDate } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'
import { AdminShell } from './Admin'

type EmailRow = { id: string; to_email: string; subject: string; kind: string; status: string; error: string; created_at: string }
type Payload = { announcements: Announcement[]; emails: EmailRow[]; counts: Record<string, number>; email_configured: boolean }

export function AdminNotifications() {
  const { t, locale } = useI18n()
  const { data, loading, reload } = useApi<Payload>('/admin/notifications')
  const [form, setForm] = useState({ kind: 'offer', audience: 'all', title: '', body: '', link: '', send_email: true })
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  useSeo({ title: 'Notifications', description: 'Send offers, events and updates to STHENOS accounts.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSending(true)
    setError('')
    setResult('')
    try {
      const response = await api<{ recipients: number; emails_sent: number; email_configured: boolean }>('/admin/notifications', { method: 'POST', body: form })
      setResult(
        response.email_configured
          ? `${t('admin.notifySent')} ${response.recipients} · ${response.emails_sent} ${t('admin.notifySentCount')}`
          : `${t('admin.notifySent')} ${response.recipients} · ${t('admin.notifyNoEmail')}`,
      )
      setForm({ ...form, title: '', body: '', link: '' })
      reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not send the notification.')
    } finally {
      setSending(false)
    }
  }

  return (
    <AdminShell title={t('admin.notifyTitle')} lead={t('admin.notifyLead')}>
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-paper p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('admin.notifyKind')} htmlFor="kind">
              <Select id="kind" value={form.kind} onChange={(event) => setForm({ ...form, kind: event.target.value })}>
                <option value="offer">{t('admin.notifyOffer')}</option>
                <option value="event">{t('admin.notifyEvent')}</option>
                <option value="update">{t('admin.notifyUpdate')}</option>
              </Select>
            </Field>
            <Field label={t('admin.notifyAudience')} htmlFor="audience">
              <Select id="audience" value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })}>
                <option value="all">{t('admin.notifyAll')}</option>
                <option value="athletes">{t('admin.notifyAthletes')}</option>
                <option value="coaches">{t('admin.notifyCoaches')}</option>
              </Select>
            </Field>
          </div>
          <Field label={t('admin.notifyTitleField')} htmlFor="notify-title">
            <Input id="notify-title" required maxLength={120} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          </Field>
          <Field label={t('admin.notifyBody')} htmlFor="notify-body">
            <Textarea id="notify-body" required maxLength={2000} rows={5} value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} />
          </Field>
          <Field label={t('admin.notifyLink')} htmlFor="notify-link" hint="/events or /programs/planche-roadmap">
            <Input id="notify-link" value={form.link} onChange={(event) => setForm({ ...form, link: event.target.value })} placeholder="/programs" />
          </Field>
          <label className="flex items-center gap-2 text-[13px] text-steel">
            <input type="checkbox" checked={form.send_email} onChange={(event) => setForm({ ...form, send_email: event.target.checked })} className="size-4 accent-[var(--color-ember)]" />
            {t('admin.notifyEmail')}
          </label>
          {!data?.email_configured ? <p className="rounded-xl border border-amber/35 bg-amber/10 p-3 text-[12px] leading-relaxed text-amber-ink">{t('admin.notifyNoEmail')}</p> : null}
          {result ? <p role="status" className="rounded-xl border border-moss/30 bg-moss/5 p-3 text-[13px] text-moss">{result}</p> : null}
          {error ? <p role="alert" className="rounded-xl border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
          <Button type="submit" loading={sending}>
            <Send className="size-4" /> {t('admin.notifySend')}
          </Button>
        </form>

        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: t('admin.notifyAll'), value: data?.counts.users ?? 0 },
              { label: t('admin.notifyVerified'), value: data?.counts.verified ?? 0 },
              { label: t('admin.notifySentCount'), value: data?.counts.sent ?? 0 },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-line bg-paper p-5">
                <p className="label">{item.label}</p>
                <p className="font-display mt-1.5 text-[28px] leading-none tabular-nums">{item.value}</p>
              </div>
            ))}
          </div>

          <section className="overflow-hidden rounded-2xl border border-line bg-paper">
            <div className="flex items-center gap-2 border-b border-line px-5 py-4">
              <BellRing className="size-4 text-ember" />
              <h2 className="font-display text-[20px]">{t('admin.notifyHistory')}</h2>
            </div>
            {loading ? (
              <p className="p-5 text-[13px] text-steel">{t('common.loading')}</p>
            ) : data?.announcements.length ? (
              <ul className="divide-y divide-line">
                {data.announcements.map((item) => (
                  <li key={item.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13.5px] font-medium">{item.title}</p>
                      <Badge tone={item.kind === 'offer' ? 'premium' : item.kind === 'event' ? 'intermediate' : 'neutral'}>{item.kind}</Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[12px] text-steel">{item.body}</p>
                    <p className="mt-1.5 text-[11px] text-faint">
                      {formatDate(item.created_at, locale, true)} · {t('admin.notifySent')} {item.recipients} · {item.emails_sent} {t('admin.notifySentCount')}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-[13px] text-steel">{t('admin.notifyEmpty')}</p>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-line bg-paper">
            <div className="flex items-center gap-2 border-b border-line px-5 py-4">
              <Mail className="size-4 text-steel" />
              <h2 className="font-display text-[20px]">{t('admin.notifyEmailLog')}</h2>
            </div>
            {data?.emails.length ? (
              <ul className="max-h-72 divide-y divide-line overflow-y-auto">
                {data.emails.map((mail) => (
                  <li key={mail.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-medium">{mail.subject}</p>
                      <p className="truncate text-[11px] text-steel">{mail.to_email} · {formatDate(mail.created_at, locale, true)}</p>
                    </div>
                    <Badge tone={mail.status === 'sent' ? 'paid' : mail.status === 'skipped' ? 'pending' : 'rejected'}>{mail.status}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-[13px] text-steel">{t('admin.notifyEmpty')}</p>
            )}
          </section>
        </div>
      </div>
    </AdminShell>
  )
}
