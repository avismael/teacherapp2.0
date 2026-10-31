import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, setCsrfToken, setUnauthorizedHandler } from '@/lib/api'
import type { SessionResponse, SessionUser } from '@/types'

type AuthState = {
  status: 'loading' | 'anonymous' | 'authenticated'
  user: SessionUser | null
  notice: string | null
}

type AuthContextValue = AuthState & {
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
  clearNotice: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', user: null, notice: null })

  const refresh = useCallback(async () => {
    try {
      const session = await api.get<SessionResponse>('auth/session/')
      setCsrfToken(session.csrfToken)
      setState({
        status: session.authenticated ? 'authenticated' : 'anonymous',
        user: session.user,
        notice: null,
      })
    } catch {
      setState({
        status: 'anonymous',
        user: null,
        notice: 'No pudimos consultar la sesión. Comprueba la conexión y vuelve a intentarlo.',
      })
    }
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setState({
        status: 'anonymous',
        user: null,
        notice: 'Tu sesión terminó por inactividad. Vuelve a iniciar sesión.',
      })
    })
    void refresh()
    return () => setUnauthorizedHandler(null)
  }, [refresh])

  const login = useCallback(async (username: string, password: string) => {
    const session = await api.post<SessionResponse>('auth/login/', { username, password })
    setCsrfToken(session.csrfToken)
    setState({ status: 'authenticated', user: session.user, notice: null })
  }, [])

  const logout = useCallback(async () => {
    try {
      const session = await api.post<SessionResponse>('auth/logout/', {})
      setCsrfToken(session.csrfToken)
    } finally {
      setState({ status: 'anonymous', user: null, notice: null })
    }
  }, [])

  const clearNotice = useCallback(() => setState(current => ({ ...current, notice: null })), [])

  const value = useMemo(
    () => ({ ...state, login, logout, refresh, clearNotice }),
    [state, login, logout, refresh, clearNotice],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
