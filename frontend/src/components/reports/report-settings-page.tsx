import { useEffect, useState } from 'react'
import { LoaderCircle, Plus, Save } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AdminError, AdminLoading, AdminPage } from '@/components/admin/shared'
import { api } from '@/lib/api'
import type { ReportElementType, ReportKind, ReportSettings, ReportTemplate } from '@/types'
import { ReportTemplateDesigner } from './report-designer'

const BLOCKS: ReportElementType[] = ['header', 'logo', 'summary', 'roster', 'details', 'text', 'spacer', 'divider', 'page_break', 'signatures', 'footer']
const BLOCK_LABELS: Record<ReportElementType, string> = {
  header: 'Encabezado',
  logo: 'Logotipo',
  summary: 'Resumen',
  roster: 'Nómina / tabla',
  details: 'Detalle',
  text: 'Texto libre',
  spacer: 'Espacio',
  divider: 'Separador',
  page_break: 'Salto de página',
  signatures: 'Firmas',
  footer: 'Pie',
}
const KINDS: { value: ReportKind; label: string }[] = [
  { value: 'notes_section', label: 'Notas de la sección' },
  { value: 'notes_individual', label: 'Notas individuales' },
  { value: 'attendance_section', label: 'Asistencia de la sección' },
  { value: 'attendance_individual', label: 'Asistencia individual' },
]

