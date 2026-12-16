import { AlertTriangle, ChevronDown, Loader2, Star } from 'lucide-react'
import {
  cloneElement,
  isValidElement,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { Link } from 'react-router'
import { cx } from '../lib/cx'

/* ---------------------------------- buttons --------------------------------- */
type Variant = 'primary' | 'ember' | 'outline' | 'ghost' | 'glass' | 'paper' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-bone border-ink hover:bg-ember hover:border-ember',
  ember: 'bg-ember text-white border-ember hover:bg-ember-2 hover:border-ember-2',
  outline: 'bg-transparent text-ink border-line-2 hover:border-ink hover:bg-paper',
  ghost: 'bg-transparent text-ink border-transparent hover:bg-bone-2',
  glass: 'bg-white/10 text-bone border-white/25 hover:border-white/50 hover:bg-white/20',
  paper: 'bg-bone text-ink border-bone hover:bg-paper',
  danger: 'bg-transparent text-ember border-ember/40 hover:bg-ember/10',
}

const sizes: Record<Size, string> = {
  sm: 'min-h-11 sm:min-h-0 sm:h-9 px-4 text-[13px]',
  md: 'min-h-11 px-5 text-[14px]',
  lg: 'min-h-12 px-7 text-[14.5px]',
}

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return cx(
    'inline-flex select-none items-center justify-center gap-2 rounded-full border font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 transition-[background-color,border-color,color,transform] duration-[var(--dur-2)] ease-[var(--ease-out)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45',
    variants[variant],
    sizes[size],
    extra,
  )
}

export function Button({
  variant = 'primary',
  size: sizeProp = 'md',
  className,
  loading,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button
      className={buttonClass(variant, sizeProp, className)}
      disabled={props.disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : null}
      {children}
    </button>
  )
}

export function LinkButton({
  to,
  variant = 'primary',
  size = 'md',
  className,
  children,
}: {
  to: string
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}) {
  return (
    <Link to={to} className={buttonClass(variant, size, className)}>
      {children}
    </Link>
  )
}

/* ---------------------------------- badges ---------------------------------- */
// Clean unboxed editorial indicators (only actionable or explicit status indicators use tonal borders)
const tones: Record<string, string> = {
  neutral: 'text-steel border-transparent',
  ink: 'border-ink bg-ink text-bone px-2 py-0.5 rounded-sm',
  free: 'text-moss border-moss/25 bg-moss/10 px-2 py-0.5 rounded-sm',
  premium: 'text-ember border-ember/25 bg-ember/10 px-2 py-0.5 rounded-sm',
  beginner: 'text-steel border-line-2 px-2 py-0.5 rounded-sm',
  intermediate: 'text-clay border-sand bg-sand/20 px-2 py-0.5 rounded-sm',
  advanced: 'text-ink border-ink/25 bg-ink/5 px-2 py-0.5 rounded-sm',
  pending: 'text-amber-ink border-amber/35 bg-amber/10 px-2 py-0.5 rounded-sm',
  paid: 'text-moss border-moss/30 bg-moss/10 px-2 py-0.5 rounded-sm',
  rejected: 'text-ember border-ember/30 bg-ember/10 px-2 py-0.5 rounded-sm',
  verified: 'text-moss border-moss/30 bg-moss/10 px-2 py-0.5 rounded-sm',
  pro: 'border-ember bg-ember text-white px-2 py-0.5 rounded-sm',
  founding: 'border-amber/50 bg-[#f6eed9] text-amber-ink px-2 py-0.5 rounded-sm',
  category: 'text-steel border-line bg-bone-2 px-2 py-0.5 rounded-sm',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
  solid,
}: {
  children: ReactNode
  tone?: keyof typeof tones | string
  className?: string
  solid?: boolean
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 border text-[10.5px] font-semibold tracking-[0.06em]',
        tones[tone] ?? tones.neutral,
        className,
      )}
      style={
        solid && tone !== 'pro'
          ? { backgroundColor: 'var(--color-paper)', borderColor: 'var(--color-line-2)' }
          : undefined
      }
    >
      {children}
    </span>
  )
}

export function DifficultyBadge({ level, solid }: { level: string; solid?: boolean }) {
  const tone = level === 'Beginner' ? 'beginner' : level === 'Intermediate' ? 'intermediate' : 'advanced'
  return (
    <Badge tone={tone} solid={solid}>
      {level}
    </Badge>
  )
}

/* ---------------------------------- layout ---------------------------------- */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10', className)}>{children}</div>
}

