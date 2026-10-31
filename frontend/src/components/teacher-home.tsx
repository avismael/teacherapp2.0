import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, LoaderCircle, RefreshCw, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ApiError, api, listPath } from '@/lib/api'
import type { Assignment, Enrollment, Paginated } from '@/types'

type RequestState<T> =
  | { kind: 'loading' }
  | { kind: 'ready'; data: T }
  | { kind: 'error'; message: string }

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
    return <RosterView assignment={selected} onBack={() => setSelected(null)} />
  }

  return (
    <section className="content-section" aria-labelledby="groups-heading">
      <div className="section-intro">
        <div>
          <p className="section-kicker">Tus grupos</p>
          <h2 id="groups-heading">Asignaciones del año</h2>
        </div>
        <p>Selecciona una asignación para revisar la nómina de estudiantes.</p>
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
                <Badge variant="success">Ver nómina</Badge>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function RosterView({ assignment, onBack }: { assignment: Assignment; onBack: () => void }) {
  const [state, setState] = useState<RequestState<Paginated<Enrollment>>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setState({ kind: 'loading' })
    api
      .get<Paginated<Enrollment>>(listPath(`assignments/${assignment.id}/roster/`))
      .then(page => {
        if (active) setState({ kind: 'ready', data: page })
      })
      .catch(cause => {
        if (active) setState({ kind: 'error', message: describeError(cause) })
      })
    return () => {
      active = false
    }
  }, [assignment.id, attempt])

  return (
    <section className="content-section" aria-labelledby="roster-heading">
      <Button variant="ghost" className="back-button" onClick={onBack}>
        <ArrowLeft aria-hidden="true" /> Volver a mis grupos
      </Button>
      <div className="section-intro">
        <div>
          <p className="section-kicker">{assignment.academic_year_name}</p>
          <h2 id="roster-heading">{assignment.subject_name} · {assignment.section_name}</h2>
        </div>
        {state.kind === 'ready' && (
          <p>{state.data.count} {state.data.count === 1 ? 'estudiante activo' : 'estudiantes activos'}</p>
        )}
      </div>

      {state.kind === 'loading' && <LoadingPanel message="Cargando la nómina…" />}
      {state.kind === 'error' && (
        <ErrorPanel message={state.message} onRetry={() => setAttempt(value => value + 1)} />
      )}
      {state.kind === 'ready' && state.data.results.length === 0 && (
        <div className="empty-panel">
          <Users aria-hidden="true" size={30} />
          <h3>La nómina está vacía</h3>
          <p>Secretaría debe matricular a los estudiantes en esta sección. Si falta alguien, solicita revisión sin crear duplicados.</p>
        </div>
      )}
      {state.kind === 'ready' && state.data.results.length > 0 && (
        <ol className="roster-list">
          {state.data.results.map((enrollment, index) => (
            <li key={enrollment.id}>
              <span className="roster-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="roster-name">{enrollment.student_name}</span>
              <span className="roster-nie">NIE {enrollment.student_nie}</span>
              <Badge variant="success">Activa</Badge>
            </li>
          ))}
        </ol>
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
