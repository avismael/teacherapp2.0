import { useEffect, useRef, useState } from 'react'
import {
  Archive, ArrowDown, ArrowUp, ClipboardList, GripVertical, RefreshCw,
} from 'lucide-react'
import {
  DndContext, KeyboardSensor, PointerSensor, closestCorners, useDroppable, useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ConfirmDelete } from '@/components/confirm-delete'
import { ApiError, api } from '@/lib/api'
import { isNoopMove, orderedColumn, resolveDrop } from '@/lib/board-order'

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
const statusLabel = (status: TaskStatus) =>
  columns.find(column => column.status === status)?.label ?? 'Pendiente'

function DroppableColumn({ status, label, count, children }: {
  status: TaskStatus; label: string; count: number; children: React.ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `column-${status}`, data: { status } })
  return <section
    ref={setNodeRef}
    className={`kanban-column kanban-${status}${isOver ? ' is-over' : ''}`}
    aria-labelledby={`column-${status}`}
    data-status={status}
  >
    <h3 id={`column-${status}`}>{label} <span>({count})</span></h3>
    {children}
  </section>
}

function SortableTask({ task, disabled, children }: {
  task: Task; disabled: boolean; children: React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id, disabled,
  })
  return <li
    ref={setNodeRef}
    style={{ transform: CSS.Transform.toString(transform), transition }}
    className={isDragging ? 'is-dragging' : undefined}
  >
    <article className="kanban-card" id={`kanban-task-${task.id}`} tabIndex={-1} aria-label={task.title}>
      <div className="content-card-head">
        {!disabled && <button
          type="button"
          className="drag-handle"
          aria-label={`Arrastrar ${task.title}`}
          {...attributes}
          {...listeners}
        ><GripVertical aria-hidden="true" /></button>}
        <h4>{task.title}</h4>
      </div>
      {task.description && <p className="kanban-description">{task.description}</p>}
      {children}
    </article>
  </li>
}

