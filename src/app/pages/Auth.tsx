import { ArrowLeft, ArrowRight, Check, Mail } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { LiquidGlass } from '@/components/ui/liquid-glass'
import { Badge, Button, Field, Input, buttonClass } from '../components/ui'
import { VerifyEmail } from '../components/VerifyEmail'
import { api, isNativeApp } from '../lib/api'
import { useAuth, type SignupVerification } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { useApi } from '../lib/useApi'
import { useSeo } from '../lib/useSeo'

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8Z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3a7.2 7.2 0 0 1-10.8-3.8H1.2v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.2 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.2a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5A12 12 0 0 0 1.2 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z" />
    </svg>
  )
}

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="pt-14 sm:pt-16">
      <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative hidden overflow-hidden bg-midnight p-12 text-bone lg:flex lg:flex-col lg:justify-between">
          <img
            src="/images/sthenos/program_muscle_up.jpg"
            alt="Calisthenics athlete on gymnastic rings"
            width={1200}
            height={1600}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 size-full object-cover opacity-45"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight via-midnight/75 to-midnight/50" aria-hidden />
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden />
          <div className="relative">
            <img
              src="/brand/logo-tile-full.png"
              alt="STHENOS"
              width={900}
              height={530}
              decoding="async"
              className="h-auto w-[200px] sm:w-[220px]"
            />
            <p className="label mt-4 text-bone/60">STHENOS · Sétif</p>
            <h2 className="font-display mt-6 max-w-md text-balance text-[clamp(42px,5vw,68px)] leading-[0.9]">
              Structured training. Measured progress.
            </h2>
            <ul className="mt-10 space-y-3 text-[13.5px] text-bone/80">
              {['Programs from first pull-up to full planche', 'Progress records and charts that read your data', 'Verified coaches in Sétif, Algiers and Oran', 'Local payment: CCP, BaridiMob, Chargily'].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-ember" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <LiquidGlass
            radius={18}
            scale={32}
            aberration={4}
            frost={0.5}
            tint={0.12}
            className="relative border border-white/15 bg-midnight/60 p-5"
          >
            <blockquote className="text-[13.5px] leading-relaxed text-bone/85">
              “No hype. No shortcuts. Just the next clean rep.”
            </blockquote>
            <p className="mt-2.5 label text-bone/50">Moussaab Mehri (Adam_sw19), head coach</p>
          </LiquidGlass>
        </div>
        <div className="flex items-center bg-bone px-5 py-12 sm:px-10 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <Link to="/" className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-steel hover:text-ink">
              <ArrowLeft className="size-3.5 rtl:rotate-180" /> Back to site
            </Link>
            <h1 className="font-display mt-6 text-[clamp(36px,4.2vw,48px)] leading-[0.94]">{title}</h1>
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

type Providers = { google: boolean; email_code: boolean; email_configured: boolean }

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true'

function googleStartUrl(next: string) {
  const nextParam = encodeURIComponent(next)
  if (isNativeApp()) return `https://sthenos.sthenos.workers.dev/api/auth/google/start?next=${nextParam}&native=1`
  return `/api/auth/google/start?next=${nextParam}`
}

export function Login() {
  const { t } = useI18n()
  const { login, refresh } = useAuth()
  const navigate = useNavigate()
  const next = useNext()
  const [params] = useSearchParams()
  const providers = useApi<Providers>('/auth/providers')
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(params.get('error') === 'google' ? t('auth.googleFailed') : '')
  const [loading, setLoading] = useState(false)

  const [mode, setMode] = useState<'password' | 'code'>('password')
  const [codeEmail, setCodeEmail] = useState('')
  const [code, setCode] = useState('')
  const [codeInfo, setCodeInfo] = useState<{ message: string; devCode?: string } | null>(null)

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

  const quickLogin = async (email: string, password: string, target: string) => {
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate(target, { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not log in.')
    } finally {
      setLoading(false)
    }
  }

  const requestCode = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api<{ message: string; devCode?: string }>('/auth/code/request', { method: 'POST', body: { email: codeEmail } })
      setCodeInfo(data)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not send the code.')
    } finally {
      setLoading(false)
    }
  }

  const verifyCode = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api('/auth/code/verify', { method: 'POST', body: { email: codeEmail, code } })
      await refresh()
      navigate(next, { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign in.')
    } finally {
      setLoading(false)
    }
  }

  const startGoogle = () => {
    if (!providers.data?.google) {
      setError(t('auth.googleUnavailable'))
      return
    }
    if (isNativeApp()) {
      import('@capacitor/browser').then(({ Browser }) => Browser.open({ url: googleStartUrl(next) })).catch(() => {
        window.location.href = googleStartUrl(next)
      })
      return
    }
    window.location.href = googleStartUrl(next)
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
      {mode === 'password' ? (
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
            <button type="button" onClick={() => setMode('code')} className="text-steel underline hover:text-ink">
              {t('auth.emailCode')}
            </button>
          </div>
          {error ? <p role="alert" className="rounded-xl border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            {t('nav.login')} <ArrowRight className="size-4 rtl:rotate-180" />
          </Button>
        </form>
      ) : (
        <div className="space-y-4">
          {codeInfo ? (
            <form onSubmit={verifyCode} className="space-y-4">
              <p role="status" className="rounded-xl border border-moss/30 bg-moss/5 p-3 text-[13px] text-moss">{codeInfo.message}</p>
              {codeInfo.devCode ? (
                <p className="font-mono text-[13px]">
                  {t('auth.codeDev')} <bdi>{codeInfo.devCode}</bdi>
                </p>
              ) : null}
              <Field label={t('auth.codeField')} htmlFor="signin-code">
                <Input
                  id="signin-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                  className="font-mono tracking-[0.3em]"
                />
              </Field>
              {error ? <p role="alert" className="rounded-xl border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
              <Button type="submit" size="lg" className="w-full" loading={loading} disabled={code.length !== 6}>
                {t('auth.codeVerify')} <ArrowRight className="size-4 rtl:rotate-180" />
              </Button>
            </form>
          ) : (
            <form onSubmit={requestCode} className="space-y-4">
              <p className="text-[13px] leading-relaxed text-steel">{t('auth.codeLead')}</p>
              <Field label={t('common.email')} htmlFor="code-email">
                <Input id="code-email" type="email" autoComplete="email" required value={codeEmail} onChange={(event) => setCodeEmail(event.target.value)} />
              </Field>
              {error ? <p role="alert" className="rounded-xl border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
              <Button type="submit" size="lg" className="w-full" loading={loading}>
                <Mail className="size-4" /> {t('auth.codeSend')}
              </Button>
            </form>
          )}
          <button type="button" onClick={() => { setMode('password'); setError('') }} className="text-[12px] text-steel underline hover:text-ink">
            {t('auth.usePassword')}
          </button>
        </div>
      )}

      {mode === 'password' ? (
        <div className="mt-6">
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-faint">
            <span className="h-px flex-1 bg-line" /> {t('auth.or')} <span className="h-px flex-1 bg-line" />
          </div>
          <button type="button" onClick={startGoogle} className={buttonClass('outline', 'lg', 'mt-4 w-full')}>
            <GoogleMark /> {t('auth.google')}
          </button>
        </div>
      ) : null}

      {DEMO_MODE ? (
        <div className="mt-8 rounded-2xl border border-line bg-paper p-5">
          <p className="label">Quick demo access</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { role: 'Athlete', email: 'athlete@sthenos.dz', pass: 'Athlete2026', target: '/dashboard' },
              { role: 'Coach', email: 'coach@sthenos.dz', pass: 'Coach2026', target: '/coach' },
              { role: 'Admin', email: 'admin@sthenos.dz', pass: 'SthenosAdmin2026', target: '/admin' },
            ].map((demo) => (
              <button
                key={demo.role}
                type="button"
                disabled={loading}
                onClick={() => void quickLogin(demo.email, demo.pass, demo.target)}
                className="min-h-[44px] rounded-full border border-line bg-bone px-3 text-[12px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bone"
              >
                {demo.role}
              </button>
            ))}
          </div>
          <dl className="mt-4 space-y-1 border-t border-line pt-3 text-[11.5px] text-steel">
            <div className="flex justify-between gap-3">
              <dt>Athlete</dt>
              <dd className="font-mono">athlete@sthenos.dz / Athlete2026</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Coach</dt>
              <dd className="font-mono">coach@sthenos.dz / Coach2026</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Admin</dt>
              <dd className="font-mono">admin@sthenos.dz / SthenosAdmin2026</dd>
            </div>
          </dl>
        </div>
      ) : null}
    </AuthShell>
  )
}

export function Signup() {
  const { t } = useI18n()
  const { signup } = useAuth()
  const navigate = useNavigate()
  const next = useNext()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [verification, setVerification] = useState<SignupVerification | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useSeo({ title: t('auth.signupTitle'), description: 'Create a free STHENOS account and start a free program today.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const result = await signup(form.name, form.email, form.password)
      setVerification(result.verification ?? {})
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create the account.')
    } finally {
      setLoading(false)
    }
  }

  if (verification) {
    return (
      <AuthShell
        title={t('auth.verifyTitle')}
        subtitle={t('auth.verifyLead')}
        footer={
          <button type="button" onClick={() => navigate(next, { replace: true })} className="font-medium text-ink underline">
            {t('common.continueProgram')} · {t('nav.dashboard')}
          </button>
        }
      >
        <VerifyEmail initialMessage={verification.message} initialDevCode={verification.devCode} onDone={() => navigate(next, { replace: true })} />
      </AuthShell>
    )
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
        {error ? <p role="alert" className="rounded-xl border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {t('nav.signup')} <ArrowRight className="size-4 rtl:rotate-180" />
        </Button>
        <p className="text-[11px] leading-relaxed text-faint">
          By creating an account you accept the training disclaimer: STHENOS programs are not medical advice. Stop a movement if it hurts.
        </p>
      </form>
      <div className="mt-6">
        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-faint">
          <span className="h-px flex-1 bg-line" /> {t('auth.or')} <span className="h-px flex-1 bg-line" />
        </div>
        <a href={googleStartUrl(next)} className={buttonClass('outline', 'lg', 'mt-4 w-full')}>
          <GoogleMark /> {t('auth.google')}
        </a>
      </div>
    </AuthShell>
  )
}

export function ForgotPassword() {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [result, setResult] = useState<{ message: string; resetPath?: string; email_configured?: boolean } | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useSeo({ title: t('auth.forgotTitle'), description: 'Reset your STHENOS password.' })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api<{ message: string; resetPath?: string; email_configured?: boolean }>('/auth/forgot', { method: 'POST', body: { email } })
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
        <div className="space-y-3 rounded-2xl border border-line bg-paper p-5 text-[13px]">
          <p className="flex items-center gap-2 font-medium">
            <Check className="size-4 text-moss" /> {t('auth.resetSent')}
          </p>
          <p className="text-steel">{result.message}</p>
          {DEMO_MODE && result.resetPath ? (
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
          {error ? <p role="alert" className="rounded-xl border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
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
        <div className="rounded-xl border border-ember/30 bg-ember/5 p-4 text-[13px] text-ember">
          This link has no token.{' '}
          <Link to="/forgot-password" className="underline">
            Request a new one.
          </Link>
        </div>
      ) : done ? (
        <div className="flex items-center gap-2 rounded-xl border border-moss/30 bg-moss/5 p-4 text-[13px] text-moss">
          <Check className="size-4" /> Password changed. Redirecting to log in.
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('common.password')} htmlFor="password" hint={t('auth.passwordHint')}>
            <Input id="password" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
          </Field>
          {error ? <p role="alert" className="rounded-xl border border-ember/30 bg-ember/5 p-3 text-[13px] text-ember">{error}</p> : null}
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
