import { useEffect, useState } from 'react'
import {
  BookOpen, CalendarDays, ClipboardCheck, Download, Eye, FileSpreadsheet, FileText,
  LoaderCircle, Maximize2, Minus, NotebookPen, Plus, RefreshCw, Settings, UserRound, Users,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ApiError, api, listPath } from '@/lib/api'
import type {
  Assignment,
  Paginated,
  ReportDataResponse,
  ReportKind,
} from '@/types'
import { RosterStudentCombobox } from './roster-student-combobox'

type Filters = {
  student: string
  dateFrom: string
  dateTo: string
  shift: string
  includeWithdrawn: boolean
}
type PreviewState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ready'; data: ReportDataResponse }
  | { kind: 'error'; message: string }

const formatPf = (value: unknown) => Number(value).toFixed(2)

const KIND_TITLES: Record<ReportKind, string> = {
  notes_section: 'Notas de la sección',
  notes_individual: 'Notas individuales',
  attendance_section: 'Asistencia de la sección',
  attendance_individual: 'Asistencia individual',
}

const defaultFilters = (): Filters => ({
  student: '',
  dateFrom: '',
  dateTo: '',
  shift: '',
  includeWithdrawn: false,
})

function errorText(cause: unknown) {
  return cause instanceof ApiError ? cause.message : 'No pudimos completar la solicitud.'
}

