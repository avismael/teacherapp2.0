import { useEffect, useRef, useState } from 'react'
import { AlignCenter, AlignLeft, AlignRight, Bold, Eye, EyeOff, Italic, Redo2, Underline, Undo2 } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import type { ReportKind, ReportSettings, ReportTemplate } from '@/types'
import { availableFields, documentFromBlocks, fieldElement, previewDocument, readDocument, writeDocument, type DocumentField, type TemplateDocument } from './document-template-model'
import { DocumentReportPreview } from './document-report-preview'
import './document-template-editor.css'

export type TemplateDesignerProps = {
  kind: ReportKind
  settings: ReportSettings
  template?: ReportTemplate | null
  duplicateFrom?: ReportTemplate | null
  institutional?: boolean
  onClose: () => void
  onSaved: (template: ReportTemplate) => void
}

const COMMANDS = [
  ['Deshacer', 'undo', Undo2],
  ['Rehacer', 'redo', Redo2],
  ['Negrita', 'bold', Bold],
  ['Cursiva', 'italic', Italic],
  ['Subrayado', 'underline', Underline],
  ['Alinear a la izquierda', 'justifyLeft', AlignLeft],
  ['Centrar', 'justifyCenter', AlignCenter],
  ['Alinear a la derecha', 'justifyRight', AlignRight],
] as const

function starter(kind: ReportKind, settings: ReportSettings): TemplateDocument {
  const fields = availableFields(kind, settings.allowed_blocks)
  const content: TemplateDocument['content'] = []
  if (fields.some(([field]) => field === 'institution')) {
    if (!settings.allowed_blocks.includes('text')) {
      content.push(...(['institution', 'section', 'school_year'] as const).map(field => ({ type: 'field' as const, field })))
    } else {
      content.push({ type: 'paragraph', style: 'title', runs: [{ field: 'institution' }] })
      content.push({ type: 'paragraph', runs: [
        { field: 'section' }, { text: ' · ' }, { field: 'school_year' },
      ] })
      if (kind.endsWith('individual')) content.push({
        type: 'paragraph', runs: [{ field: 'student' }, { text: ' · NIE ' }, { field: 'student_nie' }],
      })
    }
  }
  const table = fields.find(([id]) => id === 'grades' || id === 'attendance')
  if (table) content.push({ type: 'field', field: table[0] })
  return { version: 1, content }
}

