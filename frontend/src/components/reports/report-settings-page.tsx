import { useEffect, useState } from 'react'
import { Plus, Settings } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AdminError, AdminLoading, AdminPage } from '@/components/admin/shared'
import { api } from '@/lib/api'
import type { ReportKind, ReportSettings, ReportTemplate } from '@/types'
import { ReportTemplateDesigner } from './report-designer'
import { ReportSettingsModal } from './report-settings-modal'

const KINDS: { value: ReportKind; label: string }[] = [
  { value: 'notes_section', label: 'Notas de la sección' },
  { value: 'notes_individual', label: 'Notas individuales' },
  { value: 'attendance_section', label: 'Asistencia de la sección' },
  { value: 'attendance_individual', label: 'Asistencia individual' },
]

export function ReportSettingsPage() {
  const [settings, setSettings] = useState<ReportSettings | null>(null)
  const [totalPeriods, setTotalPeriods] = useState(0)
  const [templates, setTemplates] = useState<ReportTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [message, setMessage] = useState('')
  const [kind, setKind] = useState<ReportKind>('notes_section')
  const [editing, setEditing] = useState<ReportTemplate | null>(null)
  const [designerOpen, setDesignerOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      api.get<{ settings: ReportSettings; logo_url?: string | null }>('report-settings/'),
      api.get<ReportTemplate[]>('report-templates/'),
      api.get<{ total_periods: number }>('grading-rule/'),
    ]).then(([options, rows, rule]) => {
      if (!active) return
      setSettings({ ...options.settings, logo_url: options.logo_url ?? null })
      setTemplates(rows.filter(item => item.is_institutional))
      setTotalPeriods(rule.total_periods ?? 0)
      setError('')
    }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'No pudimos cargar la configuración.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt])

  return <AdminPage
    kicker="Administración académica"
    title="Plantillas de reportes"
    description="Diseña las plantillas institucionales y define los límites que usarán los docentes."
    action={settings && <Button variant="outline" aria-label="Abrir configuración institucional" onClick={() => setSettingsOpen(true)}>
      <Settings aria-hidden="true" />Configuración
    </Button>}
  >
    {loading && <AdminLoading message="Cargando configuración de reportes…" />}
    {error && <AdminError message={error} onRetry={() => setAttempt(value => value + 1)} />}
    {!loading && !error && settings && <>
      <article className="resource-panel settings-summary">
        <div>
          <p className="section-kicker">Configuración institucional</p>
          <h3>{settings.institution_name}</h3>
          <p className="resource-description">
            {[settings.center_code, settings.department, settings.municipality, settings.district].filter(Boolean).join(' · ') || 'Sin código ni ubicación'} · {settings.allowed_orientations.map(item => item === 'portrait' ? 'Vertical' : 'Horizontal').join(' / ')} · Nota final: promedio de {totalPeriods || 'los períodos del año'}
          </p>
        </div>
        <Button variant="outline" onClick={() => setSettingsOpen(true)}><Settings aria-hidden="true" />Editar configuración</Button>
      </article>
      {message && <Alert variant="success" className="alert-spaced">{message}</Alert>}

      <article className="resource-panel">
        <div className="resource-heading">
          <div><h3>Plantillas institucionales</h3><p className="resource-description">Los docentes pueden usar estas plantillas como base y duplicarlas.</p></div>
        </div>
        <div className="field">
          <label htmlFor="report-template-kind">Tipo de reporte</label>
          <select id="report-template-kind" value={kind} onChange={event => setKind(event.target.value as ReportKind)}>
            {KINDS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <Button variant="outline" onClick={() => { setEditing(null); setDesignerOpen(true) }}><Plus aria-hidden="true" />Nueva plantilla institucional</Button>
        <ul className="record-list">{templates.filter(item => item.kind === kind).map(item => <li className="record" key={item.id}>
          <div className="record-main"><strong>{item.name}</strong><span>Versión {item.version}</span></div>
          <Button variant="outline" onClick={() => { setEditing(item); setDesignerOpen(true) }}>Editar</Button>
        </li>)}</ul>
        {!templates.some(item => item.kind === kind) && <p className="record-empty">No hay plantillas institucionales para este tipo.</p>}
      </article>

      {settingsOpen && <ReportSettingsModal
        settings={settings}
        totalPeriods={totalPeriods}
        onClose={() => setSettingsOpen(false)}
        onSaved={saved => {
          setSettings(saved.settings)
          setTotalPeriods(saved.totalPeriods)
          setSettingsOpen(false)
          setMessage('Configuración institucional guardada.')
        }}
      />}
      {designerOpen && <ReportTemplateDesigner
        kind={kind}
        settings={settings}
        template={editing}
        institutional
        onClose={() => setDesignerOpen(false)}
        onSaved={saved => {
          setTemplates(current => [...current.filter(item => item.id !== saved.id), saved])
          setDesignerOpen(false)
        }}
      />}
    </>}
  </AdminPage>
}
