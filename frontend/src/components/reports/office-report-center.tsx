import { useEffect, useState } from 'react'
import { Download, FileSpreadsheet, FileText, Users } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AdminError, AdminLoading, AdminPage } from '@/components/admin/shared'
import { api, listPath } from '@/lib/api'
import type {
  Enrollment,
  Paginated,
  ReportDataResponse,
  ReportKind,
  ReportSettings,
  ReportTemplate,
  Section,
} from '@/types'
import { ReportPreview } from './report-center'

type OfficeAction = { section: Section; kind: ReportKind }
type Filters = {
  student: string
  dateFrom: string
  dateTo: string
  shift: string
  includeWithdrawn: boolean
  template: string
}

const ACTIONS: { kind: ReportKind; label: string }[] = [
  { kind: 'notes_section', label: 'Notas de la sección' },
  { kind: 'notes_individual', label: 'Notas individuales' },
  { kind: 'attendance_section', label: 'Asistencia de la sección' },
  { kind: 'attendance_individual', label: 'Asistencia individual' },
]
const TITLES: Record<ReportKind, string> = {
  notes_section: 'Notas de la sección',
  notes_individual: 'Notas individuales',
  attendance_section: 'Asistencia de la sección',
  attendance_individual: 'Asistencia individual',
}
const emptyFilters = (): Filters => ({
  student: '', dateFrom: '', dateTo: '', shift: '', includeWithdrawn: false, template: '',
})

function officeParams(action: OfficeAction, filters: Filters) {
  const params = new URLSearchParams({ kind: action.kind, section: String(action.section.id) })
  if (action.kind.endsWith('individual')) params.set('student', filters.student)
  if (action.kind.startsWith('attendance')) {
    if (filters.dateFrom) params.set('date_from', filters.dateFrom)
    if (filters.dateTo) params.set('date_to', filters.dateTo)
    if (filters.shift) params.set('shift', filters.shift)
    if (filters.includeWithdrawn) params.set('include_withdrawn', 'true')
  }
  if (filters.template) params.set('template', filters.template)
  return params
}

