import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, BookOpen, ChevronDown, ChevronRight, ClipboardCheck, Copy, GraduationCap,
  LoaderCircle, Pencil, RefreshCw, ShieldCheck, Sun, Users,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { copyText } from '@/lib/clipboard'
import type {
  DashboardContent, DashboardGrading, DashboardResponse, DashboardSectionAttendance,
  GenderCount,
} from '@/types'

const SHIFTS = [
  { value: 'morning', label: 'Turno mañana' },
  { value: 'afternoon', label: 'Turno tarde' },
]

const STATUS_ROWS: { key: 'present' | 'absent' | 'permission' | 'escape' | 'pending'; label: string }[] = [
  { key: 'present', label: 'Presentes' },
  { key: 'absent', label: 'Ausentes' },
  { key: 'permission', label: 'Permisos' },
  { key: 'escape', label: 'Escapes' },
  { key: 'pending', label: 'Pendientes' },
]

const PENDING_LIMIT = 5

type Loadable<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; message: string }

function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function currentShift() {
  return new Date().getHours() < 12 ? 'morning' : 'afternoon'
}

function greetingForNow() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

function greetingName(fullName?: string) {
  return (fullName ?? '').trim().split(/\s+/)[0] ?? ''
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('es-SV', { dateStyle: 'long' }).format(date)
}

function describe(cause: unknown) {
  return cause instanceof Error ? cause.message : 'No pudimos completar la solicitud. Inténtalo de nuevo.'
}

function attendanceBadge(row: DashboardSectionAttendance) {
  if (!row.total) return { label: 'Sin estudiantes', variant: 'default' as const }
  if (!row.registered) return { label: 'Sin registrar', variant: 'default' as const }
  if (row.counts.pending === 0) return { label: 'Completa', variant: 'success' as const }
  return { label: 'Incompleta', variant: 'development' as const }
}

function attendanceRank(row: DashboardSectionAttendance) {
  if (!row.registered) return 0
  if (row.counts.pending > 0) return 1
  return 2
}

function attendanceAction(row: DashboardSectionAttendance) {
  if (!row.registered) return 'Tomar asistencia'
  if (row.counts.pending > 0) return 'Continuar'
  return 'Ver registro'
}

function split(value: GenderCount) {
  return `M${value.male}/F${value.female}${value.unspecified ? `/S${value.unspecified}` : ''}`
}

function totalOf(value: GenderCount) {
  return value.male + value.female + value.unspecified
}

function genderLine(value: GenderCount) {
  return `M ${value.male} · F ${value.female}${value.unspecified ? ` · No especificado ${value.unspecified}` : ''}`
}

function missingOf(row: DashboardGrading) {
  if (typeof row.missing === 'number') return Math.max(row.missing, 0)
  return Math.max(row.total - row.captured, 0)
}

function groupGradingBySection(rows: DashboardGrading[]) {
  const map = new Map<string, DashboardGrading[]>()
  for (const row of rows) {
    const list = map.get(row.section_name) ?? []
    list.push(row)
    map.set(row.section_name, list)
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([section, list]) => ({
      section,
      rows: [...list].sort((a, b) =>
        missingOf(b) - missingOf(a)
        || a.subject_name.localeCompare(b.subject_name)
        || a.period_name.localeCompare(b.period_name)),
    }))
}

function Progress({ completed, total }: { completed: number; total: number }) {
  const percent = total ? Math.round((completed / total) * 100) : 0
  return <div className="dashboard-progress" role="img" aria-label={`${completed} de ${total} contenidos finalizados`}>
    <span style={{ width: `${percent}%` }} />
  </div>
}

function ModuleLoading({ label }: { label: string }) {
  return <div className="dash-module-loading" role="status">
    <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={20} />
    <p>{label}</p>
  </div>
}

function ModuleError({ title, message, onRetry }: { title: string; message: string; onRetry: () => void }) {
  return <Alert
    variant="danger"
    title={title}
    action={<Button variant="outline" onClick={onRetry}><RefreshCw aria-hidden="true" />Reintentar</Button>}
  >
    <p>{message}</p>
  </Alert>
}

