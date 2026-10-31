import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeft, BookOpen, CheckCircle2, LoaderCircle, NotebookPen, Percent, Plus, RefreshCw, Save, Sigma, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ApiError, api, listPath } from '@/lib/api'
import type {
  AcademicYear,
  Assignment,
  AssignmentResults,
  AttendanceSession,
  AttendanceStatus,
  Enrollment,
  Evaluation,
  Grade,
  GradeBulkResponse,
  Paginated,
  Period,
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

type Selection = { assignment: Assignment; mode: 'attendance' | 'grades' } | null

export function TeacherHome({ userId }: { userId: number }) {
  const [state, setState] = useState<RequestState<Assignment[]>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [selection, setSelection] = useState<Selection>(null)

  useEffect(() => {
    let active = true
    setState({ kind: 'loading' })
    api
      .get<Paginated<Assignment>>(listPath('assignments/'))
      .then(page => {
        if (active) {
          setState({ kind: 'ready', data: page.results.filter(item => item.teacher === userId) })
        }
      })
      .catch(cause => {
        if (active) setState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [attempt, userId])

  if (selection?.mode === 'attendance') {
    return <AttendanceView assignment={selection.assignment} onBack={() => setSelection(null)} />
  }
  if (selection?.mode === 'grades') {
    return <GradebookView assignment={selection.assignment} onBack={() => setSelection(null)} />
  }

  return (
    <section className="content-section" aria-labelledby="groups-heading">
      <div className="section-intro">
        <div>
          <p className="section-kicker">Tus grupos</p>
          <h2 id="groups-heading">Asignaciones del año</h2>
        </div>
        <p>Abre una asignación para registrar su asistencia o sus notas.</p>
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
          {state.data.map(assignment => (
            <li key={assignment.id}>
              <div className="assignment-card">
                <div className="assignment-card-main">
                  <span className="assignment-icon"><BookOpen aria-hidden="true" size={21} /></span>
                  <span className="assignment-body">
                    <span className="assignment-title">{assignment.subject_name}</span>
                    <span className="assignment-meta">{assignment.section_name}</span>
                    <span className="assignment-meta">{assignment.academic_year_name} · {assignment.grade}</span>
                  </span>
                </div>
                <span className="assignment-actions">
                  <Button variant="outline" onClick={() => setSelection({ assignment, mode: 'attendance' })}>
                    <BookOpen aria-hidden="true" />Abrir asistencia
                  </Button>
                  <Button variant="outline" onClick={() => setSelection({ assignment, mode: 'grades' })}>
                    <NotebookPen aria-hidden="true" />Abrir notas
                  </Button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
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

function initialDate(assignment: Assignment) {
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

function AttendanceView({ assignment, onBack }: { assignment: Assignment; onBack: () => void }) {
  const [state, setState] = useState<RequestState<{ roster: Enrollment[]; year?: AcademicYear; session: AttendanceSession | null }>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [date, setDate] = useState(() => initialDate(assignment))
  const [shift, setShift] = useState(SHIFT_OPTIONS[0].value)
  const [draft, setDraft] = useState<Record<number, DraftStatus>>({})
  const [baseline, setBaseline] = useState<Record<number, DraftStatus>>({})
  const [saving, setSaving] = useState(false)
  const [saveResult, setSaveResult] = useState<'idle' | 'saved' | 'error' | 'conflict'>('idle')
  const [saveMessage, setSaveMessage] = useState('')
  const saveLock = useRef(false)
  const dirty = !sameDraft(draft, baseline)

  useEffect(() => {
    let active = true
    setState({ kind: 'loading' })
    setSaveResult('idle')
    setSaveMessage('')
    Promise.all([
      api.get<Paginated<Enrollment>>(listPath(`assignments/${assignment.id}/roster/`)),
      api.get<Paginated<AcademicYear>>(listPath('academic-years/')),
      api.get<Paginated<AttendanceSession> | AttendanceSession[]>(attendancePath(assignment.id, date, shift)),
    ])
      .then(([rosterPage, yearsPage, sessionsPage]) => {
        if (!active) return
        const session = asSessionPage(sessionsPage)[0] ?? null
        const nextDraft = draftFrom(rosterPage.results, session)
        setDraft(nextDraft)
        setBaseline(nextDraft)
        setState({
          kind: 'ready',
          data: {
            roster: rosterPage.results,
            year: yearsPage.results.find(item => item.id === assignment.academic_year),
            session,
          },
        })
      })
      .catch(cause => {
        if (active) setState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [assignment.academic_year, assignment.id, attempt, date, shift])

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

  return (
    <section className="content-section" aria-labelledby="attendance-heading">
      <Button variant="ghost" className="back-button" onClick={handleBack}>
        <ArrowLeft aria-hidden="true" /> Volver a mis grupos
      </Button>
      <div className="section-intro">
        <div>
          <p className="section-kicker">{assignment.academic_year_name}</p>
          <h2 id="attendance-heading">{assignment.subject_name} · {assignment.section_name}</h2>
        </div>
        {state.kind === 'ready' && (
          <p>{state.data.roster.length} {state.data.roster.length === 1 ? 'estudiante activo' : 'estudiantes activos'}</p>
        )}
      </div>

      <div className="attendance-toolbar" aria-label="Jornada de asistencia">
        <div className="field">
          <label htmlFor="attendance-date">Fecha</label>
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
          {!validDate && (
            <span id="attendance-date-error" className="field-error">Elige una fecha no futura dentro del año lectivo.</span>
          )}
        </div>
        <div className="field">
          <label htmlFor="attendance-shift">Turno</label>
          <select id="attendance-shift" value={shift} onChange={event => changeShift(event.target.value)} disabled={saving}>
            {SHIFT_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="attendance-summary" aria-live="polite">
          <span>Jornada</span>
          <strong>{state.kind === 'ready' && state.data.session ? 'Registro abierto' : 'Registro nuevo'}</strong>
          {state.kind === 'ready' && <small>{pendingCount} pendiente{pendingCount === 1 ? '' : 's'}</small>}
        </div>
      </div>

      {state.kind === 'loading' && <LoadingPanel message="Cargando la jornada y la nómina…" />}
      {state.kind === 'error' && (
        <ErrorPanel message={state.message} onRetry={() => setAttempt(value => value + 1)} />
      )}
      {state.kind === 'ready' && state.data.roster.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>La nómina está vacía</h3>
          <p>Secretaría debe matricular a los estudiantes en esta sección. Si falta alguien, solicita revisión sin crear duplicados.</p>
        </div>
      )}
      {state.kind === 'ready' && state.data.roster.length > 0 && (
        <>
          <div className="attendance-help">
            <strong>Pendiente no equivale a Ausente.</strong> Marca solo lo comprobado y guarda de forma explícita.
          </div>
          <ol className="attendance-list">
            {state.data.roster.map((enrollment, index) => (
              <li key={enrollment.id}>
                <div className="attendance-student">
                  <span className="roster-index">{String(index + 1).padStart(2, '0')}</span>
                  <span>
                    <strong>{enrollment.student_name}</strong>
                    <small>NIE {enrollment.student_nie}</small>
                  </span>
                </div>
                <fieldset disabled={saving || saveResult === 'conflict'}>
                  <legend className="sr-only">Asistencia de {enrollment.student_name}</legend>
                  <div className="status-options">
                    {ATTENDANCE_OPTIONS.map(option => {
                      const id = `attendance-${enrollment.id}-${option.value ?? 'pending'}`
                      return (
                        <label key={id} htmlFor={id} className={`status-option status-${option.value ?? 'pending'}`}>
                          <input
                            id={id}
                            type="radio"
                            name={`attendance-${enrollment.id}`}
                            checked={draft[enrollment.id] === option.value}
                            onChange={() => {
                              setDraft(current => ({ ...current, [enrollment.id]: option.value }))
                              setSaveResult('idle')
                              setSaveMessage('')
                            }}
                          />
                          <span>{option.label}</span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
              </li>
            ))}
          </ol>

          {saveResult !== 'idle' && (
            <div className={`save-message is-${saveResult}`} role={saveResult === 'saved' ? 'status' : 'alert'}>
              {saveResult === 'saved' ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
              <div><strong>{saveResult === 'saved' ? 'Guardado' : saveResult === 'conflict' ? 'Necesitas recargar' : 'No se pudo guardar'}</strong><p>{saveMessage}</p></div>
              {saveResult === 'conflict' && <Button variant="outline" onClick={reloadSession}><RefreshCw aria-hidden="true" />Recargar registro</Button>}
            </div>
          )}

          <div className="attendance-actions">
            <div>
              <strong>{dirty ? 'Cambios sin guardar' : state.data.session ? 'Sin cambios pendientes' : 'Listo para guardar'}</strong>
              <span>{pendingCount > 0 ? `${pendingCount} estudiante${pendingCount === 1 ? '' : 's'} quedará${pendingCount === 1 ? '' : 'n'} pendiente${pendingCount === 1 ? '' : 's'}.` : 'Todos tienen un estado seleccionado.'}</span>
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

function GradebookView({ assignment, onBack }: { assignment: Assignment; onBack: () => void }) {
  const [baseState, setBaseState] = useState<RequestState<{ periods: Period[]; roster: Enrollment[] }>>({ kind: 'loading' })
  const [resultsState, setResultsState] = useState<RequestState<AssignmentResults>>({ kind: 'loading' })
  const [detailState, setDetailState] = useState<RequestState<{ evaluations: Evaluation[]; grades: Grade[] }>>({ kind: 'ready', data: { evaluations: [], grades: [] } })
  const [attempt, setAttempt] = useState(0)
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null)

  const [showPeriodForm, setShowPeriodForm] = useState(false)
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

  useEffect(() => {
    let active = true
    setBaseState({ kind: 'loading' })
    setResultsState({ kind: 'loading' })
    setSaveResult('idle')
    setSaveMessage('')
    Promise.all([
      api.get<Paginated<Period>>(periodsPath(assignment.id)),
      api.get<Paginated<Enrollment>>(listPath(`assignments/${assignment.id}/roster/`)),
      api.get<AssignmentResults>(`assignments/${assignment.id}/results/`),
    ])
      .then(([periodsPage, rosterPage, results]) => {
        if (!active) return
        setBaseState({ kind: 'ready', data: { periods: periodsPage.results, roster: rosterPage.results } })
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
    setDetailState({ kind: 'loading' })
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
  const weightTotal = selectedPeriod?.weight_total ?? 0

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
    setShowEvalForm(true)
    setEvalError('')
  }

  function refreshResults() {
    setResultsState({ kind: 'loading' })
    api.get<AssignmentResults>(`assignments/${assignment.id}/results/`)
      .then(data => setResultsState({ kind: 'ready', data }))
      .catch(cause => setResultsState({ kind: 'error', message: describeError(cause) }))
  }

  async function createPeriod() {
    const name = periodName.trim()
    if (!name) {
      setPeriodError('Indica el nombre del período.')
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
      setEvalError(describeError(cause))
    } finally {
      setEvalSaving(false)
    }
  }

  async function saveGrades() {
    if (saveLock.current || saving || detailState.kind !== 'ready' || !selectedPeriod) return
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
        setSaveMessage(describeError(cause))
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

  return (
    <section className="content-section" aria-labelledby="gradebook-heading">
      <Button variant="ghost" className="back-button" onClick={handleBack}>
        <ArrowLeft aria-hidden="true" /> Volver a mis grupos
      </Button>
      <div className="section-intro">
        <div>
          <p className="section-kicker">Notas · {assignment.academic_year_name}</p>
          <h2 id="gradebook-heading">{assignment.subject_name} · {assignment.section_name}</h2>
        </div>
        {baseState.kind === 'ready' && (
          <p>{baseState.data.roster.length} {baseState.data.roster.length === 1 ? 'estudiante activo' : 'estudiantes activos'}</p>
        )}
      </div>

      {baseState.kind === 'loading' && <LoadingPanel message="Cargando períodos y resultados…" />}
      {baseState.kind === 'error' && (
        <ErrorPanel message={baseState.message} onRetry={() => setAttempt(value => value + 1)} />
      )}
      {baseState.kind === 'ready' && baseState.data.roster.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>La nómina está vacía</h3>
          <p>Secretaría debe matricular a los estudiantes en esta sección para poder ingresar notas.</p>
        </div>
      )}
      {baseState.kind === 'ready' && baseState.data.roster.length > 0 && (
        <>
          <section className="gradebook-block" aria-labelledby="periods-heading">
            <div className="resource-heading">
              <h3 id="periods-heading">Períodos evaluativos</h3>
              <Button variant="outline" onClick={openPeriodForm} disabled={periodSaving}>
                <Plus aria-hidden="true" />Nuevo período
              </Button>
            </div>
            <p className="resource-description">Cada período agrupa evaluaciones con pesos que deben sumar 100% para publicar totales.</p>

            {showPeriodForm && (
              <form className="resource-form gradebook-form" onSubmit={event => { event.preventDefault(); createPeriod() }}>
                {periodError && <div className="form-error" role="alert">{periodError}</div>}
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
                  {periodSaving ? 'Creando…' : 'Crear período'}
                </Button>
              </form>
            )}

            {baseState.data.periods.length === 0 && !showPeriodForm && (
              <div className="empty-panel">
                <Sigma aria-hidden="true" size={30} />
                <h3>Aún no hay períodos</h3>
                <p>Crea el primer período para comenzar a registrar evaluaciones y notas.</p>
              </div>
            )}

            {baseState.data.periods.length > 0 && (
              <ul className="period-list">
                {baseState.data.periods.map(period => {
                  const isSelected = period.id === selectedPeriodId
                  return (
                    <li key={period.id}>
                      <button
                        type="button"
                        className={`period-row${isSelected ? ' is-active' : ''}`}
                        onClick={() => selectPeriod(period.id)}
                        aria-pressed={isSelected}
                      >
                        <span className="period-main">
                          <strong>{period.name}</strong>
                          <small>{periodDates(period)}</small>
                        </span>
                        <span className="period-weight">Pesos: {formatGrade(period.weight_total)}%</span>
                        <Badge variant={period.complete ? 'success' : 'development'}>
                          {period.complete ? 'Completo' : 'Configuración incompleta'}
                        </Badge>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {selectedPeriod && (
            <section className="gradebook-block" aria-labelledby="evaluations-heading">
              <div className="resource-heading">
                <h3 id="evaluations-heading">Evaluaciones de {selectedPeriod.name}</h3>
                <Button variant="outline" onClick={openEvalForm} disabled={evalSaving}>
                  <Plus aria-hidden="true" />Nueva evaluación
                </Button>
              </div>

              {showEvalForm && (
                <form className="resource-form gradebook-form" onSubmit={event => { event.preventDefault(); createEvaluation() }}>
                  {evalError && <div className="form-error" role="alert">{evalError}</div>}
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
                  <Button type="submit" disabled={evalSaving}>
                    {evalSaving ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Plus aria-hidden="true" />}
                    {evalSaving ? 'Creando…' : 'Crear evaluación'}
                  </Button>
                </form>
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
                  <ul className="eval-list">
                    {detailState.data.evaluations.map(evaluation => (
                      <li key={evaluation.id} className="eval-row">
                        <span className="eval-name">{evaluation.name}</span>
                        <Badge variant="default">{formatGrade(evaluation.weight)}%</Badge>
                      </li>
                    ))}
                  </ul>

                  <div className="gradebook-help">
                    <strong>Pendiente no equivale a 0.00.</strong> Deja la celda vacía para que la nota quede pendiente; escribe 0.00 solo para una nota real de cero.
                  </div>
                  <div className="grade-table-wrap">
                    <table className="grade-table">
                      <thead>
                        <tr>
                          <th scope="col">Estudiante</th>
                          {detailState.data.evaluations.map(evaluation => (
                            <th scope="col" key={evaluation.id}>
                              {evaluation.name}<span>{formatGrade(evaluation.weight)}%</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {baseState.data.roster.map(enrollment => (
                          <tr key={enrollment.id}>
                            <th scope="row">
                              <span className="grade-student">{enrollment.student_name}</span>
                              <small>NIE {enrollment.student_nie}</small>
                            </th>
                            {detailState.data.evaluations.map(evaluation => {
                              const key = cellKey(evaluation.id, enrollment.id)
                              const raw = draft[key] ?? ''
                              const parsed = parseGrade(raw)
                              const isPending = raw.trim() === ''
                              const invalid = parsed === 'invalid'
                              return (
                                <td key={evaluation.id} className={`grade-cell${isPending ? ' is-pending' : ''}${invalid ? ' is-invalid' : ''}`}>
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={raw}
                                    aria-label={`Nota de ${enrollment.student_name} en ${evaluation.name}`}
                                    placeholder="Pendiente"
                                    aria-invalid={invalid || undefined}
                                    disabled={saving || saveResult === 'conflict'}
                                    onChange={event => {
                                      setDraft(current => ({ ...current, [key]: event.target.value }))
                                      setSaveResult('idle')
                                      setSaveMessage('')
                                    }}
                                  />
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {saveResult !== 'idle' && (
                    <div className={`save-message is-${saveResult}`} role={saveResult === 'saved' ? 'status' : 'alert'}>
                      {saveResult === 'saved' ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
                      <div><strong>{saveResult === 'saved' ? 'Guardado' : saveResult === 'conflict' ? 'Necesitas recargar' : 'No se pudo guardar'}</strong><p>{saveMessage}</p></div>
                      {saveResult === 'conflict' && <Button variant="outline" onClick={reloadAfterConflict}><RefreshCw aria-hidden="true" />Recargar período</Button>}
                    </div>
                  )}

                  <div className="attendance-actions gradebook-actions">
                    <div>
                      <strong>{dirty ? 'Cambios sin guardar' : 'Sin cambios pendientes'}</strong>
                      <span>{invalidCount > 0 ? 'Hay notas fuera de rango o con más de dos decimales.' : 'Las celdas vacías quedan pendientes.'}</span>
                    </div>
                    <Button onClick={saveGrades} disabled={saving || !dirty || saveResult === 'conflict'}>
                      {saving ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Save aria-hidden="true" />}
                      {saving ? 'Guardando…' : 'Guardar notas'}
                    </Button>
                  </div>
                </>
              )}
            </section>
          )}

          <section className="gradebook-block" aria-labelledby="results-heading">
            <div className="resource-heading">
              <h3 id="results-heading">Resultados</h3>
              {resultsState.kind === 'ready' && <Badge variant="default">Regla v{resultsState.data.rule_version}</Badge>}
            </div>
            <p className="resource-description">Subtotal por período (o «Pendiente») y nota final. Se aprueba desde 6.00; el resultado solo se informa cuando el total final está completo.</p>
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
                      <th scope="col">Final</th>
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
                          return (
                            <td key={period.id} className={total == null ? 'grade-cell is-pending' : ''}>
                              {total == null ? <span className="pending-label">Pendiente</span> : formatGrade(total)}
                            </td>
                          )
                        })}
                        <td className={student.final == null ? 'grade-cell is-pending' : 'grade-final'}>
                          {student.final == null ? <span className="pending-label">Pendiente</span> : formatGrade(student.final)}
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
            <p className="panel-note">Los totales son informativos en E3 y no constituyen publicación oficial.</p>
          </section>
        </>
      )}
    </section>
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
    <div className="empty-panel" role="alert">
      <h3>No pudimos cargar la información</h3>
      <p>{message}</p>
      <Button variant="outline" onClick={onRetry}><RefreshCw aria-hidden="true" />Reintentar</Button>
    </div>
  )
}