export function OfficeReportCenter() {
  const [sections, setSections] = useState<Section[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [active, setActive] = useState<OfficeAction | null>(null)
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [students, setStudents] = useState<Enrollment[]>([])
  const [settings, setSettings] = useState<ReportSettings | null>(null)
  const [templates, setTemplates] = useState<ReportTemplate[]>([])
  const [optionsLoading, setOptionsLoading] = useState(false)
  const [preview, setPreview] = useState<ReportDataResponse | null>(null)
  const [previewError, setPreviewError] = useState('')
  const [exporting, setExporting] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let alive = true
    setLoading(true)
    api.get<Paginated<Section>>(listPath('sections/')).then(page => {
      if (!alive) return
      setSections(page.results)
      setError('')
    }).catch(cause => { if (alive) setError(cause instanceof Error ? cause.message : 'No pudimos cargar las secciones.') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [attempt])

  useEffect(() => {
    if (!active) return
    let alive = true
    setOptionsLoading(true)
    setPreview(null)
    setPreviewError('')
    Promise.all([
      api.get<{ settings: ReportSettings; logo_url?: string | null }>('report-settings/'),
      api.get<ReportTemplate[]>(`report-templates/?kind=${active.kind}`),
      active.kind.endsWith('individual')
        ? api.get<Paginated<Enrollment>>(`enrollments/?page_size=100&section=${active.section.id}`)
        : Promise.resolve(null),
    ]).then(([options, rows, page]) => {
      if (!alive) return
      setSettings({ ...options.settings, logo_url: options.logo_url ?? null })
      setTemplates(rows)
      setStudents((page?.results ?? []).filter(item => item.status === 'active'))
    }).catch(cause => { if (alive) setPreviewError(cause instanceof Error ? cause.message : 'No pudimos cargar las opciones.') })
      .finally(() => { if (alive) setOptionsLoading(false) })
    return () => { alive = false }
  }, [active])

  function open(section: Section, kind: ReportKind) {
    setActive({ section, kind })
    setFilters(emptyFilters())
    setMessage('')
    setPreview(null)
  }

  function update(patch: Partial<Filters>) {
    setFilters(current => ({ ...current, ...patch }))
    setPreview(null)
  }

  async function loadPreview() {
    if (!active) return
    if (active.kind.endsWith('individual') && !filters.student) {
      setPreviewError('Selecciona un estudiante.')
      return
    }
    setOptionsLoading(true)
    setPreviewError('')
    try {
      setPreview(await api.get<ReportDataResponse>(`reports/?${officeParams(active, filters).toString()}`))
    } catch (cause) {
      setPreviewError(cause instanceof Error ? cause.message : 'No pudimos generar la vista previa.')
    } finally {
      setOptionsLoading(false)
    }
  }

  async function exportReport(format: 'pdf' | 'md' | 'xlsx') {
    if (!active) return
    if (active.kind.endsWith('individual') && !filters.student) {
      setPreviewError('Selecciona un estudiante.')
      return
    }
    const params = officeParams(active, filters)
    params.set('export_format', format)
    setExporting(format)
    setMessage('')
    try {
      await api.download(`reports/export/?${params.toString()}`, `${active.kind}-${active.section.id}.${format}`)
      setMessage(`Reporte ${format.toUpperCase()} descargado.`)
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'No pudimos descargar el reporte.')
    } finally {
      setExporting('')
    }
  }

  return <AdminPage
    kicker="Administración académica"
    title="Reportes"
    description="Genera reportes institucionales por sección, con nómina y estadísticas."
  >
    {loading && <AdminLoading message="Cargando secciones…" />}
    {error && <AdminError message={error} onRetry={() => setAttempt(value => value + 1)} />}
    {!loading && !error && <>
      {sections.length === 0 && <p className="empty-panel">No hay secciones registradas.</p>}
      {sections.length > 0 && <ul className="assignment-grid">
        {sections.map(section => <li key={section.id}>
          <article className="assignment-card report-option-card">
            <div className="assignment-card-main">
              <span className="assignment-icon"><Users aria-hidden="true" size={21} /></span>
              <span className="assignment-body">
                <span className="assignment-title">{section.grade} {section.name}</span>
                <span className="assignment-meta">{section.academic_year_name}</span>
              </span>
            </div>
            <div className="report-option-grid">
              {ACTIONS.map(action => <Button key={action.kind} variant="outline" onClick={() => open(section, action.kind)}>{action.label}</Button>)}
            </div>
          </article>
        </li>)}
      </ul>}

      {active && <section className="report-config" aria-labelledby="office-report-heading">
        <header className="report-config-head">
          <div>
            <p className="section-kicker">{TITLES[active.kind]}</p>
            <h3 id="office-report-heading">{active.section.grade} {active.section.name} · {active.section.academic_year_name}</h3>
          </div>
          <Button variant="ghost" onClick={() => setActive(null)} aria-label="Cerrar reporte">×</Button>
        </header>
        {optionsLoading && <p role="status">Cargando opciones…</p>}
        {!optionsLoading && settings && <>
          <div className="report-config-grid">
            {active.kind.endsWith('individual') && <div className="field">
              <label htmlFor="office-student">Estudiante</label>
              <select id="office-student" value={filters.student} onChange={event => update({ student: event.target.value })}>
                <option value="">Selecciona…</option>
                {students.map(item => <option key={item.id} value={item.id}>{item.student_name} · {item.student_nie}</option>)}
              </select>
            </div>}
            {active.kind.startsWith('attendance') && <>
              <div className="field"><label htmlFor="office-from">Desde</label><input id="office-from" type="date" value={filters.dateFrom} onChange={event => update({ dateFrom: event.target.value })} /></div>
              <div className="field"><label htmlFor="office-to">Hasta</label><input id="office-to" type="date" value={filters.dateTo} onChange={event => update({ dateTo: event.target.value })} /></div>
              <div className="field"><label htmlFor="office-shift">Turno</label><select id="office-shift" value={filters.shift} onChange={event => update({ shift: event.target.value })}><option value="">Ambos</option><option value="morning">Mañana</option><option value="afternoon">Tarde</option></select></div>
              <label className="report-check"><input type="checkbox" checked={filters.includeWithdrawn} onChange={event => update({ includeWithdrawn: event.target.checked })} /> Incluir retirados con historial</label>
            </>}
            <div className="field"><label htmlFor="office-template">Diseño</label><select id="office-template" value={filters.template} onChange={event => update({ template: event.target.value })}><option value="">Diseño institucional por defecto</option>{templates.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
          </div>
          <div className="report-config-actions">
            <Button onClick={() => void loadPreview()}><FileText aria-hidden="true" />Vista previa</Button>
            <Button variant="outline" disabled={exporting !== ''} onClick={() => void exportReport('pdf')}><Download aria-hidden="true" />PDF</Button>
            <Button variant="outline" disabled={exporting !== ''} onClick={() => void exportReport('md')}><FileText aria-hidden="true" />Markdown</Button>
            <Button variant="outline" disabled={exporting !== ''} onClick={() => void exportReport('xlsx')}><FileSpreadsheet aria-hidden="true" />Excel</Button>
          </div>
          {message && <Alert variant={message.includes('descargado') ? 'success' : 'danger'} className="alert-spaced">{message}</Alert>}
          {previewError && <Alert variant="danger" className="alert-spaced">{previewError}</Alert>}
          {preview && <ReportPreview data={preview} />}
        </>}
      </section>}
    </>}
  </AdminPage>
}
