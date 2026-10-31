import { useEffect, useRef, useState } from 'react'
import { CircleCheck, CircleHelp, LoaderCircle, RefreshCw, Server, Unplug } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

type HealthState =
  | { kind: 'loading' }
  | { kind: 'success'; version: string }
  | { kind: 'error'; message: string }
  | { kind: 'cancelled' }

function isHealth(value: unknown): value is { status: 'ok'; service: 'teacherapp-api'; version: string } {
  if (!value || typeof value !== 'object') return false
  const data = value as Record<string, unknown>
  return data.status === 'ok' && data.service === 'teacherapp-api' && typeof data.version === 'string' && data.version.trim().length > 0
}

export function HealthPanel() {
  const [state, setState] = useState<HealthState>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const request = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    request.current = controller
    let timedOut = false
    const timeout = window.setTimeout(() => {
      timedOut = true
      controller.abort()
    }, 10000)
    controller.signal.addEventListener('abort', () => window.clearTimeout(timeout), { once: true })

    async function checkHealth() {
      setState({ kind: 'loading' })
      try {
        const response = await fetch('/api/health/', { signal: controller.signal, headers: { Accept: 'application/json' }, cache: 'no-store' })
        if (!response.ok) throw new Error('http')
        const data: unknown = await response.json()
        if (!isHealth(data)) throw new Error('payload')
        if (!controller.signal.aborted) setState({ kind: 'success', version: data.version })
      } catch {
        if (timedOut) {
          setState({ kind: 'error', message: 'El servicio tardó demasiado en responder. Vuelve a comprobar la conexión.' })
        } else if (!controller.signal.aborted) {
          setState({ kind: 'error', message: 'No pudimos confirmar la conexión con el servicio. Comprueba que esté disponible e inténtalo de nuevo.' })
        }
      } finally {
        window.clearTimeout(timeout)
      }
    }

    void checkHealth()
    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [attempt])

  const loading = state.kind === 'loading'
  const Icon = loading ? LoaderCircle : state.kind === 'success' ? CircleCheck : state.kind === 'error' ? Unplug : CircleHelp
  const title = loading ? 'Comprobando conexión' : state.kind === 'success' ? 'Servicio conectado' : state.kind === 'error' ? 'Conexión no disponible' : 'Comprobación cancelada'

  return (
    <section className="health-panel" aria-labelledby="connection-heading">
      <div className="section-heading"><Server aria-hidden="true" size={19} /><h2 id="connection-heading">Estado del servicio</h2></div>
      <div role="status" aria-live="polite" aria-atomic="true" className="connection-status">
        <Icon aria-hidden="true" className={loading ? 'motion-safe:animate-spin' : ''} size={28} />
        <h3>{title}</h3>
        <p>{loading ? 'Estamos consultando el servicio institucional.' : state.kind === 'success' ? 'La aplicación puede comunicarse con la API institucional.' : state.kind === 'error' ? state.message : 'Puedes iniciar una nueva comprobación cuando lo necesites.'}</p>
        {state.kind === 'success' && <Badge variant="success">teacherapp-api · v{state.version}</Badge>}
      </div>
      <div className="connection-actions">
        {loading ? (
          <Button variant="outline" onClick={() => { request.current?.abort(); setState({ kind: 'cancelled' }) }}>Cancelar comprobación</Button>
        ) : (
          <Button variant="outline" onClick={() => setAttempt(value => value + 1)}><RefreshCw aria-hidden="true" />Volver a comprobar</Button>
        )}
      </div>
      <p className="panel-note">Esta comprobación confirma la disponibilidad de la API; no verifica el acceso a módulos académicos.</p>
    </section>
  )
}
