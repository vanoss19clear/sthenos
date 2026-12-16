import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import type { AuthUser, Role } from '../../shared/types'
import { api } from './api'
import { useI18n } from './i18n'

export type SignupVerification = { message?: string; devCode?: string; email_configured?: boolean }

type AuthValue = {
  user: AuthUser | null
  loading: boolean
  refresh: () => Promise<void>
  login: (email: string, password: string) => Promise<AuthUser>
  signup: (name: string, email: string, password: string) => Promise<{ user: AuthUser; verification?: SignupVerification }>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const data = await api<{ user: AuthUser | null }>('/auth/me')
      setUser(data.user)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const login = useCallback(async (email: string, password: string) => {
    const data = await api<{ user: AuthUser }>('/auth/login', { method: 'POST', body: { email, password } })
    setUser(data.user)
    return data.user
  }, [])

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const data = await api<{ user: AuthUser; verification?: SignupVerification }>('/auth/signup', { method: 'POST', body: { name, email, password } })
    setUser(data.user)
    return data
  }, [])

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => null)
    try { localStorage.removeItem('sthenos_token') } catch { /* ignore */ }
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, refresh, login, signup, logout }), [user, loading, refresh, login, signup, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

export function RequireAuth({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  const { t } = useI18n()
  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8">
        <div className="h-4 w-40 animate-pulse bg-bone-2" />
        <div className="mt-6 h-24 w-full max-w-2xl animate-pulse bg-bone-2" />
      </div>
    )
  }
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  if (roles && !roles.includes(user.role) && !(roles.includes('coach') && user.coach_status === 'pending')) {
    return (
      <div className="mx-auto max-w-[720px] px-5 py-24 sm:px-8">
        <p className="label">{t('error.title')}</p>
        <h1 className="font-display mt-4 text-4xl">{t('error.notFound')}</h1>
        <p className="mt-4 text-steel">{t('error.loginRequired')}</p>
      </div>
    )
  }
  return <>{children}</>
}
