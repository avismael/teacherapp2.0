import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeft, BookOpen, CheckCircle2, LoaderCircle, RefreshCw, Save, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ApiError, api, listPath } from '@/lib/api'
import type {
  AcademicYear,
  Assignment,
  AttendanceSession,
  AttendanceStatus,
  Enrollment,
  Paginated,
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

export function TeacherHome({ userId }: { userId: number }) {
  const [state, setState] = useState<RequestState<Assignment[]>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState<Assignment | null>(null)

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

  if (selected) {
    return <AttendanceView assignment={selected} onBack={() => setSelected(null)} />
  }

  return (
    <section className="content-section" aria-labelledby="groups-heading">
      <div className="section-intro">
        <div>
          <p className="section-kicker">Tus grupos</p>
          <h2 id="groups-heading">Asignaciones del año</h2>
        </div>
        <p>Abre una asignación para registrar o corregir su asistencia.</p>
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
              <button className="assignment-card" type="button" onClick={() => setSelected(assignment)}>
                <span className="assignment-icon"><BookOpen aria-hidden="true" size={21} /></span>
                <span className="assignment-body">
                  <span className="assignment-title">{assignment.subject_name}</span>
                  <span className="assignment-meta">{assignment.section_name}</span>
                  <span className="assignment-meta">{assignment.academic_year_name} · {assignment.grade}</span>
                </span>
                <Badge variant="success">Abrir asistencia</Badge>
              </button>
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