/** Carga un módulo del dashboard con secuencia propia: una respuesta vieja no pisa una nueva. */
function useDashboardModule(path: string | null) {
  const [state, setState] = useState<Loadable<DashboardResponse>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const sequence = useRef(0)
  useEffect(() => {
    if (!path) return
    const current = ++sequence.current
    setState({ status: 'loading' })
    api.get<DashboardResponse>(path)
      .then(data => { if (sequence.current === current) setState({ status: 'ready', data }) })
      .catch(cause => { if (sequence.current === current) setState({ status: 'error', message: describe(cause) }) })
    return () => { sequence.current += 1 }
  }, [path, attempt])
  return { state, retry: () => setAttempt(value => value + 1) }
}

function contentTopic(section: { completed: number; total: number; in_progress: string[] }) {
  if (section.in_progress.length > 0) return section.in_progress[0]
  if (section.total > 0 && section.completed === section.total) return 'Completado'
  if (section.completed > 0) return 'En progreso'
  return 'Sin iniciar'
}

export function DashboardHome({
  onOpenAttendance, onOpenGrades, onNavigate, userName, isTeacher = true, hasCoordination = false,
}: {
  onOpenAttendance: (assignment: number, date: string, shift: string) => void
  onOpenGrades?: (assignment: number, period: number) => void
  onNavigate: (view: 'groups' | 'contents') => void
  userName?: string
  isTeacher?: boolean
  hasCoordination?: boolean
}) {
  const [date, setDate] = useState(todayIso)
  const [shift, setShift] = useState(currentShift)
  const [expandedSections, setExpandedSections] = useState<number[]>([])
  const [gradingTab, setGradingTab] = useState<'pending' | 'complete'>('pending')
  const [showAllPending, setShowAllPending] = useState(false)
  const [copyMessage, setCopyMessage] = useState('')
  const copyTimer = useRef<number | null>(null)

  const attendanceModule = useDashboardModule(isTeacher ? `dashboard/?only=attendance&date=${date}&shift=${shift}` : null)
  const contentsModule = useDashboardModule(isTeacher ? 'dashboard/?only=contents' : null)
  const gradingModule = useDashboardModule(isTeacher ? 'dashboard/?only=grading' : null)
  const coordinationModule = useDashboardModule(hasCoordination ? `dashboard/?date=${date}&shift=${shift}` : null)

  useEffect(() => () => {
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
  }, [])

  const attendanceData = attendanceModule.state.status === 'ready'
    ? attendanceModule.state.data.teacher
    : null
  const contentsData: DashboardContent[] | null = contentsModule.state.status === 'ready'
    ? (contentsModule.state.data.teacher?.contents ?? [])
    : null
  const gradingData: DashboardGrading[] | null = gradingModule.state.status === 'ready'
    ? (gradingModule.state.data.teacher?.grading ?? [])
    : null
  const coordinationData = coordinationModule.state.status === 'ready'
    ? coordinationModule.state.data
    : null
  const coordination = coordinationData?.coordination ?? null

  const withStudents = useMemo(
    () => (attendanceData?.attendance ?? []).filter(row => row.total > 0),
    [attendanceData],
  )
  const registeredSections = withStudents.filter(row => row.registered).length
  const sortedAttendance = useMemo(
    () => [...withStudents].sort((a, b) =>
      attendanceRank(a) - attendanceRank(b) || a.section_name.localeCompare(b.section_name)),
    [withStudents],
  )

  const pendingRows = useMemo(
    () => (gradingData ?? []).filter(row => row.total > 0 && missingOf(row) > 0),
    [gradingData],
  )
  const completeRows = useMemo(
    () => (gradingData ?? []).filter(row => row.total > 0 && missingOf(row) === 0),
    [gradingData],
  )
  const missingTotal = pendingRows.reduce((sum, row) => sum + missingOf(row), 0)
  const pendingFlat = useMemo(
    () => groupGradingBySection(pendingRows).flatMap(group => group.rows),
    [pendingRows],
  )
  const visiblePendingGroups = useMemo(
    () => groupGradingBySection(showAllPending ? pendingFlat : pendingFlat.slice(0, PENDING_LIMIT)),
    [pendingFlat, showAllPending],
  )
  const completeGroups = useMemo(() => groupGradingBySection(completeRows), [completeRows])

  async function copyInstitutional(text: string) {
    const ok = await copyText(text)
    setCopyMessage(ok ? 'Copiado: resumen institucional' : 'No se pudo copiar. Selecciona el texto manualmente.')
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopyMessage(''), 2500)
  }

  function institutionalCopy() {
    if (!coordinationData || !coordination) return ''
    const lines = [
      'Resumen institucional de asistencia',
      `Fecha: ${formatDate(coordinationData.date)} · Turno ${coordinationData.shift_label}`,
      `Secciones: ${coordination.attendance.length} · Estudiantes: ${coordination.totals.students}`,
      '',
    ]
    for (const row of STATUS_ROWS) {
      const value = coordination.gender_totals[row.key]
      lines.push(`${row.label}: ${value.male + value.female + value.unspecified} (${genderLine(value)})`)
    }
    lines.push('', 'Por sección:')
    for (const row of coordination.attendance) {
      const b = row.by_gender
      lines.push(
        `- ${row.section_name}: Presentes ${row.counts.present} (${split(b.present)}) · ` +
        `Ausentes ${row.counts.absent} (${split(b.absent)}) · ` +
        `Permisos ${row.counts.permission} (${split(b.permission)}) · ` +
        `Escapes ${row.counts.escape} (${split(b.escape)}) · ` +
        `Pendientes ${row.counts.pending} (${split(b.pending)})`,
      )
    }
    return lines.join('\n')
  }

  function toggleSection(sectionId: number) {
    setExpandedSections(current =>
      current.includes(sectionId) ? current.filter(id => id !== sectionId) : [...current, sectionId])
  }

  function openGrades(row: DashboardGrading) {
    if (onOpenGrades && row.assignment) {
      onOpenGrades(row.assignment, row.period)
      return
    }
    onNavigate('groups')
  }

  const studentsValue = attendanceData?.totals ? String(attendanceData.totals.students) : '—'
  const sectionsValue = attendanceData ? `${registeredSections} de ${withStudents.length}` : '—'
  const notesValue = gradingData ? String(missingTotal) : '—'

  const gradingPanel = gradingTab === 'pending'
    ? (visiblePendingGroups.length === 0
        ? <p className="dashboard-empty">Todas las notas están registradas</p>
        : <GradingGroups
            groups={visiblePendingGroups}
            showMissing
            actionLabel={onOpenGrades ? 'Ingresar notas' : 'Abrir grupo'}
            onOpen={openGrades}
          />)
    : (completeGroups.length === 0
        ? <p className="dashboard-empty">Aún no hay registros completos.</p>
        : <GradingGroups groups={completeGroups} showMissing={false} onOpen={openGrades} />)

  const allExpanded = sortedAttendance.length > 0 && sortedAttendance.every(row => expandedSections.includes(row.section))

  function toggleAllDetails() {
    setExpandedSections(allExpanded ? [] : sortedAttendance.map(row => row.section))
  }

  if (!isTeacher && !hasCoordination) {
    return <section className="content-section dashboard" aria-labelledby="dashboard-heading">
      <div className="empty-panel">
        <ShieldCheck aria-hidden="true" size={28} />
        <h3>Sin información para tu rol</h3>
        <p>Pide a coordinación que revise los permisos de tu cuenta.</p>
      </div>
    </section>
  }

  return (
    <section className="content-section dashboard dash-home" aria-labelledby="dashboard-heading">
      <header className="dash-home-header">
        <div className="dash-home-heading">
          <p className="section-kicker">Inicio</p>
          <h2 id="dashboard-heading">Resumen del día</h2>
          {userName && <p className="dash-greeting">{greetingForNow()}, {greetingName(userName)}</p>}
        </div>
        <div className="dash-home-filters">
          <div className="field dash-field">
            <label className="sr-only" htmlFor="dashboard-date">Fecha</label>
            <input id="dashboard-date" type="date" value={date} max={todayIso()} onChange={event => setDate(event.target.value)} />
          </div>
          <div className="field dash-field dash-field-shift">
            <label className="sr-only" htmlFor="dashboard-shift">Turno</label>
            <Sun aria-hidden="true" size={17} />
            <select id="dashboard-shift" value={shift} onChange={event => setShift(event.target.value)}>
              {SHIFTS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
        </div>
      </header>

      {isTeacher && <>
        <section className="dash-summary" aria-label="Indicadores del día">
          <div className="dash-stat">
            <span className="dash-stat-icon dash-stat-icon-blue"><Users aria-hidden="true" size={22} /></span>
            <div className="dash-stat-body">
              <span className="dash-stat-label">Estudiantes</span>
              <strong className="dash-stat-value">{studentsValue}</strong>
            </div>
          </div>
          <div className="dash-stat">
            <span className="dash-stat-icon dash-stat-icon-teal"><ClipboardCheck aria-hidden="true" size={22} /></span>
            <div className="dash-stat-body">
              <span className="dash-stat-label">Secciones con asistencia registrada</span>
              <strong className="dash-stat-value">{sectionsValue}</strong>
            </div>
          </div>
          <div className="dash-stat">
            <span className="dash-stat-icon dash-stat-icon-amber"><Pencil aria-hidden="true" size={22} /></span>
            <div className="dash-stat-body">
              <span className="dash-stat-label">Notas por ingresar</span>
              <strong className="dash-stat-value">{notesValue}</strong>
              {gradingData && pendingRows.length > 0 && <small className="dash-stat-detail">
                en {pendingRows.length} {pendingRows.length === 1 ? 'registro' : 'registros'}
              </small>}
            </div>
          </div>
        </section>

        <div className="dash-stack dash-stack-left">
          <article className="dash-card dash-attendance-card" aria-labelledby="dash-attendance">
            <header className="dash-card-head">
              <span className="dashboard-icon"><ClipboardCheck aria-hidden="true" /></span>
              <h3 id="dash-attendance">Asistencia de hoy</h3>
              {withStudents.length > 0 && <button
                type="button"
                className="dash-link-btn"
                aria-expanded={allExpanded}
                onClick={toggleAllDetails}
              >
                {allExpanded ? 'Ocultar detalle' : 'Ver detalle'}<ChevronRight aria-hidden="true" size={16} />
              </button>}
            </header>
            {attendanceModule.state.status === 'loading' && <ModuleLoading label="Cargando asistencia…" />}
            {attendanceModule.state.status === 'error' && <ModuleError
              title="No pudimos cargar la asistencia"
              message={attendanceModule.state.message}
              onRetry={attendanceModule.retry}
            />}
            {attendanceData && (withStudents.length === 0
              ? <p className="dashboard-empty">No hay secciones para este turno.</p>
              : <>
                <ul className="dash-attendance-summary" aria-label="Resumen de asistencia">
                  {STATUS_ROWS.map(row => <li key={row.key}>
                    <strong>{totalOf(attendanceData.gender_totals?.[row.key] ?? { male: 0, female: 0, unspecified: 0 })}</strong>
                    <span>{row.label}</span>
                  </li>)}
                </ul>
                <ul className="dash-attendance-list">
                  {sortedAttendance.map(row => {
                    const badge = attendanceBadge(row)
                    const expanded = expandedSections.includes(row.section)
                    const detailId = `attendance-detail-${row.section}`
                    return <li key={row.section} className="dash-attend-row">
                      <button
                        type="button"
                        className={`dash-row-expand${expanded ? ' is-expanded' : ''}`}
                        aria-expanded={expanded}
                        aria-controls={detailId}
                        aria-label={`Ver detalle de ${row.section_name}`}
                        onClick={() => toggleSection(row.section)}
                      >
                        <ChevronDown aria-hidden="true" size={18} />
                      </button>
                      <div className="dash-attend-main">
                        <strong className="dash-row-title">{row.section_name}</strong>
                        <small className="dash-attend-count">{row.total} estudiantes</small>
                      </div>
                      <div className="dash-attend-side">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                        <Button
                          className="dash-action-btn"
                          variant={row.registered ? 'outline' : 'default'}
                          disabled={!row.assignment || row.total === 0}
                          onClick={() => row.assignment && onOpenAttendance(row.assignment, date, shift)}
                        >
                          {attendanceAction(row)}
                        </Button>
                      </div>
                      {expanded && <div className="dash-detail-body" id={detailId}>
                        <p><strong>Materias:</strong> {row.subjects?.length ? row.subjects.join(' · ') : 'Sin materias'}</p>
                        <div className="dash-detail-scroll">
                          <table className="dash-detail-table">
                            <caption>Desglose por sexo · {row.section_name}</caption>
                            <thead>
                              <tr>
                                <th scope="col">Estado</th>
                                <th scope="col">Total</th>
                                <th scope="col">M</th>
                                <th scope="col">F</th>
                                <th scope="col">No especificado</th>
                              </tr>
                            </thead>
                            <tbody>
                              {STATUS_ROWS.map(status => {
                                const value = row.by_gender[status.key]
                                return <tr key={status.key}>
                                  <th scope="row">{status.label}</th>
                                  <td>{totalOf(value)}</td>
                                  <td>{value.male}</td>
                                  <td>{value.female}</td>
                                  <td>{value.unspecified}</td>
                                </tr>
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>}
                    </li>
                  })}
                </ul>
              </>)}
          </article>

          <article className="dash-card dash-contents-card" aria-labelledby="dash-contents">
            <header className="dash-card-head">
              <span className="dashboard-icon"><BookOpen aria-hidden="true" /></span>
              <h3 id="dash-contents">Contenidos en desarrollo</h3>
              <button type="button" className="dash-link-btn" onClick={() => onNavigate('contents')}>
                Abrir contenidos <ArrowRight aria-hidden="true" size={16} />
              </button>
            </header>
            {contentsModule.state.status === 'loading' && <ModuleLoading label="Cargando contenidos…" />}
            {contentsModule.state.status === 'error' && <ModuleError
              title="No pudimos cargar los contenidos"
              message={contentsModule.state.message}
              onRetry={contentsModule.retry}
            />}
            {contentsData && (contentsData.length === 0
              ? <p className="dashboard-empty">Aún no hay programas con contenidos.</p>
              : <ul className="dash-contents-list">
                  {contentsData.map(plan => <li key={plan.plan}>
                    <ul className="dash-content-sections">
                      {plan.sections.map(section => {
                        const topic = contentTopic(section)
                        return <li key={section.assignment} className="dash-content-row">
                          {section.in_progress.length > 0 && <strong className="dash-content-topic">{topic}</strong>}
                          <div className="dash-content-line">
                            <span className="dash-content-meta">{plan.subject_name} · {section.section_name}</span>
                            <span className="dash-content-count">{section.completed} de {section.total}</span>
                          </div>
                          <Progress completed={section.completed} total={section.total} />
                          {section.in_progress.length === 0 && <span className="dash-content-status">{topic}</span>}
                        </li>
                      })}
                    </ul>
                  </li>)}
                </ul>)}
          </article>
        </div>

        <div className="dash-stack dash-stack-right">
          <article className="dash-card dash-grading-card" aria-labelledby="dash-grading">
            <header className="dash-card-head">
              <span className="dashboard-icon"><GraduationCap aria-hidden="true" /></span>
              <h3 id="dash-grading">Calificaciones</h3>
            </header>
            {gradingModule.state.status === 'loading' && <ModuleLoading label="Cargando calificaciones…" />}
            {gradingModule.state.status === 'error' && <ModuleError
              title="No pudimos cargar las calificaciones"
              message={gradingModule.state.message}
              onRetry={gradingModule.retry}
            />}
            {gradingData && <>
              <div className="dash-tabs" role="tablist" aria-label="Calificaciones">
                <button
                  type="button"
                  role="tab"
                  id="grading-tab-pending"
                  aria-selected={gradingTab === 'pending'}
                  aria-controls="grading-panel"
                  className={`dash-tab${gradingTab === 'pending' ? ' is-active' : ''}`}
                  onClick={() => setGradingTab('pending')}
                  onKeyDown={event => {
                    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                      event.preventDefault()
                      const next = gradingTab === 'pending' ? 'complete' : 'pending'
                      setGradingTab(next)
                      window.setTimeout(() => document.getElementById(`grading-tab-${next}`)?.focus(), 0)
                    }
                  }}
                >
                  Pendientes ({pendingRows.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  id="grading-tab-complete"
                  aria-selected={gradingTab === 'complete'}
                  aria-controls="grading-panel"
                  className={`dash-tab${gradingTab === 'complete' ? ' is-active' : ''}`}
                  onClick={() => setGradingTab('complete')}
                  onKeyDown={event => {
                    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                      event.preventDefault()
                      const next = gradingTab === 'pending' ? 'complete' : 'pending'
                      setGradingTab(next)
                      window.setTimeout(() => document.getElementById(`grading-tab-${next}`)?.focus(), 0)
                    }
                  }}
                >
                  Completos ({completeRows.length})
                </button>
              </div>
              <div id="grading-panel" role="tabpanel" aria-labelledby={`grading-tab-${gradingTab}`}>
                {gradingPanel}
              </div>
              {gradingTab === 'pending' && pendingFlat.length > PENDING_LIMIT && (
                <Button variant="ghost" className="dash-all-link" onClick={() => setShowAllPending(value => !value)}>
                  {showAllPending ? 'Mostrar menos' : 'Ver todos los pendientes'}
                  {!showAllPending && <ArrowRight aria-hidden="true" />}
                </Button>
              )}
            </>}
          </article>
        </div>
      </>}

      {hasCoordination && <div className="dash-coordination">
        {coordinationModule.state.status === 'loading' && <ModuleLoading label="Cargando el panorama…" />}
        {coordinationModule.state.status === 'error' && <ModuleError
          title="No pudimos cargar el panorama"
          message={coordinationModule.state.message}
          onRetry={coordinationModule.retry}
        />}
        {coordination && coordinationData && <>
          <h3 className="dashboard-section-title">Panorama del centro</h3>
          <div className="dashboard-totals">
            {[
              {
                label: 'Estudiantes activos',
                value: coordination.totals.students,
                icon: Users,
                detail: [
                  `${coordination.totals.students_female ?? 0} femeninos`,
                  `${coordination.totals.students_male ?? 0} masculinos`,
                  ...(coordination.totals.students_unspecified
                    ? [`${coordination.totals.students_unspecified} sin especificar`]
                    : []),
                ],
              },
              { label: 'Secciones', value: coordination.totals.sections, icon: BookOpen },
              { label: 'Docentes', value: coordination.totals.teachers, icon: GraduationCap },
              { label: 'Asignaciones', value: coordination.totals.assignments, icon: ClipboardCheck },
            ].map(item => <div key={item.label} className="dashboard-total">
              <item.icon aria-hidden="true" size={18} />
              <strong>{item.value}</strong>
              <span>{item.label}</span>
              {'detail' in item && Array.isArray(item.detail) && <span className="dashboard-total-detail">{item.detail.join(' · ')}</span>}
            </div>)}
          </div>

          {coordination.alerts.length > 0 && <Alert
            variant="warning"
            role="status"
            title={`${coordination.alerts.length} ${coordination.alerts.length === 1 ? 'sección sin asistencia registrada' : 'secciones sin asistencia registrada'}`}
          >
            Para este turno: {coordination.alerts.map(alert => alert.section_name).join(', ')}
          </Alert>}

          <article className="dashboard-card dashboard-institutional" aria-labelledby="dash-institutional">
            <header className="dashboard-card-head">
              <span className="dashboard-icon"><Users aria-hidden="true" /></span>
              <div><h4 id="dash-institutional">Resumen institucional del día</h4><p>Conteos por estado con M/F</p></div>
            </header>
            <div className="dashboard-gender-scroll">
              <table className="dashboard-gender-table">
                <caption>{formatDate(coordinationData.date)} · Turno {coordinationData.shift_label}</caption>
                <thead><tr><th scope="col">Estado</th><th scope="col">Total</th><th scope="col">M</th><th scope="col">F</th><th scope="col">No especificado</th></tr></thead>
                <tbody>{STATUS_ROWS.map(row => {
                  const value = coordination.gender_totals[row.key]
                  return <tr key={row.key}>
                    <th scope="row">{row.label}</th>
                    <td>{value.male + value.female + value.unspecified}</td>
                    <td>{value.male}</td>
                    <td>{value.female}</td>
                    <td>{value.unspecified}</td>
                  </tr>
                })}</tbody>
              </table>
            </div>
            <Button variant="outline" onClick={() => void copyInstitutional(institutionalCopy())}>
              <Copy aria-hidden="true" />Copiar resumen institucional
            </Button>
            {copyMessage && <p role="status" className="attendance-copy-feedback">{copyMessage}</p>}
          </article>

          <div className="dashboard-stack">
            <article className="dashboard-card" aria-labelledby="dash-center-attendance">
              <header className="dashboard-card-head">
                <span className="dashboard-icon"><ClipboardCheck aria-hidden="true" /></span>
                <div><h4 id="dash-center-attendance">Asistencia por sección</h4><p>{coordination.attendance.filter(row => row.registered).length} de {coordination.attendance.length} registradas</p></div>
              </header>
              {!coordination.attendance.length && <p className="dashboard-empty">No hay secciones con estudiantes activos.</p>}
              <div className="dashboard-table-scroll">
                <table className="dashboard-section-table">
                  <caption>Secciones con matrícula activa · {coordination.totals.students} estudiantes</caption>
                  <thead><tr>
                    <th scope="col">Sección</th>
                    <th scope="col">Total</th>
                    {STATUS_ROWS.map(row => <th key={row.key} scope="col">{row.label}</th>)}
                    <th scope="col">Estado</th>
                  </tr></thead>
                  <tbody>{coordination.attendance.map(row => {
                    const badge = attendanceBadge(row)
                    return <tr key={row.section}>
                      <th scope="row">{row.section_name}</th>
                      <td>{row.total}</td>
                      {STATUS_ROWS.map(status => <td key={status.key}>
                        {row.counts[status.key]}
                        <small>{split(row.by_gender[status.key])}</small>
                      </td>)}
                      <td><Badge variant={badge.variant}>{badge.label}</Badge></td>
                    </tr>
                  })}</tbody>
                  <tfoot><tr>
                    <th scope="row">Total general</th>
                    <td>{coordination.totals.students}</td>
                    {STATUS_ROWS.map(status => <td key={status.key}>
                      {totalOf(coordination.gender_totals[status.key])}
                      <small>{split(coordination.gender_totals[status.key])}</small>
                    </td>)}
                    <td />
                  </tr></tfoot>
                </table>
              </div>
            </article>

            <article className="dashboard-card" aria-labelledby="dash-periods">
              <header className="dashboard-card-head">
                <span className="dashboard-icon"><GraduationCap aria-hidden="true" /></span>
                <div><h4 id="dash-periods">Períodos y notas</h4><p>{coordination.periods.pending_grades} notas pendientes</p></div>
              </header>
              <ul className="dashboard-rows">
                <li className="dashboard-row"><div className="dashboard-row-main"><strong>{coordination.periods.open}</strong><small>Períodos abiertos</small></div></li>
                <li className="dashboard-row"><div className="dashboard-row-main"><strong>{coordination.periods.closed}</strong><small>Períodos cerrados</small></div></li>
              </ul>
              {coordination.periods.open_periods.length > 0 && <ul className="dashboard-rows">
                {coordination.periods.open_periods.slice(0, 6).map(item => <li key={item.period} className="dashboard-row">
                  <div className="dashboard-row-main"><strong>{item.section_name}</strong><small>{item.subject_name} · {item.period_name}</small></div>
                  <div className="dashboard-row-side"><Badge variant={item.missing ? 'development' : 'success'}>{item.captured}/{item.total}</Badge></div>
                </li>)}
              </ul>}
            </article>
          </div>
        </>}
      </div>}
    </section>
  )
}

function GradingGroups({ groups, showMissing, actionLabel, onOpen }: {
  groups: { section: string; rows: DashboardGrading[] }[]
  showMissing: boolean
  actionLabel?: string
  onOpen: (row: DashboardGrading) => void
}) {
  return <div className="dash-grading-groups">
    {groups.map(group => <section key={group.section} className="dash-grading-group" aria-label={group.section}>
      <h4 className="dash-grading-section">{group.section}</h4>
      <ul className="dash-grading-list">
        {group.rows.map(row => {
          const missing = missingOf(row)
          const canOpen = showMissing && missing > 0 && actionLabel
          return <li key={row.period} className="dash-grading-row">
            <div className="dash-grading-main">
              <strong>{row.subject_name}</strong>
              <span className="dash-grading-meta">{row.period_name} · {row.captured} de {row.total}</span>
            </div>
            <div className="dash-grading-side">
              {showMissing && missing > 0
                ? <span className="dash-missing-pill">Faltan {missing}</span>
                : <span className="dash-ok-pill">Completo</span>}
              {canOpen && <button
                type="button"
                className="dash-grade-open"
                aria-label={`${actionLabel}: ${row.subject_name} · ${row.period_name}`}
                onClick={() => onOpen(row)}
              >
                <ChevronRight aria-hidden="true" size={18} />
              </button>}
            </div>
          </li>
        })}
      </ul>
    </section>)}
  </div>
}
