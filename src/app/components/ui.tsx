import { AlertTriangle, ChevronDown, Loader2, Star } from 'lucide-react'
import { cloneElement, isValidElement, useMemo, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Link } from 'react-router'
import { cx } from '../lib/cx'

/* ---------------------------------- buttons --------------------------------- */

type Variant = 'primary' | 'ember' | 'outline' | 'ghost' | 'paper' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-bone border-ink hover:bg-ink-2',
  ember: 'bg-ember text-white border-ember hover:bg-ember-2',
  outline: 'bg-transparent text-ink border-line-2 hover:border-ink hover:bg-paper',
  ghost: 'bg-transparent text-ink border-transparent hover:bg-bone-2',
  paper: 'bg-bone text-ink border-bone hover:bg-paper',
  danger: 'bg-transparent text-ember border-ember/40 hover:bg-ember/10',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-11 px-5 text-[14px]',
  lg: 'h-13 px-7 text-[15px]',
}

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return cx(
    'inline-flex select-none items-center justify-center gap-2 rounded-xs border font-medium tracking-[-0.01em] transition-[background-color,border-color,color,transform] duration-[var(--dur-2)] ease-[var(--ease-out)] active:translate-y-px disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-45',
    variants[variant],
    sizes[size],
    extra,
  )
}

export function Button({ variant = 'primary', size = 'md', className, loading, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button className={buttonClass(variant, size, className)} disabled={props.disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading ? <Loader2 className="size-4 animate-spin" /> : null}
      {children}
    </button>
  )
}

export function LinkButton({ to, variant = 'primary', size = 'md', className, children }: { to: string; variant?: Variant; size?: Size; className?: string; children: ReactNode }) {
  return (
    <Link to={to} className={buttonClass(variant, size, className)}>
      {children}
    </Link>
  )
}

/* ---------------------------------- badges ---------------------------------- */

const tones: Record<string, string> = {
  neutral: 'border-line-2 text-steel',
  ink: 'border-ink bg-ink text-bone',
  free: 'border-moss/30 bg-moss/10 text-moss',
  premium: 'border-ember/30 bg-ember/10 text-ember',
  beginner: 'border-line-2 text-steel',
  intermediate: 'border-sand bg-sand/20 text-clay',
  advanced: 'border-ink/25 bg-ink/5 text-ink',
  pending: 'border-amber/35 bg-amber/10 text-amber-ink',
  paid: 'border-moss/30 bg-moss/10 text-moss',
  rejected: 'border-ember/30 bg-ember/10 text-ember',
  verified: 'border-moss/30 bg-moss/10 text-moss',
  pro: 'border-ember bg-ember text-white',
  founding: 'border-amber/50 bg-[#f6eed9] text-amber-ink',
  category: 'border-line-2 bg-bone-2 text-steel',
}

export function Badge({ children, tone = 'neutral', className, solid }: { children: ReactNode; tone?: keyof typeof tones | string; className?: string; solid?: boolean }) {
  return (
    <span
      className={cx('inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]', tones[tone] ?? tones.neutral, className)}
      style={solid && tone !== 'pro' ? { backgroundColor: 'var(--color-paper)', borderColor: 'var(--color-line-2)' } : undefined}
    >
      {children}
    </span>
  )
}

export function DifficultyBadge({ level, solid }: { level: string; solid?: boolean }) {
  const tone = level === 'Beginner' ? 'beginner' : level === 'Intermediate' ? 'intermediate' : 'advanced'
  return <Badge tone={tone} solid={solid}>{level}</Badge>
}

/* ---------------------------------- layout ---------------------------------- */

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10', className)}>{children}</div>
}

