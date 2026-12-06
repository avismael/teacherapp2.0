import { useEffect, useState } from 'react'
import {
  Download, FileSpreadsheet, FileText, LayoutTemplate, LoaderCircle, RefreshCw, Users, X,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ApiError, api, listPath } from '@/lib/api'
import type {
  Assignment,
  Paginated,
  ReportDataResponse,
  ReportKind,
  ReportSettings,
  ReportTemplate,
} from '@/types'
import { ReportTemplateDesigner } from './report-designer'
import { DocumentReportPreview } from './document-report-preview'
import { RosterStudentCombobox } from './roster-student-combobox'

type Action = { assignment: Assignment; kind: ReportKind }
type Filters = {
  student: string
  dateFrom: string
  dateTo: string
  shift: string
  includeWithdrawn: boolean
  template: string
}
type PreviewState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ready'; data: ReportDataResponse }
  | { kind: 'error'; message: string }

const formatPf = (value: unknown) => Number(value).toFixed(2)

const ACTIONS: { kind: ReportKind; label: string; short: string }[] = [
  { kind: 'notes_section', label: 'Notas de la sección', short: 'Notas de sección' },
  { kind: 'notes_individual', label: 'Notas individuales', short: 'Notas individuales' },
  { kind: 'attendance_section', label: 'Asistencia de la sección', short: 'Asistencia de sección' },
  { kind: 'attendance_individual', label: 'Asistencia individual', short: 'Asistencia individual' },
]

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
  template: '',
})

function errorText(cause: unknown) {
  return cause instanceof ApiError ? cause.message : 'No pudimos completar la solicitud.'
}

function reportParams(action: Action, filters: Filters) {
  const params = new URLSearchParams({ kind: action.kind })
  if (action.kind.startsWith('notes')) params.set('assignment', String(action.assignment.id))
  else params.set('section', String(action.assignment.section))
  if (action.kind === 'notes_individual' || action.kind === 'attendance_individual') {
    params.set('student', filters.student)
  }
  if (action.kind.startsWith('attendance')) {
    if (filters.dateFrom) params.set('date_from', filters.dateFrom)
    if (filters.dateTo) params.set('date_to', filters.dateTo)
    if (filters.shift) params.set('shift', filters.shift)
    if (filters.includeWithdrawn) params.set('include_withdrawn', 'true')
  }
  if (filters.template) params.set('template', filters.template)
  return params
}

