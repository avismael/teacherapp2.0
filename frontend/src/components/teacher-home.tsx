import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BarChart3, BookOpen, CalendarDays, ChevronDown, ChevronRight, CircleCheck, CircleX, ClipboardCheck, ClipboardList, Clock, Copy, Download, FileSpreadsheet, FileText, History, Info, Layers, LayoutGrid, List, ListChecks, LoaderCircle, Lock, LogOut, MessageCircle, NotebookPen, Percent, Plus, Printer, RefreshCw, Save, Search, Sigma, Sun, Table, Trash2, Unlock, Upload, Users, X } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FormDialog } from '@/components/ui/form-dialog'
import { RecordActions } from '@/components/record-actions'
import { ConfirmDelete } from '@/components/confirm-delete'
import { ApiError, api, listPath } from '@/lib/api'
import { copyText } from '@/lib/clipboard'
import type {
  AcademicYear,
  Assignment,
  AssignmentReport,
  AssignmentResults,
  AttendanceJustification,
  AttendanceSession,
  AttendanceStatus,
  ClosureAuditEntry,
  Enrollment,
  Evaluation,
  Grade,
  GradeBulkResponse,
  Paginated,
  Period,
  Recovery,
  Rubric,
  RubricCriterion,
  RubricEvaluation,
  RubricLevel,
  RubricSelection,
  SectionReport,
} from '@/types'

type RequestState<T> =
  | { kind: 'loading' }
  | { kind: 'ready'; data: T }
  | { kind: 'error'; message: string }

type DraftStatus = AttendanceStatus | null

const ATTENDANCE_OPTIONS: { value: DraftStatus; label: string }[] = [
  { value: null, label: 'Pendiente' },
  { value: 'present', label: 'Presente' },
  { value: 'absent', label: 'Ausente' },
  { value: 'permission', label: 'Permiso' },
  { value: 'escape', label: 'Escape' },
]

const SHIFT_OPTIONS = [
  { value: 'morning', label: 'Mañana' },
  { value: 'afternoon', label: 'Tarde' },
]

function describeError(cause: unknown) {
  return cause instanceof ApiError
    ? cause.message
    : 'No pudimos cargar la información. Inténtalo de nuevo.'
}

function describeActionError(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.code === 'period_closed') {
      return 'El período está cerrado. Reábrelo con un motivo para modificar notas, rúbricas, recuperaciones o importar CSV.'
    }
    if (cause.code === 'reopen_reason_required') {
      return 'Escribe el motivo de la reapertura antes de confirmar.'
    }
    if (cause.code === 'closure_incomplete') {
      return 'El período no se cerró porque todavía tiene pendientes. Revisa el detalle e inténtalo de nuevo.'
    }
  }
  return describeError(cause)
}

type PendingGroup = { label: string; items: string[] }

const PENDING_LABELS: Record<string, string> = {
  pending_evaluations: 'Evaluaciones pendientes',
  pending_grades: 'Notas pendientes',
  missing_evaluations: 'Evaluaciones faltantes',
  missing_grades: 'Notas faltantes',
  evaluations: 'Evaluaciones',
  grades: 'Notas',
  periods: 'Períodos',
  students: 'Estudiantes',
  errors: 'Errores',
  pending: 'Pendientes',
  detail: 'Detalle',
}

function pendingLabel(key: string) {
  return PENDING_LABELS[key] ?? key.replaceAll('_', ' ')
}

function pendingItemText(item: unknown): string | null {
  if (typeof item === 'string') return item.trim() || null
  if (typeof item === 'number') return String(item)
  if (!item || typeof item !== 'object') return null
  const entry = item as Record<string, unknown>
  const preferred = [
    'student_name',
    'student',
    'evaluation_name',
    'period_name',
    'name',
    'message',
    'detail',
    'error',
    'label',
  ]
  const parts: string[] = []
  for (const key of preferred) {
    const value = entry[key]
    if (typeof value === 'string' && value.trim() && !parts.includes(value.trim())) {
      parts.push(value.trim())
    }
  }
  if (parts.length > 0) return parts.join(' · ')
  const scalars = Object.values(entry)
    .filter(value => typeof value === 'string' || typeof value === 'number')
    .map(String)
  return scalars.length > 0 ? scalars.join(' · ') : null
}

export function closurePendingGroups(cause: unknown): PendingGroup[] {
  if (!(cause instanceof ApiError) || !cause.payload) return []
  const groups: PendingGroup[] = []
  const seen = new Set<string>()
  const addItems = (label: string, value: unknown) => {
    const values = Array.isArray(value) ? value : [value]
    const items = values.map(pendingItemText).filter((item): item is string => Boolean(item))
    if (items.length === 0) return
    const key = `${label}:${items.join('|')}`
    if (seen.has(key)) return
    seen.add(key)
    groups.push({ label, items })
  }
  const visit = (value: unknown, label: string) => {
    if (Array.isArray(value)) {
      addItems(label, value)
      return
    }
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        if (key === 'code') continue
        visit(child, pendingLabel(key))
      }
      return
    }
    if (typeof value === 'string') addItems(label, value)
  }
  const metadataKeys = new Set([
    'code',
    'detail',
    'has_evaluations',
    'evaluation_count',
    'weight_total',
    'weights_complete',
  ])
  for (const [key, value] of Object.entries(cause.payload)) {
    if (metadataKeys.has(key)) continue
    visit(value, pendingLabel(key))
  }
  return groups
}

export type TeacherMode = 'groups' | 'attendance' | 'grades' | 'report'

type Selection =
  | { assignment: Assignment; mode: Exclude<TeacherMode, 'groups'> | 'roster'; date?: string; shift?: string }
  | null