export function SectionHead({ eyebrow, title, note, action }: { eyebrow?: string; title: string; note?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
      <div>
        {eyebrow ? <p className="label mb-3">{eyebrow}</p> : null}
        <h2 className="font-display text-balance text-[clamp(30px,4vw,44px)]">{title}</h2>
        {note ? <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-steel">{note}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function PageHead({ eyebrow, title, lead, children, dark = false }: { eyebrow: string; title: string; lead?: string; children?: ReactNode; dark?: boolean }) {
  return (
    <header className={cx('border-b pb-10 pt-28 sm:pb-14 sm:pt-36', dark ? 'border-midnight-line bg-midnight text-bone' : 'border-line bg-bone')}>
      <Container>
        <p className={cx('label', dark && 'text-bone/50')}>{eyebrow}</p>
        <div className="mt-5 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-balance max-w-3xl text-[clamp(40px,6.4vw,76px)]">{title}</h1>
            {lead ? <p className={cx('mt-5 max-w-2xl text-pretty text-[15px] leading-relaxed sm:text-[17px]', dark ? 'text-bone/60' : 'text-steel')}>{lead}</p> : null}
          </div>
          {children ? <div className="shrink-0">{children}</div> : null}
        </div>
      </Container>
    </header>
  )
}

/* --------------------------------- feedback --------------------------------- */

export function Loader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-16 text-steel" role="status" aria-live="polite">
      <Loader2 className="size-4 animate-spin" />
      <span className="label">{label}</span>
    </div>
  )
}

export function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="border border-line bg-paper">
          <div className="aspect-[4/3] animate-pulse bg-bone-2" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 animate-pulse bg-bone-2" />
            <div className="h-5 w-3/4 animate-pulse bg-bone-2" />
            <div className="h-3 w-full animate-pulse bg-bone-2" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ErrorPanel({ message, onRetry, retryLabel = 'Try again' }: { message: string; onRetry?: () => void; retryLabel?: string }) {
  return (
    <div className="flex flex-col items-start gap-4 border border-line bg-paper p-6">
      <div className="flex items-center gap-2 text-ember" role="alert">
        <AlertTriangle className="size-4" />
        <span className="label text-ember">Error</span>
      </div>
      <p className="max-w-lg text-[15px] text-steel">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  )
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="grid-lines-dark flex flex-col items-start gap-4 border border-line bg-paper p-8 sm:p-12">
      <p className="label">STHENOS</p>
      <h3 className="font-display text-2xl sm:text-3xl">{title}</h3>
      {body ? <p className="max-w-md text-[14px] leading-relaxed text-steel">{body}</p> : null}
      {action}
    </div>
  )
}

/* ---------------------------------- inputs ---------------------------------- */

const fieldBase =
  'w-full rounded-xs border border-line bg-paper px-3.5 py-2.5 text-[15px] transition-colors duration-[var(--dur-2)] placeholder:text-faint hover:border-line-2 focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ember disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-ember'

export function Field({ label, hint, error, htmlFor, children, className }: { label?: string; hint?: string; error?: string; htmlFor?: string; children: ReactNode; className?: string }) {
  const noteId = htmlFor ? `${htmlFor}-note` : undefined
  const child = error && isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, { 'aria-invalid': true, 'aria-describedby': noteId })
    : children
  return (
    <div className={cx('space-y-1.5', className)}>
      {label ? (
        <label htmlFor={htmlFor} className="label block">
          {label}
        </label>
      ) : null}
      {child}
      {error ? (
        <p className="text-[12px] text-ember" id={noteId} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[12px] text-faint">{hint}</p>
      ) : null}
    </div>
  )
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input dir="auto" className={cx(fieldBase, className)} {...props} />
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea dir="auto" className={cx(fieldBase, 'min-h-28 resize-y', className)} {...props} />
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cx(fieldBase, 'cursor-pointer appearance-none pe-9', className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-steel" aria-hidden />
    </div>
  )
}

/* ----------------------------------- stars ---------------------------------- */