export function SectionHead({
  eyebrow,
  title,
  note,
  action,
}: {
  eyebrow?: string
  title: string
  note?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
      <div>
        {eyebrow ? <p className="label mb-3">{eyebrow}</p> : null}
        <h2 className="font-display text-balance text-[clamp(32px,4.4vw,52px)] leading-[0.96]">{title}</h2>
        {note ? <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-steel">{note}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function PageHead({
  eyebrow,
  title,
  lead,
  children,
  dark = false,
}: {
  eyebrow: string
  title: string
  lead?: string
  children?: ReactNode
  dark?: boolean
}) {
  return (
    <header
      className={cx(
        'relative overflow-hidden border-b pb-12 pt-24 sm:pb-16 sm:pt-32',
        dark ? 'border-midnight-line bg-midnight text-bone' : 'border-line bg-bone',
      )}
    >
      {dark ? <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden /> : null}
      <Container className="relative">
        <p className={cx('label', dark && 'text-bone/55')}>{eyebrow}</p>
        <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <h1 className="font-display text-balance text-[clamp(40px,6vw,76px)] leading-[0.92]">
              {title}
            </h1>
            {lead ? (
              <p className={cx('mt-4 max-w-2xl text-[15.5px] leading-relaxed', dark ? 'text-bone/70' : 'text-steel')}>
                {lead}
              </p>
            ) : null}
          </div>
          {children}
        </div>
      </Container>
    </header>
  )
}

/* ---------------------------------- feedback -------------------------------- */
export function Loader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-12 text-[14px] text-steel" role="status">
      <Loader2 className="size-4 animate-spin text-ember" />
      <span>{label}</span>
    </div>
  )
}

export function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="h-72 animate-pulse rounded-2xl border border-line bg-paper p-5">
          <div className="h-36 w-full rounded-xl bg-bone-2" />
          <div className="mt-4 h-4 w-2/3 rounded bg-bone-2" />
          <div className="mt-2 h-3 w-1/2 rounded bg-bone-2" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse rounded-2xl border border-line bg-paper p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="h-3.5 w-24 rounded bg-bone-2" />
            <div className="h-5 w-16 rounded-sm bg-bone-2" />
          </div>
          <div className="mt-3 h-5 w-1/2 rounded bg-bone-2" />
          <div className="mt-2 h-3 w-1/3 rounded bg-bone-2" />
        </div>
      ))}
    </div>
  )
}

export function RouteSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-5 pb-20 pt-28 sm:px-8 lg:px-10" role="status" aria-label="Loading page">
      <div className="h-3 w-24 animate-pulse rounded bg-bone-2" />
      <div className="mt-4 h-12 w-2/3 max-w-md animate-pulse rounded bg-bone-2" />
      <div className="mt-4 h-4 w-full max-w-lg animate-pulse rounded bg-bone-2" />
      <div className="mt-10">
        <SkeletonCards count={3} />
      </div>
    </div>
  )
}

export function ErrorPanel({
  message,
  onRetry,
  retryLabel = 'Try again',
}: {
  message: string
  onRetry?: () => void
  retryLabel?: string
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border border-line bg-paper p-6">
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

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string
  body?: string
  action?: ReactNode
}) {
  return (
    <div className="grid-lines-dark flex flex-col items-start gap-4 rounded-xl border border-line bg-paper p-8 sm:p-12">
      <p className="label">STHENOS</p>
      <h3 className="font-display text-2xl sm:text-3xl">{title}</h3>
      {body ? <p className="max-w-md text-[14px] leading-relaxed text-steel">{body}</p> : null}
      {action}
    </div>
  )
}

/* ---------------------------------- inputs ---------------------------------- */
const fieldBase =
  'min-h-11 w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-[16px] sm:text-[14.5px] transition-colors duration-[var(--dur-2)] placeholder:text-faint hover:border-line-2 focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ember disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-ember'

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label?: string
  hint?: string
  error?: string
  htmlFor?: string
  children: ReactNode
  className?: string
}) {
  const noteId = htmlFor ? `${htmlFor}-note` : undefined
  const child =
    error && isValidElement(children)
      ? cloneElement(children as ReactElement<Record<string, unknown>>, {
          'aria-invalid': true,
          'aria-describedby': noteId,
        })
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
export function Stars({
  value,
  size = 14,
  onRate,
}: {
  value: number
  size?: number
  onRate?: (rating: number) => void
}) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  if (!onRate) {
    return (
      <div className="flex items-center gap-0.5 text-ember" role="img" aria-label={`${value} / 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            style={{ width: size, height: size }}
            className={star <= shown ? 'fill-ember' : 'fill-none text-line-2'}
            aria-hidden
          />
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

export function CoverArt({
  seed,
  label,
  index = '',
  className,
}: {
  seed: string
  label?: string
  index?: string
  className?: string
}) {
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
        <span
          className="absolute bottom-3 start-4 font-mono text-[9px] uppercase tracking-[0.18em]"
          style={{ color: palette.text, opacity: 0.85 }}
        >
          STHENOS · {String(label).slice(0, 18)}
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

export function CoverImage({
  src,
  alt,
  seed,
  label,
  index,
  className,
  imgClassName,
}: {
  src?: string
  alt: string
  seed: string
  label?: string
  index?: string
  className?: string
  imgClassName?: string
}) {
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
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cx(
          'h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.03]',
          imgClassName,
        )}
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
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full bg-ink font-medium text-bone"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      aria-hidden
    >
      {letters}
    </span>
  )
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="animate-rise">
      <p className="font-display text-[clamp(30px,4vw,44px)] tabular-nums leading-none">{value}</p>
      <p className="label mt-1.5">{label}</p>
    </div>
  )
}