export function TeacherHome({ userId, mode = 'groups', initialAssignmentId, initialDate, initialShift, initialPeriodId, onOpenAttendance }: {
  userId: number; mode?: TeacherMode; initialAssignmentId?: number; initialDate?: string; initialShift?: string; initialPeriodId?: number; onOpenAttendance?: (assignment: number) => void
}) {
  const [state, setState] = useState<RequestState<Assignment[]>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [selection, setSelection] = useState<Selection>(null)
  const autoOpened = useRef(false)

  useEffect(() => {
    let active = true
    setState({ kind: 'loading' })
    api
      .get<Paginated<Assignment>>(listPath('assignments/'))
      .then(page => {
        if (!active) return
        const list = page.results.filter(item => item.teacher === userId)
        setState({ kind: 'ready', data: list })
        if (!autoOpened.current && initialAssignmentId && mode !== 'groups') {
          const target = list.find(item => item.id === initialAssignmentId)
          if (target) {
            autoOpened.current = true
            setSelection({ assignment: target, mode })
          }
        }
      })
      .catch(cause => {
        if (active) setState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [attempt, userId, initialAssignmentId, mode])

  if (selection?.mode === 'roster') {
    return <RosterView assignment={selection.assignment} onBack={() => setSelection(null)} />
  }
  if (selection?.mode === 'attendance') {
    return <AttendanceView assignment={selection.assignment} onBack={() => setSelection(null)} initialDate={selection.date ?? initialDate} initialShift={selection.shift ?? initialShift} backLabel="Volver a asistencia" />
  }
  if (selection?.mode === 'grades') {
    return <GradebookView assignment={selection.assignment} onBack={() => setSelection(null)} backLabel="Volver a notas" initialPeriodId={initialPeriodId} />
  }
  if (selection?.mode === 'report') {
    return <ReportView kind="assignment" assignment={selection.assignment} backLabel="Volver a reportes" onBack={() => setSelection(null)} />
  }
  if (mode === 'groups') {
    return <TeacherGroups
      state={state}
      onRetry={() => setAttempt(value => value + 1)}
      onOpenRoster={assignment => setSelection({ assignment, mode: 'roster' })}
      onOpenAttendance={onOpenAttendance}
    />
  }
  if (mode === 'attendance') {
    return <TeacherAttendance
      state={state}
      initialDate={initialDate}
      initialShift={initialShift}
      onRetry={() => setAttempt(value => value + 1)}
      onOpen={(assignment, date, shift) => setSelection({ assignment, mode: 'attendance', date, shift })}
    />
  }
  if (mode === 'grades') {
    return <TeacherGrades
      state={state}
      onRetry={() => setAttempt(value => value + 1)}
      onOpen={assignment => setSelection({ assignment, mode: 'grades' })}
    />
  }

  const copy = {
    kicker: 'Reportes',
    title: 'Reportes',
    description: 'Elige el grupo cuyo reporte quieres consultar.',
    action: 'Ver reporte',
    icon: FileText,
  }

  return (
    <section className="content-section" aria-labelledby="groups-heading">
      <div className="section-intro">
        <div>
          <p className="section-kicker">{copy.kicker}</p>
          <h2 id="groups-heading">{copy.title}</h2>
        </div>
        <p>{copy.description}</p>
      </div>

      {state.kind === 'loading' && <LoadingPanel message="Cargando tus asignaciones…" />}
      {state.kind === 'error' && (
        <ErrorPanel message={state.message} onRetry={() => setAttempt(value => value + 1)} />
      )}
      {state.kind === 'ready' && state.data.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>Aún no tienes asignaciones</h3>
          <p>Solicita a coordinación que registre tu materia y sección para este año lectivo.</p>
        </div>
      )}
      {state.kind === 'ready' && state.data.length > 0 && (
        <ul className="assignment-grid">
          {state.data.map(assignment => {
            const ActionIcon = copy.icon
            const cardMain = (
              <div className="assignment-card-main">
                <span className="assignment-icon"><BookOpen aria-hidden="true" size={21} /></span>
                <span className="assignment-body">
                  <span className="assignment-title">{assignment.subject_name}</span>
                  <span className="assignment-meta">{assignment.section_name}</span>
                  <span className="assignment-meta">{assignment.academic_year_name} · {assignment.grade}</span>
                </span>
              </div>
            )
            return (
              <li key={assignment.id}>
                <div className="assignment-card">
                  {cardMain}
                  {copy.action && <span className="assignment-actions">
                    <Button variant="outline" onClick={() => setSelection({ assignment, mode })}>
                      <ActionIcon aria-hidden="true" />{copy.action}
                    </Button>
                  </span>}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function stripSectionYear(name: string) {
  return name.replace(/\s*\([^)]*\)\s*$/, '').trim()
}

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

type GroupSection = {
  id: number
  name: string
  sectionName: string
  grade: string
  assignments: Assignment[]
}

function TeacherGroups({ state, onRetry, onOpenRoster, onOpenAttendance }: {
  state: RequestState<Assignment[]>
  onRetry: () => void
  onOpenRoster: (assignment: Assignment) => void
  onOpenAttendance?: (assignment: number) => void
}) {
  const assignments = state.kind === 'ready' ? state.data : []
  const [year, setYear] = useState('')
  const [search, setSearch] = useState('')
  const [grade, setGrade] = useState('all')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [counts, setCounts] = useState<Record<number, number>>({})
  const [countsState, setCountsState] = useState<'loading' | 'ready' | 'error'>('loading')

  const years = useMemo(() => [...new Set(assignments.map(item => item.academic_year_name))]
    .sort((a, b) => b.localeCompare(a, 'es', { numeric: true })), [assignments])
  const activeYear = year && years.includes(year) ? year : (years[0] ?? '')

  useEffect(() => {
    if (state.kind !== 'ready') return
    const firstBySection = new Map<number, Assignment>()
    for (const item of state.data) {
      if (!firstBySection.has(item.section)) firstBySection.set(item.section, item)
    }
    if (firstBySection.size === 0) {
      setCounts({})
      setCountsState('ready')
      return
    }
    let active = true
    setCountsState('loading')
    Promise.all([...firstBySection.entries()].map(([sectionId, item]) =>
      api.get<{ count: number }>(`assignments/${item.id}/roster/?page_size=1`)
        .then(page => [sectionId, page.count] as const)))
      .then(entries => {
        if (!active) return
        setCounts(Object.fromEntries(entries))
        setCountsState('ready')
      })
      .catch(() => { if (active) setCountsState('error') })
    return () => { active = false }
  }, [state])

  const yearAssignments = assignments.filter(item => item.academic_year_name === activeYear)
  const gradeOptions = [...new Set(yearAssignments.map(item => item.grade))]
    .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }))
  const sectionsMap = new Map<number, GroupSection>()
  for (const item of yearAssignments) {
    const current = sectionsMap.get(item.section) ?? {
      id: item.section,
      name: stripSectionYear(item.section_name),
      sectionName: item.section_name,
      grade: item.grade,
      assignments: [],
    }
    current.assignments.push(item)
    sectionsMap.set(item.section, current)
  }
  const allSections = [...sectionsMap.values()].sort((a, b) =>
    a.sectionName.localeCompare(b.sectionName, 'es', { numeric: true }))
  const term = normalizeSearch(search)
  const visibleSections = allSections
    .filter(section => grade === 'all' || section.grade === grade)
    .filter(section => !term
      || normalizeSearch(section.sectionName).includes(term)
      || section.assignments.some(item => normalizeSearch(item.subject_name).includes(term)))
    .map(section => ({
      ...section,
      assignments: [...section.assignments].sort((a, b) =>
        a.subject_name.localeCompare(b.subject_name, 'es', { numeric: true })),
    }))
  const studentsValue = countsState === 'ready'
    ? String(allSections.reduce((sum, section) => sum + (counts[section.id] ?? 0), 0))
    : countsState === 'error' ? '—' : '…'

  return (
    <section className="content-section" aria-labelledby="groups-heading">
      <header className="section-intro groups-intro">
        <div>
          <p className="section-kicker">Docencia</p>
          <h2 id="groups-heading">Mis grupos</h2>
          <p className="groups-subtitle">Consulta tus secciones y abre una asignatura.</p>
        </div>
        {years.length > 0 && <div className="groups-year">
          <CalendarDays aria-hidden="true" size={18} />
          <label className="sr-only" htmlFor="groups-year">Año lectivo</label>
          <select id="groups-year" value={activeYear} onChange={change => { setYear(change.target.value); setGrade('all') }}>
            {years.map(item => <option key={item} value={item}>Año lectivo {item}</option>)}
          </select>
        </div>}
      </header>
      {state.kind === 'loading' && <LoadingPanel message="Cargando tus asignaciones…" />}
      {state.kind === 'error' && (
        <ErrorPanel message={state.message} onRetry={onRetry} />
      )}
      {state.kind === 'ready' && state.data.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>Aún no tienes asignaciones</h3>
          <p>Solicita a coordinación que registre tu materia y sección para este año lectivo.</p>
        </div>
      )}
      {state.kind === 'ready' && state.data.length > 0 && <>
        <section className="groups-summary" aria-label="Resumen de mis grupos">
          <div className="groups-stat">
            <span className="groups-stat-icon tone-blue"><Layers aria-hidden="true" size={22} /></span>
            <div><strong>{allSections.length}</strong><span>Secciones</span></div>
          </div>
          <div className="groups-stat">
            <span className="groups-stat-icon tone-teal"><Users aria-hidden="true" size={22} /></span>
            <div><strong>{studentsValue}</strong><span>Estudiantes</span></div>
          </div>
          <div className="groups-stat">
            <span className="groups-stat-icon tone-purple"><BookOpen aria-hidden="true" size={22} /></span>
            <div><strong>{yearAssignments.length}</strong><span>Asignaciones</span></div>
          </div>
        </section>

        <div className="groups-toolbar">
          <div className="groups-search">
            <Search aria-hidden="true" size={18} />
            <label className="sr-only" htmlFor="groups-search">Buscar sección o asignatura</label>
            <input id="groups-search" type="search" placeholder="Buscar sección o asignatura" value={search}
              onChange={change => setSearch(change.target.value)} />
          </div>
          <div className="groups-grade">
            <label className="sr-only" htmlFor="groups-grade">Filtrar por grado</label>
            <select id="groups-grade" value={grade} onChange={change => setGrade(change.target.value)}>
              <option value="all">Todos los grados</option>
              {gradeOptions.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="groups-view" role="group" aria-label="Vista de secciones">
            <button type="button" className={`groups-view-btn${view === 'grid' ? ' is-active' : ''}`}
              aria-pressed={view === 'grid'} aria-label="Vista de cuadrícula" onClick={() => setView('grid')}>
              <LayoutGrid aria-hidden="true" size={18} />
            </button>
            <button type="button" className={`groups-view-btn${view === 'list' ? ' is-active' : ''}`}
              aria-pressed={view === 'list'} aria-label="Vista de lista" onClick={() => setView('list')}>
              <List aria-hidden="true" size={18} />
            </button>
          </div>
        </div>

        {visibleSections.length === 0
          ? <p className="dashboard-empty">No hay secciones ni asignaturas que coincidan con el filtro.</p>
          : <ul className={`groups-grid${view === 'list' ? ' is-list' : ''}`}>
              {visibleSections.map((section, index) => {
                const count = counts[section.id]
                const countLabel = typeof count === 'number' ? `${count}` : countsState === 'error' ? '—' : '…'
                return <li key={section.id}>
                  <article className={`group-card tone-${index % 3}`} aria-labelledby={`group-${section.id}`}>
                    <header className="group-card-head">
                      <div>
                        <h3 id={`group-${section.id}`}>{section.name}</h3>
                        <p className="group-card-students">
                          <Users aria-hidden="true" size={16} /> {countLabel} estudiantes
                        </p>
                      </div>
                      <span className="group-card-art" aria-hidden="true"><BookOpen size={38} /></span>
                    </header>
                    <p className="group-card-pill">
                      {section.assignments.length} {section.assignments.length === 1 ? 'asignatura' : 'asignaturas'}
                    </p>
                    <ul className="group-subject-list">
                      {section.assignments.map(item => <li key={item.id}>
                        <button type="button" className="group-subject"
                          aria-label={`Abrir ${item.subject_name}, ${item.section_name}`}
                          onClick={() => onOpenRoster(item)}>
                          <span className={`group-subject-icon${item.subject_kind === 'modular' ? ' is-modular' : ''}`}>
                            <BookOpen aria-hidden="true" size={18} />
                          </span>
                          <span className="group-subject-name">{item.subject_name}</span>
                          <ChevronRight aria-hidden="true" size={18} />
                        </button>
                      </li>)}
                    </ul>
                    <Button variant="outline" className="group-attendance-btn" disabled={!onOpenAttendance}
                      onClick={() => onOpenAttendance?.(section.assignments[0].id)}>
                      <ClipboardCheck aria-hidden="true" />Tomar asistencia
                    </Button>
                  </article>
                </li>
              })}
            </ul>}
      </>}
    </section>
  )
}

function TeacherAttendance({ state, initialDate, initialShift, onRetry, onOpen }: {
  state: RequestState<Assignment[]>
  initialDate?: string
  initialShift?: string
  onRetry: () => void
  onOpen: (assignment: Assignment, date: string, shift: string) => void
}) {
  const [date, setDate] = useState(() => initialDate ?? todayIso())
  const [shift, setShift] = useState(() => initialShift ?? (new Date().getHours() < 12 ? 'morning' : 'afternoon'))
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'pending' | 'registered'>('all')
  const [selected, setSelected] = useState<Record<number, number>>({})
  const [counts, setCounts] = useState<Record<number, number>>({})
  const [countsState, setCountsState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [sessionsState, setSessionsState] = useState<RequestState<AttendanceSession[]>>({ kind: 'loading' })
  const [sessionsAttempt, setSessionsAttempt] = useState(0)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [historyState, setHistoryState] = useState<RequestState<AttendanceSession[]>>({ kind: 'ready', data: [] })
  const historyDialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (state.kind !== 'ready') return
    const firstBySection = new Map<number, Assignment>()
    for (const item of state.data) {
      if (!firstBySection.has(item.section)) firstBySection.set(item.section, item)
    }
    if (firstBySection.size === 0) {
      setCounts({})
      setCountsState('ready')
      return
    }
    let active = true
    setCountsState('loading')
    Promise.all([...firstBySection.entries()].map(([sectionId, item]) =>
      api.get<{ count: number }>(`assignments/${item.id}/roster/?page_size=1`)
        .then(page => [sectionId, page.count] as const)))
      .then(entries => {
        if (!active) return
        setCounts(Object.fromEntries(entries))
        setCountsState('ready')
      })
      .catch(() => { if (active) setCountsState('error') })
    return () => { active = false }
  }, [state])

  useEffect(() => {
    let active = true
    setSessionsState({ kind: 'loading' })
    const params = new URLSearchParams({ date, shift, page_size: '100' })
    api.get<Paginated<AttendanceSession> | AttendanceSession[]>(`attendance-sessions/?${params.toString()}`)
      .then(page => { if (active) setSessionsState({ kind: 'ready', data: asSessionPage(page) }) })
      .catch(cause => { if (active) setSessionsState({ kind: 'error', message: describeError(cause) }) })
    return () => { active = false }
  }, [date, shift, sessionsAttempt])

  useEffect(() => {
    if (!historyOpen) return
    const dialog = historyDialog.current
    if (!dialog) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    return () => { if (dialog.open && typeof dialog.close === 'function') dialog.close() }
  }, [historyOpen])

  const assignments = state.kind === 'ready' ? state.data : []
  const sectionsMap = new Map<number, { id: number; name: string; sectionName: string; assignments: Assignment[] }>()
  for (const item of assignments) {
    const current = sectionsMap.get(item.section) ?? {
      id: item.section,
      name: stripSectionYear(item.section_name),
      sectionName: item.section_name,
      assignments: [],
    }
    current.assignments.push(item)
    sectionsMap.set(item.section, current)
  }
  const sessions = sessionsState.kind === 'ready' ? sessionsState.data : []
  const sessionBySection = new Map<number, AttendanceSession>()
  for (const session of sessions) {
    if (!sessionBySection.has(session.section)) sessionBySection.set(session.section, session)
  }
  const sections = [...sectionsMap.values()]
    .sort((a, b) => a.sectionName.localeCompare(b.sectionName, 'es', { numeric: true }))
    .map(section => {
      const session = sessionBySection.get(section.id) ?? null
      const total = counts[section.id] ?? 0
      const recorded = session
        ? new Set(session.entries.filter(entry => entry.status !== null).map(entry => entry.enrollment)).size
        : 0
      const pending = Math.max(total - recorded, 0)
      const complete = Boolean(session) && total > 0 && pending === 0
      return {
        ...section,
        assignments: [...section.assignments].sort((a, b) =>
          a.subject_name.localeCompare(b.subject_name, 'es', { numeric: true })),
        total,
        pending,
        session,
        complete,
      }
    })
  const term = normalizeSearch(search)
  const countsReady = countsState === 'ready' && sessionsState.kind === 'ready'
  const studentsTotal = sections.reduce((sum, section) => sum + section.total, 0)
  const pendingStudents = sections.reduce((sum, section) => sum + section.pending, 0)
  const registeredCount = sections.filter(section => section.complete).length
  const pendingCount = sections.length - registeredCount
  const tabs = [
    { id: 'all' as const, label: 'Todas', count: sections.length },
    { id: 'pending' as const, label: 'Pendientes', count: pendingCount },
    { id: 'registered' as const, label: 'Registradas', count: registeredCount },
  ]
  const visibleSections = sections
    .filter(section => !term || normalizeSearch(section.sectionName).includes(term))
    .filter(section => filter === 'all'
      || (filter === 'pending' ? !section.complete : section.complete))

  function openHistory() {
    setHistoryOpen(true)
    setHistoryState({ kind: 'loading' })
    api.get<Paginated<AttendanceSession> | AttendanceSession[]>('attendance-sessions/?page_size=20')
      .then(page => setHistoryState({ kind: 'ready', data: asSessionPage(page) }))
      .catch(cause => setHistoryState({ kind: 'error', message: describeError(cause) }))
  }

  return (
    <section className="content-section" aria-labelledby="attendance-heading">
      <header className="section-intro groups-intro att-intro">
        <div>
          <p className="section-kicker">Docencia</p>
          <h2 id="attendance-heading">Asistencia</h2>
          <p className="groups-subtitle">Selecciona la sección y la asignatura para registrar la jornada.</p>
        </div>
        <div className="dash-home-filters">
          <div className="field dash-field">
            <label className="sr-only" htmlFor="attendance-date">Fecha</label>
            <input id="attendance-date" type="date" value={date} onChange={change => setDate(change.target.value)} />
          </div>
          <div className="field dash-field dash-field-shift">
            <label className="sr-only" htmlFor="attendance-shift">Turno</label>
            <Sun aria-hidden="true" size={17} />
            <select id="attendance-shift" value={shift} onChange={change => setShift(change.target.value)}>
              <option value="morning">Turno mañana</option>
              <option value="afternoon">Turno tarde</option>
            </select>
          </div>
        </div>
      </header>

      {state.kind === 'loading' && <LoadingPanel message="Cargando tus asignaciones…" />}
      {state.kind === 'error' && <ErrorPanel message={state.message} onRetry={onRetry} />}
      {state.kind === 'ready' && state.data.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>Aún no tienes asignaciones</h3>
          <p>Solicita a coordinación que registre tu materia y sección para este año lectivo.</p>
        </div>
      )}
      {state.kind === 'ready' && state.data.length > 0 && <>
        <section className="dash-summary" aria-label="Resumen de asistencia de hoy">
          <div className="dash-stat">
            <span className="dash-stat-icon dash-stat-icon-blue"><Users aria-hidden="true" size={22} /></span>
            <div className="dash-stat-body">
              <span className="dash-stat-label">Estudiantes</span>
              <strong className="dash-stat-value">{countsState === 'ready' ? studentsTotal : countsState === 'error' ? '—' : '…'}</strong>
            </div>
          </div>
          <div className="dash-stat">
            <span className="dash-stat-icon dash-stat-icon-teal"><ClipboardCheck aria-hidden="true" size={22} /></span>
            <div className="dash-stat-body">
              <span className="dash-stat-label">Secciones registradas</span>
              <strong className="dash-stat-value">{sessionsState.kind === 'ready' ? `${registeredCount} de ${sections.length}` : '…'}</strong>
            </div>
          </div>
          <div className="dash-stat">
            <span className="dash-stat-icon dash-stat-icon-amber"><Clock aria-hidden="true" size={22} /></span>
            <div className="dash-stat-body">
              <span className="dash-stat-label">Sin registrar</span>
              <strong className="dash-stat-value">{countsReady ? pendingStudents : '…'}</strong>
            </div>
          </div>
        </section>

        <article className="dash-card att-card" aria-labelledby="att-today">
          <header className="dash-card-head">
            <span className="dashboard-icon"><ClipboardCheck aria-hidden="true" /></span>
            <h3 id="att-today">Secciones de hoy</h3>
            <div className="att-search">
              <Search aria-hidden="true" size={18} />
              <label className="sr-only" htmlFor="attendance-search">Buscar sección</label>
              <input id="attendance-search" type="search" placeholder="Buscar sección" value={search}
                onChange={change => setSearch(change.target.value)} />
            </div>
          </header>
          <div className="dash-tabs" role="tablist" aria-label="Filtrar secciones">
            {tabs.map(tab => <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              className={`dash-tab${filter === tab.id ? ' is-active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label} ({tab.count})
            </button>)}
          </div>
          {sessionsState.kind === 'loading' && <div className="dash-module-loading" role="status">
            <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={20} /><p>Cargando secciones…</p>
          </div>}
          {sessionsState.kind === 'error' && <ErrorPanel message={sessionsState.message} onRetry={() => setSessionsAttempt(value => value + 1)} />}
          {sessionsState.kind === 'ready' && (visibleSections.length === 0
            ? <p className="dashboard-empty">No hay secciones que coincidan.</p>
            : <div className="att-table-wrap">
                <table className="att-table">
                  <thead>
                    <tr>
                      <th scope="col">Sección</th>
                      <th scope="col">Asignatura</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleSections.map((section, index) => {
                      const selectedId = selected[section.id] ?? section.assignments[0]?.id
                      const chosen = section.assignments.find(item => item.id === selectedId) ?? section.assignments[0]
                      const countLabel = countsState === 'ready'
                        ? String(section.total)
                        : countsState === 'error' ? '—' : '…'
                      const stateLabel = !section.session ? 'Sin registrar' : section.complete ? 'Registrada' : 'Incompleta'
                      const stateTone = !section.session ? 'is-pending' : section.complete ? 'is-ok' : 'is-partial'
                      const actionLabel = !section.session ? 'Tomar asistencia' : section.complete ? 'Ver registro' : 'Continuar'
                      return <tr key={section.id} className="att-row">
                        <th scope="row">
                          <span className="att-section-cell">
                            <span className={`att-illustration tone-${index % 3}`} aria-hidden="true"><BookOpen size={24} /></span>
                            <span className="att-section-text">
                              <strong>{section.name}</strong>
                              <small>{countLabel} estudiantes</small>
                            </span>
                          </span>
                        </th>
                        <td data-label="Asignatura" className="att-subject-cell">
                          <select
                            aria-label={`Asignatura para ${section.name}`}
                            value={selectedId ?? ''}
                            onChange={change => setSelected(current => ({ ...current, [section.id]: Number(change.target.value) }))}
                          >
                            {section.assignments.map(item => <option key={item.id} value={item.id}>{item.subject_name}</option>)}
                          </select>
                          <small>{section.assignments.length} {section.assignments.length === 1 ? 'asignatura' : 'asignaturas'}</small>
                        </td>
                        <td data-label="Estado">
                          <span className={`att-status ${stateTone}`}><Clock aria-hidden="true" size={15} />{stateLabel}</span>
                        </td>
                        <td data-label="Acción">
                          <Button className="att-action" disabled={!chosen} onClick={() => chosen && onOpen(chosen, date, shift)}>
                            <ClipboardCheck aria-hidden="true" />{actionLabel}
                          </Button>
                        </td>
                      </tr>
                    })}
                  </tbody>
                </table>
              </div>)}
          <div className="att-footer">
            <button type="button" className="dash-link-btn" onClick={openHistory}>
              <History aria-hidden="true" size={16} />Ver historial de asistencia
            </button>
          </div>
        </article>
      </>}

      {historyOpen && <dialog
        ref={historyDialog}
        className="att-history-dialog"
        aria-labelledby="att-history-title"
        onCancel={cancel => { cancel.preventDefault(); setHistoryOpen(false) }}
        onClose={() => setHistoryOpen(false)}
        onClick={click => { if (click.target === click.currentTarget) setHistoryOpen(false) }}
      >
        <div className="att-history-inner">
          <header className="att-history-head">
            <div>
              <p className="section-kicker">Asistencia</p>
              <h2 id="att-history-title">Historial de asistencia</h2>
            </div>
            <Button variant="ghost" onClick={() => setHistoryOpen(false)} aria-label="Cerrar historial"><X aria-hidden="true" /></Button>
          </header>
          {historyState.kind === 'loading' && <div className="dash-module-loading" role="status">
            <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={20} /><p>Cargando historial…</p>
          </div>}
          {historyState.kind === 'error' && <p className="dashboard-empty">{historyState.message}</p>}
          {historyState.kind === 'ready' && (historyState.data.length === 0
            ? <p className="dashboard-empty">Aún no hay jornadas registradas.</p>
            : <ul className="att-history-list">
                {historyState.data.map(session => <li key={session.id} className="att-history-row">
                  <div className="att-history-main">
                    <strong>{session.section_name ?? `Sección ${session.section}`}</strong>
                    <small>{session.assignment_subject ?? ''} · {session.date} · {session.shift_label ?? session.shift}</small>
                  </div>
                  <span className="att-history-meta">
                    {session.entries.filter(entry => entry.status !== null).length} registrados
                  </span>
                </li>)}
              </ul>)}
        </div>
      </dialog>}
    </section>
  )
}

function TeacherGrades({ state, onRetry, onOpen }: {
  state: RequestState<Assignment[]>
  onRetry: () => void
  onOpen: (assignment: Assignment) => void
}) {
  const assignments = state.kind === 'ready' ? state.data : []
  const [year, setYear] = useState('')
  const [search, setSearch] = useState('')
  const [grade, setGrade] = useState('all')
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [collapsed, setCollapsed] = useState<string[]>([])

  const years = useMemo(() => [...new Set(assignments.map(item => item.academic_year_name))]
    .sort((a, b) => b.localeCompare(a, 'es', { numeric: true })), [assignments])
  const activeYear = year && years.includes(year) ? year : (years[0] ?? '')
  const yearAssignments = assignments.filter(item => item.academic_year_name === activeYear)
  const gradeOptions = [...new Set(yearAssignments.map(item => item.grade))]
    .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }))

  const groupsMap = new Map<string, {
    id: string
    subjectId: number
    subjectName: string
    subjectKind?: string
    grade: string
    assignments: Assignment[]
  }>()
  for (const item of yearAssignments) {
    const id = `${item.subject}|${item.grade}`
    const current = groupsMap.get(id) ?? {
      id,
      subjectId: item.subject,
      subjectName: item.subject_name,
      subjectKind: item.subject_kind,
      grade: item.grade,
      assignments: [],
    }
    current.assignments.push(item)
    groupsMap.set(id, current)
  }
  const term = normalizeSearch(search)
  const visibleGroups = [...groupsMap.values()]
    .map(group => ({
      ...group,
      assignments: [...group.assignments].sort((a, b) =>
        a.section_name.localeCompare(b.section_name, 'es', { numeric: true })),
    }))
    .filter(group => grade === 'all' || group.grade === grade)
    .filter(group => !term
      || normalizeSearch(group.subjectName).includes(term)
      || group.assignments.some(item => normalizeSearch(item.section_name).includes(term)))
    .sort((a, b) =>
      a.subjectName.localeCompare(b.subjectName, 'es', { numeric: true })
      || a.grade.localeCompare(b.grade, 'es', { numeric: true }))
  const visibleSections = visibleGroups.reduce((sum, group) => sum + group.assignments.length, 0)
  const visibleSubjects = new Set(visibleGroups.map(group => group.subjectId)).size

  function toggleGroup(id: string) {
    setCollapsed(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  return (
    <section className="content-section grades-view" aria-labelledby="grades-heading">
      <header className="section-intro groups-intro">
        <div>
          <p className="section-kicker">Docencia</p>
          <h2 id="grades-heading">Notas</h2>
          <p className="groups-subtitle">Elige una sección para gestionar sus calificaciones.</p>
        </div>
        {years.length > 0 && <div className="groups-year">
          <CalendarDays aria-hidden="true" size={18} />
          <label className="sr-only" htmlFor="grades-year">Año lectivo</label>
          <select id="grades-year" value={activeYear} onChange={change => { setYear(change.target.value); setGrade('all') }}>
            {years.map(item => <option key={item} value={item}>Año lectivo {item}</option>)}
          </select>
        </div>}
      </header>

      {state.kind === 'loading' && <LoadingPanel message="Cargando tus asignaciones…" />}
      {state.kind === 'error' && <ErrorPanel message={state.message} onRetry={onRetry} />}
      {state.kind === 'ready' && state.data.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>Aún no tienes asignaciones</h3>
          <p>Solicita a coordinación que registre tu materia y sección para este año lectivo.</p>
        </div>
      )}
      {state.kind === 'ready' && state.data.length > 0 && <>
        <div className="groups-toolbar">
          <div className="groups-search">
            <Search aria-hidden="true" size={18} />
            <label className="sr-only" htmlFor="grades-search">Buscar sección o asignatura</label>
            <input id="grades-search" type="search" placeholder="Buscar sección o asignatura" value={search}
              onChange={change => setSearch(change.target.value)} />
          </div>
          <div className="groups-grade">
            <label className="sr-only" htmlFor="grades-grade">Filtrar por grado</label>
            <select id="grades-grade" value={grade} onChange={change => setGrade(change.target.value)}>
              <option value="all">Todos los grados</option>
              {gradeOptions.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="groups-view" role="group" aria-label="Vista de asignaturas">
            <button type="button" className={`groups-view-btn${view === 'list' ? ' is-active' : ''}`}
              aria-pressed={view === 'list'} aria-label="Vista de lista" onClick={() => setView('list')}>
              <List aria-hidden="true" size={18} />
            </button>
            <button type="button" className={`groups-view-btn${view === 'grid' ? ' is-active' : ''}`}
              aria-pressed={view === 'grid'} aria-label="Vista de cuadrícula" onClick={() => setView('grid')}>
              <LayoutGrid aria-hidden="true" size={18} />
            </button>
          </div>
        </div>

        {visibleGroups.length === 0
          ? <p className="dashboard-empty">No hay secciones ni asignaturas que coincidan con el filtro.</p>
          : <div className={`grades-groups${view === 'grid' ? ' is-grid' : ''}`}>
              {visibleGroups.map((group, index) => {
                const expanded = !collapsed.includes(group.id)
                const domId = `grade-group-${group.subjectId}-${group.grade.replace(/[^a-zA-Z0-9]/g, '')}`
                return <section key={group.id} className={`grade-group tone-${index % 3}`} aria-labelledby={`${domId}-title`}>
                  <h3 className="grade-group-title" id={`${domId}-title`}>
                    <button
                      type="button"
                      className="grade-group-toggle"
                      aria-expanded={expanded}
                      aria-controls={`${domId}-body`}
                      onClick={() => toggleGroup(group.id)}
                    >
                      <span className="grade-group-art" aria-hidden="true"><BookOpen size={26} /></span>
                      <span className="grade-group-text">
                        <span className="grade-group-name">
                          {group.subjectName}
                          <span className="grade-group-pill">{group.subjectKind === 'modular' ? 'Modular' : 'Regular'}</span>
                        </span>
                        <span className="grade-group-meta">
                          Grado {group.grade} · {group.assignments.length} {group.assignments.length === 1 ? 'sección' : 'secciones'}
                        </span>
                      </span>
                      <ChevronDown aria-hidden="true" size={20} className="grade-group-chevron" />
                    </button>
                  </h3>
                  {expanded && <ul className="grade-group-sections" id={`${domId}-body`}>
                    {group.assignments.map(item => <li key={item.id} className="grade-section-row">
                      <span className="grade-section-art" aria-hidden="true"><Users size={20} /></span>
                      <strong className="grade-section-name">{stripSectionYear(item.section_name)}</strong>
                      <Button className="grade-open-btn" onClick={() => onOpen(item)}>
                        <NotebookPen aria-hidden="true" />Abrir notas<ArrowRight aria-hidden="true" />
                      </Button>
                    </li>)}
                  </ul>}
                </section>
              })}
            </div>}
        <p className="grades-footer-count">
          {visibleSections} {visibleSections === 1 ? 'sección' : 'secciones'} en {visibleSubjects} {visibleSubjects === 1 ? 'asignatura' : 'asignaturas'}
        </p>
      </>}
    </section>
  )
}

async function loadAssignmentRoster(assignment: number): Promise<Enrollment[]> {
  const path = `assignments/${assignment}/roster/`
  const first = listPath(path)
  const students: Enrollment[] = []
  for (let pageNumber = 1; ; pageNumber++) {
    const page = await api.get<Paginated<Enrollment>>(
      pageNumber === 1 ? first : `${first}&page=${pageNumber}`,
    )
    students.push(...page.results)
    if (!page.next) return students
  }
}

function RosterView({ assignment, onBack }: { assignment: Assignment; onBack: () => void }) {
  const [state, setState] = useState<RequestState<Enrollment[]>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setState({ kind: 'loading' })
    loadAssignmentRoster(assignment.id)
      .then(roster => { if (active) setState({ kind: 'ready', data: roster }) })
      .catch(cause => { if (active) setState({ kind: 'error', message: describeError(cause) }) })
    return () => { active = false }
  }, [assignment.id, attempt])

  const counts = { female: 0, male: 0, unspecified: 0 }
  if (state.kind === 'ready') {
    for (const enrollment of state.data) {
      const gender = enrollment.student_gender ?? 'unspecified'
      counts[gender] += 1
    }
  }
  const genderLabel = (gender: Enrollment['student_gender']) =>
    gender === 'female' ? 'Femenino' : gender === 'male' ? 'Masculino' : 'No especificado'

  return (
    <section className="content-section" aria-labelledby="roster-heading">
      <Button variant="ghost" className="back-button" onClick={onBack}>
        <ArrowLeft aria-hidden="true" /> Volver a mis grupos
      </Button>
      <div className="section-intro">
        <div>
          <p className="section-kicker">Nómina de la sección</p>
          <h2 id="roster-heading">{assignment.section_name}</h2>
        </div>
        <p>{assignment.academic_year_name} · {assignment.subject_name}</p>
      </div>

      {state.kind === 'loading' && <LoadingPanel message="Cargando la nómina de la sección…" />}
      {state.kind === 'error' && (
        <ErrorPanel message={state.message} onRetry={() => setAttempt(value => value + 1)} />
      )}
      {state.kind === 'ready' && state.data.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>La sección no tiene estudiantes activos</h3>
          <p>Registro académico o Dirección deben matricular a los estudiantes de esta sección.</p>
        </div>
      )}
      {state.kind === 'ready' && state.data.length > 0 && <>
        <dl className="roster-summary" aria-label="Totales de la sección">
          <div className="roster-stat is-total">
            <dt>Total estudiantes</dt>
            <dd>{state.data.length}</dd>
          </div>
          <div className="roster-stat">
            <dt>Femenino</dt>
            <dd>{counts.female}</dd>
          </div>
          <div className="roster-stat">
            <dt>Masculino</dt>
            <dd>{counts.male}</dd>
          </div>
          <div className="roster-stat">
            <dt>No especificado</dt>
            <dd>{counts.unspecified}</dd>
          </div>
        </dl>
        <ul className="roster-list groups-roster">
          {state.data.map((enrollment, index) => {
            const gender = enrollment.student_gender ?? 'unspecified'
            return <li key={enrollment.id}>
              <span className="roster-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="roster-person">
                <span className="roster-name">{enrollment.student_name}</span>
                <span className="roster-nie">NIE {enrollment.student_nie}</span>
              </span>
              <Badge variant={gender === 'unspecified' ? 'development' : 'default'}>
                {genderLabel(gender)}
              </Badge>
            </li>
          })}
        </ul>
        <p className="panel-note">Solo se incluyen matrículas activas. Los conteos corresponden al género actual registrado por Registro académico.</p>
      </>}
    </section>
  )
}

function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function dateBounds(assignment: Assignment, year?: AcademicYear) {
  const namedYear = /^\d{4}$/.test(assignment.academic_year_name)
    ? assignment.academic_year_name
    : null
  const min = year
    ? (year.start_date ?? '')
    : (namedYear ? `${namedYear}-01-01` : '')
  const end = year
    ? (year.end_date ?? '')
    : (namedYear ? `${namedYear}-12-31` : '')
  const today = todayIso()
  const max = end && end < today ? end : today
  return { min, max }
}

function defaultAttendanceDate(assignment: Assignment) {
  const { min, max } = dateBounds(assignment)
  if (min && max < min) return min
  return max || todayIso()
}

function attendancePath(assignment: number, date: string, shift: string) {
  const params = new URLSearchParams({
    page_size: '100',
    assignment: String(assignment),
    date,
    shift,
  })
  return `attendance-sessions/?${params.toString()}`
}

function asSessionPage(value: Paginated<AttendanceSession> | AttendanceSession[]) {
  return Array.isArray(value) ? value : value.results
}

function draftFrom(roster: Enrollment[], session: AttendanceSession | null) {
  const persisted = new Map(session?.entries.map(entry => [entry.enrollment, entry.status]) ?? [])
  return Object.fromEntries(roster.map(enrollment => [enrollment.id, persisted.get(enrollment.id) ?? null]))
}

function sameDraft(left: Record<number, DraftStatus>, right: Record<number, DraftStatus>) {
  const keys = new Set([...Object.keys(left), ...Object.keys(right)])
  return [...keys].every(key => left[Number(key)] === right[Number(key)])
}

function formatTimestamp(value: string) {
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat('es-SV', { dateStyle: 'medium', timeStyle: 'short' }).format(parsed)
}

function AttendanceView({ assignment, onBack, initialDate: preferredDate, initialShift: preferredShift, backLabel = 'Volver a mis grupos' }: {
  assignment: Assignment; onBack: () => void; initialDate?: string; initialShift?: string; backLabel?: string
}) {
  const [state, setState] = useState<RequestState<{ roster: Enrollment[]; year?: AcademicYear; session: AttendanceSession | null }>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [date, setDate] = useState(() => preferredDate ?? defaultAttendanceDate(assignment))
  const [shift, setShift] = useState(preferredShift ?? SHIFT_OPTIONS[0].value)
  const [draft, setDraft] = useState<Record<number, DraftStatus>>({})
  const [baseline, setBaseline] = useState<Record<number, DraftStatus>>({})
  const [saving, setSaving] = useState(false)
  const [saveResult, setSaveResult] = useState<'idle' | 'saved' | 'error' | 'conflict'>('idle')
  const [saveMessage, setSaveMessage] = useState('')
  const [copyMessage, setCopyMessage] = useState('')
  const [justifications, setJustifications] = useState<Record<number, AttendanceJustification>>({})
  const [studentSearch, setStudentSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const copyTimer = useRef<number | null>(null)
  const saveLock = useRef(false)
  const dirty = !sameDraft(draft, baseline)

  const loadJustifications = useCallback(async (sessionId: number) => {
    try {
      const rows = await api.get<AttendanceJustification[]>(
        `attendance-justifications/?session=${sessionId}`,
      )
      setJustifications(Object.fromEntries(rows.map(row => [row.enrollment, row])))
    } catch {
      setJustifications({})
    }
  }, [])

  useEffect(() => () => {
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
  }, [])

  useEffect(() => {
    let active = true
    setState({ kind: 'loading' })
    setSaveResult('idle')
    setSaveMessage('')
    Promise.all([
      loadAssignmentRoster(assignment.id),
      api.get<Paginated<AcademicYear>>(listPath('academic-years/')),
      api.get<Paginated<AttendanceSession> | AttendanceSession[]>(attendancePath(assignment.id, date, shift)),
    ])
      .then(([roster, yearsPage, sessionsPage]) => {
        if (!active) return
        const session = asSessionPage(sessionsPage)[0] ?? null
        const nextDraft = draftFrom(roster, session)
        setDraft(nextDraft)
        setBaseline(nextDraft)
        setState({
          kind: 'ready',
          data: {
            roster,
            year: yearsPage.results.find(item => item.id === assignment.academic_year),
            session,
          },
        })
        if (session) void loadJustifications(session.id)
        else setJustifications({})
      })
      .catch(cause => {
        if (active) setState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [assignment.academic_year, assignment.id, attempt, date, shift, loadJustifications])

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const bounds = dateBounds(assignment, state.kind === 'ready' ? state.data.year : undefined)
  const validDate = Boolean(date && bounds.min && date >= bounds.min && date <= bounds.max)

  function confirmDiscard() {
    return !dirty || window.confirm('Hay cambios sin guardar. ¿Quieres descartarlos?')
  }

  function handleBack() {
    if (confirmDiscard()) onBack()
  }

  function changeDate(next: string) {
    if (next !== date && confirmDiscard()) setDate(next)
  }

  function changeShift(next: string) {
    if (next !== shift && confirmDiscard()) setShift(next)
  }

  function reloadSession() {
    if (!confirmDiscard()) return
    setAttempt(value => value + 1)
  }

  async function save() {
    if (saveLock.current || saving || state.kind !== 'ready' || !validDate) return
    saveLock.current = true
    setSaving(true)
    setSaveResult('idle')
    setSaveMessage('')
    const entries = state.data.roster.flatMap(enrollment => {
      const status = draft[enrollment.id]
      return status ? [{ enrollment: enrollment.id, status }] : []
    })
    const body = { entries }
    try {
      const session = state.data.session
        ? await api.patch<AttendanceSession>(`attendance-sessions/${state.data.session.id}/`, {
            version: state.data.session.version,
            ...body,
          })
        : await api.post<AttendanceSession>('attendance-sessions/', {
            assignment: assignment.id,
            date,
            shift,
            ...body,
          })
      const nextDraft = draftFrom(state.data.roster, session)
      setDraft(nextDraft)
      setBaseline(nextDraft)
      setState({ kind: 'ready', data: { ...state.data, session } })
      setSaveResult('saved')
      setSaveMessage('Asistencia guardada y confirmada por el servidor.')
      void loadJustifications(session.id)
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setSaveResult('conflict')
        setSaveMessage('Otra sesión modificó este registro. Recarga antes de volver a editar; no sobrescribimos los cambios.')
      } else {
        setSaveResult('error')
        setSaveMessage(describeError(cause))
      }
    } finally {
      saveLock.current = false
      setSaving(false)
    }
  }

  const pendingCount = state.kind === 'ready'
    ? state.data.roster.filter(enrollment => draft[enrollment.id] == null).length
    : 0

  type GenderKey = 'male' | 'female' | 'unspecified'
  type CountBucket = { total: number } & Record<GenderKey, number>
  const emptyBucket = (): CountBucket => ({ total: 0, male: 0, female: 0, unspecified: 0 })
  const counts: Record<'present' | 'absent' | 'permission' | 'escape' | 'pending', CountBucket> = {
    present: emptyBucket(), absent: emptyBucket(), permission: emptyBucket(),
    escape: emptyBucket(), pending: emptyBucket(),
  }
  if (state.kind === 'ready') {
    for (const enrollment of state.data.roster) {
      const status = draft[enrollment.id] ?? 'pending'
      const gender = (enrollment.student_gender ?? 'unspecified') as GenderKey
      counts[status].total += 1
      counts[status][gender] += 1
    }
  }
  const shiftLabel = SHIFT_OPTIONS.find(option => option.value === shift)?.label ?? shift
  const displayDate = date.split('-').reverse().join('/')
  const countLabels: Record<string, string> = {
    pending: 'Pendientes', present: 'Presentes', absent: 'Ausentes',
    permission: 'Permisos', escape: 'Escapes',
  }
  const keyFor = (value: DraftStatus) => value ?? 'pending'
  const bucketFor = (value: DraftStatus) => counts[keyFor(value) as keyof typeof counts]
  const countFor = (value: DraftStatus) => bucketFor(value).total
  const genderText = (bucket: CountBucket) =>
    `M ${bucket.male} · F ${bucket.female}` +
    (bucket.unspecified ? ` · No especificado ${bucket.unspecified}` : '')
  const rosterTotal = state.kind === 'ready' ? state.data.roster.length : 0
  function namesFor(value: DraftStatus) {
    if (state.kind !== 'ready') return []
    return state.data.roster
      .filter(enrollment => (draft[enrollment.id] ?? null) === value)
      .map(enrollment => enrollment.student_name)
  }
  const draftNote = dirty ? '\n(borrador con cambios sin guardar)' : ''
  function listText(value: DraftStatus) {
    const names = namesFor(value)
    return names.length ? names.map(name => `- ${name}`).join('\n') : '- Sin estudiantes en este estado'
  }
  function statusCopy(value: DraftStatus) {
    return [
      `${assignment.subject_name} · ${assignment.section_name}`,
      `${displayDate} · Turno ${shiftLabel}`,
      `${countLabels[keyFor(value)]} (${countFor(value)}):`,
      genderText(bucketFor(value)),
      listText(value),
    ].join('\n') + draftNote
  }
  function summaryCopy() {
    const lines = [
      'Resumen de asistencia',
      `Materia: ${assignment.subject_name}`,
      `Sección: ${assignment.section_name}`,
      `Fecha: ${displayDate} · Turno: ${shiftLabel}`,
      `Total: ${rosterTotal}`,
    ]
    for (const option of ATTENDANCE_OPTIONS) {
      lines.push(`${countLabels[keyFor(option.value)]}: ${countFor(option.value)} (${genderText(bucketFor(option.value))})`)
    }
    lines.push('')
    for (const option of ATTENDANCE_OPTIONS) {
      lines.push(
        `${countLabels[keyFor(option.value)]} (${countFor(option.value)}):`,
        genderText(bucketFor(option.value)),
        listText(option.value),
        '',
      )
    }
    return lines.join('\n').trimEnd() + draftNote
  }
  function whatsappCopy() {
    const lines = [
      `*Asistencia ${assignment.subject_name} · ${assignment.section_name}*`,
      `${displayDate} · Turno ${shiftLabel}`,
      `Total: ${rosterTotal}`,
    ]
    for (const option of ATTENDANCE_OPTIONS) {
      lines.push(`${countLabels[keyFor(option.value)]}: ${countFor(option.value)} (${genderText(bucketFor(option.value))})`)
    }
    const absent = namesFor('absent')
    lines.push('', `Ausentes: ${absent.length ? absent.join(', ') : 'ninguno'}`)
    return lines.join('\n') + draftNote
  }
  async function copy(label: string, text: string) {
    const ok = await copyText(text)
    setCopyMessage(ok ? `Copiado: ${label}` : 'No se pudo copiar. Selecciona el texto manualmente.')
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopyMessage(''), 2500)
  }

  const registeredCount = rosterTotal - pendingCount
  const progressPercent = rosterTotal ? Math.round((registeredCount / rosterTotal) * 100) : 0
  const searchTerm = normalizeSearch(studentSearch)
  const visibleEntries = state.kind === 'ready'
    ? state.data.roster
        .map((enrollment, index) => ({ enrollment, index }))
        .filter(({ enrollment }) => {
          if (statusFilter !== 'all' && keyFor(draft[enrollment.id]) !== statusFilter) return false
          if (!searchTerm) return true
          return normalizeSearch(enrollment.student_name).includes(searchTerm)
            || normalizeSearch(enrollment.student_nie).includes(searchTerm)
        })
    : []
  const optionIcon = (value: DraftStatus) => {
    const key = value ?? 'pending'
    if (key === 'present') return <CircleCheck aria-hidden="true" size={18} />
    if (key === 'absent') return <CircleX aria-hidden="true" size={18} />
    if (key === 'permission') return <FileText aria-hidden="true" size={18} />
    if (key === 'escape') return <LogOut aria-hidden="true" size={18} />
    return <Clock aria-hidden="true" size={18} />
  }

  return (
    <section className="content-section att-take" aria-labelledby="attendance-heading">
      <Button variant="ghost" className="back-button" onClick={handleBack}>
        <ArrowLeft aria-hidden="true" /> {backLabel}
      </Button>
      <header className="section-intro att-take-head">
        <div>
          <h2 id="attendance-heading">Tomar asistencia</h2>
          <p className="att-take-sub">
            <span>{assignment.subject_name} · {assignment.section_name}</span>
            {state.kind === 'ready' && <>
              <span aria-hidden="true"> · </span>
              <span>{state.data.roster.length} {state.data.roster.length === 1 ? 'estudiante activo' : 'estudiantes activos'}</span>
              <span className="att-take-pill">{state.data.session ? 'Registro abierto' : 'Registro nuevo'}</span>
            </>}
          </p>
        </div>
        <div className="dash-home-filters att-take-filters">
          <div className="field dash-field">
            <label className="sr-only" htmlFor="attendance-date">Fecha</label>
            <input
              id="attendance-date"
              type="date"
              value={date}
              min={bounds.min}
              max={bounds.max}
              onChange={event => changeDate(event.target.value)}
              disabled={saving}
              aria-describedby={!validDate ? 'attendance-date-error' : undefined}
              aria-invalid={!validDate}
            />
          </div>
          <div className="field dash-field dash-field-shift">
            <label className="sr-only" htmlFor="attendance-shift">Turno</label>
            <Sun aria-hidden="true" size={17} />
            <select id="attendance-shift" value={shift} onChange={event => changeShift(event.target.value)} disabled={saving}>
              {SHIFT_OPTIONS.map(option => <option key={option.value} value={option.value}>Turno {option.label.toLowerCase()}</option>)}
            </select>
          </div>
        </div>
      </header>
      {!validDate && (
        <p id="attendance-date-error" className="field-error att-date-error">Elige una fecha no futura dentro del año lectivo.</p>
      )}

      {state.kind === 'loading' && <LoadingPanel message="Cargando la jornada y la nómina…" />}
      {state.kind === 'error' && (
        <ErrorPanel message={state.message} onRetry={() => setAttempt(value => value + 1)} />
      )}
      {state.kind === 'ready' && state.data.roster.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>La nómina está vacía</h3>
          <p>Registro académico o Dirección deben matricular a los estudiantes en esta sección. Si falta alguien, solicita revisión sin crear duplicados.</p>
        </div>
      )}
      {state.kind === 'ready' && state.data.roster.length > 0 && (
        <>
          <section className="att-take-summary" aria-label="Estadísticas de la jornada">
            <div className="att-summary-cards">
              {ATTENDANCE_OPTIONS.map(option => {
                const statusKey = keyFor(option.value)
                return <button
                  type="button"
                  key={statusKey}
                  className={`att-sum-card att-sum-${statusKey}`}
                  onClick={() => void copy(countLabels[statusKey], statusCopy(option.value))}
                  aria-label={`Copiar lista: ${countLabels[statusKey]}`}
                >
                  <span className="att-sum-head">{optionIcon(option.value)} {countLabels[statusKey]}</span>
                  <strong>{countFor(option.value)}</strong>
                  <em>{genderText(bucketFor(option.value))}</em>
                  <small><Copy aria-hidden="true" size={14} />Copiar lista</small>
                </button>
              })}
            </div>
            <div className="att-copy-bar">
              {dirty && <span className="attendance-dirty-note">Cambios sin guardar</span>}
              <Button variant="outline" onClick={() => void copy('resumen', summaryCopy())}>
                <Copy aria-hidden="true" />Copiar resumen
              </Button>
              <Button variant="outline" onClick={() => void copy('WhatsApp', whatsappCopy())}>
                <MessageCircle aria-hidden="true" />Copiar para WhatsApp
              </Button>
            </div>
            {copyMessage && <p className="attendance-copy-feedback" role="status">{copyMessage}</p>}
          </section>
          <p className="att-take-note" role="note">
            <strong>Pendiente no equivale a ausente.</strong> Marca solo los estados confirmados.
          </p>

          <article className="dash-card att-list-card" aria-labelledby="att-list-heading">
            <header className="dash-card-head att-list-head">
              <span className="dashboard-icon"><ListChecks aria-hidden="true" /></span>
              <h3 id="att-list-heading">Lista de estudiantes</h3>
              <div className="att-list-tools">
                <div className="att-search">
                  <Search aria-hidden="true" size={18} />
                  <label className="sr-only" htmlFor="attendance-student-search">Buscar por nombre o NIE</label>
                  <input id="attendance-student-search" type="search" placeholder="Buscar por nombre o NIE"
                    value={studentSearch} onChange={event => setStudentSearch(event.target.value)} />
                </div>
                <label className="sr-only" htmlFor="attendance-status-filter">Filtrar por estado</label>
                <select id="attendance-status-filter" value={statusFilter}
                  onChange={event => setStatusFilter(event.target.value)}>
                  <option value="all">Todos los estados</option>
                  {ATTENDANCE_OPTIONS.map(option => <option key={option.value ?? 'pending'} value={option.value ?? 'pending'}>
                    {option.label}
                  </option>)}
                </select>
              </div>
            </header>

            {visibleEntries.length === 0
              ? <p className="dashboard-empty">No hay estudiantes que coincidan con el filtro.</p>
              : <>
                <div className="att-student-head" aria-hidden="true">
                  <span />
                  <span>Estudiante</span>
                  <span className="att-head-opts">
                    {ATTENDANCE_OPTIONS.map(option => <span key={option.value ?? 'pending'} className={`att-head-opt att-opt-${option.value ?? 'pending'}`}>
                      {optionIcon(option.value)} {option.label}
                    </span>)}
                  </span>
                </div>
                <ul className="att-student-list">
                  {visibleEntries.map(({ enrollment, index }) => {
                    const initials = enrollment.student_name.split(/\s+/).filter(Boolean).slice(0, 2)
                      .map(part => part[0]?.toUpperCase() ?? '').join('')
                    return <li key={enrollment.id} className="att-student-row">
                      <span className="att-student-index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="att-student-person">
                        <span className="att-avatar" aria-hidden="true">{initials}</span>
                        <span className="att-student-text">
                          <strong>{enrollment.student_name}</strong>
                          <small>NIE {enrollment.student_nie}</small>
                        </span>
                      </span>
                      <fieldset disabled={saving || saveResult === 'conflict'} className="att-status-fieldset">
                        <legend className="sr-only">Asistencia de {enrollment.student_name}</legend>
                        <div className="att-status-options">
                          {ATTENDANCE_OPTIONS.map(option => {
                            const id = `attendance-${enrollment.id}-${option.value ?? 'pending'}`
                            const optionKey = option.value ?? 'pending'
                            const selected = draft[enrollment.id] === option.value
                            return <label key={id} htmlFor={id} className={`att-status-option att-opt-${optionKey}${selected ? ' is-selected' : ''}`}>
                              <input
                                id={id}
                                type="radio"
                                name={`attendance-${enrollment.id}`}
                                checked={selected}
                                onChange={() => {
                                  setDraft(current => ({ ...current, [enrollment.id]: option.value }))
                                  setSaveResult('idle')
                                  setSaveMessage('')
                                }}
                              />
                              <span className="att-opt-icon">{optionIcon(option.value)}</span>
                              <span className="sr-only">{option.label}</span>
                            </label>
                          })}
                        </div>
                      </fieldset>
                      {draft[enrollment.id] === 'permission' && <div className="attendance-justification-row">
                        {state.data.session
                          ? <JustificationControl
                              sessionId={state.data.session.id}
                              enrollment={enrollment}
                              justification={justifications[enrollment.id]}
                              onChanged={() => void loadJustifications(state.data.session!.id)}
                            />
                          : <p className="panel-note">Guarda la asistencia para adjuntar el justificante del permiso.</p>}
                      </div>}
                    </li>
                  })}
                </ul>
              </>}
          </article>

          {saveResult !== 'idle' && (
            <Alert
              variant={saveResult === 'saved' ? 'success' : saveResult === 'conflict' ? 'warning' : 'danger'}
              title={saveResult === 'saved' ? 'Guardado' : saveResult === 'conflict' ? 'Necesitas recargar' : 'No se pudo guardar'}
              className="alert-spaced"
              action={saveResult === 'conflict'
                ? <Button variant="outline" onClick={reloadSession}><RefreshCw aria-hidden="true" />Recargar registro</Button>
                : undefined}
            >
              <p>{saveMessage}</p>
            </Alert>
          )}

          <div className="att-save-bar">
            <div className="att-save-info">
              <strong>{registeredCount} de {rosterTotal} registrados</strong>
              <div className="att-progress" role="img" aria-label={`${registeredCount} de ${rosterTotal} estudiantes registrados`}>
                <span style={{ width: `${progressPercent}%` }} />
              </div>
              <small>{pendingCount > 0 ? `${pendingCount} estudiante${pendingCount === 1 ? '' : 's'} quedará${pendingCount === 1 ? '' : 'n'} pendiente${pendingCount === 1 ? '' : 's'}.` : 'Todos tienen un estado seleccionado.'}</small>
            </div>
            <Button onClick={save} disabled={saving || !validDate || saveResult === 'conflict' || Boolean(state.data.session && !dirty)}>
              {saving ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Save aria-hidden="true" />}
              {saving ? 'Guardando…' : state.data.session ? 'Guardar corrección' : 'Guardar asistencia'}
            </Button>
          </div>

          {state.data.session && (
            <p className="attendance-audit">
              Creado por {state.data.session.created_by_name} el {formatTimestamp(state.data.session.created_at)}.
              {' '}Última actualización por {state.data.session.updated_by_name} el {formatTimestamp(state.data.session.updated_at)} · versión {state.data.session.version}.
            </p>
          )}
        </>
      )}
      <p className="panel-note">Solo se muestran matrículas activas de tu asignación. Si detectas una discrepancia, repórtala a coordinación.</p>
    </section>
  )
}

function JustificationControl({ sessionId, enrollment, justification, onChanged }: {
  sessionId: number
  enrollment: Enrollment
  justification?: AttendanceJustification
  onChanged: () => void
}) {
  const [file, setFile] = useState<File | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file) {
      setError('Selecciona la imagen del justificante.')
      return
    }
    setBusy(true)
    setError('')
    const form = new FormData()
    form.append('session', String(sessionId))
    form.append('enrollment', String(enrollment.id))
    form.append('file', file)
    form.append('note', note)
    try {
      await api.upload<AttendanceJustification>('attendance-justifications/', form)
      setFile(null)
      setNote('')
      onChanged()
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setBusy(false)
    }
  }

  async function validate() {
    if (!justification) return
    setBusy(true)
    setError('')
    try {
      await api.patch(`attendance-justifications/${justification.id}/`, { status: 'validated' })
      onChanged()
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setBusy(false)
    }
  }

  function download() {
    if (!justification) return
    void api.download(
      `attendance-justifications/${justification.id}/file/`,
      justification.file_name ?? 'justificante',
    ).catch(cause => setError(describeError(cause)))
  }

  return <div className="justification-panel">
    <div className="justification-head">
      <strong>Justificante del permiso</strong>
      <Badge variant={justification?.status === 'validated' ? 'success' : 'development'}>
        {justification?.status_label ?? 'Permiso provisional'}
      </Badge>
    </div>
    {justification ? <>
      <p className="justification-meta">
        {justification.file_name ?? 'Archivo adjunto'}
        {justification.uploaded_by_name ? ` · Cargado por ${justification.uploaded_by_name}` : ''}
        {justification.validated_by_name ? ` · Validado por ${justification.validated_by_name}` : ''}
      </p>
      <div className="kanban-controls">
        <Button variant="outline" onClick={download} disabled={busy}>Ver archivo</Button>
        {justification.status !== 'validated' && <Button onClick={() => void validate()} disabled={busy}>Validar</Button>}
      </div>
    </> : <form className="justification-form" onSubmit={upload}>
      <label>Imagen del justificante<input type="file" accept="image/*" onChange={event => setFile(event.target.files?.[0] ?? null)} disabled={busy} /></label>
      <input value={note} onChange={event => setNote(event.target.value)} placeholder="Motivo (opcional)" maxLength={2000} disabled={busy} />
      <Button type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Adjuntar justificante'}</Button>
    </form>}
    {error && <Alert variant="danger" className="alert-inline">{error}</Alert>}
  </div>
}

/* E3 — notas */
type CellKey = string

function cellKey(evaluationId: number, enrollmentId: number): CellKey {
  return `${evaluationId}:${enrollmentId}`
}

type GradeValue = number | null

function parseGrade(raw: string): GradeValue | 'invalid' {
  const trimmed = raw.trim()
  if (trimmed === '') return null
  if (!/^\d+(\.\d{0,2})?$/.test(trimmed)) return 'invalid'
  const value = Number(trimmed)
  if (!Number.isFinite(value) || value < 0 || value > 10) return 'invalid'
  return Math.round(value * 100) / 100
}

function parseWeight(raw: string): number | 'invalid' {
  const trimmed = raw.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return 'invalid'
  const value = Number(trimmed)
  if (!Number.isFinite(value) || value <= 0 || value > 100) return 'invalid'
  return Math.round(value * 100) / 100
}

function formatGrade(value: number): string {
  return value.toFixed(2)
}

/* E4 — rúbricas, recuperación y CSV (funciones puras) */

export function computeRubricScore(
  criteria: { id: number; weight: number; levels: { id: number; points: number }[] }[],
  selections: RubricSelection[],
): number {
  const byCriterion = new Map(criteria.map(criterion => [criterion.id, criterion]))
  let numerator = 0
  for (const selection of selections) {
    const criterion = byCriterion.get(selection.criterion)
    if (!criterion) continue
    const level = criterion.levels.find(item => item.id === selection.level)
    if (!level) continue
    numerator += level.points * criterion.weight
  }
  return Math.round((numerator / 100) * 100) / 100
}

export function rubricSelectionsComplete(
  criteria: { id: number }[],
  selections: RubricSelection[],
): boolean {
  return criteria.length > 0 && criteria.every(criterion => (
    selections.some(selection => selection.criterion === criterion.id)
  ))
}

export function applyRecovery(original: number, recovery: number | null): number {
  if (recovery == null) return original
  return Math.max(original, Math.min(recovery, 6))
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"'
          index += 1
        } else {
          inQuotes = false
        }
      } else {
        field += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1
      row.push(field)
      field = ''
      if (row.some(cell => cell.trim() !== '')) rows.push(row)
      row = []
    } else {
      field += char
    }
  }
  row.push(field)
  if (row.some(cell => cell.trim() !== '')) rows.push(row)
  return rows
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

export function periodSubtotal(
  evaluations: { id: number; weight: number }[],
  grades: { evaluation: number; enrollment: number; value: number | null }[],
  enrollmentId: number,
): number | null {
  if (evaluations.length === 0) return null
  const totalWeight = evaluations.reduce((sum, evaluation) => sum + evaluation.weight, 0)
  if (Math.abs(totalWeight - 100) > 0.005) return null
  let numerator = 0
  for (const evaluation of evaluations) {
    const grade = grades.find(item => item.evaluation === evaluation.id && item.enrollment === enrollmentId)
    if (!grade || grade.value == null) return null
    numerator += grade.value * evaluation.weight
  }
  return numerator / 100
}

function gradeBaseline(grades: Grade[]): Record<CellKey, GradeValue> {
  const record: Record<CellKey, GradeValue> = {}
  for (const grade of grades) record[cellKey(grade.evaluation, grade.enrollment)] = grade.value
  return record
}

function buildDraft(evaluations: Evaluation[], roster: Enrollment[], grades: Grade[]) {
  const baseline = gradeBaseline(grades)
  const draft: Record<CellKey, string> = {}
  for (const evaluation of evaluations) {
    for (const enrollment of roster) {
      const value = baseline[cellKey(evaluation.id, enrollment.id)]
      draft[cellKey(evaluation.id, enrollment.id)] = value == null ? '' : formatGrade(value)
    }
  }
  return { baseline, draft }
}

function gradeDelta(draft: Record<CellKey, string>, baseline: Record<CellKey, GradeValue>) {
  const cells: { enrollment: number; evaluation: number; value: GradeValue }[] = []
  for (const key of Object.keys(draft)) {
    const parsed = parseGrade(draft[key])
    if (parsed === 'invalid') continue
    const base = baseline[key] ?? null
    if (parsed !== base) {
      const [evaluationId, enrollmentId] = key.split(':').map(Number)
      cells.push({ enrollment: enrollmentId, evaluation: evaluationId, value: parsed })
    }
  }
  return cells
}

function periodsPath(assignmentId: number) {
  const params = new URLSearchParams({ page_size: '100', assignment: String(assignmentId) })
  return `periods/?${params.toString()}`
}

function evaluationsPath(periodId: number) {
  const params = new URLSearchParams({ page_size: '100', period: String(periodId) })
  return `evaluations/?${params.toString()}`
}

function gradesPath(periodId: number) {
  const params = new URLSearchParams({ page_size: '100', period: String(periodId) })
  return `grades/?${params.toString()}`
}

function periodDates(period: Period) {
  if (period.start_date && period.end_date) return `${period.start_date} → ${period.end_date}`
  if (period.start_date) return `Desde ${period.start_date}`
  if (period.end_date) return `Hasta ${period.end_date}`
  return 'Sin fechas definidas'
}

function GradebookView({ assignment, onBack, backLabel = 'Volver a mis grupos', initialPeriodId }: {
  assignment: Assignment; onBack: () => void; backLabel?: string; initialPeriodId?: number
}) {
  const [baseState, setBaseState] = useState<RequestState<{ periods: Period[]; roster: Enrollment[] }>>({ kind: 'loading' })
  const [resultsState, setResultsState] = useState<RequestState<AssignmentResults>>({ kind: 'loading' })
  const [detailState, setDetailState] = useState<RequestState<{ evaluations: Evaluation[]; grades: Grade[] }>>({ kind: 'ready', data: { evaluations: [], grades: [] } })
  const [attempt, setAttempt] = useState(0)
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(initialPeriodId ?? null)
  const [studentSearch, setStudentSearch] = useState('')
  const [gradeTab, setGradeTab] = useState<'grades' | 'evaluations' | 'recovery' | 'results'>('grades')
  const loadedPeriod = useRef<number | null>(null)

  const [showPeriodForm, setShowPeriodForm] = useState(false)
  const [rubricsByEvaluation, setRubricsByEvaluation] = useState<Record<number, Rubric>>({})
  const [rubricTarget, setRubricTarget] = useState<{ evaluation: Evaluation; enrollment: Enrollment } | null>(null)
  const [institution, setInstitution] = useState<{ name: string; centerCode?: string; location?: string }>({ name: 'Institución educativa' })
  const [, setPeriodsOpen] = useState(false)
  const periodsExpanded = true
  const [periodName, setPeriodName] = useState('')
  const [periodStart, setPeriodStart] = useState('')
  const [periodEnd, setPeriodEnd] = useState('')
  const [periodSaving, setPeriodSaving] = useState(false)
  const [periodError, setPeriodError] = useState('')

  const [showEvalForm, setShowEvalForm] = useState(false)
  const [evalName, setEvalName] = useState('')
  const [evalWeight, setEvalWeight] = useState('')
  const [evalSaving, setEvalSaving] = useState(false)
  const [evalError, setEvalError] = useState('')

  const [draft, setDraft] = useState<Record<CellKey, string>>({})
  const [baseline, setBaseline] = useState<Record<CellKey, GradeValue>>({})
  const [saving, setSaving] = useState(false)
  const [saveResult, setSaveResult] = useState<'idle' | 'saved' | 'error' | 'conflict'>('idle')
  const [saveMessage, setSaveMessage] = useState('')
  const saveLock = useRef(false)

  const [rubricEvaluation, setRubricEvaluation] = useState<Evaluation | null>(null)
  const [csvEvaluation, setCsvEvaluation] = useState<Evaluation | null>(null)
  const [reportView, setReportView] = useState<'assignment' | 'section' | null>(null)
  const isModular = assignment.subject_kind === 'modular'

  useEffect(() => {
    let active = true
    // Refresco conservador: con datos en pantalla no se desmonta nada, así no se pierde el foco.
    setBaseState(current => (current.kind === 'ready' ? current : { kind: 'loading' }))
    setResultsState(current => (current.kind === 'ready' ? current : { kind: 'loading' }))
    setSaveResult('idle')
    setSaveMessage('')
    Promise.all([
      api.get<Paginated<Period>>(periodsPath(assignment.id)),
      loadAssignmentRoster(assignment.id),
      api.get<AssignmentResults>(`assignments/${assignment.id}/results/`),
    ])
      .then(([periodsPage, roster, results]) => {
        if (!active) return
        setBaseState({ kind: 'ready', data: { periods: periodsPage.results, roster } })
        setResultsState({ kind: 'ready', data: results })
      })
      .catch(cause => {
        if (!active) return
        setBaseState({ kind: 'error', message: describeError(cause) })
        setResultsState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [attempt, assignment.id])

  useEffect(() => {
    if (selectedPeriodId == null) {
      setDetailState({ kind: 'ready', data: { evaluations: [], grades: [] } })
      return
    }
    let active = true
    // Al cambiar de período se limpia; al refrescar el mismo período se conserva la tabla
    // montada para no perder foco ni posición de lectura.
    if (loadedPeriod.current !== selectedPeriodId) {
      loadedPeriod.current = selectedPeriodId
      setDetailState({ kind: 'loading' })
    } else {
      setDetailState(current => (current.kind === 'ready' ? current : { kind: 'loading' }))
    }
    Promise.all([
      api.get<Paginated<Evaluation>>(evaluationsPath(selectedPeriodId)),
      api.get<Paginated<Grade>>(gradesPath(selectedPeriodId)),
    ])
      .then(([evaluationsPage, gradesPage]) => {
        if (active) setDetailState({ kind: 'ready', data: { evaluations: evaluationsPage.results, grades: gradesPage.results } })
      })
      .catch(cause => {
        if (active) setDetailState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [attempt, selectedPeriodId, assignment.id])

  useEffect(() => {
    if (baseState.kind !== 'ready' || detailState.kind !== 'ready') return
    const next = buildDraft(detailState.data.evaluations, baseState.data.roster, detailState.data.grades)
    setBaseline(next.baseline)
    setDraft(next.draft)
  }, [baseState, detailState])

  const dirty = useMemo(() => {
    return Object.keys(draft).some(key => {
      const parsed = parseGrade(draft[key])
      if (parsed === 'invalid') return true
      return parsed !== (baseline[key] ?? null)
    })
  }, [draft, baseline])

  const invalidCount = useMemo(() => {
    return Object.keys(draft).filter(key => parseGrade(draft[key]) === 'invalid').length
  }, [draft])

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const selectedPeriod = baseState.kind === 'ready'
    ? baseState.data.periods.find(period => period.id === selectedPeriodId) ?? null
    : null
  const selectedPeriodClosed = selectedPeriod?.closed === true
  const weightTotal = selectedPeriod?.weight_total ?? 0

  function applyPeriodUpdate(updated: Period) {
    setBaseState(current => current.kind === 'ready'
      ? {
          kind: 'ready',
          data: {
            ...current.data,
            periods: current.data.periods.map(period => period.id === updated.id ? updated : period),
          },
        }
      : current)
  }

  async function syncSelectedPeriod() {
    if (!selectedPeriod) return
    try {
      const updated = await api.get<Period>(`periods/${selectedPeriod.id}/`)
      applyPeriodUpdate(updated)
    } catch {
      // El aviso de error de la acción sigue siendo la referencia principal.
    }
  }

  function confirmDiscard() {
    return !dirty || window.confirm('Hay notas sin guardar. ¿Quieres descartarlas?')
  }

  function handleBack() {
    if (confirmDiscard()) onBack()
  }

  function selectPeriod(id: number) {
    if (id === selectedPeriodId) return
    if (!confirmDiscard()) return
    setSelectedPeriodId(id)
    setShowEvalForm(false)
    setEvalError('')
  }

  function openPeriodForm() {
    if (!confirmDiscard()) return
    setShowPeriodForm(true)
    setPeriodError('')
  }

  function openEvalForm() {
    if (selectedPeriodId == null) return
    if (!confirmDiscard()) return
    setGradeTab('evaluations')
    setShowEvalForm(true)
    setEvalError('')
  }

  function refreshResults() {
    setResultsState(current => (current.kind === 'ready' ? current : { kind: 'loading' }))
    api.get<AssignmentResults>(`assignments/${assignment.id}/results/`)
      .then(data => setResultsState({ kind: 'ready', data }))
      .catch(cause => setResultsState({ kind: 'error', message: describeError(cause) }))
  }

  useEffect(() => {
    let active = true
    api.get<{ settings?: Record<string, string> }>('report-settings/')
      .then(payload => {
        if (!active) return
        const settings = (payload?.settings ?? payload ?? {}) as Record<string, string>
        const location = [settings.department, settings.municipality].filter(Boolean).join(' · ')
        setInstitution({
          name: settings.institution_name?.trim() || 'Institución educativa',
          centerCode: settings.center_code?.trim() || undefined,
          location: location || undefined,
        })
      })
      .catch(() => { /* sin configuración institucional se imprime con el respaldo */ })
    return () => { active = false }
  }, [])

  const printMeta = {
    institution: institution.name,
    centerCode: institution.centerCode,
    location: institution.location,
    subject: assignment.subject_name,
    section: assignment.section_name,
    year: assignment.academic_year_name,
    periodName: selectedPeriod?.name,
  }

  const evaluationIdsKey = detailState.kind === 'ready'
    ? detailState.data.evaluations.map(evaluation => evaluation.id).join(',')
    : ''
  useEffect(() => {
    if (!evaluationIdsKey) { setRubricsByEvaluation({}); return }
    let active = true
    const ids = evaluationIdsKey.split(',').map(Number)
    Promise.all(ids.map(id => api.get<Rubric[]>(rubricsPath(id)).catch(() => [] as Rubric[])))
      .then(lists => {
        if (!active) return
        const next: Record<number, Rubric> = {}
        ids.forEach((id, index) => { const rubric = lists[index]?.[0]; if (rubric) next[id] = rubric })
        setRubricsByEvaluation(next)
      })
      .catch(() => { if (active) setRubricsByEvaluation({}) })
    return () => { active = false }
  }, [evaluationIdsKey])

  function openRubric(evaluation: Evaluation) {
    if (!confirmDiscard()) return
    setRubricEvaluation(evaluation)
  }

  function openCsv(evaluation: Evaluation) {
    if (!confirmDiscard()) return
    setCsvEvaluation(evaluation)
  }

  function openReport(kind: 'assignment' | 'section') {
    if (!confirmDiscard()) return
    setReportView(kind)
  }

  function reloadAfterRubric() {
    setAttempt(value => value + 1)
    refreshResults()
  }

  async function createPeriod() {
    const name = periodName.trim()
    if (!name) {
      setPeriodError(isModular ? 'Indica el nombre del módulo.' : 'Indica el nombre del período.')
      return
    }
    setPeriodSaving(true)
    setPeriodError('')
    try {
      const period = await api.post<Period>('periods/', {
        assignment: assignment.id,
        name,
        start_date: periodStart || null,
        end_date: periodEnd || null,
      })
      setPeriodName('')
      setPeriodStart('')
      setPeriodEnd('')
      setShowPeriodForm(false)
      setSelectedPeriodId(period.id)
      setAttempt(value => value + 1)
    } catch (cause) {
      setPeriodError(describeError(cause))
    } finally {
      setPeriodSaving(false)
    }
  }

  async function createEvaluation() {
    if (selectedPeriodClosed) {
      setEvalError('El período está cerrado. Reábrelo con un motivo para crear evaluaciones.')
      return
    }
    const name = evalName.trim()
    if (!name) {
      setEvalError('Indica el nombre de la evaluación.')
      return
    }
    const weight = parseWeight(evalWeight)
    if (weight === 'invalid') {
      setEvalError('Indica un peso mayor que 0 y hasta 100, con dos decimales.')
      return
    }
    const previewSum = Math.round((weightTotal + weight) * 100) / 100
    if (previewSum > 100) {
      setEvalError(`La suma de pesos superaría 100% (quedaría en ${formatGrade(previewSum)}%). El servidor lo rechaza.`)
      return
    }
    setEvalSaving(true)
    setEvalError('')
    try {
      await api.post<Evaluation>('evaluations/', { period: selectedPeriodId, name, weight })
      setEvalName('')
      setEvalWeight('')
      setShowEvalForm(false)
      setAttempt(value => value + 1)
    } catch (cause) {
      setEvalError(describeActionError(cause))
      if (cause instanceof ApiError && cause.code === 'period_closed') syncSelectedPeriod()
    } finally {
      setEvalSaving(false)
    }
  }

  async function saveGrades() {
    if (saveLock.current || saving || detailState.kind !== 'ready' || !selectedPeriod || selectedPeriodClosed) return
    if (Object.keys(draft).some(key => parseGrade(draft[key]) === 'invalid')) {
      setSaveResult('error')
      setSaveMessage('Revisa las notas: deben estar entre 0.00 y 10.00 con hasta dos decimales. La nota pendiente se deja vacía.')
      return
    }
    const cells = gradeDelta(draft, baseline)
    if (cells.length === 0) return
    saveLock.current = true
    setSaving(true)
    setSaveResult('idle')
    setSaveMessage('')
    try {
      const response = await api.post<GradeBulkResponse>('grades/bulk/', {
        period: selectedPeriod.id,
        version: selectedPeriod.version,
        grades: cells,
      })
      setDetailState(current => current.kind === 'ready'
        ? { kind: 'ready', data: { ...current.data, grades: response.grades } }
        : current)
      setBaseState(current => current.kind === 'ready'
        ? {
            kind: 'ready',
            data: {
              ...current.data,
              periods: current.data.periods.map(period => (
                period.id === selectedPeriod.id ? { ...period, version: response.version } : period
              )),
            },
          }
        : current)
      setSaveResult('saved')
      setSaveMessage('Notas guardadas y confirmadas por el servidor.')
      refreshResults()
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409 && cause.code === 'grading_conflict') {
        setSaveResult('conflict')
        setSaveMessage('Otra sesión modificó este período. Recarga antes de volver a editar; no sobrescribimos los cambios.')
      } else {
        setSaveResult('error')
        setSaveMessage(describeActionError(cause))
        if (cause instanceof ApiError && cause.code === 'period_closed') syncSelectedPeriod()
      }
    } finally {
      saveLock.current = false
      setSaving(false)
    }
  }

  function reloadAfterConflict() {
    if (!confirmDiscard()) return
    setSaveResult('idle')
    setSaveMessage('')
    setAttempt(value => value + 1)
  }

  const weightPreview = showEvalForm
    ? (parseWeight(evalWeight) === 'invalid'
        ? null
        : Math.round((weightTotal + (parseWeight(evalWeight) as number)) * 100) / 100)
    : null

  if (reportView) {
    return (
      <ReportView
        kind={reportView}
        assignment={assignment}
        sectionId={assignment.section}
        sectionName={assignment.section_name}
        onBack={() => setReportView(null)}
      />
    )
  }

  return (
    <section className="content-section gradebook-view" data-grade-tab={gradeTab} aria-labelledby="gradebook-heading">
      <Button variant="ghost" className="back-button" onClick={handleBack}>
        <ArrowLeft aria-hidden="true" /> {backLabel}
      </Button>
      <header className="section-intro grade-register-head">
        <div>
          <h2 id="gradebook-heading">Registro de notas</h2>
          <p className="grade-register-sub">
            <span>{assignment.subject_name} · {assignment.section_name} · {assignment.academic_year_name}</span>
            {baseState.kind === 'ready' && <>
              <span aria-hidden="true"> · </span>
              <span>{baseState.data.roster.length} {baseState.data.roster.length === 1 ? 'estudiante' : 'estudiantes'}</span>
            </>}
          </p>
        </div>
        <div className="report-entry grade-register-actions">
          <Button variant="outline" onClick={() => openReport('assignment')}>
            <FileText aria-hidden="true" />Reporte de la asignación
          </Button>
          <Button variant="outline" onClick={() => openReport('section')}>
            <FileText aria-hidden="true" />Consolidado de la sección
          </Button>
        </div>
      </header>

      {baseState.kind === 'loading' && <LoadingPanel message="Cargando períodos y resultados…" />}
      {baseState.kind === 'error' && (
        <ErrorPanel message={baseState.message} onRetry={() => setAttempt(value => value + 1)} />
      )}
      {baseState.kind === 'ready' && baseState.data.roster.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>La nómina está vacía</h3>
          <p>Registro académico o Dirección deben matricular a los estudiantes en esta sección para poder ingresar notas.</p>
        </div>
      )}
      {baseState.kind === 'ready' && (
        <>
          <section className="gradebook-block gradebook-accordion grade-period-bar" aria-labelledby="periods-heading">
            <h3 id="periods-heading" className="accordion-heading">
              <button
                type="button"
                className="accordion-toggle"
                aria-expanded={periodsExpanded}
                aria-controls="periods-panel"
                onClick={() => setPeriodsOpen(!periodsExpanded)}
              >
                <span>{isModular ? 'Módulos' : 'Períodos evaluativos'}</span>
                <span className="accordion-meta">
                  {baseState.data.periods.length === 0
                    ? (isModular ? 'Sin módulos' : 'Sin períodos')
                    : `${baseState.data.periods.length} ${baseState.data.periods.length === 1 ? (isModular ? 'módulo' : 'período') : (isModular ? 'módulos' : 'períodos')}${selectedPeriod ? ` · ${selectedPeriod.name}` : ''}`}
                </span>
                {periodsExpanded
                  ? <ChevronDown aria-hidden="true" size={18} />
                  : <ChevronRight aria-hidden="true" size={18} />}
              </button>
            </h3>
            {periodsExpanded && <div id="periods-panel" className="accordion-body">
              <div className="resource-heading">
                <p className="resource-description">
                  {isModular
                    ? 'Cada módulo agrupa actividades evaluadas que promedian a su nota final.'
                    : 'Los períodos los define el calendario institucional. Agrupa evaluaciones con pesos que suman 100% para publicar totales.'}
                </p>
                {isModular && (
                  <Button variant="outline" onClick={openPeriodForm} disabled={periodSaving}>
                    <Plus aria-hidden="true" />Nuevo módulo
                  </Button>
                )}
              </div>

            {showPeriodForm && (
              <form className="resource-form gradebook-form" onSubmit={event => { event.preventDefault(); createPeriod() }}>
                {periodError && <Alert variant="danger" className="alert-form">{periodError}</Alert>}
                <div className="field">
                  <label htmlFor="period-name">Nombre<span aria-hidden="true"> *</span></label>
                  <input id="period-name" value={periodName} onChange={event => setPeriodName(event.target.value)} autoComplete="off" />
                </div>
                <div className="gradebook-form-grid">
                  <div className="field">
                    <label htmlFor="period-start">Fecha de inicio (opcional)</label>
                    <input id="period-start" type="date" value={periodStart} onChange={event => setPeriodStart(event.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="period-end">Fecha de fin (opcional)</label>
                    <input id="period-end" type="date" value={periodEnd} onChange={event => setPeriodEnd(event.target.value)} />
                  </div>
                </div>
                <Button type="submit" disabled={periodSaving}>
                  {periodSaving ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Plus aria-hidden="true" />}
                  {periodSaving ? 'Creando…' : isModular ? 'Crear módulo' : 'Crear período'}
                </Button>
              </form>
            )}

            {baseState.data.periods.length === 0 && !showPeriodForm && (
              <div className="empty-panel">
                <Sigma aria-hidden="true" size={30} />
                <h3>{isModular ? 'Aún no hay módulos' : 'Aún no hay períodos'}</h3>
                <p>{isModular
                  ? 'Crea el primer módulo para registrar sus actividades y notas.'
                  : 'Los períodos se crean desde el calendario institucional, en administración.'}
                </p>
              </div>
            )}

            {baseState.data.periods.length > 0 && (
              <ul className="period-list">
                {baseState.data.periods.map(period => {
                  const isSelected = period.id === selectedPeriodId
                  return (
                    <li key={period.id}>
                      <div className={`period-row${isSelected ? ' is-active' : ''}`}>
                        <button
                          type="button"
                          className="period-select"
                          onClick={() => selectPeriod(period.id)}
                          aria-pressed={isSelected}
                        >
                          <span className="period-main">
                            <strong>{period.name}</strong>
                            <small>{periodDates(period)} · {period.closed ? 'Cerrado' : 'Abierto'}</small>
                          </span>
                          <span className="period-weight">Pesos: {formatGrade(period.weight_total)}%</span>
                          <Badge variant={period.complete ? 'success' : 'development'}>
                            {period.complete ? 'Completo' : 'Configuración incompleta'}
                          </Badge>
                        </button>
                        {!period.academic_period && (
                          <RecordActions iconOnly editForm="dialog" label={`módulo ${period.name}`} endpoint={`periods/${period.id}/`} disabled={saving || period.closed} beforeAction={confirmDiscard} fields={[
                            { name: 'name', label: 'Nombre del módulo', value: period.name, required: true },
                            { name: 'start_date', label: 'Inicio del módulo', value: period.start_date, type: 'date' },
                            { name: 'end_date', label: 'Fin del módulo', value: period.end_date, type: 'date' },
                          ]} onSaved={() => {
                            setSelectedPeriodId(null); setAttempt(a => a + 1)
                          }} />
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
            </div>}
            {selectedPeriod && (
              <PeriodClosurePanel period={selectedPeriod} onUpdated={applyPeriodUpdate} />
            )}
          </section>

          {selectedPeriod && (
            <div className="grade-tabs" role="tablist" aria-label="Secciones de la libreta">
              <button
                type="button"
                role="tab"
                aria-selected={gradeTab === 'grades'}
                className={`grade-tab${gradeTab === 'grades' ? ' is-active' : ''}`}
                onClick={() => setGradeTab('grades')}
              >
                <Table aria-hidden="true" size={18} />Calificaciones
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={gradeTab === 'evaluations'}
                className={`grade-tab${gradeTab === 'evaluations' ? ' is-active' : ''}`}
                onClick={() => setGradeTab('evaluations')}
              >
                <ClipboardCheck aria-hidden="true" size={18} />Evaluaciones{detailState.kind === 'ready' ? ` (${detailState.data.evaluations.length})` : ''}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={gradeTab === 'recovery'}
                className={`grade-tab${gradeTab === 'recovery' ? ' is-active' : ''}`}
                onClick={() => setGradeTab('recovery')}
              >
                <RefreshCw aria-hidden="true" size={18} />Recuperación
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={gradeTab === 'results'}
                className={`grade-tab${gradeTab === 'results' ? ' is-active' : ''}`}
                onClick={() => setGradeTab('results')}
              >
                <BarChart3 aria-hidden="true" size={18} />Resultados
              </button>
            </div>
          )}

          {selectedPeriod && (
            <section className="gradebook-block gradebook-evals" aria-labelledby="evaluations-heading">
              <div className="resource-heading">
                <h3 id="evaluations-heading">Evaluaciones de {selectedPeriod.name}</h3>
              </div>

              {selectedPeriodClosed && (
                <div className="gradebook-help period-closed-notice">
                  <strong>Período cerrado.</strong> No se pueden editar notas, crear evaluaciones, modificar rúbricas ni importar CSV.
                  La recuperación también está bloqueada. Reabre el período con un motivo para corregir.
                </div>
              )}

              {showEvalForm && (
                <FormDialog
                  title={`Nueva evaluación · ${selectedPeriod.name}`}
                  description="El peso se suma al del período y no puede superar 100%."
                  busy={evalSaving}
                  onClose={() => { setShowEvalForm(false); setEvalError('') }}
                  onSubmit={event => { event.preventDefault(); createEvaluation() }}
                  footer={
                    <>
                      <Button variant="outline" type="button" disabled={evalSaving} onClick={() => { setShowEvalForm(false); setEvalError('') }}>Cancelar</Button>
                      <Button type="submit" disabled={evalSaving}>
                        {evalSaving ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Plus aria-hidden="true" />}
                        {evalSaving ? 'Creando…' : 'Crear evaluación'}
                      </Button>
                    </>
                  }
                >
                  {evalError && <Alert variant="danger" className="alert-form">{evalError}</Alert>}
                  <div className="gradebook-form-grid">
                    <div className="field">
                      <label htmlFor="eval-name">Nombre<span aria-hidden="true"> *</span></label>
                      <input id="eval-name" value={evalName} onChange={event => setEvalName(event.target.value)} autoComplete="off" />
                    </div>
                    <div className="field">
                      <label htmlFor="eval-weight">Peso (%)<span aria-hidden="true"> *</span></label>
                      <input id="eval-weight" inputMode="decimal" value={evalWeight} onChange={event => setEvalWeight(event.target.value)} placeholder="p. ej. 50" />
                    </div>
                  </div>
                  {weightPreview !== null && (
                    <p className="weight-summary" aria-live="polite">
                      Suma de pesos con esta evaluación: <strong>{formatGrade(weightPreview)}%</strong>
                      {weightPreview > 100 ? ' — supera 100% y el servidor lo rechaza.' : ' de 100%.'}
                    </p>
                  )}
                </FormDialog>
              )}

              {detailState.kind === 'loading' && <LoadingPanel message="Cargando evaluaciones y notas…" />}
              {detailState.kind === 'error' && (
                <ErrorPanel message={detailState.message} onRetry={() => setAttempt(value => value + 1)} />
              )}
              {detailState.kind === 'ready' && detailState.data.evaluations.length === 0 && !showEvalForm && (
                <div className="empty-panel">
                  <Percent aria-hidden="true" size={30} />
                  <h3>Este período no tiene evaluaciones</h3>
                  <p>Crea evaluaciones con su peso para poder ingresar notas.</p>
                  <Button variant="outline" onClick={openEvalForm} disabled={evalSaving || selectedPeriodClosed}>
                    <Plus aria-hidden="true" />Nueva evaluación
                  </Button>
                </div>
              )}
              {detailState.kind === 'ready' && detailState.data.evaluations.length > 0 && (
                <>
                  <div className="eval-summary" aria-live="polite">
                    <span>Suma de pesos del período</span>
                    <strong>{formatGrade(weightTotal)}%</strong>
                    <small>
                      {selectedPeriod.complete
                        ? 'Configuración completa: los pesos suman 100%.'
                        : `Falta ${formatGrade(100 - weightTotal)}% para completar.`}
                    </small>
                  </div>
                  <ul className="eval-list grade-evals-panel" id="grade-evaluaciones">
                    {detailState.data.evaluations.map(evaluation => (
                      <li key={evaluation.id} className="eval-row">
                        <span className="eval-name">{evaluation.name}</span>
                        <Badge variant="default">{formatGrade(evaluation.weight)}%</Badge>
                        <div className="eval-actions">
                          <Button
                            variant="ghost"
                            className="icon-button"
                            aria-label={`Rúbrica de la evaluación ${evaluation.name}`}
                            onClick={() => openRubric(evaluation)}
                            disabled={selectedPeriodClosed}
                            title={selectedPeriodClosed ? 'El período está cerrado. Reábrelo para editar la rúbrica.' : 'Rúbrica'}
                          >
                            <ClipboardList aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            className="icon-button"
                            aria-label={`Importar CSV de la evaluación ${evaluation.name}`}
                            onClick={() => openCsv(evaluation)}
                            title="Importar CSV"
                          >
                            <FileSpreadsheet aria-hidden="true" />
                          </Button>
                          <RecordActions iconOnly editForm="dialog" label={`evaluación ${evaluation.name}`} endpoint={`evaluations/${evaluation.id}/`} disabled={saving || selectedPeriodClosed} beforeAction={confirmDiscard} fields={[
                            { name: 'name', label: 'Nombre de la evaluación', value: evaluation.name, required: true },
                            { name: 'weight', label: 'Peso (%)', value: evaluation.weight, type: 'number', required: true },
                          ]} onSaved={() => setAttempt(a => a + 1)} />
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="gradebook-help">
                    <Info aria-hidden="true" size={18} />
                    <span><strong>Pendiente no equivale a 0.00.</strong> Deja la celda vacía para que la nota quede pendiente; escribe 0.00 solo para una nota real de cero.</span>
                  </div>
                  <div className="grade-toolbar">
                    <div className="att-search grade-search">
                      <Search aria-hidden="true" size={18} />
                      <label className="sr-only" htmlFor="grade-student-search">Buscar estudiante</label>
                      <input id="grade-student-search" type="search" placeholder="Buscar estudiante"
                        value={studentSearch} onChange={event => setStudentSearch(event.target.value)} />
                    </div>
                    <span className={`grade-weight-badge${weightTotal === 100 ? ' is-complete' : ''}`}>
                      {weightTotal === 100 && <CircleCheck aria-hidden="true" size={18} />}
                      Ponderación {formatGrade(weightTotal)}%
                    </span>
                    <Button className="grade-new-eval" onClick={openEvalForm} disabled={evalSaving || selectedPeriodClosed}>
                      <Plus aria-hidden="true" />Nueva evaluación
                    </Button>
                  </div>
                  <div className="grade-table-wrap" id="grade-calificaciones">
                    <table className="grade-table">
                      <thead>
                        <tr>
                          <th scope="col">Estudiante</th>
                          {detailState.data.evaluations.map(evaluation => (
                            <th scope="col" key={evaluation.id}>
                              {evaluation.name}<span>{formatGrade(evaluation.weight)}%</span>
                            </th>
                          ))}
                          <th scope="col">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {baseState.data.roster
                          .filter(enrollment => {
                            const term = normalizeSearch(studentSearch)
                            return !term
                              || normalizeSearch(enrollment.student_name).includes(term)
                              || normalizeSearch(enrollment.student_nie).includes(term)
                          })
                          .map((enrollment, rowIndex) => {
                            const initials = enrollment.student_name.split(/\s+/).filter(Boolean).slice(0, 2)
                              .map(part => part[0]?.toUpperCase() ?? '').join('')
                            const subtotal = weightTotal === 100
                              ? detailState.data.evaluations.reduce<number | null>((acc, evaluation) => {
                                  if (acc === null) return null
                                  const parsed = parseGrade(draft[cellKey(evaluation.id, enrollment.id)] ?? '')
                                  if (typeof parsed !== 'number') return null
                                  return acc + parsed * evaluation.weight
                                }, 0)
                              : null
                            return (
                          <tr key={enrollment.id}>
                            <th scope="row">
                              <span className="grade-student-cell">
                                <span className={`grade-avatar tone-${rowIndex % 6}`} aria-hidden="true">{initials}</span>
                                <span className="grade-student-text">
                                  <span className="grade-student">{enrollment.student_name}</span>
                                  <small className="sr-only">NIE {enrollment.student_nie}</small>
                                </span>
                              </span>
                            </th>
                            {detailState.data.evaluations.map(evaluation => {
                              const key = cellKey(evaluation.id, enrollment.id)
                              const raw = draft[key] ?? ''
                              const parsed = parseGrade(raw)
                              const isPending = raw.trim() === ''
                              const invalid = parsed === 'invalid'
                              return (
                                <td key={evaluation.id} className={`grade-cell${isPending ? ' is-pending' : ''}${invalid ? ' is-invalid' : ''}`}>
                                  <div className="grade-cell-input">
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={raw}
                                    aria-label={`Nota de ${enrollment.student_name} en ${evaluation.name}`}
                                    placeholder="Pendiente"
                                    aria-invalid={invalid || undefined}
                                    disabled={saving || saveResult === 'conflict' || selectedPeriodClosed}
                                    onChange={event => {
                                      setDraft(current => ({ ...current, [key]: event.target.value }))
                                      setSaveResult('idle')
                                      setSaveMessage('')
                                    }}
                                  />
                                  {rubricsByEvaluation[evaluation.id] && (
                                    <Button
                                      variant="ghost"
                                      className="icon-button grade-rubric-button"
                                      aria-label={`Usar rúbrica de ${evaluation.name} para ${enrollment.student_name}`}
                                      title={selectedPeriodClosed ? 'El período está cerrado. Reábrelo para valorar la rúbrica.' : 'Usar rúbrica'}
                                      disabled={selectedPeriodClosed || saving || saveResult === 'conflict'}
                                      onClick={() => setRubricTarget({ evaluation, enrollment })}
                                    >
                                      <ClipboardList aria-hidden="true" />
                                    </Button>
                                  )}
                                  </div>
                                </td>
                              )
                            })}
                            <td className="grade-subtotal" key="subtotal">
                              {subtotal === null ? '—' : (subtotal / 100).toFixed(2)}
                            </td>
                          </tr>
                            )
                          })}
                      </tbody>
                    </table>
                  </div>

                  {saveResult !== 'idle' && (
                    <Alert
                      variant={saveResult === 'saved' ? 'success' : saveResult === 'conflict' ? 'warning' : 'danger'}
                      title={saveResult === 'saved' ? 'Guardado' : saveResult === 'conflict' ? 'Necesitas recargar' : 'No se pudo guardar'}
                      className="alert-spaced"
                      action={saveResult === 'conflict'
                        ? <Button variant="outline" onClick={reloadAfterConflict}><RefreshCw aria-hidden="true" />Recargar período</Button>
                        : undefined}
                    >
                      <p>{saveMessage}</p>
                    </Alert>
                  )}

                  {(() => {
                    const evaluations = detailState.data.evaluations
                    const totalCells = baseState.data.roster.length * evaluations.length
                    const filled = baseState.data.roster.reduce((count, enrollment) =>
                      count + evaluations.filter(evaluation => {
                        const parsed = parseGrade(draft[cellKey(evaluation.id, enrollment.id)] ?? '')
                        return typeof parsed === 'number'
                      }).length, 0)
                    const percent = totalCells ? Math.round((filled / totalCells) * 100) : 0
                    return <div className="grade-progress-row">
                      <span className={`grade-saved-chip${dirty ? ' is-dirty' : ''}`}>
                        {!dirty && !selectedPeriodClosed && <CircleCheck aria-hidden="true" size={18} />}
                        {dirty ? 'Edición en curso' : selectedPeriodClosed ? 'Solo lectura' : 'Cambios guardados'}
                      </span>
                      <div className="grade-progress-info">
                        <strong>{filled} de {totalCells} notas registradas</strong>
                        <div className="att-progress" role="img" aria-label={`${filled} de ${totalCells} notas registradas`}>
                          <span style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    </div>
                  })()}

                  <div className="attendance-actions gradebook-actions">
                    <div>
                      <strong>{selectedPeriodClosed ? 'Período cerrado' : dirty ? 'Cambios sin guardar' : 'Sin cambios pendientes'}</strong>
                      <span>
                        {selectedPeriodClosed
                          ? 'Reabre el período con un motivo para volver a editar las notas.'
                          : invalidCount > 0
                            ? 'Hay notas fuera de rango o con más de dos decimales.'
                            : 'Las celdas vacías quedan pendientes.'}
                      </span>
                    </div>
                    <Button onClick={saveGrades} disabled={saving || !dirty || saveResult === 'conflict' || selectedPeriodClosed}>
                      {saving ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Save aria-hidden="true" />}
                      {saving ? 'Guardando…' : 'Guardar notas'}
                    </Button>
                  </div>
                </>
              )}
            </section>
          )}

          {selectedPeriod && selectedPeriod.complete && detailState.kind === 'ready' && (
            <div id="grade-recuperacion" className="grade-recovery-panel">
              <RecoveryPanel
                period={selectedPeriod}
                evaluations={detailState.data.evaluations}
                grades={detailState.data.grades}
                roster={baseState.data.roster}
                closed={selectedPeriodClosed}
                onChanged={refreshResults}
                onPeriodClosed={syncSelectedPeriod}
              />
            </div>
          )}
          {selectedPeriod && gradeTab === 'recovery' && !(selectedPeriod.complete && detailState.kind === 'ready') && (
            <p className="dashboard-empty">Completa las evaluaciones del período (pesos al 100%) para registrar recuperaciones.</p>
          )}

          <section className="gradebook-block grade-results-panel" aria-labelledby="results-heading" id="grade-resultados">
            <div className="resource-heading">
              <h3 id="results-heading">Resultados</h3>
              {resultsState.kind === 'ready' && <Badge variant="default">Regla v{resultsState.data.rule_version}</Badge>}
            </div>
            <p className="resource-description">Subtotal por período y PF (Promedio Final), ya con el efecto de la recuperación. Un período pendiente se muestra y cuenta como 0.00 en el PF. Se aprueba desde 6.00.</p>
            {resultsState.kind === 'loading' && <LoadingPanel message="Calculando resultados…" />}
            {resultsState.kind === 'error' && (
              <ErrorPanel message={resultsState.message} onRetry={refreshResults} />
            )}
            {resultsState.kind === 'ready' && resultsState.data.students.length === 0 && (
              <div className="empty-panel">
                <Users aria-hidden="true" size={30} />
                <h3>Sin resultados</h3>
                <p>Cuando haya períodos completos y notas registradas, aquí verás el cálculo por estudiante.</p>
              </div>
            )}
            {resultsState.kind === 'ready' && resultsState.data.students.length > 0 && (
              <div className="grade-table-wrap">
                <table className="grade-table results-table">
                  <thead>
                    <tr>
                      <th scope="col">Estudiante</th>
                      {resultsState.data.periods.map(period => <th scope="col" key={period.id}>{period.name}</th>)}
                      <th scope="col">PF</th>
                      <th scope="col">Aprobado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultsState.data.students.map(student => (
                      <tr key={student.enrollment}>
                        <th scope="row">
                          <span className="grade-student">{student.student_name}</span>
                          <small>NIE {student.student_nie}</small>
                        </th>
                        {resultsState.data.periods.map(period => {
                          const total = student.period_totals[String(period.id)]
                          const recovery = (student.recoveries ?? {})[String(period.id)] ?? null
                          return (
                            <td key={period.id} className={total == null ? 'grade-cell is-pending' : ''}>
                              {total == null ? (
                                <span className="pending-label">0.00</span>
                              ) : recovery != null ? (
                                <span className="recovery-total">
                                  <strong>{formatGrade(total)}</strong>
                                  <small>recuperación {formatGrade(recovery)}</small>
                                </span>
                              ) : (
                                formatGrade(total)
                              )}
                            </td>
                          )
                        })}
                        <td className={student.final == null ? 'grade-cell is-pending' : 'grade-final'}>
                          {student.final == null ? (
                            <span className="pending-label">Pendiente</span>
                          ) : (
                            formatGrade(student.final)
                          )}
                        </td>
                        <td>
                          {student.passed == null
                            ? <span className="pending-label">—</span>
                            : student.passed
                              ? <Badge variant="success">Aprobado</Badge>
                              : <Badge variant="development">No aprobado</Badge>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="panel-note">Los totales son informativos y no constituyen publicación oficial. La regla de calificación se identifica por su versión.</p>
          </section>
        </>
      )}

      {rubricTarget && rubricsByEvaluation[rubricTarget.evaluation.id] && (
        <StudentRubricDialog
          evaluation={rubricTarget.evaluation}
          enrollment={rubricTarget.enrollment}
          rubric={rubricsByEvaluation[rubricTarget.evaluation.id]}
          meta={printMeta}
          onClose={() => setRubricTarget(null)}
          onApplied={(score, enrollmentId) => {
            setRubricTarget(null)
            setDraft(current => {
              const next = { ...current }
              delete next[cellKey(rubricTarget.evaluation.id, enrollmentId)]
              return next
            })
            setSaveResult('idle')
            setSaveMessage('')
            void score
            setAttempt(value => value + 1)
          }}
        />
      )}
      {rubricEvaluation && (
        <RubricPanel
          evaluation={rubricEvaluation}
          meta={printMeta}
          roster={baseState.kind === 'ready' ? baseState.data.roster : []}
          onClose={() => setRubricEvaluation(null)}
          onChanged={reloadAfterRubric}
        />
      )}

      {csvEvaluation && (
        <CsvPanel
          evaluation={csvEvaluation}
          roster={baseState.kind === 'ready' ? baseState.data.roster : []}
          closed={selectedPeriodClosed}
          onClose={() => setCsvEvaluation(null)}
          onChanged={reloadAfterRubric}
        />
      )}
    </section>
  )
}

/* E5 — cierres */
function PeriodClosurePanel({ period, onUpdated }: {
  period: Period
  onUpdated: (period: Period) => void
}) {
  const [closing, setClosing] = useState(false)
  const [closeDialogOpen, setCloseDialogOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [reopening, setReopening] = useState(false)
  const [dialogError, setDialogError] = useState('')
  const [result, setResult] = useState<{
    kind: 'saved' | 'error' | 'incomplete'
    message: string
    pending: PendingGroup[]
  } | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const reopenButtonRef = useRef<HTMLButtonElement>(null)
  const closed = period.closed === true
  const audit = period.closure_audit ?? []

  useEffect(() => {
    setResult(null)
    setCloseDialogOpen(false)
    setDialogOpen(false)
    setReason('')
    setDialogError('')
  }, [period.id])

  useEffect(() => {
    if (result?.kind !== 'saved') return
    if (period.closed) reopenButtonRef.current?.focus()
    else closeButtonRef.current?.focus()
  }, [period.closed, result])

  function openCloseDialog() {
    setResult(null)
    setCloseDialogOpen(true)
  }

  function closeCloseDialog() {
    if (closing) return
    setCloseDialogOpen(false)
    closeButtonRef.current?.focus()
  }

  async function closePeriod() {
    if (closing || closed) return
    setCloseDialogOpen(false)
    setClosing(true)
    setResult(null)
    try {
      const updated = await api.post<Period>(`periods/${period.id}/close/`, {})
      onUpdated(updated)
      const actor = updated.closed_by_name ? ` por ${updated.closed_by_name}` : ''
      setResult({
        kind: 'saved',
        message: `Período cerrado${actor}. Las notas quedan bloqueadas hasta una reapertura con motivo.`,
        pending: [],
      })
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === 'closure_incomplete') {
        setResult({
          kind: 'incomplete',
          message: cause.message || 'El período no se cerró porque todavía tiene pendientes.',
          pending: closurePendingGroups(cause),
        })
      } else {
        setResult({ kind: 'error', message: describeActionError(cause), pending: [] })
      }
    } finally {
      setClosing(false)
    }
  }

  function openReopenDialog() {
    setReason('')
    setDialogError('')
    setResult(null)
    setDialogOpen(true)
  }

  function closeReopenDialog() {
    if (reopening) return
    setDialogOpen(false)
    reopenButtonRef.current?.focus()
  }

  async function confirmReopen() {
    const trimmed = reason.trim()
    if (!trimmed) {
      setDialogError('Escribe el motivo de la reapertura antes de confirmar.')
      return
    }
    setReopening(true)
    setDialogError('')
    try {
      const updated = await api.post<Period>(`periods/${period.id}/reopen/`, { reason: trimmed })
      onUpdated(updated)
      setDialogOpen(false)
      setReason('')
      setResult({
        kind: 'saved',
        message: 'Período reabierto y motivo registrado en el historial. Ya puedes corregir las notas.',
        pending: [],
      })
      reopenButtonRef.current?.focus()
    } catch (cause) {
      setDialogError(describeActionError(cause))
    } finally {
      setReopening(false)
    }
  }

  return (
    <section className="gradebook-block closure-panel" aria-labelledby={`closure-heading-${period.id}`}>
      <div className="resource-heading">
        <div className="closure-title">
          <h3 id={`closure-heading-${period.id}`}>Cierre de {period.name}</h3>
          <Badge variant={closed ? 'success' : 'default'}>{closed ? 'Cerrado' : 'Abierto'}</Badge>
        </div>
        {closed ? (
          <Button ref={reopenButtonRef} variant="outline" onClick={openReopenDialog} disabled={reopening}>
            <Unlock aria-hidden="true" />Reabrir período
          </Button>
        ) : (
          <Button ref={closeButtonRef} onClick={openCloseDialog} disabled={closing}>
            {closing ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Lock aria-hidden="true" />}
            {closing ? 'Cerrando…' : 'Cerrar período'}
          </Button>
        )}
      </div>
      <p className="resource-description">
        Cerrar exige que el período tenga al menos una evaluación, pesos que sumen 100% y ninguna nota pendiente.
        Mientras esté cerrado no se pueden modificar notas, rúbricas, recuperaciones ni importar CSV.
      </p>

      <div className="closure-status">
        {closed ? (
          <>
            <strong>Cerrado por {period.closed_by_name ?? 'un usuario autorizado'}</strong>
            <span>{period.closed_at ? `el ${formatTimestamp(period.closed_at)}` : 'Fecha de cierre no disponible'}</span>
          </>
        ) : (
          <>
            <strong>Período abierto</strong>
            <span>Las notas pueden editarse y guardarse.</span>
          </>
        )}
      </div>

      {result && (
        <Alert
          variant={result.kind === 'saved' ? 'success' : result.kind === 'incomplete' ? 'warning' : 'danger'}
          title={result.kind === 'saved' ? 'Guardado' : result.kind === 'incomplete' ? 'Cierre incompleto' : 'No se pudo cerrar'}
          className="alert-spaced"
        >
          <p>{result.message}</p>
          {result.pending.length > 0 && (
            <ul className="closure-pending-list">
              {result.pending.map(group => (
                <li key={group.label}>
                  <strong>{group.label}:</strong> {group.items.join('; ')}
                </li>
              ))}
            </ul>
          )}
        </Alert>
      )}

      {audit.length > 0 && (
        <div className="closure-audit">
          <h4><History aria-hidden="true" />Historial de cierre</h4>
          <ol>
            {audit.map((entry: ClosureAuditEntry, index: number) => (
              <li key={`${entry.created_at}-${index}`}>
                <strong>{entry.action === 'closed' ? 'Cierre' : 'Reapertura'}</strong>
                <span>{entry.actor_name} · {formatTimestamp(entry.created_at)}</span>
                {entry.reason && <p>Motivo: {entry.reason}</p>}
              </li>
            ))}
          </ol>
        </div>
      )}

      {closeDialogOpen && (
        <ClosePeriodDialog
          periodName={period.name}
          busy={closing}
          onCancel={closeCloseDialog}
          onConfirm={closePeriod}
        />
      )}

      {dialogOpen && (
        <ReopenDialog
          periodName={period.name}
          reason={reason}
          error={dialogError}
          submitting={reopening}
          onReasonChange={setReason}
          onCancel={closeReopenDialog}
          onConfirm={confirmReopen}
        />
      )}
    </section>
  )
}

function ClosePeriodDialog({ periodName, busy, onCancel, onConfirm }: {
  periodName: string
  busy: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  const confirmRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    confirmRef.current?.focus()
  }, [])

  useEscape(() => {
    if (!busy) onCancel()
  })

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="close-period-title">
      <div className="modal modal-small">
        <div className="modal-header">
          <div>
            <p className="section-kicker">Cierre</p>
            <h3 id="close-period-title">Cerrar {periodName}</h3>
          </div>
          <Button variant="ghost" onClick={onCancel} disabled={busy} aria-label="Cerrar diálogo de cierre">
            <X aria-hidden="true" />
          </Button>
        </div>
        <p className="resource-description">
          Se verificará que el período tenga evaluaciones, pesos que sumen 100% y ninguna nota pendiente.
          Si cumple, se bloquearán las notas, rúbricas, recuperaciones y la importación CSV hasta una reapertura con motivo.
        </p>
        <div className="modal-actions">
          <Button ref={confirmRef} onClick={onConfirm} disabled={busy}>
            {busy ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Lock aria-hidden="true" />}
            {busy ? 'Cerrando…' : 'Confirmar cierre'}
          </Button>
          <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancelar</Button>
        </div>
      </div>
    </div>
  )
}

function ReopenDialog({ periodName, reason, error, submitting, onReasonChange, onCancel, onConfirm }: {
  periodName: string
  reason: string
  error: string
  submitting: boolean
  onReasonChange: (value: string) => void
  onCancel: () => void
  onConfirm: () => void
}) {
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEscape(() => {
    if (!submitting) onCancel()
  })

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="reopen-title">
      <div className="modal modal-small">
        <div className="modal-header">
          <div>
            <p className="section-kicker">Cierre</p>
            <h3 id="reopen-title">Reabrir {periodName}</h3>
          </div>
          <Button variant="ghost" onClick={onCancel} disabled={submitting} aria-label="Cerrar diálogo de reapertura">
            <X aria-hidden="true" />
          </Button>
        </div>
        <p className="resource-description">
          Reabrir habilita de nuevo la edición. El motivo es obligatorio y queda registrado en el historial con tu nombre y la fecha.
        </p>
        <form onSubmit={event => { event.preventDefault(); onConfirm() }}>
          <div className="field">
            <label htmlFor="reopen-reason">Motivo de la reapertura<span aria-hidden="true"> *</span></label>
            <textarea
              id="reopen-reason"
              ref={inputRef}
              rows={4}
              value={reason}
              onChange={event => onReasonChange(event.target.value)}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? 'reopen-error' : undefined}
              disabled={submitting}
            />
          </div>
          {error && <Alert variant="danger" id="reopen-error" className="alert-form">{error}</Alert>}
          <div className="modal-actions">
            <Button type="submit" disabled={submitting}>
              {submitting ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Unlock aria-hidden="true" />}
              {submitting ? 'Reabriendo…' : 'Confirmar reapertura'}
            </Button>
            <Button variant="ghost" onClick={onCancel} disabled={submitting}>Cancelar</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* E5 — reportes */
function ReportView({ kind, assignment, sectionId, sectionName, backLabel = 'Volver a las notas', onBack }: {
  kind: 'assignment' | 'section'
  assignment?: Assignment
  sectionId?: number
  sectionName?: string
  backLabel?: string
  onBack: () => void
}) {
  const [state, setState] = useState<RequestState<AssignmentReport | SectionReport>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [exporting, setExporting] = useState(false)
  const [exportMessage, setExportMessage] = useState<{ kind: 'saved' | 'error'; text: string } | null>(null)

  const path = kind === 'assignment'
    ? (assignment ? `assignments/${assignment.id}/report/` : null)
    : (sectionId ? `sections/${sectionId}/report/` : null)
  const exportPath = kind === 'assignment'
    ? (assignment ? `assignments/${assignment.id}/report/export/` : null)
    : (sectionId ? `sections/${sectionId}/report/export/` : null)

  useEffect(() => {
    let active = true
    setState({ kind: 'loading' })
    setExportMessage(null)
    if (!path) {
      setState({ kind: 'error', message: 'No pudimos identificar el ámbito del reporte.' })
      return () => { active = false }
    }
    api.get<AssignmentReport | SectionReport>(path)
      .then(data => {
        if (active) setState({ kind: 'ready', data })
      })
      .catch(cause => {
        if (active) setState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [attempt, path])

  async function exportReport() {
    if (!exportPath || exporting) return
    setExporting(true)
    setExportMessage(null)
    try {
      const text = await api.exportCsv(exportPath, 'GET')
      triggerDownload(
        kind === 'assignment'
          ? `reporte-asignacion-${assignment?.id ?? 'notas'}.csv`
          : `reporte-seccion-${sectionId ?? 'notas'}.csv`,
        text,
      )
      setExportMessage({ kind: 'saved', text: 'CSV del reporte generado. Revisa tu carpeta de descargas.' })
    } catch (cause) {
      setExportMessage({ kind: 'error', text: describeError(cause) })
    } finally {
      setExporting(false)
    }
  }

  async function downloadAcademicPdf() {
    const scope = kind === 'assignment' ? assignment?.id : sectionId
    if (!scope || exporting) return
    setExporting(true)
    setExportMessage(null)
    const params = new URLSearchParams({
      kind: 'notes_section',
      [kind]: String(scope),
      export_format: 'pdf',
    })
    try {
      const pdfPath = kind === 'assignment'
        ? `reports/export/?${params}`
        : `sections/${scope}/report/export/?export_format=pdf`
      await api.download(pdfPath, `calificaciones-${scope}.pdf`)
      setExportMessage({ kind: 'saved', text: 'PDF académico generado. Abre la descarga para imprimirlo.' })
    } catch (cause) {
      setExportMessage({ kind: 'error', text: describeError(cause) })
    } finally {
      setExporting(false)
    }
  }

  const assignmentReport = state.kind === 'ready' && kind === 'assignment' ? state.data as AssignmentReport : null
  const sectionReport = state.kind === 'ready' && kind === 'section' ? state.data as SectionReport : null
  const heading = assignmentReport
    ? `${assignmentReport.assignment.subject_name} · ${assignmentReport.assignment.section_name}`
    : sectionReport
      ? sectionReport.section.name
      : kind === 'assignment'
        ? `${assignment?.subject_name ?? ''} · ${assignment?.section_name ?? ''}`
        : sectionName ?? 'Sección'
  const kicker = assignmentReport
    ? `Reporte de notas · ${assignmentReport.assignment.academic_year_name}`
    : sectionReport
      ? `Consolidado por sección · ${sectionReport.section.academic_year_name}`
      : 'Reporte de notas'

  return (
    <section className="content-section report-view" aria-labelledby="report-heading">
      <Button variant="ghost" className="back-button print-hide" onClick={onBack}>
        <ArrowLeft aria-hidden="true" /> {backLabel}
      </Button>
      <div className="section-intro">
        <div>
          <p className="section-kicker">{kicker}</p>
          <h2 id="report-heading">{heading}</h2>
        </div>
        <div className="report-actions print-hide">
          <Button variant="outline" onClick={downloadAcademicPdf} disabled={exporting || state.kind !== 'ready'}>
            <Printer aria-hidden="true" />Descargar PDF académico
          </Button>
          <Button variant="outline" onClick={exportReport} disabled={exporting || !exportPath}>
            {exporting ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Download aria-hidden="true" />}
            {exporting ? 'Exportando…' : 'Exportar CSV'}
          </Button>
        </div>
      </div>

      {exportMessage && (
        <Alert
          variant={exportMessage.kind === 'saved' ? 'success' : 'danger'}
          title={exportMessage.kind === 'saved' ? 'Exportado' : 'No se pudo exportar'}
          className="alert-spaced print-hide"
        >
          <p>{exportMessage.text}</p>
        </Alert>
      )}

      {state.kind === 'loading' && <LoadingPanel message="Generando el reporte…" />}
      {state.kind === 'error' && <ErrorPanel message={state.message} onRetry={() => setAttempt(value => value + 1)} />}

      {assignmentReport && (
        <div className="report-card">
          <div className="report-context">
            <span>{assignmentReport.students.length} estudiante{assignmentReport.students.length === 1 ? '' : 's'}</span>
            <span>Regla de calificación v{assignmentReport.rule_version}</span>
          </div>
          {assignmentReport.students.length === 0 ? (
            <div className="empty-panel">
              <Users aria-hidden="true" size={30} />
              <h3>Sin estudiantes para reportar</h3>
              <p>La nómina activa está vacía o todavía no hay períodos con notas.</p>
            </div>
          ) : (
            <div className="grade-table-wrap report-table-wrap">
              <table className="grade-table report-table">
                <caption className="sr-only">Reporte por asignación y período con pendientes explícitos</caption>
                <thead>
                  <tr>
                    <th scope="col">Estudiante</th>
                    {assignmentReport.periods.map(period => <th scope="col" key={period.id}>{period.name}</th>)}
                    <th scope="col">PF</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Pendientes</th>
                  </tr>
                </thead>
                <tbody>
                  {assignmentReport.students.map(student => {
                    const pendingPeriods = assignmentReport.periods
                      .filter(period => {
                        const entry = student.periods.find(item => item.period_id === period.id)
                        return !entry || entry.pending || entry.total == null
                      })
                      .map(period => period.name)
                    return (
                      <tr key={student.enrollment}>
                        <th scope="row">
                          <span className="grade-student">{student.student_name}</span>
                          <small>NIE {student.student_nie}</small>
                        </th>
                        {assignmentReport.periods.map(period => {
                          const entry = student.periods.find(item => item.period_id === period.id)
                          return (
                            <td key={period.id} className={entry?.total == null ? 'grade-cell is-pending' : ''}>
                              {entry?.total == null ? (
                                <span className="pending-label">0.00</span>
                              ) : (
                                <span className="recovery-total">
                                  <strong>{formatGrade(entry.total)}</strong>
                                  {entry.recovery != null && <small>recuperación {formatGrade(entry.recovery)}</small>}
                                </span>
                              )}
                            </td>
                          )
                        })}
                        <td className={student.final == null ? 'grade-cell is-pending' : 'grade-final'}>
                          {student.final == null ? (
                            <span className="pending-label">Pendiente</span>
                          ) : (
                            formatGrade(student.final)
                          )}
                        </td>
                        <td>
                          {student.passed == null
                            ? <span className="pending-label">Pendiente</span>
                            : student.passed
                              ? <Badge variant="success">Aprobado</Badge>
                              : <Badge variant="development">No aprobado</Badge>}
                        </td>
                        <td>
                          {pendingPeriods.length > 0
                            ? <span className="report-pending-list">{pendingPeriods.join(', ')}</span>
                            : <span className="report-clear">Sin pendientes</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="panel-note">Solo se incluyen notas; la asistencia no forma parte de este reporte. Los pendientes no se convierten en cero ni en un total inventado.</p>
        </div>
      )}

      {sectionReport && (
        <div className="report-card">
          <div className="report-context">
            <span>{sectionReport.students.length} estudiante{sectionReport.students.length === 1 ? '' : 's'}</span>
            <span>{sectionReport.assignments.length} materia{sectionReport.assignments.length === 1 ? '' : 's'}</span>
          </div>
          {sectionReport.students.length === 0 ? (
            <div className="empty-panel">
              <Users aria-hidden="true" size={30} />
              <h3>Sin estudiantes para reportar</h3>
              <p>La sección no tiene matrículas activas o todavía no hay materias con notas.</p>
            </div>
          ) : (
            <div className="grade-table-wrap report-table-wrap">
              <table className="grade-table report-table">
                <caption className="sr-only">Consolidado de la sección por materia con pendientes explícitos</caption>
                <thead>
                  <tr>
                    <th scope="col">Estudiante</th>
                    {sectionReport.assignments.map(item => <th scope="col" key={item.id}>{item.subject_name}</th>)}
                    <th scope="col">Pendientes</th>
                  </tr>
                </thead>
                <tbody>
                  {sectionReport.students.map(student => {
                    const pendingSubjects = sectionReport.assignments
                      .filter(item => student.pending_assignments.includes(String(item.id)))
                      .map(item => item.subject_name)
                    return (
                      <tr key={student.enrollment}>
                        <th scope="row">
                          <span className="grade-student">{student.student_name}</span>
                          <small>NIE {student.student_nie}</small>
                        </th>
                        {sectionReport.assignments.map(item => {
                          const value = student.finals[String(item.id)]
                          return (
                            <td key={item.id} className={value == null ? 'grade-cell is-pending' : 'grade-final'}>
                              {value == null ? <span className="pending-label">Pendiente</span> : formatGrade(value)}
                            </td>
                          )
                        })}
                        <td>
                          {pendingSubjects.length > 0
                            ? <span className="report-pending-list">{pendingSubjects.join(', ')}</span>
                            : student.pending
                              ? <span className="pending-label">Reporte incompleto</span>
                              : <span className="report-clear">Sin pendientes</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="panel-note">Solo se incluyen los PF por materia; la asistencia no forma parte de este reporte. Si una materia todavía no tiene períodos, su PF se muestra como «Pendiente».</p>
        </div>
      )}
    </section>
  )
}

/* E4 — rúbricas */
type RubricLevelDraft = { key: string; name: string; description: string; points: string }
type RubricCriterionDraft = { key: string; name: string; weight: string; levels: RubricLevelDraft[] }

let draftKeyCounter = 0
function draftKey() {
  draftKeyCounter += 1
  return `draft-${draftKeyCounter}`
}

function rubricsPath(evaluationId: number) {
  const params = new URLSearchParams({ page_size: '100', evaluation: String(evaluationId) })
  return `rubrics/?${params.toString()}`
}

function rubricEvaluationsPath(evaluationId: number) {
  const params = new URLSearchParams({ page_size: '100', evaluation: String(evaluationId) })
  return `rubric-evaluations/?${params.toString()}`
}

function recoveriesPath(periodId: number) {
  const params = new URLSearchParams({ page_size: '100', period: String(periodId) })
  return `recoveries/?${params.toString()}`
}

function criteriaToDraft(criteria: RubricCriterion[]): RubricCriterionDraft[] {
  return criteria.map(criterion => ({
    key: draftKey(),
    name: criterion.name,
    weight: formatGrade(criterion.weight),
    levels: criterion.levels.map((level: RubricLevel) => ({
      key: draftKey(),
      name: level.name,
      description: level.description ?? '',
      points: formatGrade(level.points),
    })),
  }))
}

function draftToPayload(draft: RubricCriterionDraft[]) {
  return draft.map(criterion => ({
    name: criterion.name.trim(),
    weight: Number(criterion.weight),
    levels: criterion.levels.map(level => ({
      name: level.name.trim(),
      description: level.description.trim(),
      points: Number(level.points),
    })),
  }))
}

function validateDraft(draft: RubricCriterionDraft[]): string | null {
  if (draft.length === 0) return 'Añade al menos un criterio con sus niveles.'
  for (const criterion of draft) {
    if (!criterion.name.trim()) return 'Cada criterio necesita un nombre.'
    const weight = parseWeight(criterion.weight)
    if (weight === 'invalid') {
      return `El peso del criterio «${criterion.name.trim() || 'sin nombre'}» debe ser mayor que 0 y hasta 100, con hasta dos decimales.`
    }
    if (criterion.levels.length === 0) return `El criterio «${criterion.name.trim()}» necesita al menos un nivel.`
    for (const level of criterion.levels) {
      if (!level.name.trim()) return 'Cada nivel necesita un nombre.'
      const points = parseGrade(level.points)
      if (points === 'invalid' || points == null) {
        return `Los puntos del nivel «${level.name.trim() || 'sin nombre'}» deben estar entre 0 y 10, con hasta dos decimales.`
      }
    }
  }
  const total = draft.reduce((sum, criterion) => sum + (parseWeight(criterion.weight) as number), 0)
  if (Math.abs(total - 100) > 0.005) {
    return `Los pesos deben sumar exactamente 100%. Ahora suman ${formatGrade(round2(total))}%.`
  }
  return null
}

function buildSelections(evaluations: RubricEvaluation[]): Record<number, Record<number, number>> {
  const result: Record<number, Record<number, number>> = {}
  for (const item of evaluations) {
    const byCriterion: Record<number, number> = {}
    for (const selection of item.selections) byCriterion[selection.criterion] = selection.level
    result[item.enrollment] = byCriterion
  }
  return result
}

function upsertRubricEvaluation(list: RubricEvaluation[], next: RubricEvaluation): RubricEvaluation[] {
  const others = list.filter(item => item.enrollment !== next.enrollment)
  return [...others, next].sort((a, b) => a.student_name.localeCompare(b.student_name))
}

function triggerDownload(filename: string, text: string) {
  try {
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    anchor.rel = 'noopener'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    // Revocar en el mismo tick cancela la descarga en varios navegadores.
    window.setTimeout(() => URL.revokeObjectURL(url), 4000)
  } catch {
    // Entorno sin soporte de descargas (p. ej. pruebas): no hay más acción.
  }
}

function useEscape(onClose: () => void) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])
}

function escapePrint(value: string): string {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char] as string))
}

type PrintRubricMeta = {
  institution?: string
  centerCode?: string
  location?: string
  subject?: string
  section?: string
  year?: string
  periodName?: string
}

type PrintOrientation = 'landscape' | 'portrait'
type PrintPageSize = 'a4' | 'letter' | 'legal' | 'oficio'

const PRINT_PAGE_SIZES: Record<PrintPageSize, { label: string; landscape: string; portrait: string }> = {
  a4: { label: 'A4', landscape: '297mm 210mm', portrait: '210mm 297mm' },
  letter: { label: 'Carta', landscape: '279mm 216mm', portrait: '216mm 279mm' },
  legal: { label: 'Legal', landscape: '356mm 216mm', portrait: '216mm 356mm' },
  oficio: { label: 'Oficio', landscape: '330mm 216mm', portrait: '216mm 330mm' },
}

/** Hoja institucional de la rúbrica, lista para imprimir o guardar como PDF. */
function printRubric({ evaluation, rubric, meta, student, selected, score, pageSize = 'a4', orientation = 'landscape' }: {
  evaluation: Evaluation
  rubric: Rubric
  meta: PrintRubricMeta
  student?: { name: string; nie: string }
  selected?: Record<number, number>
  score?: number | null
  pageSize?: PrintPageSize
  orientation?: PrintOrientation
}) {
  const win = window.open('', '_blank', 'width=1100,height=900')
  if (!win) return
  const today = new Date().toLocaleDateString('es-SV', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const levels = [...new Set(rubric.criteria.flatMap(criterion => criterion.levels.map(level => level.name)))]
  const headCells = levels.map(name => `<th scope="col">${escapePrint(name)}</th>`).join('')
  const rows = rubric.criteria.map(criterion => {
    const cells = levels.map(name => {
      const level = criterion.levels.find(item => item.name === name)
      if (!level) return '<td class="empty"></td>'
      const chosen = selected?.[criterion.id] === level.id
      return `<td class="${chosen ? 'chosen' : ''}">
        <p class="points">${formatGrade(level.points)} pts${chosen ? ' <span class="tick">✓</span>' : ''}</p>
        ${level.description ? `<p class="desc">${escapePrint(level.description)}</p>` : ''}
      </td>`
    }).join('')
    return `<tr>
      <th scope="row">${escapePrint(criterion.name)}</th>
      <td class="weight">${formatGrade(criterion.weight)}%</td>
      ${cells}
    </tr>`
  }).join('')
  const dataRow = (label: string, value?: string) =>
    `<tr><th scope="row">${escapePrint(label)}</th><td>${escapePrint(value ?? '—')}</td></tr>`
  const institution = meta.institution?.trim() || 'Institución educativa'
  const result = score == null
    ? '<p class="result-empty">Sin valoración registrada.</p>'
    : `<div class="result">
        <p><span>Nota obtenida</span><strong>${formatGrade(score)}</strong><span>/ 10.00</span></p>
        <p class="result-state">${score >= 6 ? 'Aprobado' : 'No aprobado'}</p>
      </div>`
  win.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
    <title>Rúbrica · ${escapePrint(evaluation.name)}</title>
    <style>
      * { box-sizing: border-box; }
      body { font-family: "Times New Roman", Georgia, serif; margin: 0; color: #111; font-size: 11pt; }
      .sheet { padding: ${orientation === 'landscape' ? '8mm 10mm' : '16mm 14mm'}; }
      header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #0B3D91; padding-bottom: 10px; }
      .institution { display: flex; flex-direction: column; gap: 2px; }
      .institution strong { font-size: 13pt; letter-spacing: .02em; }
      .institution span { font-size: 9.5pt; color: #444; }
      .code { text-align: right; font-size: 9.5pt; color: #444; line-height: 1.5; }
      .code b { display: block; color: #0B3D91; font-size: 10pt; }
      h1 { font-size: 13pt; margin: 16px 0 4px; text-transform: uppercase; letter-spacing: .06em; text-align: center; }
      .subtitle { margin: 0 0 14px; text-align: center; font-size: 10.5pt; color: #333; }
      table { width: 100%; border-collapse: collapse; }
      .data th, .data td { border: 1px solid #9aa7b4; padding: 5px 7px; font-size: 9.5pt; text-align: left; }
      .data th { background: #E6F4FF; width: 18%; font-weight: 600; }
      .rubric { margin-top: 14px; }
      .rubric th, .rubric td { border: 1px solid #9aa7b4; padding: 6px 7px; vertical-align: top; font-size: 9pt; }
      .rubric thead th { background: #0B3D91; color: #fff; font-size: 9pt; text-align: center; }
      .rubric thead th:first-child, .rubric thead th:nth-child(2) { text-align: left; }
      .rubric tbody th { background: #E6F4FF; text-align: left; width: 18%; font-weight: 600; }
      .rubric td.weight { text-align: center; width: 8%; background: #F5FAFF; font-variant-numeric: tabular-nums; }
      .rubric td.empty { background: #fafafa; }
      .rubric td.chosen { background: #E6F4FF; outline: 2px solid #14B8A6; outline-offset: -2px; }
      .points { margin: 0 0 3px; font-weight: 700; font-size: 9pt; }
      .tick { color: #14B8A6; }
      .desc { margin: 0; color: #333; line-height: 1.4; }
      .result { margin-top: 14px; display: flex; align-items: center; justify-content: space-between; gap: 16px; border: 1px solid #0B3D91; padding: 9px 14px; }
      .result p { margin: 0; display: flex; align-items: baseline; gap: 8px; font-size: 10pt; }
      .result strong { font-size: 15pt; color: #0B3D91; font-variant-numeric: tabular-nums; }
      .result-state { text-transform: uppercase; letter-spacing: .08em; font-size: 9.5pt; font-weight: 700; }
      .result-empty { margin-top: 14px; border: 1px dashed #9aa7b4; padding: 9px 14px; font-size: 10pt; color: #555; }
      .signatures { display: grid; grid-template-columns: repeat(2, 1fr); gap: 40px; margin-top: 46px; }
      .signatures div { border-top: 1px solid #333; padding-top: 6px; text-align: center; font-size: 9.5pt; }
      footer { margin-top: 22px; border-top: 1px solid #c8d1da; padding-top: 7px; display: flex; justify-content: space-between; font-size: 8.5pt; color: #555; }
      @page { margin: 10mm; size: ${PRINT_PAGE_SIZES[pageSize][orientation]}; }
    </style></head><body>
    <div class="sheet">
      <header>
        <div class="institution">
          <strong>${escapePrint(institution)}</strong>
          <span>${escapePrint(meta.location ?? 'Registro académico')}</span>
        </div>
        <div class="code">
          <b>Rúbrica de evaluación</b>
          ${meta.centerCode ? `Código de centro: ${escapePrint(meta.centerCode)}` : ''}
          <br>Emitido: ${today}
        </div>
      </header>

      <h1>${escapePrint(evaluation.name)}</h1>
      <p class="subtitle">Instrumento de evaluación con criterios, niveles de desempeño y valoración</p>

      <table class="data">
        <tbody>
          <tr>${dataRow('Materia', meta.subject)}${dataRow('Sección', meta.section)}</tr>
          <tr>${dataRow('Año lectivo', meta.year)}${dataRow('Período', meta.periodName)}</tr>
          ${student ? `<tr>${dataRow('Estudiante', student.name)}${dataRow('NIE', student.nie)}</tr>` : ''}
          <tr>${dataRow('Versión de la rúbrica', String(rubric.version))}${dataRow('Peso de la evaluación', `${formatGrade(evaluation.weight)}%`)}</tr>
        </tbody>
      </table>

      <table class="rubric">
        <thead><tr><th scope="col">Criterio</th><th scope="col">Peso</th>${headCells}</tr></thead>
        <tbody>${rows}</tbody>
      </table>

      ${result}

      <div class="signatures">
        <div>Docente</div>
        <div>Estudiante</div>
      </div>

      <footer>
        <span>Documento generado por TeacherApp · ${today}</span>
        <span>La valoración conserva la versión ${rubric.version} de la rúbrica</span>
      </footer>
    </div>
    </body></html>`)
  win.document.close()
  win.focus()
  win.print()
}

function PrintOptionsDialog({ onCancel, onConfirm }: {
  onCancel: () => void
  onConfirm: (options: { orientation: PrintOrientation; pageSize: PrintPageSize }) => void
}) {
  const [orientation, setOrientation] = useState<PrintOrientation>('landscape')
  const [pageSize, setPageSize] = useState<PrintPageSize>('a4')
  return <FormDialog
    title="Opciones de impresión"
    description="Elige la orientación y el tamaño de la hoja antes de imprimir o guardar como PDF."
    onClose={onCancel}
    onSubmit={event => { event.preventDefault(); onConfirm({ orientation, pageSize }) }}
    footer={<>
      <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
      <Button type="submit"><Printer aria-hidden="true" />Imprimir</Button>
    </>}
  >
    <div className="gradebook-form-grid">
      <div className="field">
        <label htmlFor="print-orientation">Orientación</label>
        <select id="print-orientation" value={orientation} onChange={event => setOrientation(event.target.value as PrintOrientation)}>
          <option value="landscape">Horizontal</option>
          <option value="portrait">Vertical</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="print-page-size">Tamaño de página</label>
        <select id="print-page-size" value={pageSize} onChange={event => setPageSize(event.target.value as PrintPageSize)}>
          {(Object.entries(PRINT_PAGE_SIZES) as [PrintPageSize, { label: string }][]).map(([value, item]) => (
            <option key={value} value={value}>{item.label}</option>
          ))}
        </select>
      </div>
    </div>
    <p className="panel-note">El diálogo del navegador permite además ajustar márgenes y escala.</p>
  </FormDialog>
}

function StudentRubricDialog({ evaluation, enrollment, rubric, meta, onClose, onApplied }: {
  evaluation: Evaluation
  enrollment: Enrollment
  rubric: Rubric
  meta: PrintRubricMeta
  onClose: () => void
  onApplied: (score: number, enrollmentId: number) => void
}) {
  const [selected, setSelected] = useState<Record<number, number>>({})
  const [loadingPrevious, setLoadingPrevious] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [printOptions, setPrintOptions] = useState(false)

  useEscape(onClose)

  useEffect(() => {
    let active = true
    setLoadingPrevious(true)
    api.get<Paginated<RubricEvaluation>>(rubricEvaluationsPath(evaluation.id))
      .then(page => {
        if (!active) return
        const previous = page.results.find(item => item.enrollment === enrollment.id)
        setSelected(buildSelections(previous ? [previous] : [])[enrollment.id] ?? {})
      })
      .catch(() => { if (active) setSelected({}) })
      .finally(() => { if (active) setLoadingPrevious(false) })
    return () => { active = false }
  }, [evaluation.id, enrollment.id])

  const selections: RubricSelection[] = rubric.criteria.map(criterion => ({
    criterion: criterion.id,
    level: selected[criterion.id],
  }))
  // `rubricSelectionsComplete` no distingue un nivel sin elegir: aquí se exige el nivel.
  const complete = rubric.criteria.length > 0
    && rubric.criteria.every(criterion => selected[criterion.id] != null)
  const score = complete ? computeRubricScore(rubric.criteria, selections) : null

  async function apply() {
    if (!complete || saving) return
    setSaving(true)
    setError('')
    try {
      const saved = await api.post<RubricEvaluation>('rubric-evaluations/', {
        evaluation: evaluation.id,
        enrollment: enrollment.id,
        selections,
      })
      onApplied(saved.score ?? 0, enrollment.id)
    } catch (cause) {
      setError(describeActionError(cause))
    } finally {
      setSaving(false)
    }
  }

  return <>
  {printOptions && <PrintOptionsDialog
    onCancel={() => setPrintOptions(false)}
    onConfirm={options => {
      setPrintOptions(false)
      printRubric({
        evaluation,
        rubric,
        meta,
        student: { name: enrollment.student_name, nie: enrollment.student_nie },
        selected,
        score,
        ...options,
      })
    }}
  />}
  <FormDialog
    className="rubric-dialog"
    title={evaluation.name}
    description={`${enrollment.student_name} · Selecciona el nivel de desempeño de cada criterio.`}
    busy={saving}
    onClose={onClose}
    onSubmit={event => { event.preventDefault(); void apply() }}
    footer={<div className="rubric-footer">
      <p className="rubric-score">
        <span>Nota resultante</span>
        <strong>{score == null ? '—' : formatGrade(score)}</strong>
      </p>
      <div className="form-dialog-actions">
        <Button type="button" variant="outline" disabled={saving} onClick={() => setPrintOptions(true)}>
          <Printer aria-hidden="true" />Imprimir
        </Button>
        <Button type="button" variant="outline" disabled={saving} onClick={onClose}>Cancelar</Button>
        <Button type="submit" disabled={saving || !complete || loadingPrevious}>
          {saving ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Save aria-hidden="true" />}
          {saving ? 'Guardando…' : 'Guardar evaluación'}
        </Button>
      </div>
    </div>}
  >
    {error && <Alert variant="danger" className="alert-form">{error}</Alert>}
    {loadingPrevious && <p role="status">Cargando la valoración anterior…</p>}
    {rubric.criteria.map(criterion => (
      <section className="rubric-criterion-card" key={criterion.id} aria-labelledby={`criterion-${criterion.id}-title`}>
        <h4 id={`criterion-${criterion.id}-title`}>
          {criterion.name}
          <span className="rubric-criterion-weight">{formatGrade(criterion.weight)}%</span>
        </h4>
        <div className="rubric-level-grid">
          {criterion.levels.map(level => {
            const id = `rubric-${rubric.id}-${criterion.id}-${level.id}`
            const isSelected = selected[criterion.id] === level.id
            return <label className={`rubric-level-card${isSelected ? ' is-selected' : ''}`} htmlFor={id} key={level.id}>
              <input
                id={id}
                type="radio"
                className="rubric-level-radio"
                name={`criterion-${criterion.id}`}
                checked={isSelected}
                disabled={saving}
                onChange={() => setSelected(current => ({ ...current, [criterion.id]: level.id }))}
              />
              <span className="rubric-level-head">
                <strong>{level.name}</strong>
                <span className="rubric-points-badge">{formatGrade(level.points)} pts</span>
              </span>
              {level.description && <span className="rubric-level-description">{level.description}</span>}
            </label>
          })}
        </div>
      </section>
    ))}
    <p className="panel-note" aria-live="polite">
      {complete ? 'Al guardar, la nota queda registrada en esta evaluación.' : 'Elige un nivel en cada criterio para calcular la nota.'}
    </p>
  </FormDialog>
  </>
}

function RubricPanel({ evaluation, roster, meta, onClose, onChanged }: {
  evaluation: Evaluation
  roster: Enrollment[]
  meta: PrintRubricMeta
  onClose: () => void
  onChanged: () => void
}) {
  const [state, setState] = useState<RequestState<{ rubric: Rubric | null; evaluations: RubricEvaluation[] }>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [tab, setTab] = useState<'definition' | 'grading'>('definition')
  const [draft, setDraft] = useState<RubricCriterionDraft[]>([])
  const draftInitialized = useRef(false)
  const [saving, setSaving] = useState(false)
  const [saveResult, setSaveResult] = useState<'idle' | 'saved' | 'error'>('idle')
  const [saveMessage, setSaveMessage] = useState('')
  const [selections, setSelections] = useState<Record<number, Record<number, number>>>({})
  const [savingStudent, setSavingStudent] = useState<number | null>(null)
  const [gradingMessage, setGradingMessage] = useState<{ kind: 'saved' | 'error'; text: string } | null>(null)
  const [printOptions, setPrintOptions] = useState(false)
  const [importingRubric, setImportingRubric] = useState(false)
  const [importMessage, setImportMessage] = useState<{ kind: 'saved' | 'error'; text: string } | null>(null)

  useEscape(onClose)

  useEffect(() => {
    let active = true
    setState({ kind: 'loading' })
    Promise.all([
      api.get<Rubric[]>(rubricsPath(evaluation.id)),
      api.get<Paginated<RubricEvaluation>>(rubricEvaluationsPath(evaluation.id)),
    ])
      .then(([rubricList, evaluationsPage]) => {
        if (!active) return
        const rubric = rubricList[0] ?? null
        setState({ kind: 'ready', data: { rubric, evaluations: evaluationsPage.results } })
        if (!draftInitialized.current) {
          setDraft(rubric ? criteriaToDraft(rubric.criteria) : [])
          draftInitialized.current = true
        }
        setSelections(buildSelections(evaluationsPage.results))
      })
      .catch(cause => {
        if (active) setState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [attempt, evaluation.id])

  const rubric = state.kind === 'ready' ? state.data.rubric : null

  function addCriterion() {
    setDraft(current => [...current, {
      key: draftKey(),
      name: '',
      weight: '',
      levels: [{ key: draftKey(), name: '', description: '', points: '' }],
    }])
  }

  function removeCriterion(index: number) {
    setDraft(current => current.filter((_, itemIndex) => itemIndex !== index))
  }

  function updateCriterion(index: number, patch: Partial<RubricCriterionDraft>) {
    setDraft(current => current.map((criterion, itemIndex) => (
      itemIndex === index ? { ...criterion, ...patch } : criterion
    )))
  }

  function addLevel(criterionIndex: number) {
    setDraft(current => current.map((criterion, itemIndex) => (
      itemIndex === criterionIndex
        ? { ...criterion, levels: [...criterion.levels, { key: draftKey(), name: '', description: '', points: '' }] }
        : criterion
    )))
  }

  function removeLevel(criterionIndex: number, levelIndex: number) {
    setDraft(current => current.map((criterion, itemIndex) => (
      itemIndex === criterionIndex
        ? { ...criterion, levels: criterion.levels.filter((_, index) => index !== levelIndex) }
        : criterion
    )))
  }

  function updateLevel(criterionIndex: number, levelIndex: number, patch: Partial<RubricLevelDraft>) {
    setDraft(current => current.map((criterion, itemIndex) => (
      itemIndex === criterionIndex
        ? {
            ...criterion,
            levels: criterion.levels.map((level, index) => (
              index === levelIndex ? { ...level, ...patch } : level
            )),
          }
        : criterion
    )))
  }

  async function saveDefinition() {
    const error = validateDraft(draft)
    if (error) {
      setSaveResult('error')
      setSaveMessage(error)
      return
    }
    setSaving(true)
    setSaveResult('idle')
    setSaveMessage('')
    const criteria = draftToPayload(draft)
    try {
      const saved = rubric
        ? await api.put<Rubric>(`rubrics/${rubric.id}/`, { evaluation: evaluation.id, criteria })
        : await api.post<Rubric>('rubrics/', { evaluation: evaluation.id, criteria })
      setState(current => current.kind === 'ready'
        ? { kind: 'ready', data: { ...current.data, rubric: saved } }
        : current)
      setDraft(criteriaToDraft(saved.criteria))
      setSaveResult('saved')
      setSaveMessage(`Rúbrica guardada como versión ${saved.version}. Las valoraciones ya emitidas conservan su versión.`)
    } catch (cause) {
      setSaveResult('error')
      setSaveMessage(describeActionError(cause))
    } finally {
      setSaving(false)
    }
  }

  async function importRubricFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    event.target.value = ''
    if (!file) return
    setImportingRubric(true)
    setImportMessage(null)
    const body = new FormData()
    body.append('file', file)
    try {
      await api.upload<unknown>(`evaluations/${evaluation.id}/import-rubric/`, body)
      setImportMessage({ kind: 'saved', text: 'Rúbrica importada desde el CSV.' })
      draftInitialized.current = false
      setAttempt(value => value + 1)
      onChanged()
    } catch (cause) {
      setImportMessage({ kind: 'error', text: describeActionError(cause) })
    } finally {
      setImportingRubric(false)
    }
  }

  async function saveGrading(enrollment: number) {
    if (!rubric) return
    const studentSelections = selections[enrollment] ?? {}
    const selectionList: RubricSelection[] = rubric.criteria.map(criterion => ({
      criterion: criterion.id,
      level: studentSelections[criterion.id],
    }))
    if (!rubricSelectionsComplete(rubric.criteria, selectionList)) {
      setGradingMessage({ kind: 'error', text: 'Elige un nivel en cada criterio antes de guardar.' })
      return
    }
    setSavingStudent(enrollment)
    setGradingMessage(null)
    try {
      const saved = await api.post<RubricEvaluation>('rubric-evaluations/', {
        evaluation: evaluation.id,
        enrollment,
        selections: selectionList,
      })
      setState(current => current.kind === 'ready'
        ? { kind: 'ready', data: { ...current.data, evaluations: upsertRubricEvaluation(current.data.evaluations, saved) } }
        : current)
      setSelections(current => ({ ...current, [enrollment]: buildSelections([saved])[enrollment] }))
      setGradingMessage({ kind: 'saved', text: `Valoración guardada. Nota calculada: ${formatGrade(saved.score ?? 0)}.` })
      onChanged()
    } catch (cause) {
      setGradingMessage({ kind: 'error', text: describeActionError(cause) })
    } finally {
      setSavingStudent(null)
    }
  }

  return (
    <>
    {printOptions && rubric && <PrintOptionsDialog
      onCancel={() => setPrintOptions(false)}
      onConfirm={options => { setPrintOptions(false); printRubric({ evaluation, rubric, meta, ...options }) }}
    />}
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={`Rúbrica de ${evaluation.name}`}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <p className="section-kicker">Constructor de rúbrica</p>
            <h3>{evaluation.name}</h3>
            {rubric && <Badge variant="default">Versión {rubric.version}</Badge>}
            {rubric && <ConfirmDelete label={`rúbrica de ${evaluation.name}`} disabled={saving || savingStudent !== null} onDelete={() => api.delete(`rubrics/${rubric.id}/`)} onDeleted={() => {
              setDraft([]); draftInitialized.current = false; setAttempt(a => a + 1); onChanged()
            }} />}
          </div>
          <div className="kanban-controls">
            {rubric && (
              <Button variant="outline" onClick={() => setPrintOptions(true)}>
                <Printer aria-hidden="true" />Imprimir rúbrica
              </Button>
            )}
            <Button variant="ghost" onClick={onClose} aria-label="Cerrar rúbrica"><X aria-hidden="true" /></Button>
          </div>
        </div>

        <div className="admin-tabs" role="tablist" aria-label="Rúbrica">
          <button type="button" role="tab" aria-selected={tab === 'definition'} className={`tab-button${tab === 'definition' ? ' is-active' : ''}`} onClick={() => setTab('definition')}>
            <ClipboardList aria-hidden="true" />Definición
          </button>
          <button type="button" role="tab" aria-selected={tab === 'grading'} className={`tab-button${tab === 'grading' ? ' is-active' : ''}`} onClick={() => setTab('grading')}>
            <ListChecks aria-hidden="true" />Valoraciones
          </button>
        </div>

        {state.kind === 'loading' && <LoadingPanel message="Cargando rúbrica…" />}
        {state.kind === 'error' && <ErrorPanel message={state.message} onRetry={() => setAttempt(value => value + 1)} />}

        {state.kind === 'ready' && tab === 'definition' && (
          <div className="rubric-body">
            <p className="resource-description">Diseña los criterios y sus niveles. Los pesos de los criterios deben sumar 100%: la nota es la suma de (nivel × peso) dividida entre 100.</p>

            <div className="rubric-import">
              <div>
                <h4>Importar desde CSV</h4>
                <p>Archivo UTF-8 separado por coma, con o sin encabezado, con las columnas <code>criterio,peso,nivel,puntos,descripcion</code>. Reemplaza la rúbrica actual y crea una versión nueva.</p>
              </div>
              <label className={`csv-file-label${importingRubric ? ' is-disabled' : ''}`} htmlFor={`rubric-csv-${evaluation.id}`}>
                <Upload aria-hidden="true" />{importingRubric ? 'Importando…' : 'Cargar CSV'}
                <input id={`rubric-csv-${evaluation.id}`} type="file" accept=".csv,text/csv" onChange={importRubricFile} disabled={importingRubric} />
              </label>
            </div>
            {importMessage && (
              <Alert
                variant={importMessage.kind === 'saved' ? 'success' : 'danger'}
                title={importMessage.kind === 'saved' ? 'Rúbrica importada' : 'No se pudo importar'}
                className="alert-form"
              >
                <p>{importMessage.text}</p>
              </Alert>
            )}
            {draft.map((criterion, criterionIndex) => (
              <fieldset key={criterion.key} className="rubric-criterion">
                <legend className="sr-only">Criterio {criterionIndex + 1}</legend>
                <div className="rubric-criterion-head">
                  <div className="field">
                    <label htmlFor={`criterion-name-${criterion.key}`}>Nombre del criterio</label>
                    <input id={`criterion-name-${criterion.key}`} value={criterion.name} onChange={event => updateCriterion(criterionIndex, { name: event.target.value })} autoComplete="off" />
                  </div>
                  <div className="field rubric-weight">
                    <label htmlFor={`criterion-weight-${criterion.key}`}>Peso (%)</label>
                    <input id={`criterion-weight-${criterion.key}`} inputMode="decimal" value={criterion.weight} onChange={event => updateCriterion(criterionIndex, { weight: event.target.value })} placeholder="p. ej. 50" />
                  </div>
                  <Button variant="ghost" onClick={() => removeCriterion(criterionIndex)} aria-label={`Quitar criterio ${criterionIndex + 1}`}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
                <div className="rubric-levels">
                  {criterion.levels.map((level, levelIndex) => (
                    <div key={level.key} className="rubric-level">
                      <div className="field">
                        <label htmlFor={`level-name-${level.key}`}>Nivel</label>
                        <input id={`level-name-${level.key}`} value={level.name} onChange={event => updateLevel(criterionIndex, levelIndex, { name: event.target.value })} autoComplete="off" />
                      </div>
                      <div className="field rubric-points">
                        <label htmlFor={`level-points-${level.key}`}>Puntos (0–10)</label>
                        <input id={`level-points-${level.key}`} inputMode="decimal" value={level.points} onChange={event => updateLevel(criterionIndex, levelIndex, { points: event.target.value })} placeholder="p. ej. 10" />
                      </div>
                      <div className="field">
                        <label htmlFor={`level-desc-${level.key}`}>Descripción (opcional)</label>
                        <textarea
                          id={`level-desc-${level.key}`}
                          value={level.description}
                          rows={3}
                          onChange={event => updateLevel(criterionIndex, levelIndex, { description: event.target.value })}
                        />
                      </div>
                      <Button variant="ghost" onClick={() => removeLevel(criterionIndex, levelIndex)} aria-label={`Quitar nivel ${levelIndex + 1}`}>
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" onClick={() => addLevel(criterionIndex)}><Plus aria-hidden="true" />Añadir nivel</Button>
                </div>
              </fieldset>
            ))}
            <Button variant="outline" onClick={addCriterion}><Plus aria-hidden="true" />Añadir criterio</Button>

            <div className="weight-summary" aria-live="polite">
              Suma de pesos: <strong>{formatGrade(round2(draft.reduce((sum, criterion) => sum + (parseWeight(criterion.weight) === 'invalid' ? 0 : (parseWeight(criterion.weight) as number)), 0)))}%</strong> de 100%.
            </div>

            {saveResult !== 'idle' && (
              <Alert
                variant={saveResult === 'saved' ? 'success' : 'danger'}
                title={saveResult === 'saved' ? 'Guardado' : 'No se pudo guardar'}
                className="alert-spaced"
              >
                <p>{saveMessage}</p>
              </Alert>
            )}

            <Button onClick={saveDefinition} disabled={saving}>
              {saving ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Save aria-hidden="true" />}
              {saving ? 'Guardando…' : rubric ? 'Guardar rúbrica (nueva versión)' : 'Crear rúbrica'}
            </Button>
          </div>
        )}

        {state.kind === 'ready' && tab === 'grading' && (
          <div className="rubric-body">
            {!rubric && (
              <div className="empty-panel">
                <ClipboardList aria-hidden="true" size={30} />
                <h3>Aún no hay rúbrica</h3>
                <p>Define la rúbrica en la pestaña «Definición» antes de valorar.</p>
              </div>
            )}
            {rubric && (
              <>
                <p className="resource-description">Elige un nivel por criterio. La nota se calcula y se guarda como nota de la evaluación.</p>
                {roster.map(enrollment => {
                  const studentSelections = selections[enrollment.id] ?? {}
                  const selectionList: RubricSelection[] = rubric.criteria.map(criterion => ({
                    criterion: criterion.id,
                    level: studentSelections[criterion.id],
                  }))
                  const complete = rubricSelectionsComplete(rubric.criteria, selectionList)
                  const score = complete ? computeRubricScore(rubric.criteria, selectionList) : null
                  return (
                    <fieldset key={enrollment.id} className="rubric-grading" disabled={savingStudent === enrollment.id}>
                      <legend className="rubric-grading-legend">
                        <span className="grade-student">{enrollment.student_name}</span>
                        <small>NIE {enrollment.student_nie}</small>
                      </legend>
                      <div className="rubric-grading-criteria">
                        {rubric.criteria.map(criterion => (
                          <div key={criterion.id} className="rubric-grading-criterion">
                            <span className="rubric-grading-name">{criterion.name} <small>{formatGrade(criterion.weight)}%</small></span>
                            <div className="rubric-level-grid">
                              {criterion.levels.map(level => {
                                const id = `rubric-${enrollment.id}-${criterion.id}-${level.id}`
                                const checked = studentSelections[criterion.id] === level.id
                                return (
                                  <label key={id} htmlFor={id} className={`rubric-level-card${checked ? ' is-selected' : ''}`}>
                                    <input
                                      id={id}
                                      type="radio"
                                      className="rubric-level-radio"
                                      name={`rubric-${enrollment.id}-${criterion.id}`}
                                      checked={checked}
                                      onChange={() => setSelections(current => ({
                                        ...current,
                                        [enrollment.id]: { ...current[enrollment.id], [criterion.id]: level.id },
                                      }))}
                                    />
                                    <span className="rubric-level-head">
                                      <strong>{level.name}</strong>
                                      <span className="rubric-points-badge">{formatGrade(level.points)} pts</span>
                                    </span>
                                    {level.description && <span className="rubric-level-description">{level.description}</span>}
                                  </label>
                                )
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="rubric-grading-foot">
                        <span className="rubric-score" aria-live="polite">
                          {complete ? `Nota: ${formatGrade(score as number)}` : 'Elige un nivel en cada criterio.'}
                        </span>
                        <Button onClick={() => saveGrading(enrollment.id)} disabled={!complete || savingStudent === enrollment.id}>
                          {savingStudent === enrollment.id ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Save aria-hidden="true" />}
                          {savingStudent === enrollment.id ? 'Guardando…' : 'Guardar valoración'}
                        </Button>
                      </div>
                    </fieldset>
                  )
                })}
                {gradingMessage && (
                  <Alert
                    variant={gradingMessage.kind === 'saved' ? 'success' : 'danger'}
                    title={gradingMessage.kind === 'saved' ? 'Guardado' : 'No se pudo guardar'}
                    className="alert-spaced"
                  >
                    <p>{gradingMessage.text}</p>
                  </Alert>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
    </>
  )
}

function RecoveryPanel({ period, evaluations, grades, roster, closed, onChanged, onPeriodClosed }: {
  period: Period
  evaluations: Evaluation[]
  grades: Grade[]
  roster: Enrollment[]
  closed: boolean
  onChanged: () => void
  onPeriodClosed: () => void
}) {
  const [listState, setListState] = useState<RequestState<Recovery[]>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [recoveries, setRecoveries] = useState<Recovery[]>([])
  const [values, setValues] = useState<Record<number, string>>({})
  const [saving, setSaving] = useState<number | null>(null)
  const [saveResult, setSaveResult] = useState<'idle' | 'saved' | 'error'>('idle')
  const [saveMessage, setSaveMessage] = useState('')

  useEffect(() => {
    let active = true
    setListState({ kind: 'loading' })
    api.get<Paginated<Recovery>>(recoveriesPath(period.id))
      .then(page => {
        if (!active) return
        setRecoveries(page.results)
        setValues(Object.fromEntries(page.results.map(item => [item.enrollment, formatGrade(item.value)])))
        setListState({ kind: 'ready', data: page.results })
      })
      .catch(cause => {
        if (active) setListState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [attempt, period.id])

  const eligible = roster.flatMap(student => {
    const subtotal = periodSubtotal(evaluations, grades, student.id)
    if (subtotal == null) return []
    const original = round2(subtotal)
    if (original >= 6) return []
    return [{ student, original }]
  })
  const eligibleIds = new Set(eligible.map(item => item.student.id))
  const positions = new Map(roster.map((student, index) => [student.id, index]))
  const ineligible = recoveries.filter(row => !eligibleIds.has(row.enrollment)).sort(
    (left, right) => (positions.get(left.enrollment) ?? roster.length)
      - (positions.get(right.enrollment) ?? roster.length),
  )

  async function saveRecovery(enrollment: number) {
    if (closed) return
    const raw = values[enrollment] ?? ''
    const parsed = parseGrade(raw)
    if (parsed === 'invalid') {
      setSaveResult('error')
      setSaveMessage('La recuperación debe estar entre 0.00 y 10.00 con hasta dos decimales.')
      return
    }
    if (parsed == null) {
      setSaveResult('error')
      setSaveMessage('Escribe una nota de recuperación antes de guardar.')
      return
    }
    const value = Math.min(parsed, 6)
    const existing = recoveries.find(item => item.enrollment === enrollment)
    setSaving(enrollment)
    setSaveResult('idle')
    setSaveMessage('')
    try {
      const saved = existing
        ? await api.patch<Recovery>(`recoveries/${existing.id}/`, { value })
        : await api.post<Recovery>('recoveries/', { period: period.id, enrollment, value })
      setRecoveries(current => current.some(item => item.enrollment === enrollment)
        ? current.map(item => item.enrollment === enrollment ? saved : item)
        : [...current, saved])
      setValues(current => ({ ...current, [enrollment]: formatGrade(saved.value) }))
      setSaveResult('saved')
      setSaveMessage('Recuperación guardada. La nota original se conserva; el tope de 6.00 se aplica solo si mejora el subtotal.')
      onChanged()
    } catch (cause) {
      setSaveResult('error')
      setSaveMessage(describeActionError(cause))
      if (cause instanceof ApiError && cause.code === 'period_closed') onPeriodClosed()
    } finally {
      setSaving(null)
    }
  }

  return (
    <section className="gradebook-block" aria-labelledby="recovery-heading">
      <div className="resource-heading">
        <h3 id="recovery-heading">Recuperación de {period.name}</h3>
      </div>
      <p className="resource-description">Solo quienes tienen un subtotal menor que 6.00 pueden recuperar. La nota se topa a 6.00 y reemplaza al subtotal únicamente si es mayor; la original no se borra.</p>
      {closed && (
        <div className="gradebook-help">
          <strong>Período cerrado.</strong> La recuperación está bloqueada. Reabre el período con un motivo para registrar o corregir recuperaciones.
        </div>
      )}
      {listState.kind === 'loading' && <LoadingPanel message="Cargando recuperaciones…" />}
      {listState.kind === 'error' && <ErrorPanel message={listState.message} onRetry={() => setAttempt(value => value + 1)} />}
      {listState.kind === 'ready' && eligible.length === 0 && (
        <p className="record-empty">Nadie es elegible: no hay subtotales menores que 6.00 en este período.</p>
      )}
      {listState.kind === 'ready' && ineligible.map(row => <div className="recovery-row" key={row.id}>
        <div><strong>{row.student_name}</strong><p>Recuperación guardada: {formatGrade(row.value)}. Actualmente no es elegible; la original se conserva.</p></div>
        <ConfirmDelete label={`recuperación de ${row.student_name}`} disabled={saving !== null || closed} onDelete={() => api.delete(`recoveries/${row.id}/`)} onDeleted={() => { setAttempt(a => a + 1); onChanged() }} />
      </div>)}
      {listState.kind === 'ready' && eligible.length > 0 && (
        <>
          <ul className="recovery-list">
            {eligible.map(({ student, original }) => {
              const raw = values[student.id] ?? ''
              const parsed = parseGrade(raw)
              const invalid = parsed === 'invalid'
              const effective = parsed == null || invalid ? null : Math.min(parsed, 6)
              const finalTotal = parsed == null || invalid ? original : applyRecovery(original, parsed)
              return (
                <li key={student.id} className="recovery-row">
                  <div className="recovery-student">
                    <strong>{student.student_name}</strong>
                    <small>NIE {student.student_nie} · subtotal {formatGrade(original)}</small>
                  </div>
                  <div className="recovery-field">
                    <label htmlFor={`recovery-${student.id}`} className="sr-only">Recuperación de {student.student_name}</label>
                    <input
                      id={`recovery-${student.id}`}
                      inputMode="decimal"
                      value={raw}
                      aria-invalid={invalid || undefined}
                      onChange={event => {
                        setValues(current => ({ ...current, [student.id]: event.target.value }))
                        setSaveResult('idle')
                        setSaveMessage('')
                      }}
                      placeholder="6.00"
                      disabled={saving === student.id || closed}
                    />
                    {invalid && <span className="field-error">Nota inválida.</span>}
                  </div>
                  <div className="recovery-effect" aria-live="polite">
                    <span>Resultado</span>
                    <strong>{effective == null ? formatGrade(original) : formatGrade(finalTotal)}</strong>
                    {parsed != null && !invalid && parsed > 6 && <small>Se topa a 6.00</small>}
                  </div>
                  <Button onClick={() => saveRecovery(student.id)} disabled={saving === student.id || closed}>
                    {saving === student.id ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Save aria-hidden="true" />}
                    {saving === student.id ? 'Guardando…' : 'Guardar'}
                  </Button>
                  {recoveries.find(item => item.enrollment === student.id) && <ConfirmDelete label={`recuperación de ${student.student_name}`} disabled={saving !== null || closed} description="Se eliminará la recuperación. La nota original se conserva y el resultado se recalculará sin recuperación." onDelete={async () => {
                    const existing = recoveries.find(item => item.enrollment === student.id)!
                    await api.delete(`recoveries/${existing.id}/`)
                  }} onDeleted={() => { setAttempt(a => a + 1); onChanged() }} />}
                </li>
              )
            })}
          </ul>
          {saveResult !== 'idle' && (
            <Alert
              variant={saveResult === 'saved' ? 'success' : 'danger'}
              title={saveResult === 'saved' ? 'Guardado' : 'No se pudo guardar'}
              className="alert-spaced"
            >
              <p>{saveMessage}</p>
            </Alert>
          )}
        </>
      )}
    </section>
  )
}

type GradePreviewRow = { row: number; nie: string; note: string; enrollment: Enrollment | null; error: string | null }
type RubricPreviewLevel = { name: string; points: string; description: string; pointsError: string | null }
type RubricPreviewCriterion = { name: string; weight: string; weightError: string | null; levels: RubricPreviewLevel[] }

const RUBRIC_TEMPLATE = [
  'criterio,peso,nivel,puntos,descripcion',
  'Presentación,40,Excelente,10,Claro y ordenado',
  'Presentación,40,Insuficiente,2,Falta claridad',
  'Contenido,60,Excelente,10,Dominio completo del tema',
  'Contenido,60,Insuficiente,2,Tema incompleto',
].join('\n')

/** Plantilla de notas: encabezado exacto y una fila por estudiante activo. */
function gradesTemplate(roster: Enrollment[]): string {
  const rows = roster.map(enrollment => `${enrollment.student_nie},`)
  return ['NIE,nota', ...rows].join('\n')
}

function previewGrades(text: string, roster: Enrollment[]): { headerOk: boolean; rows: GradePreviewRow[] } {
  const parsed = parseCsv(text)
  if (parsed.length === 0) return { headerOk: false, rows: [] }
  const [header] = parsed
  const headerOk = header[0]?.trim() === 'NIE' && header[1]?.trim() === 'nota'
  const dataRows = parsed.slice(1)
  const seen = new Set<string>()
  const rows = dataRows.map((cells, index) => {
    const nie = (cells[0] ?? '').trim()
    const note = (cells[1] ?? '').trim()
    const enrollment = roster.find(item => item.student_nie === nie) ?? null
    let error: string | null = null
    if (!nie) error = 'Falta el NIE.'
    else if (seen.has(nie)) error = 'NIE repetido en el archivo.'
    else if (enrollment == null) error = 'NIE fuera de la nómina activa.'
    else if (note !== '') {
      const grade = parseGrade(note)
      if (grade === 'invalid') error = 'Nota inválida (0.00–10.00).'
    }
    if (nie) seen.add(nie)
    return { row: index + 2, nie, note, enrollment, error }
  })
  return { headerOk, rows }
}

function previewRubric(text: string): { headerOk: boolean; criteria: RubricPreviewCriterion[]; totalWeight: number } {
  const parsed = parseCsv(text)
  if (parsed.length === 0) return { headerOk: false, criteria: [], totalWeight: 0 }
  const [header] = parsed
  const headerOk = header[0]?.trim() === 'criterio' && header[1]?.trim() === 'peso' && header[2]?.trim() === 'nivel' && header[3]?.trim() === 'puntos'
  const criteria: RubricPreviewCriterion[] = []
  const byName = new Map<string, RubricPreviewCriterion>()
  for (const cells of parsed.slice(1)) {
    const name = (cells[0] ?? '').trim()
    const weight = (cells[1] ?? '').trim()
    const levelName = (cells[2] ?? '').trim()
    const points = (cells[3] ?? '').trim()
    const description = (cells[4] ?? '').trim()
    if (!name && !weight && !levelName && !points) continue
    let criterion = byName.get(name)
    if (!criterion) {
      criterion = { name, weight, weightError: null, levels: [] }
      byName.set(name, criterion)
      criteria.push(criterion)
    }
    criterion.levels.push({
      name: levelName,
      points,
      description,
      pointsError: parseGrade(points) === 'invalid' || parseGrade(points) == null ? 'Puntos inválidos (0–10).' : null,
    })
  }
  for (const criterion of criteria) {
    criterion.weightError = parseWeight(criterion.weight) === 'invalid' ? 'Peso inválido (0–100).' : null
  }
  const totalWeight = criteria.reduce((sum, criterion) => (
    sum + (parseWeight(criterion.weight) === 'invalid' ? 0 : (parseWeight(criterion.weight) as number))
  ), 0)
  return { headerOk, criteria, totalWeight: round2(totalWeight) }
}

function CsvPanel({ evaluation, roster, closed, onClose, onChanged }: {
  evaluation: Evaluation
  roster: Enrollment[]
  closed: boolean
  onClose: () => void
  onChanged: () => void
}) {
  const [mode, setMode] = useState<'grades' | 'rubric'>('grades')
  const [file, setFile] = useState<File | null>(null)
  const [fileText, setFileText] = useState('')
  const [fileError, setFileError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [confirmResult, setConfirmResult] = useState<'idle' | 'saved' | 'error'>('idle')
  const [confirmMessage, setConfirmMessage] = useState('')
  const [confirmErrors, setConfirmErrors] = useState<{ row: number; message: string }[]>([])
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')

  useEscape(onClose)

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    setConfirmResult('idle')
    setConfirmMessage('')
    setConfirmErrors([])
    setExportError('')
    setFileError('')
    if (!selected) {
      setFile(null)
      setFileText('')
      return
    }
    setFile(selected)
    const reader = new FileReader()
    reader.onload = () => {
      setFileText(typeof reader.result === 'string' ? reader.result : '')
    }
    reader.onerror = () => {
      setFileError('No pudimos leer el archivo. Guárdalo como UTF-8 (separado por coma) e inténtalo de nuevo.')
    }
    reader.readAsText(selected)
  }

  function resetImport() {
    setFile(null)
    setFileText('')
    setFileError('')
    setConfirmResult('idle')
    setConfirmMessage('')
    setConfirmErrors([])
  }

  async function confirmImport() {
    if (!file || closed) return
    const endpoint = mode === 'grades'
      ? `evaluations/${evaluation.id}/import-grades/`
      : `evaluations/${evaluation.id}/import-rubric/`
    const body = new FormData()
    body.append('file', file)
    setConfirming(true)
    setConfirmResult('idle')
    setConfirmMessage('')
    setConfirmErrors([])
    try {
      await api.upload<unknown>(endpoint, body)
      setConfirmResult('saved')
      setConfirmMessage(mode === 'grades'
        ? 'Notas importadas. Ninguna fila se aplicó por separado: el proceso fue atómico.'
        : 'Rúbrica importada y versionada. Las valoraciones previas conservan su versión.')
      resetFileKeepSuccess()
      onChanged()
    } catch (cause) {
      if (cause instanceof ApiError && cause.errors && cause.errors.length > 0) {
        setConfirmResult('error')
        setConfirmMessage('El archivo tiene errores. No se aplicó ningún cambio. Corrige las filas indicadas e inténtalo de nuevo.')
        setConfirmErrors(cause.errors.map(item => ({ row: item.row ?? 0, message: item.message ?? 'Fila inválida.' })))
      } else {
        setConfirmResult('error')
        setConfirmMessage(describeActionError(cause))
      }
    } finally {
      setConfirming(false)
    }
  }

  function resetFileKeepSuccess() {
    setFile(null)
    setFileText('')
  }

  function downloadTemplate() {
    const text = mode === 'grades' ? gradesTemplate(roster) : RUBRIC_TEMPLATE
    const filename = mode === 'grades'
      ? `plantilla-notas-${evaluation.id}.csv`
      : `plantilla-rubrica-${evaluation.id}.csv`
    triggerDownload(filename, text)
  }

  async function exportFile() {
    const endpoint = mode === 'grades'
      ? `evaluations/${evaluation.id}/export-grades/`
      : `evaluations/${evaluation.id}/export-rubric/`
    setExporting(true)
    setExportError('')
    try {
      const text = await api.exportCsv(endpoint)
      const filename = mode === 'grades'
        ? `notas-evaluacion-${evaluation.id}.csv`
        : `rubrica-evaluacion-${evaluation.id}.csv`
      triggerDownload(filename, text)
    } catch (cause) {
      setExportError(describeError(cause))
    } finally {
      setExporting(false)
    }
  }

  const gradesPreview = mode === 'grades' && fileText ? previewGrades(fileText, roster) : null
  const rubricPreview = mode === 'rubric' && fileText ? previewRubric(fileText) : null
  const previewErrors = mode === 'grades'
    ? (gradesPreview ? gradesPreview.rows.filter(row => row.error) : [])
    : (rubricPreview ? rubricPreview.criteria.filter(criterion => criterion.weightError || criterion.levels.some(level => level.pointsError)) : [])

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={`CSV de ${evaluation.name}`}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <p className="section-kicker">CSV</p>
            <h3>{evaluation.name}</h3>
          </div>
          <Button variant="ghost" onClick={onClose} aria-label="Cerrar CSV"><X aria-hidden="true" /></Button>
        </div>

        <div className="admin-tabs" role="tablist" aria-label="Tipo de CSV">
          <button type="button" role="tab" aria-selected={mode === 'grades'} className={`tab-button${mode === 'grades' ? ' is-active' : ''}`} onClick={() => { setMode('grades'); resetImport() }}>
            <FileSpreadsheet aria-hidden="true" />Notas
          </button>
          <button type="button" role="tab" aria-selected={mode === 'rubric'} className={`tab-button${mode === 'rubric' ? ' is-active' : ''}`} onClick={() => { setMode('rubric'); resetImport() }}>
            <ClipboardList aria-hidden="true" />Rúbrica
          </button>
        </div>

        <div className="csv-help">
          Los archivos se leen y generan en <strong>UTF-8</strong> con <strong>coma</strong> como separador. Al exportar se neutralizan celdas interpretables como fórmula.
        </div>

        {closed && (
          <div className="gradebook-help">
            <strong>Período cerrado.</strong> La importación de CSV está bloqueada. La exportación sigue disponible para consulta.
          </div>
        )}

        <div className="csv-actions">
          <Button variant="outline" onClick={exportFile} disabled={exporting}>
            {exporting ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Download aria-hidden="true" />}
            {exporting ? 'Exportando…' : mode === 'grades' ? 'Exportar notas' : 'Exportar rúbrica'}
          </Button>
          <Button variant="outline" onClick={downloadTemplate}>
            <FileText aria-hidden="true" />Plantilla de ejemplo
          </Button>
          {exportError && <Alert variant="danger" className="alert-form">{exportError}</Alert>}
        </div>

        <div className="csv-import">
          <label className={`csv-file-label${closed ? ' is-disabled' : ''}`} htmlFor={`csv-file-${evaluation.id}-${mode}`}>
            <Upload aria-hidden="true" />{closed ? 'Importación bloqueada' : 'Elegir archivo para importar'}
            <input id={`csv-file-${evaluation.id}-${mode}`} type="file" accept=".csv,text/csv" onChange={onFileChange} disabled={closed} />
          </label>
          {fileError && <Alert variant="danger" className="alert-form">{fileError}</Alert>}
        </div>

        {fileText && mode === 'grades' && gradesPreview && (
          <div className="csv-preview">
            {!gradesPreview.headerOk && (
              <Alert variant="danger" className="alert-form">El encabezado debe ser exactamente «NIE,nota» en UTF-8 con coma.</Alert>
            )}
            <p className="csv-preview-summary" aria-live="polite">
              {gradesPreview.rows.length} fila{gradesPreview.rows.length === 1 ? '' : 's'} detectada{gradesPreview.rows.length === 1 ? '' : 's'}.
              {previewErrors.length > 0 ? ` ${previewErrors.length} con error.` : ' Sin errores aparentes.'}
            </p>
            <table className="grade-table csv-table">
              <thead><tr><th>Fila</th><th>NIE</th><th>Estudiante</th><th>Nota</th><th>Estado</th></tr></thead>
              <tbody>
                {gradesPreview.rows.map(row => (
                  <tr key={row.row}>
                    <td>{row.row}</td>
                    <td>{row.nie || '—'}</td>
                    <td>{row.enrollment ? row.enrollment.student_name : '—'}</td>
                    <td>{row.note === '' ? <span className="pending-label">Pendiente</span> : row.note}</td>
                    <td>{row.error ? <span className="csv-error">{row.error}</span> : <Badge variant="success">OK</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {fileText && mode === 'rubric' && rubricPreview && (
          <div className="csv-preview">
            {!rubricPreview.headerOk && (
              <Alert variant="danger" className="alert-form">El encabezado debe ser «criterio,peso,nivel,puntos,descripcion» en UTF-8 con coma.</Alert>
            )}
            <p className="csv-preview-summary" aria-live="polite">
              {rubricPreview.criteria.length} criterio{rubricPreview.criteria.length === 1 ? '' : 's'}; pesos suman {formatGrade(rubricPreview.totalWeight)}%.
              {Math.abs(rubricPreview.totalWeight - 100) > 0.005 && <span className="csv-error"> Los pesos deben sumar 100%.</span>}
            </p>
            {rubricPreview.criteria.map(criterion => (
              <div key={criterion.name || 'sin-nombre'} className="csv-criterion">
                <strong>{criterion.name || 'Sin nombre'}</strong> <small>{criterion.weight}%</small>
                {criterion.weightError && <span className="csv-error"> {criterion.weightError}</span>}
                <ul>
                  {criterion.levels.map((level, index) => (
                    <li key={index}>{level.name || 'Sin nombre'} · {level.points} {level.pointsError && <span className="csv-error">{level.pointsError}</span>}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {file && (
          <div className="csv-confirm">
            <Button onClick={confirmImport} disabled={confirming || closed}>
              {confirming ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Upload aria-hidden="true" />}
              {confirming ? 'Importando…' : 'Confirmar importación'}
            </Button>
            <Button variant="ghost" onClick={resetImport}>Cancelar</Button>
          </div>
        )}

        {confirmResult !== 'idle' && (
          <Alert
            variant={confirmResult === 'saved' ? 'success' : 'danger'}
            title={confirmResult === 'saved' ? 'Importado' : 'No se importó'}
            className="alert-spaced"
          >
            <p>{confirmMessage}</p>
            {confirmErrors.length > 0 && (
              <ul className="csv-error-list">
                {confirmErrors.map((item, index) => (
                  <li key={index}>Fila {item.row}: {item.message}</li>
                ))}
              </ul>
            )}
          </Alert>
        )}
      </div>
    </div>
  )
}

function LoadingPanel({ message }: { message: string }) {
  return (
    <div className="loading-panel" role="status">
      <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={24} />
      <p>{message}</p>
    </div>
  )
}

function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Alert
      variant="danger"
      title="No pudimos cargar la información"
      className="alert-spaced"
      action={<Button variant="outline" onClick={onRetry}><RefreshCw aria-hidden="true" />Reintentar</Button>}
    >
      <p>{message}</p>
    </Alert>
  )
}