export function DocumentTemplateEditor({
  kind, settings, template, duplicateFrom, institutional = false, onClose, onSaved,
}: TemplateDesignerProps) {
  const source = template ?? duplicateFrom
  const sheet = useRef<HTMLDivElement>(null)
  const savedRange = useRef<Range | null>(null)
  const [initial] = useState(() => {
    if (source?.config.document) return source.config.document
    const converted = source ? documentFromBlocks(source.config, kind) : null
    return converted?.content.length ? converted : starter(kind, settings)
  })
  const [current, setCurrent] = useState<TemplateDocument>(initial)
  const [showPreview, setShowPreview] = useState(true)
  const [name, setName] = useState(source ? (template ? source.name : `${source.name} (copia)`) : '')
  const [title, setTitle] = useState(source?.config.title ?? '')
  const [orientation, setOrientation] = useState(source?.config.orientation ?? settings.allowed_orientations[0])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [activeMarks, setActiveMarks] = useState<string[]>([])
  const savingLock = useRef(false)
  const fields = availableFields(kind, settings.allowed_blocks)

  useEffect(() => {
    if (sheet.current) writeDocument(sheet.current, initial)
    function rememberSelection() {
      const selection = window.getSelection()
      if (!selection?.rangeCount || !sheet.current?.contains(selection.anchorNode)
        || !sheet.current.contains(selection.focusNode)) return
      savedRange.current = selection.getRangeAt(0).cloneRange()
      setActiveMarks(['bold', 'italic', 'underline'].filter(mark => document.queryCommandState?.(mark)))
    }
    document.addEventListener('selectionchange', rememberSelection)
    return () => document.removeEventListener('selectionchange', rememberSelection)
  }, [initial])

  function command(name: string, value?: string) {
    const editor = sheet.current
    const selection = window.getSelection()
    if (!editor || !selection) return
    editor.focus()
    const range = savedRange.current
    if (range && editor.contains(range.commonAncestorContainer)) {
      selection.removeAllRanges()
      selection.addRange(range)
    } else if (!editor.contains(selection.anchorNode)) {
      const end = document.createRange()
      end.selectNodeContents(editor)
      end.collapse(false)
      selection.removeAllRanges()
      selection.addRange(end)
    }
    if (!document.execCommand?.(name, false, value)) {
      if (name !== 'undo' && name !== 'redo') setError('Este navegador no pudo aplicar el formato seleccionado.')
    }
  }

  async function save() {
    if (!sheet.current || savingLock.current) return
    const document = readDocument(sheet.current)
    if (!name.trim() || !document.content.length) {
      setError(!name.trim() ? 'Escribe un nombre para la plantilla.' : 'Añade contenido al documento.')
      return
    }
    setSaving(true)
    savingLock.current = true
    setError('')
    const payload = {
      name: name.trim(), kind, is_institutional: institutional,
      config: { ...source?.config, title, orientation, document },
    }
    try {
      const saved = template
        ? await api.patch<ReportTemplate>(`report-templates/${template.id}/`, payload)
        : await api.post<ReportTemplate>('report-templates/', payload)
      onSaved(saved)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar la plantilla.')
    } finally {
      setSaving(false)
      savingLock.current = false
    }
  }

  return <section className="document-editor" aria-label="Editor de plantillas">
    <div className="document-editor-title">
      <div><h3>{template ? 'Editar plantilla' : 'Nueva plantilla'}</h3>
        <p>Escribe sobre la hoja e inserta los datos donde está el cursor.</p></div>
      <Button variant="outline" disabled={saving} onClick={onClose}>Cancelar</Button>
      <Button disabled={saving} onClick={() => void save()}>{saving ? 'Guardando…' : 'Guardar plantilla'}</Button>
    </div>
    <div className="document-editor-options">
      <label>Nombre de la plantilla<input value={name} maxLength={120} onChange={event => setName(event.target.value)} /></label>
      <label>Título del reporte (opcional)<input value={title} maxLength={160} placeholder="Se toma del documento" onChange={event => setTitle(event.target.value)} /></label>
      <label>Orientación<select value={orientation} onChange={event => setOrientation(event.target.value as typeof orientation)}>
        {settings.allowed_orientations.map(item => <option key={item} value={item}>{item === 'portrait' ? 'Vertical' : 'Horizontal'}</option>)}
      </select></label>
    </div>
    <div className="document-toolbar" role="group" aria-label="Formato del documento">
      {COMMANDS.map(([label, action, Icon]) => <Button key={action} variant="ghost" title={label}
        aria-label={label} aria-pressed={['bold', 'italic', 'underline'].includes(action) ? activeMarks.includes(action) : undefined}
        onMouseDown={event => event.preventDefault()} onClick={() => command(action)}><Icon aria-hidden="true" /></Button>)}
      <select aria-label="Estilo de párrafo" value="" onChange={event => command('formatBlock', event.target.value)}>
        <option value="" disabled>Estilo de texto</option>
        <option value="p">Texto normal</option><option value="h1">Título</option>
        <option value="h2">Subtítulo</option><option value="h3">Texto pequeño</option>
      </select>
      <Button variant="ghost" aria-label={showPreview ? 'Ocultar vista previa' : 'Mostrar vista previa'}
        aria-pressed={showPreview} onClick={() => setShowPreview(value => !value)}>
        {showPreview ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        {showPreview ? 'Ocultar vista previa' : 'Ver vista previa'}
      </Button>
    </div>
    <div className="document-workspace">
      <div className="document-desk">
        <div ref={sheet} className={`document-paper is-${orientation}`} contentEditable={!saving}
          suppressContentEditableWarning role="textbox" aria-label="Contenido de la plantilla"
          aria-multiline="true" aria-describedby="document-editing-help" tabIndex={0}
          onInput={() => { if (sheet.current) setCurrent(readDocument(sheet.current)) }}
          onDrop={event => event.preventDefault()}
          onPaste={event => { event.preventDefault(); command('insertText', event.clipboardData.getData('text/plain')) }} />
      </div>
      <aside className="document-field-picker" aria-label="Campos del reporte">
        <h4>Insertar datos</h4>
        <p id="document-editing-help">Coloca el cursor en la hoja y elige un campo. Se completará al generar el reporte.</p>
        <div className="document-field-list">{fields.map(([id, title]) => <Button key={id} variant="outline"
          onMouseDown={event => event.preventDefault()}
          onClick={() => command('insertHTML', `${fieldElement(id as DocumentField).outerHTML}&#8203;`)}>{title}</Button>)}</div>
      </aside>
    </div>
    {showPreview && <section className="document-editor-preview" aria-labelledby="document-preview-title">
      <div className="resource-heading">
        <div>
          <h4 id="document-preview-title">Vista previa</h4>
          <p className="resource-description">Datos de ejemplo con el orden y el formato de la hoja.</p>
        </div>
      </div>
      <DocumentReportPreview document={previewDocument(current, kind, settings.institution_name)} logoUrl={settings.logo_url} />
    </section>}
    {error && <Alert variant="danger" className="alert-form">{error}</Alert>}
  </section>
}