export function ReportSettingsPage() {
  const [settings, setSettings] = useState<ReportSettings | null>(null)
  const [templates, setTemplates] = useState<ReportTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [removeLogo, setRemoveLogo] = useState(false)
  const [kind, setKind] = useState<ReportKind>('notes_section')
  const [editing, setEditing] = useState<ReportTemplate | null>(null)
  const [designerOpen, setDesignerOpen] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      api.get<{ settings: ReportSettings; logo_url?: string | null }>('report-settings/'),
      api.get<ReportTemplate[]>('report-templates/'),
    ]).then(([options, rows]) => {
      if (!active) return
      setSettings({ ...options.settings, logo_url: options.logo_url ?? null })
      setTemplates(rows.filter(item => item.is_institutional))
      setError('')
    }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'No pudimos cargar la configuración.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt])

  function update(patch: Partial<ReportSettings>) {
    setSettings(current => current ? { ...current, ...patch } : current)
    setMessage('')
  }

  async function saveSettings() {
    if (!settings) return
    setSaving(true)
    setMessage('')
    try {
      let result = await api.patch<{ settings: ReportSettings; logo_url?: string | null }>('report-settings/', {
        institution_name: settings.institution_name,
        center_code: settings.center_code ?? '',
        department: settings.department ?? '',
        municipality: settings.municipality ?? '',
        district: settings.district ?? '',
        allowed_blocks: settings.allowed_blocks,
        required_blocks: settings.required_blocks,
        allowed_orientations: settings.allowed_orientations,
        accent_color: settings.accent_color,
      })
      if (logoFile || removeLogo) {
        const form = new FormData()
        if (logoFile) form.append("logo", logoFile)
        if (removeLogo) form.append("remove_logo", "true")
        result = await api.uploadPatch<{ settings: ReportSettings; logo_url?: string | null }>("report-settings/", form)
      }
      setSettings({ ...result.settings, logo_url: result.logo_url ?? null })
      setLogoFile(null)
      setRemoveLogo(false)
      setMessage('Configuración institucional guardada.')
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'No pudimos guardar la configuración.')
    } finally {
      setSaving(false)
    }
  }

  return <AdminPage
    kicker="Administración académica"
    title="Plantillas de reportes"
    description="Define las opciones institucionales que los docentes pueden usar en sus reportes."
  >
    {loading && <AdminLoading message="Cargando configuración de reportes…" />}
    {error && <AdminError message={error} onRetry={() => setAttempt(value => value + 1)} />}
    {!loading && !error && settings && <>
      <div className="resource-grid">
        <article className="resource-panel">
          <h3>Opciones institucionales</h3>
          <p className="resource-description">Solo Dirección puede cambiar estos valores.</p>
          <div className="field">
            <label htmlFor="report-institution">Nombre de la institución</label>
            <input id="report-institution" value={settings.institution_name} onChange={event => update({ institution_name: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="report-center-code">Código del centro</label>
            <input id="report-center-code" value={settings.center_code ?? ''} onChange={event => update({ center_code: event.target.value })} placeholder="00000" />
          </div>
          <div className="field">
            <label htmlFor="report-department">Departamento</label>
            <input id="report-department" value={settings.department ?? ''} onChange={event => update({ department: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="report-municipality">Municipio</label>
            <input id="report-municipality" value={settings.municipality ?? ''} onChange={event => update({ municipality: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="report-district">Distrito</label>
            <input id="report-district" value={settings.district ?? ''} onChange={event => update({ district: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="report-accent">Color institucional</label>
            <input id="report-accent" type="color" value={settings.accent_color} onChange={event => update({ accent_color: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="report-logo">Logotipo institucional</label>
            {settings.logo_url && !removeLogo && <img className="report-logo-preview" src={settings.logo_url} alt="Logotipo institucional" />}
            <input id="report-logo" type="file" accept="image/*" onChange={event => { setLogoFile(event.target.files?.[0] ?? null); setRemoveLogo(false) }} />
            {settings.logo_url && <Button variant="outline" onClick={() => { setLogoFile(null); setRemoveLogo(true) }}>Quitar logotipo</Button>}
            {removeLogo && <small>El logotipo se quitará al guardar.</small>}
          </div>
          <fieldset className="report-blocks">
            <legend>Bloques permitidos</legend>
            {BLOCKS.map(block => <label className="report-check" key={block}>
              <input type="checkbox" checked={settings.allowed_blocks.includes(block)} onChange={event => {
                const allowed = event.target.checked
                  ? [...settings.allowed_blocks, block]
                  : settings.allowed_blocks.filter(item => item !== block)
                update({
                  allowed_blocks: allowed,
                  required_blocks: settings.required_blocks.filter(item => allowed.includes(item)),
                })
              }} />
              {BLOCK_LABELS[block]}
            </label>)}
          </fieldset>
          <fieldset className="report-blocks">
            <legend>Bloques obligatorios</legend>
            {settings.allowed_blocks.map(block => <label className="report-check" key={block}>
              <input type="checkbox" checked={settings.required_blocks.includes(block)} onChange={event => update({
                required_blocks: event.target.checked
                  ? [...settings.required_blocks, block]
                  : settings.required_blocks.filter(item => item !== block),
              })} />
              {BLOCK_LABELS[block]}
            </label>)}
          </fieldset>
          <fieldset className="report-blocks">
            <legend>Orientaciones permitidas</legend>
            {(['portrait', 'landscape'] as const).map(item => <label className="report-check" key={item}>
              <input type="checkbox" checked={settings.allowed_orientations.includes(item)} onChange={event => {
                const next = event.target.checked
                  ? [...settings.allowed_orientations, item]
                  : settings.allowed_orientations.filter(value => value !== item)
                if (next.length) update({ allowed_orientations: next })
              }} />
              {item === 'portrait' ? 'Vertical' : 'Horizontal'}
            </label>)}
          </fieldset>
          <Button onClick={() => void saveSettings()} disabled={saving}>
            {saving ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
            {saving ? 'Guardando…' : 'Guardar configuración'}
          </Button>
          {message && <Alert variant={message.includes('guardada') ? 'success' : 'danger'} className="alert-spaced">{message}</Alert>}
        </article>

        <article className="resource-panel">
          <h3>Plantillas institucionales</h3>
          <p className="resource-description">Los docentes pueden usar estas plantillas como base y duplicarlas.</p>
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
      </div>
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
