import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ImagePlus, LoaderCircle, Save, Trash2 } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FormDialog } from '@/components/ui/form-dialog'
import { api } from '@/lib/api'
import type { ReportElementType, ReportSettings } from '@/types'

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

export function ReportSettingsModal({ settings, totalPeriods, onClose, onSaved }: {
  settings: ReportSettings
  totalPeriods: number
  onClose: () => void
  onSaved: (result: { settings: ReportSettings; totalPeriods: number }) => void
}) {
  const [draft, setDraft] = useState<ReportSettings>(settings)
  const [periods, setPeriods] = useState<number>(totalPeriods)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [removeLogo, setRemoveLogo] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const logoPreview = useMemo(() => {
    if (logoFile) return URL.createObjectURL(logoFile)
    return removeLogo ? null : draft.logo_url ?? null
  }, [draft.logo_url, logoFile, removeLogo])

  useEffect(() => {
    return () => {
      if (logoPreview?.startsWith('blob:')) URL.revokeObjectURL(logoPreview)
    }
  }, [logoPreview])

  const dirty = Boolean(logoFile || removeLogo) || JSON.stringify(settings) !== JSON.stringify(draft)
    || periods !== totalPeriods

  function update(patch: Partial<ReportSettings>) {
    setDraft(current => ({ ...current, ...patch }))
    setMessage('')
  }

  function updateAllowed(block: ReportElementType, allowed: boolean) {
    const next = allowed
      ? [...draft.allowed_blocks, block]
      : draft.allowed_blocks.filter(item => item !== block)
    update({
      allowed_blocks: next,
      required_blocks: draft.required_blocks.filter(item => next.includes(item)),
    })
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      let result = await api.patch<{ settings: ReportSettings; logo_url?: string | null }>('report-settings/', {
        institution_name: draft.institution_name,
        center_code: draft.center_code ?? '',
        department: draft.department ?? '',
        municipality: draft.municipality ?? '',
        district: draft.district ?? '',
        allowed_blocks: draft.allowed_blocks,
        required_blocks: draft.required_blocks,
        allowed_orientations: draft.allowed_orientations,
        accent_color: draft.accent_color,
      })
      if (logoFile || removeLogo) {
        const form = new FormData()
        if (logoFile) form.append('logo', logoFile)
        if (removeLogo) form.append('remove_logo', 'true')
        result = await api.uploadPatch<{ settings: ReportSettings; logo_url?: string | null }>('report-settings/', form)
      }
      let savedPeriods = totalPeriods
      if (periods !== totalPeriods) {
        const rule = await api.patch<{ total_periods: number }>('grading-rule/', { total_periods: periods })
        savedPeriods = rule.total_periods
      }
      onSaved({ settings: { ...result.settings, logo_url: result.logo_url ?? null }, totalPeriods: savedPeriods })
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'No pudimos guardar la configuración.')
    } finally {
      setSaving(false)
    }
  }

  return <FormDialog
    className="settings-dialog"
    title="Configuración de reportes"
    description="Organiza la identidad institucional y los límites de las plantillas. La vista previa se actualiza mientras editas."
    busy={saving}
    dirty={dirty}
    onClose={onClose}
    onSubmit={event => void save(event)}
    footer={<div className="form-dialog-actions">
      <Button variant="outline" disabled={saving} onClick={onClose}>Cancelar</Button>
      <Button type="submit" disabled={saving}>
        {saving ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Save aria-hidden="true" />}
        {saving ? 'Guardando…' : 'Guardar configuración'}
      </Button>
    </div>}
  >
    <div className="settings-modal-layout">
      <div className="settings-modal-form">
        <section className="settings-group" aria-labelledby="settings-identity">
          <h4 id="settings-identity">Identidad institucional</h4>
          <div className="settings-grid">
            <label className="field">Nombre de la institución
              <input value={draft.institution_name} onChange={event => update({ institution_name: event.target.value })} />
            </label>
            <label className="field">Código del centro
              <input value={draft.center_code ?? ''} placeholder="00000" onChange={event => update({ center_code: event.target.value })} />
            </label>
            <label className="field">Departamento
              <input value={draft.department ?? ''} onChange={event => update({ department: event.target.value })} />
            </label>
            <label className="field">Municipio
              <input value={draft.municipality ?? ''} onChange={event => update({ municipality: event.target.value })} />
            </label>
            <label className="field">Distrito
              <input value={draft.district ?? ''} onChange={event => update({ district: event.target.value })} />
            </label>
          </div>
        </section>

        <section className="settings-group" aria-labelledby="settings-brand">
          <h4 id="settings-brand">Marca y presentación</h4>
          <div className="settings-grid settings-grid-brand">
            <label className="field">Color institucional
              <input type="color" value={draft.accent_color} onChange={event => update({ accent_color: event.target.value })} />
            </label>
            <div className="field settings-logo-field">
              <span>Logotipo institucional</span>
              {logoPreview && <img className="report-logo-preview" src={logoPreview} alt="Vista previa del logotipo institucional" />}
              <label className="button-like" htmlFor="settings-logo-input">
                <ImagePlus aria-hidden="true" />{logoPreview ? 'Cambiar logotipo' : 'Elegir logotipo'}
              </label>
              <input id="settings-logo-input" className="visually-hidden" type="file" accept="image/*"
                onChange={event => { setLogoFile(event.target.files?.[0] ?? null); setRemoveLogo(false) }} />
              {(logoPreview || draft.logo_url) && <Button variant="ghost" onClick={() => { setLogoFile(null); setRemoveLogo(true) }}>
                <Trash2 aria-hidden="true" />Quitar logotipo
              </Button>}
              {removeLogo && <small>Se quitará al guardar.</small>}
            </div>
          </div>
        </section>

        <section className="settings-group" aria-labelledby="settings-structure">
          <h4 id="settings-structure">Estructura permitida</h4>
          <div className="settings-check-columns">
            <fieldset className="report-blocks">
              <legend>Bloques permitidos</legend>
              {BLOCKS.map(block => <label className="report-check" key={block}>
                <input type="checkbox" checked={draft.allowed_blocks.includes(block)}
                  onChange={event => updateAllowed(block, event.target.checked)} />
                {BLOCK_LABELS[block]}
              </label>)}
            </fieldset>
            <fieldset className="report-blocks">
              <legend>Bloques obligatorios</legend>
              {draft.allowed_blocks.map(block => <label className="report-check" key={block}>
                <input type="checkbox" checked={draft.required_blocks.includes(block)} onChange={event => update({
                  required_blocks: event.target.checked
                    ? [...draft.required_blocks, block]
                    : draft.required_blocks.filter(item => item !== block),
                })} />
                {BLOCK_LABELS[block]}
              </label>)}
            </fieldset>
          </div>
          <fieldset className="report-blocks">
            <legend>Orientaciones permitidas</legend>
            <div className="settings-orientations">
              {(['portrait', 'landscape'] as const).map(item => <label className="report-check" key={item}>
                <input type="checkbox" checked={draft.allowed_orientations.includes(item)} onChange={event => {
                  const next = event.target.checked
                    ? [...draft.allowed_orientations, item]
                    : draft.allowed_orientations.filter(value => value !== item)
                  if (next.length) update({ allowed_orientations: next })
                }} />
                {item === 'portrait' ? 'Vertical' : 'Horizontal'}
              </label>)}
            </div>
          </fieldset>
        </section>

        <section className="settings-group" aria-labelledby="settings-grading">
          <h4 id="settings-grading">Nota final</h4>
          <label className="field">Total de períodos para el promedio final
            <input type="number" min={0} max={50} value={periods}
              onChange={event => setPeriods(Number(event.target.value))} />
          </label>
          <p className="resource-description">
            La nota final será la suma de los promedios por período dividida entre este total.
            Si faltan períodos, la final queda pendiente. Usa 0 para dividir entre los períodos que tenga el año.
          </p>
        </section>

        {message && <Alert variant="danger" className="alert-form">{message}</Alert>}
      </div>

      <aside className="settings-wysiwyg" aria-label="Vista previa institucional">
        <p className="section-kicker">Vista previa</p>
        <div className="settings-paper" style={{ borderTopColor: draft.accent_color }}>
          {logoPreview && <img src={logoPreview} alt="" />}
          <strong>{draft.institution_name || 'Nombre de la institución'}</strong>
          <span>{[draft.center_code, draft.department, draft.municipality, draft.district].filter(Boolean).join(' · ') || 'Código y ubicación del centro'}</span>
          <div className="settings-paper-rule" style={{ background: draft.accent_color }} />
          <h5>Informe de calificaciones</h5>
          <p>Sección 1° A · Año lectivo 2026</p>
          <p>La identidad y los límites que guardes aquí se aplican a las plantillas de los docentes.</p>
        </div>
        <p className="settings-preview-note">La vista previa usa la tipografía y el color de la configuración actual.</p>
      </aside>
    </div>
  </FormDialog>
}
