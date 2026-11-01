import { useState } from 'react'
import { LoaderCircle, Save, X } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import type { ReportBlock, ReportKind, ReportSettings, ReportTemplate } from '@/types'

const BLOCK_LABELS: Record<ReportBlock, string> = {
  header: 'Encabezado y contexto',
  summary: 'Resumen estadístico',
  roster: 'Nómina / tabla principal',
  details: 'Detalle adicional',
  signatures: 'Firmas',
  footer: 'Pie de página',
}

export function ReportTemplateDesigner({ kind, settings, template, duplicateFrom, institutional = false, onClose, onSaved }: {
  kind: ReportKind
  settings: ReportSettings
  template?: ReportTemplate | null
  duplicateFrom?: ReportTemplate | null
  institutional?: boolean
  onClose: () => void
  onSaved: (template: ReportTemplate) => void
}) {
  const source = template ?? duplicateFrom ?? null
  const [name, setName] = useState(source ? (template ? source.name : `${source.name} (copia)`) : '')
  const [title, setTitle] = useState(source?.config.title ?? '')
  const [orientation, setOrientation] = useState(source?.config.orientation ?? settings.allowed_orientations[0])
  const [blocks, setBlocks] = useState<ReportBlock[]>(source?.config.blocks ?? settings.allowed_blocks)
  const [showGender, setShowGender] = useState(source?.config.show_gender ?? true)
  const [showJustifications, setShowJustifications] = useState(source?.config.show_justifications ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function toggle(block: ReportBlock, checked: boolean) {
    setBlocks(current => checked ? [...current, block] : current.filter(item => item !== block))
  }

  async function save() {
    if (!name.trim()) {
      setError('Escribe un nombre para la plantilla.')
      return
    }
    setSaving(true)
    setError('')
    const payload = {
      name: name.trim(),
      kind,
      is_institutional: institutional,
      config: {
        title,
        orientation,
        blocks,
        show_gender: showGender,
        show_justifications: showJustifications,
      },
    }
    try {
      const saved = template
        ? await api.patch<ReportTemplate>(`report-templates/${template.id}/`, payload)
        : await api.post<ReportTemplate>('report-templates/', payload)
      onSaved(saved)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No pudimos guardar la plantilla.')
    } finally {
      setSaving(false)
    }
  }

  return <section className="report-designer" aria-labelledby="report-designer-heading">
    <header className="report-config-head">
      <div>
        <p className="section-kicker">Diseñador</p>
        <h3 id="report-designer-heading">{template ? 'Editar plantilla' : 'Nueva plantilla'}</h3>
      </div>
      <Button variant="ghost" onClick={onClose} aria-label="Cerrar diseñador"><X aria-hidden="true" /></Button>
    </header>
    <p className="resource-description">
      {institutional
        ? 'Esta plantilla institucional estará disponible para los docentes.'
        : 'Tu plantilla es personal y solo utiliza las opciones habilitadas por Dirección.'}
    </p>
    <div className="field">
      <label htmlFor="report-template-name">Nombre de la plantilla<span aria-hidden="true"> *</span></label>
      <input id="report-template-name" value={name} onChange={event => setName(event.target.value)} maxLength={120} />
    </div>
    <div className="field">
      <label htmlFor="report-template-title">Título del reporte</label>
      <input id="report-template-title" value={title} onChange={event => setTitle(event.target.value)} maxLength={160} placeholder="Usar el título automático" />
    </div>
    <div className="report-designer-grid">
      <div className="field">
        <label htmlFor="report-template-orientation">Orientación</label>
        <select id="report-template-orientation" value={orientation} onChange={event => setOrientation(event.target.value as 'portrait' | 'landscape')}>
          {settings.allowed_orientations.map(item => <option key={item} value={item}>{item === 'portrait' ? 'Vertical' : 'Horizontal'}</option>)}
        </select>
      </div>
      <label className="report-check"><input type="checkbox" checked={showGender} onChange={event => setShowGender(event.target.checked)} /> Mostrar datos por género</label>
      <label className="report-check"><input type="checkbox" checked={showJustifications} onChange={event => setShowJustifications(event.target.checked)} /> Mostrar estado de justificaciones</label>
    </div>
    <fieldset className="report-blocks">
      <legend>Bloques del reporte</legend>
      {settings.allowed_blocks.map(block => {
        const required = settings.required_blocks.includes(block)
        return <label key={block} className="report-check">
          <input
            type="checkbox"
            checked={blocks.includes(block)}
            disabled={required}
            onChange={event => toggle(block, event.target.checked)}
          />
          {BLOCK_LABELS[block]}{required ? ' · Obligatorio' : ''}
        </label>
      })}
    </fieldset>
    {error && <Alert variant="danger" className="alert-form">{error}</Alert>}
    <div className="report-config-actions">
      <Button onClick={() => void save()} disabled={saving}>
        {saving ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
        {saving ? 'Guardando…' : 'Guardar plantilla'}
      </Button>
      <Button variant="outline" onClick={onClose} disabled={saving}>Cancelar</Button>
    </div>
  </section>
}