export function ReportCenter({ userId }: { userId: number }) {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [active, setActive] = useState<Action | null>(null)
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [selectedStudent, setSelectedStudent] = useState<{ value: string; label: string; detail?: string } | null>(null)
  const [settings, setSettings] = useState<ReportSettings | null>(null)
  const [templates, setTemplates] = useState<ReportTemplate[]>([])
  const [loadingOptions, setLoadingOptions] = useState(false)
  const [preview, setPreview] = useState<PreviewState>({ kind: 'idle' })
  const [exporting, setExporting] = useState('')
  const [designerOpen, setDesignerOpen] = useState(false)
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

  useEffect(() => {
    if (!active) return
    let activeRequest = true
    setLoadingOptions(true)
    setPreview({ kind: 'idle' })
    setMessage('')
    Promise.all([
      api.get<{ settings: ReportSettings; logo_url?: string | null }>('report-settings/'),
      api.get<ReportTemplate[]>(`report-templates/?kind=${active.kind}`),
    ]).then(([options, templateRows]) => {
      if (!activeRequest) return
      setSettings({ ...options.settings, logo_url: options.logo_url ?? null })
      setTemplates(templateRows)
    }).catch(cause => {
      if (activeRequest) setError(errorText(cause))
    }).finally(() => {
      if (activeRequest) setLoadingOptions(false)
    })
    return () => { activeRequest = false }
  }, [active])

  function openReport(assignment: Assignment, kind: ReportKind) {
    setActive({ assignment, kind })
    setFilters(defaultFilters())
    setSelectedStudent(null)
    setDesignerOpen(false)
    setError('')
  }

  function closeReport() {
    setActive(null)
    setPreview({ kind: 'idle' })
    setSelectedStudent(null)
    setTemplates([])
    setDesignerOpen(false)
  }

  function updateFilters(patch: Partial<Filters>) {
    setFilters(current => ({ ...current, ...patch }))
    setPreview({ kind: 'idle' })
  }

  async function loadPreview() {
    if (!active) return
    if (active.kind.endsWith('individual') && !filters.student) {
      setPreview({ kind: 'error', message: 'Selecciona un estudiante.' })
      return
    }
    setPreview({ kind: 'loading' })
    try {
      const data = await api.get<ReportDataResponse>(`reports/?${reportParams(active, filters).toString()}`)
      setPreview({ kind: 'ready', data })
    } catch (cause) {
      setPreview({ kind: 'error', message: errorText(cause) })
    }
  }

  async function exportReport(format: 'pdf' | 'md' | 'xlsx') {
    if (!active) return
    if (active.kind.endsWith('individual') && !filters.student) {
      setPreview({ kind: 'error', message: 'Selecciona un estudiante.' })
      return
    }
    const params = reportParams(active, filters)
    params.set('export_format', format)
    setExporting(format)
    setMessage('')
    try {
      await api.download(
        `reports/export/?${params.toString()}`,
        `${active.kind}-${active.assignment.id}.${format}`,
      )
      setMessage(`Reporte ${format.toUpperCase()} descargado.`)
    } catch (cause) {
      setMessage(errorText(cause))
    } finally {
      setExporting('')
    }
  }

  async function refreshTemplates() {
    if (!active) return
    const rows = await api.get<ReportTemplate[]>(`report-templates/?kind=${active.kind}`)
    setTemplates(rows)
  }

  const selectedTemplate = templates.find(template => String(template.id) === filters.template) ?? null
  const canEditTemplate = Boolean(selectedTemplate && !selectedTemplate.is_institutional)

  if (loading) {
    return <div className="loading-panel" role="status"><LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /><p>Cargando tus grupos…</p></div>
  }
  if (error && !active) {
    return <Alert variant="danger" title="No pudimos cargar los reportes" action={<Button variant="outline" onClick={() => setAttempt(value => value + 1)}><RefreshCw aria-hidden="true" />Reintentar</Button>}>{error}</Alert>
  }

  return (
    <section className="content-section report-center" aria-labelledby="report-center-heading">
      <div className="section-intro">
        <div>
          <p className="section-kicker">Reportes</p>
          <h2 id="report-center-heading">Reportes académicos</h2>
        </div>
        <p>Elige un grupo y el tipo de reporte. Puedes previsualizar y descargar en PDF, Markdown o Excel.</p>
      </div>

      {assignments.length === 0 && <div className="empty-panel">
        <Users aria-hidden="true" size={30} />
        <h3>No tienes grupos disponibles</h3>
        <p>Cuando coordinación te asigne una materia y sección aparecerán aquí.</p>
      </div>}

      {assignments.length > 0 && <ul className="assignment-grid report-card-grid">
        {assignments.map(assignment => <li key={assignment.id}>
          <article className="assignment-card report-option-card">
            <div className="assignment-card-main">
              <span className="assignment-icon"><FileText aria-hidden="true" size={21} /></span>
              <span className="assignment-body">
                <span className="assignment-title">{assignment.subject_name}</span>
                <span className="assignment-meta">{assignment.section_name}</span>
                <span className="assignment-meta">{assignment.academic_year_name} · {assignment.grade}</span>
              </span>
            </div>
            <div className="report-option-grid">
              {ACTIONS.map(action => <Button
                key={action.kind}
                variant="outline"
                onClick={() => openReport(assignment, action.kind)}
              >{action.label}</Button>)}
            </div>
          </article>
        </li>)}
      </ul>}

      {active && <section className="report-config" aria-labelledby="report-config-heading">
        <header className="report-config-head">
          <div>
            <p className="section-kicker">{KIND_TITLES[active.kind]}</p>
            <h3 id="report-config-heading">{active.assignment.subject_name} · {active.assignment.section_name}</h3>
          </div>
          <Button variant="ghost" onClick={closeReport} aria-label="Cerrar configuración"><X aria-hidden="true" /></Button>
        </header>

        {loadingOptions && <p role="status">Cargando opciones del reporte…</p>}
        {!loadingOptions && <>
          <div className="report-config-grid">
            {active.kind.endsWith('individual') && <RosterStudentCombobox
              id="report-student"
              sectionId={active.assignment.section}
              value={filters.student}
              selectedOption={selectedStudent}
              onChange={(value, option) => {
                setSelectedStudent(option)
                updateFilters({ student: value })
              }}
              autoFocus
            />}
            {active.kind.startsWith('attendance') && <>
              <div className="field"><label htmlFor="report-from">Desde</label><input id="report-from" type="date" value={filters.dateFrom} onChange={event => updateFilters({ dateFrom: event.target.value })} /></div>
              <div className="field"><label htmlFor="report-to">Hasta</label><input id="report-to" type="date" value={filters.dateTo} onChange={event => updateFilters({ dateTo: event.target.value })} /></div>
              <div className="field"><label htmlFor="report-shift">Turno</label><select id="report-shift" value={filters.shift} onChange={event => updateFilters({ shift: event.target.value })}><option value="">Ambos</option><option value="morning">Mañana</option><option value="afternoon">Tarde</option></select></div>
              <label className="report-check"><input type="checkbox" checked={filters.includeWithdrawn} onChange={event => updateFilters({ includeWithdrawn: event.target.checked })} /> Incluir retirados con historial</label>
            </>}
            <div className="field">
              <label htmlFor="report-template">Diseño</label>
              <select id="report-template" value={filters.template} onChange={event => updateFilters({ template: event.target.value })}>
                <option value="">Diseño institucional por defecto</option>
                {templates.map(template => <option key={template.id} value={template.id}>{template.name}{template.is_institutional ? ' · Institucional' : ''}</option>)}
              </select>
            </div>
          </div>

          <div className="report-config-actions">
            <Button onClick={() => void loadPreview()}><FileText aria-hidden="true" />Vista previa</Button>
            <Button variant="outline" onClick={() => setDesignerOpen(true)}><LayoutTemplate aria-hidden="true" />{canEditTemplate ? 'Editar plantilla' : 'Diseñar plantilla'}</Button>
            <Button variant="outline" disabled={exporting !== ''} onClick={() => void exportReport('pdf')}>{exporting === 'pdf' ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}PDF</Button>
            <Button variant="outline" disabled={exporting !== ''} onClick={() => void exportReport('md')}>{exporting === 'md' ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : <FileText aria-hidden="true" />}Markdown</Button>
            <Button variant="outline" disabled={exporting !== ''} onClick={() => void exportReport('xlsx')}>{exporting === 'xlsx' ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : <FileSpreadsheet aria-hidden="true" />}Excel</Button>
          </div>
          {message && <Alert variant={message.includes('descargado') ? 'success' : 'danger'} className="alert-spaced">{message}</Alert>}

          {designerOpen && settings && <ReportTemplateDesigner
            kind={active.kind}
            settings={settings}
            template={canEditTemplate ? selectedTemplate : null}
            duplicateFrom={selectedTemplate}
            onClose={() => setDesignerOpen(false)}
            onSaved={async saved => {
              await refreshTemplates()
              updateFilters({ template: String(saved.id) })
              setDesignerOpen(false)
            }}
          />}

          {preview.kind === 'loading' && <p role="status">Generando vista previa…</p>}
          {preview.kind === 'error' && <Alert variant="danger" className="alert-spaced">{preview.message}</Alert>}
          {preview.kind === 'ready' && <ReportPreview data={preview.data} />}
        </>}
      </section>}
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
  if (data.document) return <DocumentReportPreview document={data.document} logoUrl={data.document_logo_url} />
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
    {!attendance && <p className="panel-note">Regla de calificación v{report.rule_version ?? '—'}. Cada período pendiente se muestra y cuenta como 0.00 en el PF.</p>}

    {individual && report.student ? <ReportStudentTable student={report.student} kind={report.kind} periods={report.periods} assignments={report.assignments} /> : <ReportTable report={report} students={students} />}
    {!students.length && !report.student && <p className="record-empty">No hay estudiantes para este reporte.</p>}
  </article>
}

function ReportStudentTable({ student, kind, periods, assignments }: {
  student: Record<string, any>
  kind: ReportKind
  periods?: { id: number; name: string }[]
  assignments?: { id: number; subject_name: string }[]
}) {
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
      {students.map((student: Record<string, any>) => <tr key={student.enrollment}><td>{student.student_nie}</td><td>{student.student_name}</td>{(report.assignments ?? []).map(item => { const value = student.finals?.[String(item.id)]; return <td key={item.id}>{value == null ? 'Pendiente' : formatPf(value)}</td> })}<td>{student.pending ? 'Pendiente' : 'Con notas'}</td></tr>)}
    </tbody></table></div>
  }
  return <div className="grade-table-wrap"><table className="grade-table report-table"><thead><tr><th>NIE</th><th>Estudiante</th><th>Presente</th><th>Ausente</th><th>Permiso</th><th>Escape</th><th>Pendiente</th><th>Asistencia</th></tr></thead><tbody>
    {students.map((student: Record<string, any>) => <tr key={student.enrollment}><td>{student.student_nie}</td><td>{student.student_name}</td><td>{student.counts.present}</td><td>{student.counts.absent}</td><td>{student.counts.permission}</td><td>{student.counts.escape}</td><td>{student.counts.pending}</td><td>{student.attendance_percentage == null ? '—' : `${student.attendance_percentage}%`}</td></tr>)}
  </tbody></table></div>
}