export function Stars({ value, size = 14, onRate }: { value: number; size?: number; onRate?: (rating: number) => void }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  if (!onRate) {
    return (
      <div className="flex items-center gap-0.5 text-ember" role="img" aria-label={`${value} / 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} style={{ width: size, height: size }} className={star <= shown ? 'fill-ember' : 'fill-none text-line-2'} aria-hidden />
        ))}
      </div>
    )
  }
  return (
    <div className="flex items-center gap-0.5" role="group" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onRate(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="cursor-pointer p-1 text-ember"
          aria-pressed={star <= value}
          aria-label={`${star} / 5`}
        >
          <Star style={{ width: size, height: size }} className={star <= shown ? 'fill-ember' : 'fill-none text-line-2'} />
        </button>
      ))}
    </div>
  )
}

/* ---------------------------------- covers ---------------------------------- */

function hash(seed: string) {
  let value = 0
  for (let i = 0; i < seed.length; i += 1) value = (value * 31 + seed.charCodeAt(i)) % 100_000
  return value
}

const palettes = [
  { bg: '#151510', line: '#4a463a', accent: '#d4552b', text: '#f3f0e8' },
  { bg: '#20241d', line: '#4a5244', accent: '#d9b99a', text: '#f3f0e8' },
  { bg: '#e3ddcf', line: '#b6ad9b', accent: '#bf461f', text: '#12120f' },
  { bg: '#bf461f', line: '#d97b57', accent: '#f3f0e8', text: '#fbf9f4' },
]

export function CoverArt({ seed, label, index = '', className }: { seed: string; label?: string; index?: string; className?: string }) {
  const data = useMemo(() => {
    const value = hash(seed)
    const palette = palettes[value % palettes.length]
    const variant = value % 3
    return { palette, variant, rotate: (value % 40) - 20 }
  }, [seed])
  const { palette, variant, rotate } = data
  return (
    <div className={cx('relative overflow-hidden', className)} style={{ backgroundColor: palette.bg }} aria-hidden>
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <g stroke={palette.line} strokeWidth="1" fill="none">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={-40 + i * 60} y1="0" x2={-140 + i * 60} y2="300" />
          ))}
        </g>
        <g transform={`rotate(${rotate} 300 150)`}>
          <circle cx="310" cy="140" r={variant === 0 ? 92 : 70} stroke={palette.accent} strokeWidth="1.5" fill="none" />
          <circle cx="310" cy="140" r={variant === 0 ? 62 : 110} stroke={palette.line} strokeWidth="1" fill="none" strokeDasharray="2 6" />
          <line x1="310" y1="20" x2="310" y2="260" stroke={palette.line} strokeWidth="1" />
        </g>
      </svg>
      {label ? (
        <span className="absolute bottom-3 start-4 font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: palette.text, opacity: 0.85 }}>
          STHENOS / {String(label).slice(0, 18)}
        </span>
      ) : null}
      {index ? (
        <span className="absolute bottom-3 end-4 font-mono text-[10px]" style={{ color: palette.accent }}>
          {index}
        </span>
      ) : null}
    </div>
  )
}

export function CoverImage({ src, alt, seed, label, index, className, imgClassName }: { src?: string; alt: string; seed: string; label?: string; index?: string; className?: string; imgClassName?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <CoverArt seed={seed} label={label} index={index} className={className} />
  return (
    <div className={cx('relative overflow-hidden bg-bone-2', className)}>
      <img
        src={src}
        alt={alt}
        width={800}
        height={600}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={cx('h-full w-full object-cover transition-transform duration-[var(--dur-3)] ease-[var(--ease-out)] group-hover:scale-[1.02]', imgClassName)}
      />
    </div>
  )
}

export function Avatar({ name, src, size = 40 }: { name: string; src?: string; size?: number }) {
  const [failed, setFailed] = useState(false)
  const letters = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
  if (src && !failed) {
    return <img src={src} alt={name} width={size} height={size} loading="lazy" onError={() => setFailed(true)} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  }
  return (
    <span className="inline-grid shrink-0 place-items-center rounded-full bg-ink font-medium text-bone" style={{ width: size, height: size, fontSize: size * 0.34 }} aria-hidden>
      {letters}
    </span>
  )
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="animate-rise">
      <p className="font-display text-[clamp(28px,4vw,40px)] tabular-nums">{value}</p>
      <p className="label mt-1">{label}</p>
    </div>
  )
}
