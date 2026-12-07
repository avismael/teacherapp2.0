import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowDown, ArrowUp, BookOpen, GripVertical, RefreshCw, ChevronRight, Plus, NotebookPen, History } from 'lucide-react'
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
import { FormDialog } from '@/components/ui/form-dialog'
import { ConfirmDelete } from '@/components/confirm-delete'
import { ApiError, api } from '@/lib/api'
import { isNoopMove, orderedColumn, resolveDrop } from '@/lib/board-order'
import type { Assignment, Paginated } from '@/types'

type Status = 'pending' | 'in_progress' | 'completed'
type Kind = 'unit' | 'topic' | 'subtopic'
type Node = {
  id: number; parent: number | null; kind: Kind; title: string; description: string
  position: number; archived: boolean; effective_archived: boolean; trackable: boolean
}
type FollowUp = { id: number; from_status: Status; to_status: Status; note: string; next_step: string; created_at: string; actor_name: string }
type Progress = { node: number; assignment: number; status: Status; started_on: string | null; finished_on: string | null; next_step: string; history: FollowUp[] }
type Summary = { node: number; assignment: number; status: Status; completed: number; total: number }
type PlanInfo = {
  id: number; title: string; subject: number; subject_name: string
  academic_year: number; academic_year_name: string; grade: string
  sections?: string[]; node_count?: number
}
type Plan = PlanInfo & {
  subject: number; academic_year: number; version: number
  assignments: { id: number; section_name: string }[]
  nodes: Node[]; progress: Progress[]; summaries: Summary[]
  board_orders: { node: number; assignment: number; position: number }[]
}
const statuses: { value: Status; label: string }[] = [
  { value: 'pending', label: 'Pendiente' }, { value: 'in_progress', label: 'En desarrollo' }, { value: 'completed', label: 'Finalizado' },
]
const kinds: Record<Kind, string> = { unit: 'Unidad', topic: 'Tema', subtopic: 'Subtema' }
const statusLabel = (status: Status) => statuses.find(s => s.value === status)?.label ?? 'Pendiente'
const errorText = (cause: unknown) => cause instanceof Error ? cause.message : 'No pudimos completar la solicitud. Reintenta.'

async function allAssignments() {
  const rows: Assignment[] = []
  let path: string | null = 'assignments/?page_size=100'
  while (path) {
    const page: Paginated<Assignment> = await api.get(path)
    rows.push(...page.results)
    if (page.next) {
      const next: URL = new URL(page.next, window.location.origin)
      path = next.pathname.replace(/^\/api\//, '') + next.search
    } else path = null
  }
  return rows
}

function useDraftWarning(dirty: boolean, onDirtyChange?: (dirty: boolean) => void) {
  useEffect(() => {
    onDirtyChange?.(dirty)
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    if (dirty) window.addEventListener('beforeunload', warn)
    return () => { onDirtyChange?.(false); window.removeEventListener('beforeunload', warn) }
  }, [dirty, onDirtyChange])
}

function DroppableColumn({ status, label, count, children }: {
  status: Status; label: string; count: number; children: React.ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `column-${status}`, data: { status } })
  return <section
    ref={setNodeRef}
    className={`kanban-column kanban-drop-${status}${isOver ? ' is-over' : ''}`}
    aria-labelledby={`progress-column-${status}`}
    data-status={status}
  >
    <h3 id={`progress-column-${status}`}>{label} <span>({count})</span></h3>
    {children}
  </section>
}

function SortableCard({ node, path, disabled, children }: {
  node: Node; path: string; disabled: boolean; children: React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: node.id, disabled,
  })
  return <li
    ref={setNodeRef}
    style={{ transform: CSS.Transform.toString(transform), transition }}
    className={isDragging ? 'is-dragging' : undefined}
  >
    <article className="kanban-card" id={`content-node-${node.id}`} tabIndex={-1} aria-label={node.title}>
      <div className="content-card-head">
        <button
          type="button"
          className="drag-handle"
          aria-label={`Arrastrar ${node.title}`}
          disabled={disabled}
          {...attributes}
          {...listeners}
        ><GripVertical aria-hidden="true" /></button>
        <p className="section-kicker">{path}</p>
      </div>
      <h4>{node.title}</h4>
      {node.description && <p>{node.description}</p>}
      {children}
    </article>
  </li>
}

