export class ApiError extends Error {
  status: number
  code?: string
  constructor(message: string, status: number, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function isNativeApp() {
  if (typeof window === 'undefined') return false
  const cap = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
  if (cap?.isNativePlatform?.()) return true
  if ((window as { __STHENOS_NATIVE__?: boolean }).__STHENOS_NATIVE__) return true
  return /STHENOS-Native/i.test(navigator.userAgent || '')
}

type Options = {
  method?: string
  body?: unknown
}

async function runDemo<T>(path: string, method: string, body?: unknown): Promise<T> {
  if (!import.meta.env.DEV) {
    throw new ApiError('Something went wrong. Try again.', 0)
  }
  const { demoApi, DemoApiError } = await import('./demoApi')
  try {
    return await demoApi<T>(path, method, body)
  } catch (err) {
    if (err instanceof DemoApiError) {
      throw new ApiError(err.message, err.status, err.code)
    }
    throw err
  }
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const method = options.method ?? 'GET'
  try {
    const apiBase = isNativeApp() ? 'https://sthenos.sthenos.workers.dev' : ''
    const headers: Record<string, string> = {}
    if (options.body) headers['Content-Type'] = 'application/json'
    if (isNativeApp()) {
      const token = localStorage.getItem('sthenos_token')
      if (token) headers.Authorization = `Bearer ${token}`
    }
    const response = await fetch(`${apiBase}/api${path}`, {
      method,
      credentials: 'include',
      headers: Object.keys(headers).length > 0 ? headers : undefined,
      body: options.body ? JSON.stringify(options.body) : undefined,
    })

    const contentType = response.headers.get('content-type') ?? ''
    const text = await response.text()

    const isStandaloneHtmlFallback =
      import.meta.env.DEV &&
      !contentType.includes('application/json') &&
      (response.status === 404 || text.trim().startsWith('<!doctype') || text.trim().startsWith('<html'))

    if (isStandaloneHtmlFallback) {
      return await runDemo<T>(path, method, options.body)
    }

    let data: unknown = null
    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        data = null
      }
    }

    if (!response.ok) {
      const message = (data as { error?: string } | null)?.error ?? 'Something went wrong. Try again.'
      throw new ApiError(message, response.status, (data as { code?: string } | null)?.code)
    }
    return data as T
  } catch (cause) {
    if (cause instanceof ApiError) throw cause
    return await runDemo<T>(path, method, options.body)
  }
}

export function formatDzd(amount: number, locale = 'en') {
  if (amount === 0) return locale === 'ar' ? 'مجاني' : locale === 'fr' ? 'Gratuit' : 'Free'
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-US').format(amount)
  return locale === 'ar' ? `${formatted} دج` : `DZD ${formatted}`
}

export function formatDate(input: string, locale = 'en', withTime = false) {
  const date = new Date(input)
  if (Number.isNaN(date.getTime())) return input
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date)
}

export function relativeDays(input: string) {
  const date = new Date(input)
  const diff = Math.round((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24))
  if (diff <= 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 30) return `${diff}d ago`
  return formatDate(input)
}
