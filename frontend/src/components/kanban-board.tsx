import { useEffect, useRef, useState } from 'react'
import { Archive, ArrowDown, ArrowUp, ClipboardList, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ApiError, api } from '@/lib/api'

type TaskStatus = 'pending' | 'in_progress' | 'done'
type Task = {
  id: number; title: string; description: string; status: TaskStatus
  position: number; archived: boolean
}
type Board = { version: number; tasks: Task[] }
const columns: { status: TaskStatus; label: string }[] = [
  { status: 'pending', label: 'Pendiente' },
  { status: 'in_progress', label: 'En curso' },
  { status: 'done', label: 'Hecho' },
]

export function KanbanBoard({ onDirtyChange }: { onDirtyChange?: (dirty: boolean) => void }) {
  const [board, setBoard] = useState<Board | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [conflict, setConflict] = useState(false)
  const [busy, setBusy] = useState(false)
  const [archived, setArchived] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [attempt, setAttempt] = useState(0)
  const lock = useRef(false)
  const focusAfter = useRef<number | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const dirty = title !== (editing?.title ?? '') || description !== (editing?.description ?? '')

  useEffect(() => {
    onDirtyChange?.(dirty)
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    if (dirty) window.addEventListener('beforeunload', warn)
    return () => {
      onDirtyChange?.(false)
      window.removeEventListener('beforeunload', warn)
    }
  }, [dirty, onDirtyChange])

  useEffect(() => {
    let active = true
    setLoading(true)
    api.get<Board>('kanban-tasks/').then(data => {
      if (!active) return
      setBoard(data); setError(''); setConflict(false)
    }).catch(cause => {
      if (active) setError(cause instanceof Error ? cause.message : 'No pudimos cargar tu tablero.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt])

  useEffect(() => {
    if (focusAfter.current !== null) {
      const target = document.getElementById(`kanban-task-${focusAfter.current}`)
      if (target) target.focus()
      else titleRef.current?.focus()
      focusAfter.current = null
    }
  }, [board])

  async function save(task: Task | null, changes: Record<string, unknown>, form = false) {
    if (!board || lock.current || conflict) return
    lock.current = true; setBusy(true); setError(''); setMessage('')
    try {
      const payload = { version: board.version, ...changes }
      const next = task
        ? await api.patch<Board>(`kanban-tasks/${task.id}/`, payload)
        : await api.post<Board>('kanban-tasks/', payload)
      focusAfter.current = task?.id ?? null
      setBoard(next)
      setMessage('Cambio guardado y confirmado por el servidor.')
      if (form) {
        setEditing(null); setTitle(''); setDescription('')
        focusAfter.current = null
        titleRef.current?.focus()
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setConflict(true)
        setError('El tablero cambió en otra sesión. Recarga y revisa antes de volver a guardar. Tu borrador se conserva.')
      } else {
        setError(cause instanceof Error ? cause.message : 'No pudimos guardar el cambio. Reintenta.')
      }
    } finally { lock.current = false; setBusy(false) }
  }

  function edit(task: Task) {
    setEditing(task); setTitle(task.title); setDescription(task.description)
    titleRef.current?.focus()
  }

  const visibleCount = board?.tasks.filter(task => task.archived === archived).length ?? 0

  return (
    <section className="content-section kanban" aria-labelledby="kanban-heading">
      <div className="section-intro">
        <div><p className="section-kicker">Organización personal</p><h2 id="kanban-heading">Mi tablero</h2></div>
        <p>Tus tareas son privadas. Puedes moverlas con botones o teclado; no necesitas arrastrar.</p>
      </div>
      {error && <div role="alert" className="empty-panel"><p>{error}</p>
        {(conflict || !board) && <Button disabled={busy || loading} variant="outline" onClick={() => { setMessage(''); setAttempt(a => a + 1) }}><RefreshCw aria-hidden="true" />Recargar tablero</Button>}
      </div>}
      {message && <p role="status">{message}</p>}
      {loading && <p role="status">Cargando tu tablero…</p>}
      {board && <>
        <form className="kanban-form" onSubmit={event => {
          event.preventDefault()
          void save(editing, { title: title.trim(), description }, true)
        }}>
          <h3>{editing ? 'Editar tarea' : 'Nueva tarea'}</h3>
          <div className="field"><label htmlFor="task-title">Título</label><input ref={titleRef} id="task-title" required maxLength={160} value={title} onChange={event => setTitle(event.target.value)} disabled={busy} /></div>
          <div className="field"><label htmlFor="task-description">Descripción (opcional)</label><textarea id="task-description" maxLength={10000} value={description} onChange={event => setDescription(event.target.value)} disabled={busy} /></div>
          <div className="kanban-controls">
            <Button disabled={busy || conflict || loading || !title.trim()} type="submit">{busy ? 'Guardando…' : editing ? 'Guardar tarea' : 'Crear tarea'}</Button>
            {editing && <Button variant="outline" disabled={busy} type="button" onClick={() => { setEditing(null); setTitle(''); setDescription(''); titleRef.current?.focus() }}>Cancelar edición</Button>}
          </div>
          <p className="panel-note">Guardado explícito. Si falla la conexión, se conserva el texto para reintentar.</p>
        </form>
        <div className="kanban-controls">
          <Button variant="outline" disabled={busy} aria-pressed={archived} onClick={() => { setArchived(!archived); setMessage('') }}><Archive aria-hidden="true" />{archived ? 'Volver a tareas activas' : 'Ver archivadas'}</Button>
          <span>{visibleCount} {visibleCount === 1 ? `tarea ${archived ? 'archivada' : 'activa'}` : `tareas ${archived ? 'archivadas' : 'activas'}`}</span>
        </div>
        <div className="kanban-columns">
          {columns.map(column => {
            const tasks = board.tasks.filter(task => task.status === column.status && task.archived === archived)
              .sort((a, b) => a.position - b.position || a.id - b.id)
            return <section key={column.status} className={`kanban-column kanban-${column.status}`} aria-labelledby={`column-${column.status}`}>
              <h3 id={`column-${column.status}`}>{column.label} <span>({tasks.length})</span></h3>
              {!tasks.length && <p className="panel-note"><ClipboardList aria-hidden="true" size={18} /> Sin tareas {archived ? 'archivadas' : 'en esta columna'}.</p>}
              <ol className="kanban-list">
                {tasks.map((task, index) => <li key={task.id}>
                  <article className="kanban-card" id={`kanban-task-${task.id}`} tabIndex={-1} aria-label={task.title}>
                    <h4>{task.title}</h4>{task.description && <p className="kanban-description">{task.description}</p>}
                    <fieldset disabled={busy || loading || conflict}>
                      <legend className="sr-only">Acciones de {task.title}</legend>
                      <label htmlFor={`task-status-${task.id}`}>Mover a</label>
                      <select id={`task-status-${task.id}`} value={task.status} onChange={event => void save(task, { status: event.target.value })}>
                        {columns.map(item => <option key={item.status} value={item.status}>{item.label}</option>)}
                      </select>
                      <div className="kanban-controls">
                        <Button variant="outline" disabled={index === 0} aria-label={`Subir ${task.title}`} onClick={() => void save(task, { direction: 'up' })}><ArrowUp aria-hidden="true" />Subir</Button>
                        <Button variant="outline" disabled={index === tasks.length - 1} aria-label={`Bajar ${task.title}`} onClick={() => void save(task, { direction: 'down' })}><ArrowDown aria-hidden="true" />Bajar</Button>
                        <Button variant="ghost" onClick={() => edit(task)}>Editar</Button>
                        <Button variant="ghost" onClick={() => void save(task, { archived: !task.archived })}>{task.archived ? 'Restaurar' : 'Archivar'}</Button>
                      </div>
                    </fieldset>
                  </article>
                </li>)}
              </ol>
            </section>
          })}
        </div>
      </>}
    </section>
  )
}
