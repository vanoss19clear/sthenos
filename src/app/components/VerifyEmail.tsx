import { Check, MailCheck, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { Button, Field, Input } from './ui'

type Props = {
  initialMessage?: string
  initialDevCode?: string
  onDone?: () => void
  compact?: boolean
}

type SendResult = { message?: string; devCode?: string }

/**
 * Email code check. Used after signup and from the athlete dashboard.
 * Works without an email provider: the API says so and the dashboard shows a resend.
 */
export function VerifyEmail({ initialMessage, initialDevCode, onDone, compact = false }: Props) {
  const { t } = useI18n()
  const { refresh } = useAuth()
  const [sent, setSent] = useState(Boolean(initialMessage))
  const [message, setMessage] = useState(initialMessage ?? '')
  const [devCode, setDevCode] = useState(initialDevCode ?? '')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  const send = async () => {
    setError('')
    setLoading(true)
    try {
      const data = await api<SendResult>('/auth/verify/send', { method: 'POST' })
      setSent(true)
      setMessage(data.message ?? t('auth.codeSent'))
      setDevCode(data.devCode ?? '')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not send the code.')
    } finally {
      setLoading(false)
    }
  }

  const confirm = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api('/auth/verify/confirm', { method: 'POST', body: { code } })
      await refresh()
      setDone(true)
      onDone?.()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not verify the code.')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-moss/30 bg-moss/5 p-4 text-[13px] text-moss">
        <Check className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-medium">{t('auth.verifyDone')}</p>
          <p className="mt-1 text-moss/80">{t('auth.verifyDoneLead')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={compact ? 'rounded-2xl border border-line bg-paper p-5' : 'space-y-3'}>
      <div className="flex items-start gap-2">
        {compact ? <MailCheck className="mt-0.5 size-4 shrink-0 text-ember" /> : null}
        <div>
          {compact ? <p className="label">{t('auth.verifyBannerTitle')}</p> : null}
          <p className="mt-1 text-[13px] leading-relaxed text-steel">
            {sent ? message : t('auth.verifyBannerBody')}
          </p>
          {devCode ? (
            <p className="mt-2 font-mono text-[13px] text-ink">
              {t('auth.codeDev')} <bdi>{devCode}</bdi>
            </p>
          ) : null}
        </div>
      </div>
      {sent ? (
        <form onSubmit={confirm} className="mt-3 space-y-3">
          <Field label={t('auth.codeField')} htmlFor="verify-code">
            <Input
              id="verify-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
              className="font-mono tracking-[0.3em]"
            />
          </Field>
          {error ? (
            <p role="alert" className="rounded-xl border border-ember/30 bg-ember/5 p-2.5 text-[12px] text-ember">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" loading={loading} disabled={code.length !== 6}>
              <ShieldCheck className="size-3.5" /> {t('auth.verifyConfirm')}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => void send()} loading={loading}>
              {t('auth.verifyResend')}
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-3">
          {error ? (
            <p role="alert" className="mb-2 rounded-xl border border-ember/30 bg-ember/5 p-2.5 text-[12px] text-ember">
              {error}
            </p>
          ) : null}
          <Button type="button" size="sm" variant="outline" onClick={() => void send()} loading={loading}>
            {t('auth.verifySend')}
          </Button>
        </div>
      )}
    </div>
  )
}
