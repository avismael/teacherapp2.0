import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { GraduationCap, LoaderCircle, LogIn, ShieldCheck } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'

export function LoginPage() {
  const { login, notice, clearNotice } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const usernameId = useId()
  const passwordId = useId()
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (error) errorRef.current?.focus()
  }, [error])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearNotice()
    setError(null)
    if (!username.trim() || !password) {
      setError('Ingresa tu usuario y contraseña para continuar.')
      return
    }
    setPending(true)
    try {
      await login(username.trim(), password)
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        setError('Usuario o contraseña incorrectos, o la cuenta está inactiva.')
      } else if (cause instanceof ApiError) {
        setError(cause.message)
      } else {
        setError('No pudimos iniciar sesión. Inténtalo de nuevo.')
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="auth-page">
      <a className="skip-link" href="#acceso">Saltar al formulario</a>
      <section className="auth-shell" aria-labelledby="login-heading">
        <div className="auth-brand">
          <span className="brand-symbol"><GraduationCap aria-hidden="true" size={28} /></span>
          <div>
            <span className="brand-name">TeacherApp</span>
            <span className="brand-caption">Espacio institucional docente</span>
          </div>
        </div>

        <div className="auth-intro">
          <Badge variant="development">Etapa E1 · Acceso institucional</Badge>
          <h1 id="login-heading">Entra a tu espacio docente</h1>
          <p>Consulta tus grupos y la nómina de estudiantes. El acceso se asigna desde coordinación o Registro académico.</p>
        </div>

        <div className="auth-card" id="acceso">
          {notice && (
            <Alert variant="info" className="alert-form">
              {notice}
            </Alert>
          )}
          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor={usernameId}>Usuario</label>
              <input
                id={usernameId}
                name="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={event => setUsername(event.target.value)}
                disabled={pending}
                required
              />
            </div>
            <div className="field">
              <label htmlFor={passwordId}>Contraseña</label>
              <input
                id={passwordId}
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                disabled={pending}
                required
              />
            </div>
            {error && (
              <Alert ref={errorRef} variant="danger" className="alert-form" tabIndex={-1}>
                {error}
              </Alert>
            )}
            <Button type="submit" className="auth-submit" disabled={pending}>
              {pending ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <LogIn aria-hidden="true" />}
              {pending ? 'Ingresando…' : 'Ingresar'}
            </Button>
          </form>
          <p className="auth-help">
            <ShieldCheck aria-hidden="true" size={16} />
            Si no tienes cuenta o tu contraseña no funciona, comunícate con coordinación. No compartas tu contraseña.
          </p>
        </div>
      </section>
      <footer className="auth-footer">
        <span>TeacherApp <span aria-hidden="true">/</span> Bachillerato · El Salvador</span>
        <span>Datos sintéticos en esta etapa de desarrollo.</span>
      </footer>
    </main>
  )
}