export function ContentPlanner({ userId, onDirtyChange }: { userId: number; onDirtyChange?: (dirty: boolean) => void }) {
  const [plans, setPlans] = useState<PlanInfo[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [busyKey, setBusyKey] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const lock = useRef(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([api.get<PlanInfo[]>('content-plans/'), allAssignments()]).then(([list, rows]) => {
      if (!active) return
      setPlans(list)
      setAssignments(rows.filter(a => a.teacher === userId))
      setError('')
    }).catch(cause => { if (active) setError(errorText(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt, userId])

  const contexts = new Map<string, {
    key: string; subject: number; subjectName: string; year: number; yearName: string
    grade: string; sections: string[]; assignment: Assignment
  }>()
  for (const item of assignments) {
    const key = `${item.subject}|${item.academic_year}|${item.grade}`
    const current = contexts.get(key)
    if (current) current.sections.push(item.section_name)
    else contexts.set(key, {
      key, subject: item.subject, subjectName: item.subject_name,
      year: item.academic_year, yearName: item.academic_year_name,
      grade: item.grade, sections: [item.section_name], assignment: item,
    })
  }
  const contextList = [...contexts.values()].sort((a, b) =>
    a.subjectName.localeCompare(b.subjectName) || a.grade.localeCompare(b.grade))

  async function openProgram(context: typeof contextList[number]) {
    if (lock.current) return
    const plan = plans.find(p =>
      p.subject === context.subject && p.academic_year === context.year && p.grade === context.grade)
    if (plan) { setSelected(plan.id); return }
    lock.current = true; setBusyKey(context.key); setError('')
    try {
      const created = await api.post<Plan>('content-plans/', { assignment: context.assignment.id })
      setSelected(created.id)
    } catch (cause) { setError(errorText(cause)) }
    finally { lock.current = false; setBusyKey('') }
  }

  if (selected) return <PlanView id={selected} onDirtyChange={onDirtyChange} onBack={() => { setSelected(null); setAttempt(a => a + 1) }} />

  return <section className="content-section" aria-labelledby="content-plans-heading">
    <div className="section-intro"><div><p className="section-kicker">Desarrollo de contenidos</p><h2 id="content-plans-heading">Programas por materia</h2></div><p>Un programa reúne los contenidos de una materia, grado y año.</p></div>
    <div className="content-guide" role="note">
      <strong>Cómo funciona</strong>
      <p>Cada programa es único por materia, grado y año: <b>todas tus secciones comparten los mismos contenidos</b> y cada una guarda su propio avance. No necesitas crear un programa por sección.</p>
    </div>
    {loading && <p role="status">Cargando programas…</p>}
    {error && <Alert
      variant="danger"
      className="alert-spaced"
      action={<Button variant="outline" onClick={() => setAttempt(a => a + 1)} disabled={loading}>Reintentar carga</Button>}
    >{error}</Alert>}
    {!loading && !contextList.length && <p className="empty-panel">No tienes asignaciones docentes. Pide a coordinación que registre tu materia y sección para preparar contenidos.</p>}
    {!loading && contextList.length > 0 && <ul className="assignment-grid">{contextList.map(context => {
      const plan = plans.find(p =>
        p.subject === context.subject && p.academic_year === context.year && p.grade === context.grade)
      return <li key={context.key}>
        <Button className="content-plan-link" variant="outline" disabled={busyKey === context.key} onClick={() => void openProgram(context)}>
          <BookOpen aria-hidden="true" />
          <span>
            <strong>{context.subjectName} · {context.grade} · {context.yearName}</strong>
            <small>Secciones: {context.sections.join(', ')}</small>
            <small>{plan ? `${plan.node_count} ${plan.node_count === 1 ? 'contenido' : 'contenidos'} · Abrir programa` : busyKey === context.key ? 'Preparando…' : 'Sin contenidos · Preparar programa'}</small>
          </span>
        </Button>
      </li>
    })}</ul>}
  </section>
}

function PlanView({ id, onBack, onDirtyChange }: {
  id: number; onBack: () => void; onDirtyChange?: (dirty: boolean) => void
}) {
  const [plan, setPlan] = useState<Plan | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [conflict, setConflict] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [assignmentId, setAssignmentId] = useState(0)
  const [view, setView] = useState<'map' | 'board' | 'comparison'>('map')
  const [showArchive, setShowArchive] = useState(false)
  const [nodeKind, setNodeKind] = useState<Kind>('unit')
  const [parent, setParent] = useState('')
  const [nodeTitle, setNodeTitle] = useState('')
  const [nodeDescription, setNodeDescription] = useState('')
  const [editing, setEditing] = useState<Node | null>(null)
  const [following, setFollowing] = useState<number | null>(null)
  const [viewingFollow, setViewingFollow] = useState<number | null>(null)
  const [followStatus, setFollowStatus] = useState<Status>('pending')
  const [note, setNote] = useState('')
  const [nextStep, setNextStep] = useState('')
  const [pathUnit, setPathUnit] = useState<number | null>(null)
  const [pathTopic, setPathTopic] = useState<number | null>(null)
  const [creating, setCreating] = useState<Kind | null>(null)
  const [dropping, setDropping] = useState<{ node: number; status: Status; position: number } | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const lock = useRef(false)
  const nodeTitleRef = useRef<HTMLInputElement>(null)
  const followRef = useRef<HTMLSelectElement>(null)
  const focusAfter = useRef<number | null>(null)
  const currentProgress = plan?.progress.find(p => p.node === following && p.assignment === assignmentId)
  const dirtyNode = nodeTitle !== (editing?.title ?? '') || nodeDescription !== (editing?.description ?? '')
  const dirtyFollow = Boolean(following && (note || nextStep !== (currentProgress?.next_step ?? '') || followStatus !== (currentProgress?.status ?? 'pending')))
  const dirty = dirtyNode || dirtyFollow
  useDraftWarning(dirty, onDirtyChange)

  useEffect(() => {
    let active = true
    setLoading(true)
    api.get<Plan>(`content-plans/${id}/`).then(data => {
      if (!active) return
      setPlan(data); setAssignmentId(current => data.assignments.some(a => a.id === current) ? current : (data.assignments[0]?.id ?? 0)); setError(''); setConflict(false)
    }).catch(cause => { if (active) setError(errorText(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id, attempt])

  useEffect(() => {
    if (focusAfter.current !== null) {
      const target = document.getElementById(`content-node-${focusAfter.current}`)
      if (target) target.focus()
      else nodeTitleRef.current?.focus()
      focusAfter.current = null
    }
  }, [plan])

  async function mutate(path: string, data: Record<string, unknown>, method: 'post' | 'patch' = 'post', success?: () => void, focus?: number) {
    if (!plan || lock.current || conflict || loading) return
    lock.current = true; setBusy(true); setError(''); setMessage('')
    try {
      const next = await api[method]<Plan>(`content-plans/${id}/${path}`, { ...data, version: plan.version })
      focusAfter.current = focus ?? null
      setPlan(next); setMessage('Cambio guardado y confirmado por el servidor.'); success?.()
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setConflict(true); setError('La planificación cambió en otra sesión. Recarga y revisa; tu borrador sigue disponible.')
      } else setError(errorText(cause))
    } finally { lock.current = false; setBusy(false) }
  }

  const canDiscard = () => !dirty || window.confirm('Hay cambios sin guardar. ¿Quieres descartarlos?')
  const blocked = busy || loading || conflict
  async function deleteNode(node: Node) {
    if (!plan || lock.current || conflict || loading) throw new Error('Recarga el programa antes de continuar.')
    lock.current = true; setBusy(true)
    try {
      const next = await api.delete<Plan>(`content-plans/${id}/nodes/${node.id}/`, { version: plan.version })
      setPlan(next); setMessage('Contenido vacío eliminado.'); setError('')
      if (editing?.id === node.id) clearNode()
      if (following === node.id) setFollowing(null)
      nodeTitleRef.current?.focus()
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409 && cause.code !== 'cannot_delete') {
        setConflict(true)
        setError('La planificación cambió en otra sesión. Cancela y recarga antes de continuar.')
      }
      throw cause
    } finally { lock.current = false; setBusy(false) }
  }
  function openCreator(kind: Kind, parentId: number | null) {
    if (dirtyNode && !window.confirm('Hay un contenido sin guardar. ¿Descartarlo?')) return
    setEditing(null)
    setNodeKind(kind)
    setParent(parentId == null ? '' : String(parentId))
    setNodeTitle('')
    setNodeDescription('')
    setCreating(kind)
    window.setTimeout(() => nodeTitleRef.current?.focus(), 0)
  }

  function closeCreator() {
    setCreating(null)
    clearNode()
  }

  function goToUnit(unitId: number | null) {
    if (dirtyNode && !window.confirm('Hay un contenido sin guardar. ¿Descartarlo?')) return
    setPathUnit(unitId)
    setPathTopic(null)
    setCreating(null)
    clearNode()
  }

  function goToTopic(topicId: number | null) {
    if (dirtyNode && !window.confirm('Hay un contenido sin guardar. ¿Descartarlo?')) return
    setPathTopic(topicId)
    setCreating(null)
    clearNode()
  }

  const activeNodes = (parentId: number | null, kind: Kind) => (plan?.nodes ?? [])
    .filter(node => node.kind === kind && node.parent === parentId && !node.effective_archived)
    .sort((a, b) => a.position - b.position || a.id - b.id)

  function nodeActions(node: Node) {
    const siblings = (plan?.nodes ?? []).filter(n => n.parent === node.parent).sort((a, b) => a.position - b.position || a.id - b.id)
    const index = siblings.findIndex(n => n.id === node.id)
    return <>
      <Button variant="ghost" disabled={blocked} aria-label={`Editar ${node.title}`} onClick={() => {
        if (dirtyNode && !window.confirm('Hay un contenido sin guardar. ¿Descartarlo?')) return
        setCreating(node.kind)
        setEditing(node)
        setNodeKind(node.kind)
        setParent(node.parent == null ? '' : String(node.parent))
        setNodeTitle(node.title)
        setNodeDescription(node.description)
        window.setTimeout(() => nodeTitleRef.current?.focus(), 0)
      }}>Editar</Button>
      <Button variant="ghost" disabled={blocked || index === 0} aria-label={`Subir ${node.title}`} onClick={() => void mutate(`nodes/${node.id}/`, { direction: 'up' }, 'patch', undefined, node.id)}><ArrowUp aria-hidden="true" />Subir</Button>
      <Button variant="ghost" disabled={blocked || index === siblings.length - 1} aria-label={`Bajar ${node.title}`} onClick={() => void mutate(`nodes/${node.id}/`, { direction: 'down' }, 'patch', undefined, node.id)}><ArrowDown aria-hidden="true" />Bajar</Button>
      <Button variant="ghost" disabled={blocked || (node.effective_archived && !node.archived)} onClick={() => void mutate(`nodes/${node.id}/`, { archived: !node.archived }, 'patch', undefined, node.id)}>{node.archived ? 'Restaurar' : node.effective_archived ? 'Restaura el superior' : 'Archivar'}</Button>
      <ConfirmDelete label={node.title} disabled={blocked} beforeOpen={canDiscard} onDelete={() => deleteNode(node)} description="Solo se eliminan contenidos sin hijos ni seguimiento en ninguna sección. Si tienen historial, usa Archivar." />
    </>
  }

  function clearNode() { setEditing(null); setNodeTitle(''); setNodeDescription('') }
  function selectFollow(node: Node) {
    if (dirtyFollow && !window.confirm('Hay un seguimiento sin guardar. ¿Descartarlo?')) return
    const p = plan?.progress.find(p => p.node === node.id && p.assignment === assignmentId)
    setFollowing(node.id); setFollowStatus(p?.status ?? 'pending'); setNote(''); setNextStep(p?.next_step ?? '')
    window.setTimeout(() => followRef.current?.focus(), 0)
  }
  function summary(node: number, assignment = assignmentId): Summary {
    return plan?.summaries.find(s => s.node === node && s.assignment === assignment) ?? { node, assignment, status: 'pending', completed: 0, total: 0 }
  }
  const ordered: { node: Node; depth: number; path: string }[] = []
  function visit(parentId: number | null, depth: number, path: string) {
    const siblings = plan?.nodes.filter(n => n.parent === parentId).sort((a, b) => a.position - b.position || a.id - b.id) ?? []
    for (const node of siblings) {
      if (node.effective_archived === showArchive) ordered.push({ node, depth, path })
      visit(node.id, depth + 1, path ? `${path} / ${node.title}` : node.title)
    }
  }
  visit(null, 0, '')
  const sectionName = plan?.assignments.find(a => a.id === assignmentId)?.section_name ?? 'Sin sección disponible'

  function sectionProgress(assignment: number) {
    const leaves = ordered.filter(({ node }) => node.trackable && !node.effective_archived)
    const done = leaves.filter(({ node }) => summary(node.id, assignment).status === 'completed').length
    return { done, total: leaves.length }
  }

  const boardPositions = new Map<string, number>(
    (plan?.board_orders ?? []).map(row => [`${row.node}:${row.assignment}`, row.position]),
  )

  function labelFor(nodeId: number) {
    return ordered.find(item => item.node.id === nodeId)?.node.title ?? 'la tarjeta'
  }

  function columnLabel(overId: string | number) {
    if (typeof overId === 'string' && overId.startsWith('column-')) {
      return statusLabel(overId.replace('column-', '') as Status)
    }
    return labelFor(Number(overId))
  }

  function columnCards(status: Status): Node[] {
    const cards = ordered.filter(({ node }) => node.trackable && !node.effective_archived)
    const key = (node: Node) => {
      const explicit = boardPositions.get(`${node.id}:${assignmentId}`)
      const fallback = ordered.findIndex(item => item.node.id === node.id)
      return { explicit: explicit === undefined, value: explicit ?? fallback }
    }
    const members = cards
      .filter(({ node }) => node.id !== dropping?.node)
      .filter(({ node }) => summary(node.id).status === status)
      .sort((a, b) => {
        const left = key(a.node)
        const right = key(b.node)
        return Number(left.explicit) - Number(right.explicit) || left.value - right.value
      })
      .map(({ node }) => node)
    if (dropping && dropping.status === status) {
      const moved = cards.find(({ node }) => node.id === dropping.node)?.node
      if (moved) members.splice(Math.max(0, Math.min(dropping.position, members.length)), 0, moved)
    }
    return members
  }

  async function moveNode(nodeId: number, status: Status, position: number) {
    if (!plan || lock.current || conflict || loading) return
    lock.current = true; setBusy(true); setError(''); setMessage('')
    setDropping({ node: nodeId, status, position })
    try {
      const next = await api.post<Plan>(`content-plans/${id}/move/`, {
        version: plan.version, node: nodeId, assignment: assignmentId, status, position,
      })
      setPlan(next)
      setMessage('Movimiento guardado y confirmado por el servidor.')
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setConflict(true)
        setError('La planificación cambió en otra sesión. Recarga y revisa; el tablero vuelve a su último estado confirmado.')
      } else setError(errorText(cause))
    } finally {
      setDropping(null); lock.current = false; setBusy(false)
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    if (!plan || !event.over) return
    const curriculum = ordered
      .filter(({ node }) => node.trackable && !node.effective_archived)
      .map(({ node }) => node.id)
    const positions: Record<number, number> = {}
    for (const row of plan.board_orders ?? []) {
      if (row.assignment === assignmentId) positions[row.node] = row.position
    }
    const statusOf = (nodeId: number) => summary(nodeId).status
    const activeId = Number(event.active.id)
    const target = resolveDrop({
      curriculum, statusOf, positions, activeId, overId: event.over.id as number | string,
    })
    if (!target) return
    const current = orderedColumn(curriculum, statusOf, positions, target.status)
    if (isNoopMove(current, activeId, target, statusOf)) return
    void moveNode(activeId, target.status, target.position)
  }


  function progressBrief(node: Node) {
    const p = plan?.progress.find(item => item.node === node.id && item.assignment === assignmentId)
    if (!p) return null
    const latestNote = [...p.history].reverse().find(event => event.note)
    return <div className="content-progress-brief">
      <p>Inicio: {p.started_on ?? 'Sin iniciar'} · Finalización: {p.finished_on ?? 'Sin finalizar'}</p>
      {latestNote && <p><strong>Último seguimiento:</strong> {latestNote.note}</p>}
      {p.next_step && <p><strong>Próximo paso:</strong> {p.next_step}</p>}
    </div>
  }

  function statusControl(node: Node) {
    return node.trackable && !node.effective_archived && assignmentId
      ? <div className="content-node-actions"><label className="sr-only" htmlFor={`content-status-${node.id}`}>Estado de {node.title}</label>
        <select id={`content-status-${node.id}`} disabled={blocked || dirtyFollow} value={summary(node.id).status} onChange={e => {
          const nextStatus = e.target.value as Status
          void mutate('follow-up/', { node: node.id, assignment: assignmentId, status: nextStatus }, 'post', () => { if (following === node.id) setFollowStatus(nextStatus) }, node.id)
        }}>
          {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select><Button variant="outline" disabled={blocked} onClick={() => selectFollow(node)}><NotebookPen aria-hidden="true" />Seguimiento</Button><Button variant="ghost" disabled={blocked} onClick={() => setViewingFollow(node.id)}><History aria-hidden="true" />Ver seguimiento</Button></div>
      : <span className={`content-state content-${summary(node.id).status}`}>{node.effective_archived ? 'Archivado' : statusLabel(summary(node.id).status)}{!node.trackable && !node.effective_archived && ` · ${summary(node.id).completed}/${summary(node.id).total}`}</span>
  }

  function followDialogs() {
    const viewing = plan?.nodes.find(node => node.id === viewingFollow)
    const viewingProgress = plan?.progress.find(item => item.node === viewingFollow && item.assignment === assignmentId)
    const target = plan?.nodes.find(node => node.id === following)
    return <>
      {target && <FormDialog
        title={`Seguimiento de ${target.title}`}
        description={`Sección: ${sectionName} · Inicio: ${progressOf(target.id)?.started_on ?? 'Sin iniciar'} · Finalización: ${progressOf(target.id)?.finished_on ?? 'Sin finalizar'}`}
        busy={busy}
        dirty={dirtyFollow}
        onClose={() => { if (canDiscard()) closeFollow() }}
        onSubmit={event => {
          event.preventDefault()
          void mutate('follow-up/', { node: target.id, assignment: assignmentId, status: followStatus, note, next_step: nextStep }, 'post', () => setNote(''))
        }}
        footer={<>
          <Button variant="outline" type="button" disabled={busy} onClick={() => { if (canDiscard()) closeFollow() }}>Cerrar</Button>
          <Button type="submit" disabled={blocked || !dirtyFollow}>{busy ? 'Guardando…' : 'Guardar seguimiento'}</Button>
        </>}
      >
        <div className="field"><label htmlFor="follow-status">Estado del desarrollo</label><select ref={followRef} id="follow-status" disabled={blocked} value={followStatus} onChange={e => setFollowStatus(e.target.value as Status)}>{statuses.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
        <div className="field"><label htmlFor="follow-note">Anotación de seguimiento</label><textarea id="follow-note" disabled={blocked} maxLength={10000} value={note} onChange={e => setNote(e.target.value)} /></div>
        <div className="field"><label htmlFor="follow-next">Próximo paso</label><textarea id="follow-next" disabled={blocked} maxLength={10000} value={nextStep} onChange={e => setNextStep(e.target.value)} /></div>
      </FormDialog>}

      {viewing && <FormDialog
        title={`Historial de ${viewing.title}`}
        description={`Sección: ${sectionName} · ${progressOf(viewing.id)?.history.length ?? 0} registros`}
        onClose={() => setViewingFollow(null)}
        onSubmit={event => event.preventDefault()}
        footer={<Button type="button" variant="outline" onClick={() => setViewingFollow(null)}>Cerrar historial</Button>}
      >
        <p className="panel-note">Inicio: {viewingProgress?.started_on ?? 'Sin iniciar'} · Finalización: {viewingProgress?.finished_on ?? 'Sin finalizar'} · Próximo paso: {viewingProgress?.next_step || 'Sin definir'}</p>
        {viewingProgress?.history.length
          ? <ol className="content-history">{viewingProgress.history.map(event => <li key={event.id}><strong>{statusLabel(event.from_status)} → {statusLabel(event.to_status)}</strong><p>{event.note || 'Cambio de estado'}{event.next_step && ` · Próximo paso: ${event.next_step}`}</p><small>{event.actor_name} · {new Date(event.created_at).toLocaleString('es-SV')}</small></li>)}</ol>
          : <p>Aún no hay seguimiento en esta sección.</p>}
      </FormDialog>}
    </>
  }

  function closeFollow() { setFollowing(null); setNote(''); setNextStep('') }
  function progressOf(nodeId: number) { return plan?.progress.find(item => item.node === nodeId && item.assignment === assignmentId) }

  return <section className="content-section" aria-labelledby="plan-heading">
    <Button variant="ghost" disabled={busy} onClick={() => { if (canDiscard()) onBack() }}><ArrowLeft aria-hidden="true" />Volver a planificaciones</Button>
    {loading && <p role="status">Cargando contenidos…</p>}
    {error && <Alert
      variant="danger"
      className="alert-spaced"
      action={<Button variant="outline" disabled={busy || loading} onClick={() => { setMessage(''); setAttempt(a => a + 1) }}><RefreshCw aria-hidden="true" />Recargar planificación</Button>}
    >{error}</Alert>}
    {message && <Alert variant="success" className="alert-spaced">{message}</Alert>}
    {plan && <>
      <div className="section-intro"><div><p className="section-kicker">Programa compartido</p><h2 id="plan-heading">{plan.subject_name} · {plan.grade} · {plan.academic_year_name}</h2></div><p>Finalizado significa contenido desarrollado en clase.</p></div>
      <ol className="content-guide content-steps" role="note">
        <li><strong>1. Prepara el programa.</strong> Añade unidades, temas y subtemas. Todas las secciones los comparten.</li>
        <li><strong>2. Elige una sección.</strong> Cada sección guarda su propio avance.</li>
        <li><strong>3. Marca el avance.</strong> Mueve cada tema a En desarrollo y Finalizado cuando lo hayas desarrollado.</li>
      </ol>
      <div className="content-plan-toolbar">
        <div>
          <p className="content-toolbar-label">Sección de seguimiento</p>
          <div className="content-section-chips" role="group" aria-label="Sección de seguimiento">
            {plan.assignments.map(a => {
              const progress = sectionProgress(a.id)
              return <Button key={a.id} variant={a.id === assignmentId ? 'default' : 'outline'} aria-pressed={a.id === assignmentId} disabled={busy} onClick={() => {
                if (!dirtyFollow || window.confirm('Hay un seguimiento sin guardar. ¿Descartarlo?')) { setAssignmentId(a.id); setFollowing(null); setNote(''); setNextStep('') }
              }}>{a.section_name}<small>{progress.done}/{progress.total}</small></Button>
            })}
          </div>
        </div>
        <div className="kanban-controls" aria-label="Vistas de contenidos">{(['map', 'board', 'comparison'] as const).map(v => <Button key={v} variant={view === v ? 'default' : 'outline'} aria-pressed={view === v} onClick={() => setView(v)}>{v === 'map' ? 'Programa' : v === 'board' ? 'Avance por sección' : 'Comparar secciones'}</Button>)}</div>
      </div>
      {!plan.assignments.length && <Alert variant="warning" className="alert-spaced">No hay secciones disponibles para este programa. Pide a coordinación que registre tu asignación de esta materia, grado y año.</Alert>}
      <div className="kanban-controls"><Button variant="outline" disabled={busy} aria-pressed={showArchive} onClick={() => setShowArchive(!showArchive)}>{showArchive ? 'Ver contenidos activos' : 'Ver contenidos archivados'}</Button><p>Archivar oculta el contenido y sus descendientes del avance activo sin borrar el historial.</p></div>
      {view === 'comparison' && !showArchive ? <div className="content-comparison-scroll" tabIndex={0} role="region" aria-label="Comparativo de avances por sección"><table className="content-comparison"><caption>{plan.title} — avance por sección</caption><thead><tr><th scope="col">Contenido</th>{plan.assignments.map(a => <th key={a.id} scope="col">{a.section_name}</th>)}</tr></thead><tbody>{ordered.map(({ node, depth }) => <tr key={node.id}><th scope="row" style={{ paddingInlineStart: `${depth * 12 + 12}px` }}>{kinds[node.kind]} · {node.title}</th>{plan.assignments.map(a => <td key={a.id}><span className={`content-state content-${summary(node.id, a.id).status}`}>{statusLabel(summary(node.id, a.id).status)}</span></td>)}</tr>)}</tbody></table></div>
        : view === 'board' && !showArchive ? <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragEnd={handleDragEnd}
          accessibility={{
            announcements: {
              onDragStart: ({ active }) => `Arrastrando ${labelFor(Number(active.id))}.`,
              onDragOver: ({ over }) => over ? `Sobre ${columnLabel(over.id)}.` : 'Fuera de una columna.',
              onDragEnd: ({ over }) => over ? `Soltado en ${columnLabel(over.id)}.` : 'Movimiento cancelado.',
              onDragCancel: () => 'Movimiento cancelado.',
            },
          }}
        >
          <p className="panel-note content-drag-help">Arrastra con el asa o usa el selector de estado; también puedes arrastrar con el teclado: enfoca el asa, pulsa Espacio, mueve con flechas y suelta con Espacio.</p>
          <div className="kanban-columns" aria-label={`Tablero de ${sectionName}`}>{statuses.map(status => {
            const cards = columnCards(status.value)
            return <DroppableColumn key={status.value} status={status.value} label={status.label} count={cards.length}>
              <SortableContext items={cards.map(card => card.id)} strategy={verticalListSortingStrategy}>
                <ol className="kanban-list">{cards.map(node => <SortableCard
                  key={node.id}
                  node={node}
                  path={ordered.find(item => item.node.id === node.id)?.path ?? node.title}
                  disabled={blocked}
                >{progressBrief(node)}{statusControl(node)}</SortableCard>)}</ol>
              </SortableContext>
              {!cards.length && <p>Sin contenidos en este estado.</p>}
            </DroppableColumn>
          })}</div>
        </DndContext>
          : <div className="structure-editor">
            <nav className="structure-breadcrumb" aria-label="Ubicación en la estructura">
              <button type="button" className={`structure-crumb${pathUnit == null ? ' is-current' : ''}`} onClick={() => goToUnit(null)} aria-current={pathUnit == null ? 'page' : undefined}>Unidades</button>
              {pathUnit != null && <>
                <span aria-hidden="true">/</span>
                <button type="button" className={`structure-crumb${pathTopic == null ? ' is-current' : ''}`} onClick={() => goToTopic(null)} aria-current={pathTopic == null ? 'page' : undefined}>{plan.nodes.find(n => n.id === pathUnit)?.title ?? 'Unidad'}</button>
              </>}
              {pathTopic != null && <>
                <span aria-hidden="true">/</span>
                <span className="structure-crumb is-current" aria-current="page">{plan.nodes.find(n => n.id === pathTopic)?.title ?? 'Tema'}</span>
              </>}
            </nav>

            {creating == null && (
              <div className="structure-actions">
                {pathUnit == null && <Button disabled={blocked} onClick={() => openCreator('unit', null)}><Plus aria-hidden="true" />Nueva unidad</Button>}
                {pathUnit != null && pathTopic == null && <Button disabled={blocked} onClick={() => openCreator('topic', pathUnit)}><Plus aria-hidden="true" />Nuevo tema</Button>}
                {pathTopic != null && <Button disabled={blocked} onClick={() => openCreator('subtopic', pathTopic)}><Plus aria-hidden="true" />Nuevo subtema</Button>}
              </div>
            )}

            {creating != null && (
              <form className="kanban-form structure-form" aria-label={`${editing ? 'Editar' : 'Crear'} ${kinds[creating].toLowerCase()}`} onSubmit={event => {
                event.preventDefault()
                void mutate(editing ? `nodes/${editing.id}/` : 'nodes/', editing
                  ? { title: nodeTitle.trim(), description: nodeDescription }
                  : { title: nodeTitle.trim(), description: nodeDescription, kind: nodeKind, parent: parent ? Number(parent) : null }, editing ? 'patch' : 'post', () => { closeCreator(); if (!editing) { /* se mantiene el nivel abierto */ } })
              }}>
                <h3>{editing ? `Editar ${kinds[creating].toLowerCase()}` : `Nueva ${kinds[creating].toLowerCase()}`}</h3>
                <div className="field"><label htmlFor="content-title">Título</label><input ref={nodeTitleRef} id="content-title" required maxLength={160} disabled={blocked} value={nodeTitle} onChange={e => setNodeTitle(e.target.value)} /></div>
                <div className="field"><label htmlFor="content-description">Descripción (opcional)</label><textarea id="content-description" maxLength={10000} disabled={blocked} value={nodeDescription} onChange={e => setNodeDescription(e.target.value)} /></div>
                <div className="kanban-controls">
                  <Button type="submit" disabled={blocked || !nodeTitle.trim()}>{busy ? 'Guardando…' : editing ? 'Guardar' : `Crear ${kinds[creating].toLowerCase()}`}</Button>
                  <Button variant="outline" type="button" disabled={busy} onClick={closeCreator}>Cancelar</Button>
                </div>
              </form>
            )}

            {pathUnit == null && activeNodes(null, 'unit').length > 0 && (
              <ul className="structure-units" aria-label="Unidades del programa">
                {activeNodes(null, 'unit').map(unit => {
                  const topics = activeNodes(unit.id, 'topic')
                  return <li key={unit.id} id={`content-node-${unit.id}`}>
                    <button type="button" className="structure-unit" aria-label={`Abrir unidad ${unit.title}`} disabled={blocked} onClick={() => goToUnit(unit.id)}>
                      <span className="structure-unit-main">
                        <strong>{unit.title}</strong>
                        {unit.description && <small>{unit.description}</small>}
                      </span>
                      <span className="structure-count">{topics.length} {topics.length === 1 ? 'tema' : 'temas'}</span>
                      <ChevronRight aria-hidden="true" size={18} />
                    </button>
                    {unit.trackable && progressBrief(unit)}
                    {statusControl(unit)}
              
                    <div className="structure-row-actions">{nodeActions(unit)}</div>
                  </li>
                })}
              </ul>
            )}

            {pathUnit != null && pathTopic == null && (
              <>
                {activeNodes(pathUnit, 'topic').length === 0
                  ? <p className="empty-panel">Esta unidad todavía no tiene temas. Crea el primero con «Nuevo tema».</p>
                  : <ul className="structure-topics" aria-label="Temas de la unidad">
                    {activeNodes(pathUnit, 'topic').map(topic => {
                      const subtopics = activeNodes(topic.id, 'subtopic')
                      return <li key={topic.id} id={`content-node-${topic.id}`}>
                        <button type="button" className="structure-topic" aria-label={`Abrir tema ${topic.title}`} disabled={blocked} onClick={() => goToTopic(topic.id)}>
                          <span className="section-kicker">Tema</span>
                          <strong>{topic.title}</strong>
                          {topic.description && <small>{topic.description}</small>}
                          <span className="structure-count">{subtopics.length} {subtopics.length === 1 ? 'subtema' : 'subtemas'}</span>
                        </button>
                        <div className="structure-row-actions">{nodeActions(topic)}</div>
                      </li>
                    })}
                  </ul>}
              </>
            )}

            {pathTopic != null && (
              <>
                {activeNodes(pathTopic, 'subtopic').length === 0
                  ? <p className="empty-panel">Este tema todavía no tiene subtemas. Crea el primero con «Nuevo subtema».</p>
                  : <ul className="structure-subtopics" aria-label="Subtemas del tema">
                    {activeNodes(pathTopic, 'subtopic').map(subtopic => <li key={subtopic.id} id={`content-node-${subtopic.id}`}>
                      <span className="structure-subtopic-main">
                        <span className="section-kicker">Subtema</span>
                        <strong>{subtopic.title}</strong>
                        {subtopic.description && <small>{subtopic.description}</small>}
                      </span>
                      {subtopic.trackable && progressBrief(subtopic)}
                      {statusControl(subtopic)}
                      <div className="structure-row-actions">{nodeActions(subtopic)}</div>
                    </li>)}
                  </ul>}
              </>
            )}
          </div>}
      {followDialogs()}
      {!ordered.length && <p className="empty-panel">{showArchive ? 'No hay contenidos archivados.' : 'Aún no hay contenidos. Empieza por una unidad y añade sus temas y subtemas.'}</p>}
    </>}
  </section>
}
