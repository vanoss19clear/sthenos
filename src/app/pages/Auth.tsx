import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Badge, Button, Field, Input } from '../components/ui'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { useSeo } from '../lib/useSeo'

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="pt-16 sm:pt-18">
      <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden overflow-hidden bg-ink p-12 text-bone lg:flex lg:flex-col lg:justify-between">
          <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative">
            <p className="label text-bone/40">STHENOS · Algiers</p>
            <h2 className="font-display mt-6 max-w-md text-balance text-[clamp(40px,5vw,64px)]">
              Structured training. Measured progress.
            </h2>
            <ul className="mt-10 space-y-3 text-[13px] text-bone/65">
              {['Programs from first pull-up to full planche', 'Progress records and charts that read your data', 'Verified coaches in Algiers, Oran and Constantine', 'Local payment: CCP, BaridiMob, Chargily'].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 text-ember" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative border-t border-bone/15 pt-5">
            <blockquote className="text-[13px] leading-relaxed text-bone/55">
              “No hype. No shortcuts. Just the next clean rep.”
            </blockquote>
            <p className="mt-3 label text-bone/35">Adam Mehri, head coach</p>
          </div>
        </div>
        <div className="flex items-center bg-bone px-5 py-14 sm:px-10 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <Link to="/" className="inline-flex items-center gap-1 text-[12px] text-steel hover:text-ink">
              <ArrowLeft className="size-3.5 rtl:rotate-180" /> Back to site
            </Link>
            <h1 className="font-display mt-6 text-[clamp(32px,4vw,44px)]">{title}</h1>
            <p className="mt-2 text-[14px] text-steel">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer ? <div className="mt-6 text-[13px] text-steel">{footer}</div> : null}
          </div>
        </div>
      </div>
    </div>
  )
}

function useNext() {
  const [params] = useSearchParams()
  const next = params.get('next')
  return next && next.startsWith('/') ? next : '/dashboard'
}

export function Login() {
  const { t } = useI18n()
  const { login } = useAuth()
  const navigate = useNavigate()
  const next = useNext()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useSeo({ title: t('auth.loginTitle'), description: 'Log in to STHENOS to open your programs, progress and orders.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate(next, { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not log in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title={t('auth.loginTitle')}
      subtitle="Open your programs, progress and receipts."
      footer={
        <>
          {t('auth.noAccount')}{' '}
          <Link to={`/signup?next=${encodeURIComponent(next)}`} className="font-medium text-ink underline">
            {t('nav.signup')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('common.email')} htmlFor="email">
          <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </Field>
        <Field label={t('common.password')} htmlFor="password">
          <Input id="password" type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </Field>
        <div className="flex justify-between text-[12px]">
          <Link to="/forgot-password" className="text-steel underline hover:text-ink">
            {t('auth.forgotLink')}
          </Link>
        </div>
        {error ? <p role="alert" className="border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {t('nav.login')} <ArrowRight className="size-4 rtl:rotate-180" />
        </Button>
      </form>

      <div className="mt-8 border border-line bg-paper p-4">
        <p className="label">Test accounts</p>
        <dl className="mt-2 space-y-1.5 text-[12px]">
          <div className="flex justify-between gap-3">
            <dt className="text-steel">Athlete</dt>
            <dd className="font-mono">athlete@sthenos.dz / Athlete2026</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-steel">Coach</dt>
            <dd className="font-mono">coach@sthenos.dz / Coach2026</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-steel">Admin</dt>
            <dd className="font-mono">admin@sthenos.dz / SthenosAdmin2026</dd>
          </div>
        </dl>
      </div>
    </AuthShell>
  )
}

export function Signup() {
  const { t } = useI18n()
  const { signup } = useAuth()
  const navigate = useNavigate()
  const next = useNext()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useSeo({ title: t('auth.signupTitle'), description: 'Create a free STHENOS account and start a free program today.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signup(form.name, form.email, form.password)
      navigate(next, { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create the account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title={t('auth.signupTitle')}
      subtitle="Free account. Free programs. No card."
      footer={
        <>
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="font-medium text-ink underline">
            {t('nav.login')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('common.name')} htmlFor="name">
          <Input id="name" autoComplete="name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </Field>
        <Field label={t('common.email')} htmlFor="email">
          <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </Field>
        <Field label={t('common.password')} htmlFor="password" hint={t('auth.passwordHint')}>
          <Input id="password" type="password" autoComplete="new-password" minLength={8} required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </Field>
        {error ? <p role="alert" className="border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {t('nav.signup')} <ArrowRight className="size-4 rtl:rotate-180" />
        </Button>
        <p className="text-[11px] leading-relaxed text-faint">
          By creating an account you accept the training disclaimer: STHENOS programs are not medical advice. Stop a movement if it hurts.
        </p>
      </form>
    </AuthShell>
  )
}

export function ForgotPassword() {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [result, setResult] = useState<{ message: string; resetPath?: string } | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useSeo({ title: t('auth.forgotTitle'), description: 'Reset your STHENOS password.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api<{ message: string; resetPath?: string }>('/auth/forgot', { method: 'POST', body: { email } })
      setResult(data)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not send the reset link.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title={t('auth.forgotTitle')} subtitle="Enter the email on your account." footer={<Link to="/login" className="font-medium text-ink underline">{t('nav.login')}</Link>}>
      {result ? (
        <div className="space-y-3 border border-line bg-paper p-5 text-[13px]">
          <p className="flex items-center gap-2 font-medium">
            <Check className="size-4 text-moss" /> {t('auth.resetSent')}
          </p>
          <p className="text-steel">{result.message}</p>
          {result.resetPath ? (
            <div className="border-t border-line pt-3">
              <p className="text-[12px] text-steel">{t('auth.demoLink')}</p>
              <Link to={result.resetPath} className="mt-1 inline-block break-all font-medium text-ember underline">
                {result.resetPath}
              </Link>
            </div>
          ) : null}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('common.email')} htmlFor="email">
            <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
          </Field>
          {error ? <p role="alert" className="border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
          <Button type="submit" className="w-full" loading={loading}>
            {t('common.send')}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

export function ResetPassword() {
  const { t } = useI18n()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') ?? ''
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  useSeo({ title: t('auth.newPasswordTitle'), description: 'Choose a new STHENOS password.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api('/auth/reset', { method: 'POST', body: { token, password } })
      setDone(true)
      window.setTimeout(() => navigate('/login', { replace: true }), 1200)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not reset the password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title={t('auth.newPasswordTitle')} subtitle="The new password must be at least 8 characters.">
      {!token ? (
        <div className="border border-ember/30 bg-ember/5 p-4 text-[13px] text-ember">
          This link has no token.{' '}
          <Link to="/forgot-password" className="underline">
            Request a new one.
          </Link>
        </div>
      ) : done ? (
        <div className="flex items-center gap-2 border border-moss/30 bg-moss/5 p-4 text-[13px] text-moss">
          <Check className="size-4" /> Password changed. Redirecting to log in.
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('common.password')} htmlFor="password" hint={t('auth.passwordHint')}>
            <Input id="password" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
          </Field>
          {error ? <p role="alert" className="border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
          <Button type="submit" className="w-full" loading={loading}>
            {t('common.save')}
          </Button>
        </form>
      )}
      <div className="mt-4">
        <Badge tone="neutral">Secure session · httpOnly cookie</Badge>
      </div>
    </AuthShell>
  )
}