export function KanbanBoard({ onDirtyChange }: { onDirtyChange?: (dirty: boolean) => void }) {
  const [board, setBoard] = useState<Board | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [conflict, setConflict] = useState(false)
  const [busy, setBusy] = useState(false)
  const [archived, setArchived] = useState(false)
  const [dropping, setDropping] = useState<{ id: number; status: TaskStatus; position: number } | null>(null)
  const [editing, setEditing] = useState<Task | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [attempt, setAttempt] = useState(0)
  const lock = useRef(false)
  const focusAfter = useRef<number | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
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

  function handleFailure(cause: unknown) {
    if (cause instanceof ApiError && cause.status === 409) {
      setConflict(true)
      setError('El tablero cambió en otra sesión. Recarga y revisa antes de volver a guardar. Tu borrador se conserva.')
    } else {
      setError(cause instanceof Error ? cause.message : 'No pudimos guardar el cambio. Reintenta.')
    }
  }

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
      handleFailure(cause)
    } finally { lock.current = false; setBusy(false) }
  }

  async function moveTask(taskId: number, status: TaskStatus, position: number) {
    if (!board || lock.current || conflict || archived) return
    lock.current = true; setBusy(true); setError(''); setMessage('')
    setDropping({ id: taskId, status, position })
    try {
      const next = await api.patch<Board>(`kanban-tasks/${taskId}/`, {
        version: board.version, status, position,
      })
      focusAfter.current = taskId
      setBoard(next)
      setMessage('Movimiento guardado y confirmado por el servidor.')
    } catch (cause) {
      handleFailure(cause)
    } finally { setDropping(null); lock.current = false; setBusy(false) }
  }

  async function deleteTask(task: Task) {
    if (!board || lock.current || conflict) throw new Error('Recarga el tablero antes de continuar.')
    lock.current = true; setBusy(true); setError(''); setMessage('')
    try {
      const next = await api.delete<Board>(`kanban-tasks/${task.id}/`, { version: board.version })
      setBoard(next); setMessage('Tarea eliminada.')
      if (editing?.id === task.id) { setEditing(null); setTitle(''); setDescription('') }
      titleRef.current?.focus()
    } catch (cause) { handleFailure(cause); throw cause }
    finally { lock.current = false; setBusy(false) }
  }

  function visibleTasks() {
    const all = board?.tasks ?? []
    const seen = all.filter(task => task.archived === archived)
    const positions: Record<number, number> = {}
    for (const task of seen) positions[task.id] = task.position
    const curriculum = [...seen]
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(task => task.id)
    const statusOf = (id: number) =>
      seen.find(task => task.id === id)?.status ?? ('pending' as TaskStatus)
    return { all, seen, positions, curriculum, statusOf }
  }

  function columnTasks(status: TaskStatus): Task[] {
    const { seen, positions, curriculum, statusOf } = visibleTasks()
    const tasks = orderedColumn(curriculum, statusOf, positions, status)
      .map(id => seen.find(task => task.id === id))
      .filter((task): task is Task => Boolean(task))
      .filter(task => task.id !== dropping?.id)
    if (dropping && dropping.status === status) {
      const moved = seen.find(task => task.id === dropping.id)
      if (moved) tasks.splice(Math.max(0, Math.min(dropping.position, tasks.length)), 0, moved)
    }
    return tasks
  }

  function handleDragEnd(event: DragEndEvent) {
    if (!board || !event.over || archived) return
    const { positions, curriculum, statusOf } = visibleTasks()
    const activeId = Number(event.active.id)
    const target = resolveDrop({
      curriculum, statusOf, positions, activeId, overId: event.over.id as number | string,
    })
    if (!target) return
    const current = orderedColumn(curriculum, statusOf, positions, target.status)
    if (isNoopMove(current, activeId, target, statusOf)) return
    void moveTask(activeId, target.status, target.position)
  }

  function labelFor(taskId: number) {
    return board?.tasks.find(task => task.id === taskId)?.title ?? 'la tarjeta'
  }

  function overLabel(overId: string | number) {
    if (typeof overId === 'string' && overId.startsWith('column-')) {
      return statusLabel(overId.replace('column-', '') as TaskStatus)
    }
    return labelFor(Number(overId))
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
        <p>Tus tareas son privadas. Arrastra las tarjetas o usa el selector y los botones; también funciona con teclado.</p>
      </div>
      {error && <Alert
        variant="danger"
        className="alert-spaced"
        action={(conflict || !board)
          ? <Button disabled={busy || loading} variant="outline" onClick={() => { setMessage(''); setAttempt(a => a + 1) }}><RefreshCw aria-hidden="true" />Recargar tablero</Button>
          : undefined}
      >
        <p>{error}</p>
      </Alert>}
      {message && <Alert variant="success" className="alert-spaced">{message}</Alert>}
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
        {!archived && <p className="panel-note content-drag-help">Arrastra con el asa o usa el selector de estado. Con teclado: enfoca el asa, pulsa Espacio, mueve con flechas y suelta con Espacio.</p>}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragEnd={handleDragEnd}
          accessibility={{
            announcements: {
              onDragStart: ({ active }) => `Arrastrando ${labelFor(Number(active.id))}.`,
              onDragOver: ({ over }) => over ? `Sobre ${overLabel(over.id)}.` : 'Fuera de una columna.',
              onDragEnd: ({ over }) => over ? `Soltado en ${overLabel(over.id)}.` : 'Movimiento cancelado.',
              onDragCancel: () => 'Movimiento cancelado.',
            },
          }}
        >
          <div className="kanban-columns">
            {columns.map(column => {
              const tasks = columnTasks(column.status)
              return <DroppableColumn key={column.status} status={column.status} label={column.label} count={tasks.length}>
                <SortableContext items={tasks.map(task => task.id)} strategy={verticalListSortingStrategy}>
                  <ol className="kanban-list">
                    {tasks.map((task, index) => <SortableTask key={task.id} task={task} disabled={busy || conflict || archived}>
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
                          <ConfirmDelete label={task.title} disabled={busy || loading || conflict} description="Se eliminará definitivamente esta tarea. Puedes archivarla si prefieres conservarla." beforeOpen={() => editing?.id !== task.id || !dirty || window.confirm('Hay cambios sin guardar en esta tarea. ¿Descartarlos?')} onDelete={() => deleteTask(task)} />
                        </div>
                      </fieldset>
                    </SortableTask>)}
                  </ol>
                </SortableContext>
                {!tasks.length && <p className="panel-note"><ClipboardList aria-hidden="true" size={18} /> Sin tareas {archived ? 'archivadas' : 'en esta columna'}.</p>}
              </DroppableColumn>
            })}
          </div>
        </DndContext>
      </>}
    </section>
  )
}