export function ReportCenter({ userId }: { userId: number }) {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [year, setYear] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [reportType, setReportType] = useState<'notes' | 'attendance'>('notes')
  const [scope, setScope] = useState<'section' | 'individual'>('section')
  const [format, setFormat] = useState<'pdf' | 'xlsx' | 'md'>('pdf')
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [selectedStudent, setSelectedStudent] = useState<{ value: string; label: string; detail?: string } | null>(null)
  const [includedCount, setIncludedCount] = useState<number | null>(null)
  const [zoom, setZoom] = useState(100)
  const [preview, setPreview] = useState<PreviewState>({ kind: 'idle' })
  const [exporting, setExporting] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let activeRequest = true
    setLoading(true)
    api.get<Paginated<Assignment>>(listPath('assignments/')).then(page => {
      if (!activeRequest) return
      setAssignments(page.results.filter(item => item.teacher === userId))
      setError('')
    }).catch(cause => {
      if (activeRequest) setError(errorText(cause))
    }).finally(() => {
      if (activeRequest) setLoading(false)
    })
    return () => { activeRequest = false }
  }, [attempt, userId])

  const years = [...new Set(assignments.map(item => item.academic_year_name))]
    .sort((a, b) => b.localeCompare(a, 'es', { numeric: true }))
  const activeYear = year && years.includes(year) ? year : (years[0] ?? '')
  const yearAssignments = assignments.filter(item => item.academic_year_name === activeYear)
  const selected = yearAssignments.find(item => item.id === selectedId) ?? yearAssignments[0] ?? null
  const reportKind: ReportKind = `${reportType}_${scope}`

  useEffect(() => {
    if (!selected) return
    let activeRequest = true
    setIncludedCount(null)
    api.get<{ count: number }>(`assignments/${selected.id}/roster/?page_size=1`)
      .then(page => { if (activeRequest) setIncludedCount(page.count) })
      .catch(() => { if (activeRequest) setIncludedCount(null) })
    return () => { activeRequest = false }
  }, [selected?.id])

  useEffect(() => {
    if (scope === 'individual') setSelectedStudent(null)
    updateFilters({ student: '' })
  }, [scope]) // eslint-disable-line react-hooks/exhaustive-deps

  function reportQuery(kind: ReportKind) {
    if (!selected) return null
    const params = new URLSearchParams({ kind })
    if (kind.startsWith('notes')) params.set('assignment', String(selected.id))
    else params.set('section', String(selected.section))
    if (kind.endsWith('individual')) {
      if (!filters.student) return null
      params.set('student', filters.student)
    }
    if (kind.startsWith('attendance')) {
      if (filters.dateFrom) params.set('date_from', filters.dateFrom)
      if (filters.dateTo) params.set('date_to', filters.dateTo)
      if (filters.shift) params.set('shift', filters.shift)
      if (filters.includeWithdrawn) params.set('include_withdrawn', 'true')
    }
    return params
  }

  useEffect(() => {
    if (!selected) return
    const params = reportQuery(reportKind)
    if (!params) {
      setPreview({ kind: 'idle' })
      return
    }
    let activeRequest = true
    setPreview({ kind: 'loading' })
    api.get<ReportDataResponse>(`reports/?${params.toString()}`)
      .then(data => { if (activeRequest) setPreview({ kind: 'ready', data }) })
      .catch(cause => { if (activeRequest) setPreview({ kind: 'error', message: errorText(cause) }) })
    return () => { activeRequest = false }
  }, [selected?.id, reportKind, filters.student, filters.dateFrom, filters.dateTo, filters.shift, filters.includeWithdrawn, attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  function updateFilters(patch: Partial<Filters>) {
    setFilters(current => ({ ...current, ...patch }))
    setMessage('')
  }

  async function exportReport(nextFormat: 'pdf' | 'md' | 'xlsx') {
    const params = reportQuery(reportKind)
    if (!params || !selected) {
      setMessage('Selecciona un estudiante antes de descargar.')
      return
    }
    params.set('export_format', nextFormat)
    setExporting(true)
    setMessage('')
    try {
      await api.download(
        `reports/export/?${params.toString()}`,
        `${reportKind}-${selected.id}.${nextFormat}`,
      )
      setMessage(`Reporte ${nextFormat === 'md' ? 'Markdown' : nextFormat.toUpperCase()} descargado.`)
    } catch (cause) {
      setMessage(errorText(cause))
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return <div className="loading-panel" role="status"><LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /><p>Cargando tus grupos…</p></div>
  }

  return (
    <section className="content-section report-center" aria-labelledby="report-center-heading">
      <header className="section-intro report-head">
        <div>
          <p className="section-kicker">Docencia</p>
          <h2 id="report-center-heading">Reportes académicos</h2>
          <p className="groups-subtitle">Configura, revisa y descarga tu reporte.</p>
        </div>
        {years.length > 0 && <div className="groups-year">
          <CalendarDays aria-hidden="true" size={18} />
          <label className="sr-only" htmlFor="report-year">Año lectivo</label>
          <select id="report-year" value={activeYear} onChange={change => { setYear(change.target.value); setSelectedId(null); setPreview({ kind: 'idle' }) }}>
            {years.map(item => <option key={item} value={item}>Año lectivo {item}</option>)}
          </select>
        </div>}
      </header>

      {error && <Alert variant="danger" title="No pudimos cargar los reportes" action={<Button variant="outline" onClick={() => setAttempt(value => value + 1)}><RefreshCw aria-hidden="true" />Reintentar</Button>}>{error}</Alert>}
      {!error && assignments.length === 0 && <div className="empty-panel">
        <Users aria-hidden="true" size={30} />
        <h3>No tienes grupos disponibles</h3>
        <p>Cuando coordinación te asigne una materia y sección aparecerán aquí.</p>
      </div>}

      {selected && <div className="report-workbench">
        <article className="dash-card report-config-card" aria-labelledby="report-config-heading">
          <header className="dash-card-head">
            <span className="dashboard-icon"><Settings aria-hidden="true" /></span>
            <h3 id="report-config-heading">Configurar reporte</h3>
          </header>

          <div className="field report-field">
            <label htmlFor="report-assignment">Asignatura</label>
            <div className="report-select-wrap">
              <BookOpen aria-hidden="true" size={18} />
              <select id="report-assignment" value={selected.id}
                onChange={change => { setSelectedId(Number(change.target.value)); setPreview({ kind: 'idle' }) }}>
                {yearAssignments.map(item => <option key={item.id} value={item.id}>{item.subject_name}</option>)}
              </select>
            </div>
          </div>

          <div className="report-field-row">
            <div className="field report-field">
              <label htmlFor="report-section">Sección</label>
              <select id="report-section" value={String(selected.id)} disabled>
                <option value={String(selected.id)}>{selected.section_name}</option>
              </select>
            </div>
          </div>

          <div className="field report-field">
            <span className="report-group-label" id="report-type-label">Tipo de reporte</span>
            <div className="report-tiles" role="group" aria-labelledby="report-type-label">
              <button type="button" className={`report-tile${reportType === 'notes' ? ' is-active' : ''}`}
                aria-pressed={reportType === 'notes'} onClick={() => setReportType('notes')}>
                <NotebookPen aria-hidden="true" size={20} />Notas
                {reportType === 'notes' && <span className="report-tile-check" aria-hidden="true">✓</span>}
              </button>
              <button type="button" className={`report-tile${reportType === 'attendance' ? ' is-active' : ''}`}
                aria-pressed={reportType === 'attendance'} onClick={() => setReportType('attendance')}>
                <ClipboardCheck aria-hidden="true" size={20} />Asistencia
                {reportType === 'attendance' && <span className="report-tile-check" aria-hidden="true">✓</span>}
              </button>
            </div>
          </div>

          <div className="field report-field">
            <span className="report-group-label" id="report-scope-label">Alcance</span>
            <div className="report-tiles" role="group" aria-labelledby="report-scope-label">
              <button type="button" className={`report-tile${scope === 'section' ? ' is-active' : ''}`}
                aria-pressed={scope === 'section'} onClick={() => setScope('section')}>
                <Users aria-hidden="true" size={20} />Sección
                {scope === 'section' && <span className="report-tile-check" aria-hidden="true">✓</span>}
              </button>
              <button type="button" className={`report-tile${scope === 'individual' ? ' is-active' : ''}`}
                aria-pressed={scope === 'individual'} onClick={() => setScope('individual')}>
                <UserRound aria-hidden="true" size={20} />Individual
                {scope === 'individual' && <span className="report-tile-check" aria-hidden="true">✓</span>}
              </button>
            </div>
            <p className="report-included">
              <Users aria-hidden="true" size={16} />
              {scope === 'individual'
                ? (filters.student ? '1 estudiante incluido' : 'Selecciona un estudiante')
                : `${includedCount ?? '…'} estudiantes incluidos`}
            </p>
          </div>

          {scope === 'individual' && <RosterStudentCombobox
            id="report-student"
            sectionId={selected.section}
            value={filters.student}
            selectedOption={selectedStudent}
            onChange={(value, option) => {
              setSelectedStudent(option)
              updateFilters({ student: value })
            }}
          />}

          {reportType === 'attendance' && <div className="report-att-filters">
            <div className="field"><label htmlFor="report-from">Desde</label><input id="report-from" type="date" value={filters.dateFrom} onChange={event => updateFilters({ dateFrom: event.target.value })} /></div>
            <div className="field"><label htmlFor="report-to">Hasta</label><input id="report-to" type="date" value={filters.dateTo} onChange={event => updateFilters({ dateTo: event.target.value })} /></div>
            <div className="field"><label htmlFor="report-shift">Turno</label><select id="report-shift" value={filters.shift} onChange={event => updateFilters({ shift: event.target.value })}><option value="">Ambos</option><option value="morning">Mañana</option><option value="afternoon">Tarde</option></select></div>
            <label className="report-check"><input type="checkbox" checked={filters.includeWithdrawn} onChange={event => updateFilters({ includeWithdrawn: event.target.checked })} /> Incluir retirados con historial</label>
          </div>}

          <div className="field report-field">
            <span className="report-group-label" id="report-format-label">Formato de descarga</span>
            <div className="report-tiles report-tiles-3" role="group" aria-labelledby="report-format-label">
              <button type="button" className={`report-tile${format === 'pdf' ? ' is-active' : ''}`}
                aria-pressed={format === 'pdf'} onClick={() => setFormat('pdf')}>
                <FileText aria-hidden="true" size={20} />PDF
              </button>
              <button type="button" className={`report-tile${format === 'xlsx' ? ' is-active' : ''}`}
                aria-pressed={format === 'xlsx'} onClick={() => setFormat('xlsx')}>
                <FileSpreadsheet aria-hidden="true" size={20} />Excel
              </button>
              <button type="button" className={`report-tile${format === 'md' ? ' is-active' : ''}`}
                aria-pressed={format === 'md'} onClick={() => setFormat('md')}>
                <FileText aria-hidden="true" size={20} />Markdown
              </button>
            </div>
          </div>

          {message && <Alert variant={message.includes('descargado') ? 'success' : 'danger'} className="alert-spaced">{message}</Alert>}

          <Button className="report-download-btn" disabled={exporting} onClick={() => void exportReport(format)}>
            {exporting ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}
            {exporting ? 'Descargando…' : `Descargar ${format === 'md' ? 'Markdown' : format === 'xlsx' ? 'Excel' : 'PDF'}`}
          </Button>
        </article>

        <article className="dash-card report-preview-card" aria-labelledby="report-preview-panel">
          <header className="dash-card-head report-preview-head">
            <span className="dashboard-icon"><Eye aria-hidden="true" /></span>
            <h3 id="report-preview-panel">Vista previa</h3>
            <div className="report-zoom" role="group" aria-label="Zoom de la vista previa">
              <button type="button" aria-label="Alejar" onClick={() => setZoom(value => Math.max(70, value - 10))}><Minus aria-hidden="true" size={16} /></button>
              <span aria-live="polite">{zoom}%</span>
              <button type="button" aria-label="Acercar" onClick={() => setZoom(value => Math.min(140, value + 10))}><Plus aria-hidden="true" size={16} /></button>
              <button type="button" aria-label="Restablecer zoom" onClick={() => setZoom(100)}><Maximize2 aria-hidden="true" size={16} /></button>
            </div>
          </header>
          {preview.kind === 'loading' && <div className="dash-module-loading" role="status">
            <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={20} /><p>Generando vista previa…</p>
          </div>}
          {preview.kind === 'error' && <Alert variant="danger" className="alert-spaced">{preview.message}</Alert>}
          {preview.kind === 'idle' && scope === 'individual' && !filters.student && (
            <p className="dashboard-empty">Selecciona un estudiante para ver la vista previa.</p>
          )}
          {preview.kind === 'ready' && (
            <div className="report-preview-scroll">
              <div className="report-preview-page" style={{ zoom: `${zoom}%` }}>
                <ReportPreview data={preview.data} />
              </div>
            </div>
          )}
        </article>
      </div>}
    </section>
  )
}

export function ReportPreview({ data }: { data: ReportDataResponse }) {
  const { report, config } = data
  const students = report.students ?? []
  const attendance = report.kind.startsWith('attendance')
  const individual = report.kind.endsWith('individual')
  const sectionName = report.section?.name ?? report.assignment?.section_name ?? 'Sección'
  const summary = report.summary
  return <article className="report-preview" aria-labelledby="report-preview-heading">
    <header>
      <p className="section-kicker">{config.institution_name}</p>
      <h3 id="report-preview-heading">{config.title || KIND_TITLES[report.kind]}</h3>
      <p>{sectionName}{report.assignment ? ` · ${report.assignment.subject_name}` : ''}</p>
      {report.student && <p><strong>{report.student.student_name}</strong> · NIE {report.student.student_nie}</p>}
    </header>
    {attendance && summary && <div className="roster-summary">
      <div className="roster-stat is-total"><span>Total estudiantes</span><strong>{String(summary.total_students ?? 0)}</strong></div>
      <div className="roster-stat"><span>Jornadas</span><strong>{String(summary.total_sessions ?? 0)}</strong></div>
      <div className="roster-stat"><span>Asistencia</span><strong>{summary.attendance_percentage == null ? '—' : `${summary.attendance_percentage}%`}</strong></div>
      <div className="roster-stat"><span>Permisos pendientes</span><strong>{String(summary.pending_permissions ?? 0)}</strong></div>
    </div>}
    {attendance && summary?.preliminary && <Alert variant="warning">Resultado preliminar: hay permisos o jornadas pendientes de justificar.</Alert>}
    {!attendance && <p className="panel-note">Regla de calificación v{report.rule_version ?? '—'}. Cada valor por asignatura es su promedio final (PF); cada período pendiente cuenta como 0.00 (marcado con *).</p>}

    {individual && report.student ? <ReportStudentTable student={report.student} kind={report.kind} periods={report.periods} assignments={report.assignments} subjectRows={report.subject_rows} cycle={report.cycle} /> : <ReportTable report={report} students={students} />}
    {!students.length && !report.student && <p className="record-empty">No hay estudiantes para este reporte.</p>}
  </article>
}

function ReportStudentTable({ student, kind, periods, assignments, subjectRows, cycle }: {
  student: Record<string, any>
  kind: ReportKind
  periods?: { id: number; name: string }[]
  assignments?: { id: number; subject_name: string }[]
  subjectRows?: Record<string, any>[]
  cycle?: Record<string, any>
}) {
  if (subjectRows && subjectRows.length) {
    const names: string[] = []
    subjectRows.forEach(row => (row.periods ?? []).forEach((item: Record<string, any>) => {
      if (item.name && !names.includes(item.name)) names.push(item.name)
    }))
    return <>
      <div className="grade-table-wrap"><table className="grade-table report-table">
        <thead><tr><th>Asignatura</th>{names.map(name => <th key={name}>{name}</th>)}<th>FINAL</th></tr></thead>
        <tbody>
          {subjectRows.map(row => {
            const byName = Object.fromEntries((row.periods ?? []).map((item: Record<string, any>) => [item.name, item.total]))
            return <tr key={row.id}>
              <td>{row.subject_name}{row.group ? <small>Grupo: {row.group}</small> : null}</td>
              {names.map(name => <td key={name}>{byName[name] == null ? '0.00' : formatPf(byName[name])}</td>)}
              <td>{row.final == null ? '—' : formatPf(row.final)}</td>
            </tr>
          })}
        </tbody>
      </table></div>
      {cycle && <div className="roster-summary">
        <div className="roster-stat"><span>Resultado de ciclo</span><strong>{String(cycle.result ?? '')}</strong></div>
        <div className="roster-stat"><span>Materias aprobadas</span><strong>{String(cycle.approved ?? 0)} / {String(cycle.total ?? 0)}</strong></div>
      </div>}
    </>
  }
  if (kind === 'attendance_individual') {
    const details: Record<string, any>[] = student.details ?? []
    return <table className="grade-table report-table"><thead><tr><th>Fecha</th><th>Turno</th><th>Estado</th><th>Justificación</th></tr></thead><tbody>
      {details.map((item, index) => <tr key={index}><td>{item.date}</td><td>{item.shift_label}</td><td>{item.status_label}</td><td>{item.justification_status ?? '—'}</td></tr>)}
    </tbody></table>
  }
  if (periods) {
    return <table className="grade-table report-table"><thead><tr><th>Período</th><th>Subtotal</th><th>Recuperación</th><th>Total</th></tr></thead><tbody>
      {(student.periods ?? []).map((item: Record<string, any>, index: number) => <tr key={index}><td>{periods[index]?.name}</td><td>{item.raw ?? '—'}</td><td>{item.recovery ?? '—'}</td><td>{item.total == null ? '0.00' : formatPf(item.total)}</td></tr>) }
    </tbody></table>
  }
  return <table className="grade-table report-table"><thead><tr><th>Materia</th><th>PF</th></tr></thead><tbody>
    {(assignments ?? []).map(item => { const value = student.finals?.[String(item.id)]; return <tr key={item.id}><td>{item.subject_name}</td><td>{value == null ? 'Pendiente' : formatPf(value)}</td></tr> })}
  </tbody></table>
}

function ReportTable({ report, students }: { report: ReportDataResponse['report']; students: Record<string, any>[] }) {
  if (report.kind.startsWith('notes')) {
    if (report.periods) return <div className="grade-table-wrap"><table className="grade-table report-table"><thead><tr><th>NIE</th><th>Estudiante</th>{report.periods.map(period => <th key={period.id}>{period.name}</th>)}<th>PF</th><th>Estado</th></tr></thead><tbody>
      {students.map((student: Record<string, any>) => {
        const values = Object.fromEntries((student.periods ?? []).map((item: Record<string, any>) => [String(item.period_id), item.total]))
        return <tr key={student.enrollment}><td>{student.student_nie}</td><td>{student.student_name}</td>{report.periods!.map(period => { const value = values[String(period.id)]; return <td key={period.id}>{value == null ? '0.00' : formatPf(value)}</td> })}<td>{student.final == null ? 'Pendiente' : formatPf(student.final)}</td><td>{student.final == null ? 'Pendiente' : student.passed ? 'Aprobado' : 'Reprobado'}</td></tr>
      })}
    </tbody></table></div>
    return <div className="grade-table-wrap"><table className="grade-table report-table"><thead><tr><th>NIE</th><th>Estudiante</th>{(report.assignments ?? []).map(item => <th key={item.id}>{item.subject_name}</th>)}<th>Estado</th></tr></thead><tbody>
      {students.map((student: Record<string, any>) => <tr key={student.enrollment}><td>{student.student_nie}</td><td>{student.student_name}</td>{(report.assignments ?? []).map(item => { const value = student.finals?.[String(item.id)]; const star = (student.pending_assignments ?? []).includes(String(item.id)) ? ' *' : ''; return <td key={item.id}>{value == null ? '—' : `${formatPf(value)}${star}`}</td> })}<td>{student.pending ? 'Pendiente' : 'Con notas'}</td></tr>)}
    </tbody></table></div>
  }
  return <div className="grade-table-wrap"><table className="grade-table report-table"><thead><tr><th>NIE</th><th>Estudiante</th><th>Presente</th><th>Ausente</th><th>Permiso</th><th>Escape</th><th>Pendiente</th><th>Asistencia</th></tr></thead><tbody>
    {students.map((student: Record<string, any>) => <tr key={student.enrollment}><td>{student.student_nie}</td><td>{student.student_name}</td><td>{student.counts.present}</td><td>{student.counts.absent}</td><td>{student.counts.permission}</td><td>{student.counts.escape}</td><td>{student.counts.pending}</td><td>{student.attendance_percentage == null ? '—' : `${student.attendance_percentage}%`}</td></tr>)}
  </tbody></table></div>
}
