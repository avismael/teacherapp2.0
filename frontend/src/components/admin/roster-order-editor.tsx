import { useCallback, useId, useRef, useState, type FormEvent } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { AdminError, AdminLoading, describeError, useLoader } from './shared'

type Mode = 'name' | 'nie' | 'manual'
type OrderConfig = {
  mode: Mode
  version: number
  students: { id: number; name: string; nie: string }[]
}

export function RosterOrderEditor({ sectionId, onClose, onSaved }: {
  sectionId: number
  onClose: () => void
  onSaved: () => void
}) {
  const endpoint = `sections/${sectionId}/roster-order/`
  const load = useCallback(() => api.get<OrderConfig>(endpoint), [endpoint])
  const { state, reload } = useLoader(load)
  return <>
    {state.kind === 'loading' && <AdminLoading message="Cargando orden de la nómina…" />}
    {state.kind === 'error' && <AdminError message={state.message} onRetry={reload} />}
    {state.kind === 'ready' && <OrderForm config={state.data} endpoint={endpoint}
      onClose={onClose} onSaved={onSaved} onReload={reload} />}
    {state.kind !== 'ready' && <Button variant="outline" onClick={onClose}>Cerrar configuración</Button>}
  </>
}

function OrderForm({ config, endpoint, onClose, onSaved, onReload }: {
  config: OrderConfig
  endpoint: string
  onClose: () => void
  onSaved: () => void
  onReload: () => void
}) {
  const modeId = useId()
  const [mode, setMode] = useState(config.mode)
  const [students, setStudents] = useState(config.students)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const saving = useRef(false)

  function move(index: number, change: number) {
    const target = index + change
    setStudents(current => current.map((student, i) =>
      i === index ? current[target] : i === target ? current[index] : student))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving.current) return
    saving.current = true
    setBusy(true)
    setError('')
    try {
      await api.patch<OrderConfig>(endpoint, {
        mode,
        version: config.version,
        ...(mode === 'manual' ? { enrollments: students.map(item => item.id) } : {}),
      })
      onSaved()
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setBusy(false)
      saving.current = false
    }
  }

  return <form className="resource-panel" onSubmit={event => void submit(event)}>
    <div className="field">
      <label htmlFor={modeId}>Orden de la nómina</label>
      <select id={modeId} value={mode} disabled={busy}
        onChange={event => setMode(event.target.value as Mode)}>
        <option value="name">Automático por apellidos y nombres</option>
        <option value="nie">Automático por NIE</option>
        <option value="manual">Manual</option>
      </select>
    </div>
    {mode === 'manual' && <>
      <p>Usa los botones para mover estudiantes. Las nuevas matrículas aparecerán al final.</p>
      <ol className="record-list">{students.map((student, index) => <li className="record" key={student.id}>
        <div className="record-main"><strong>{index + 1}. {student.name}</strong><span>NIE: {student.nie}</span></div>
        <div className="kanban-controls">
          <Button variant="outline" disabled={busy || index === 0} aria-label={`Subir ${student.name}`}
            onClick={() => move(index, -1)}>Subir</Button>
          <Button variant="outline" disabled={busy || index === students.length - 1} aria-label={`Bajar ${student.name}`}
            onClick={() => move(index, 1)}>Bajar</Button>
        </div>
      </li>)}</ol>
    </>}
    {error && <Alert variant="danger" action={<Button variant="outline" onClick={onReload}>Recargar orden</Button>}>{error}</Alert>}
    <div className="kanban-controls">
      <Button type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Guardar orden'}</Button>
      <Button variant="outline" disabled={busy} onClick={onClose}>Cancelar</Button>
    </div>
  </form>
}
