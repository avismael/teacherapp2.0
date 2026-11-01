import { useMemo, useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  AlignLeft, ArrowDown, ArrowUp, Copy, GripVertical, Image as ImageIcon, LoaderCircle,
  Minus, Save, Trash2, X,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import type {
  ReportElement,
  ReportElementType,
  ReportKind,
  ReportSettings,
  ReportTemplate,
} from '@/types'

const LABELS: Record<ReportElementType, string> = {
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
const ICONS: Record<ReportElementType, typeof AlignLeft> = {
  header: AlignLeft,
  logo: ImageIcon,
  summary: AlignLeft,
  roster: AlignLeft,
  details: AlignLeft,
  text: AlignLeft,
  spacer: Minus,
  divider: Minus,
  page_break: Minus,
  signatures: AlignLeft,
  footer: AlignLeft,
}
const STRUCTURAL: ReportElementType[] = [
  'header', 'logo', 'summary', 'roster', 'details', 'signatures', 'footer',
]
const REPEATABLE: ReportElementType[] = ['text', 'spacer', 'divider', 'page_break']

function makeId(type: ReportElementType) {
  return `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function defaultElement(type: ReportElementType): ReportElement {
  const base: ReportElement = { id: makeId(type), type }
  if (type === 'text') return { ...base, content: 'Escribe aquí una observación.', align: 'left', size: 10 }
  if (type === 'spacer') return { ...base, height: 10 }
  if (type === 'divider') return { ...base, style: 'solid' }
  return base
}

function initialElements(source: ReportTemplate | null, settings: ReportSettings): ReportElement[] {
  const raw = source?.config?.blocks ?? []
  const output: ReportElement[] = []
  const seen = new Set<string>()
  for (const item of raw) {
    const type = (typeof item === 'string' ? item : item.type) as ReportElementType
    if (!settings.allowed_blocks.includes(type)) continue
    if (STRUCTURAL.includes(type) && seen.has(type)) continue
    const element = typeof item === 'string' ? defaultElement(type) : { ...item, id: item.id || makeId(type) }
    output.push(element)
    seen.add(type)
  }
  for (const type of settings.required_blocks) {
    if (!seen.has(type)) {
      output.push(defaultElement(type))
      seen.add(type)
    }
  }
  return output.length ? output : [defaultElement('header')]
}

function PaletteItem({ type, exists, onAdd }: {
  type: ReportElementType; exists: boolean; onAdd: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { source: 'palette', type },
    disabled: exists && STRUCTURAL.includes(type),
  })
  const Icon = ICONS[type]
  return <button
    ref={setNodeRef}
    type="button"
    className={`report-palette-item${isDragging ? ' is-dragging' : ''}`}
    style={{ transform: CSS.Transform.toString(transform) }}
    disabled={exists && STRUCTURAL.includes(type)}
    onClick={onAdd}
    {...attributes}
    {...listeners}
  >
    <Icon aria-hidden="true" size={16} />
    <span>{LABELS[type]}</span>
    {exists && STRUCTURAL.includes(type) && <small>Agregado</small>}
  </button>
}

function SortableBlock({ element, selected, required, onSelect, onMove, onDuplicate, onRemove }: {
  element: ReportElement
  selected: boolean
  required: boolean
  onSelect: () => void
  onMove: (direction: -1 | 1) => void
  onDuplicate: () => void
  onRemove: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: element.id })
  const Icon = ICONS[element.type]
  return <li
    ref={setNodeRef}
    style={{ transform: CSS.Transform.toString(transform), transition }}
    className={`report-canvas-block${selected ? ' is-selected' : ''}${isDragging ? ' is-dragging' : ''}`}
    onClick={onSelect}
  >
    <div className="report-canvas-block-head">
      <button type="button" className="drag-handle" aria-label={`Mover ${LABELS[element.type]}`} {...attributes} {...listeners}>
        <GripVertical aria-hidden="true" size={17} />
      </button>
      <Icon aria-hidden="true" size={17} />
      <strong>{LABELS[element.type]}</strong>
      {required && <span className="report-required">Obligatorio</span>}
      <div className="report-block-actions">
        <Button variant="ghost" aria-label={`Subir ${LABELS[element.type]}`} onClick={event => { event.stopPropagation(); onMove(-1) }}><ArrowUp aria-hidden="true" /></Button>
        <Button variant="ghost" aria-label={`Bajar ${LABELS[element.type]}`} onClick={event => { event.stopPropagation(); onMove(1) }}><ArrowDown aria-hidden="true" /></Button>
        {REPEATABLE.includes(element.type) && <Button variant="ghost" aria-label={`Duplicar ${LABELS[element.type]}`} onClick={event => { event.stopPropagation(); onDuplicate() }}><Copy aria-hidden="true" /></Button>}
        <Button variant="ghost" disabled={required} aria-label={`Eliminar ${LABELS[element.type]}`} onClick={event => { event.stopPropagation(); onRemove() }}><Trash2 aria-hidden="true" /></Button>
      </div>
    </div>
    {element.type === 'text' && <p className="report-canvas-text">{element.content || 'Texto vacío'}</p>}
    {element.type === 'spacer' && <div className="report-canvas-spacer" style={{ height: `${Math.min(40, element.height ?? 10) * 4}px` }} />}
    {element.type === 'divider' && <hr className={`report-canvas-divider is-${element.style ?? 'solid'}`} />}
    {element.type === 'page_break' && <p className="report-canvas-page-break">Salto de página</p>}
    {element.type === 'logo' && <p className="report-canvas-hint">Logotipo institucional configurado por Dirección.</p>}
    {element.type === 'roster' && <div className="report-canvas-table-placeholder">Nómina y tabla principal</div>}
    {element.type === 'summary' && <div className="report-canvas-table-placeholder">Resumen estadístico</div>}
    {(element.type === 'header' || element.type === 'details' || element.type === 'signatures' || element.type === 'footer') && <p className="report-canvas-hint">{LABELS[element.type]} del reporte</p>}
  </li>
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
  const [elements, setElements] = useState<ReportElement[]>(() => initialElements(source, settings))
  const [selectedId, setSelectedId] = useState<string | null>(elements[0]?.id ?? null)
  const [showGender, setShowGender] = useState(source?.config.show_gender ?? true)
  const [showJustifications, setShowJustifications] = useState(source?.config.show_justifications ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const { setNodeRef: setCanvasRef, isOver } = useDroppable({ id: 'report-canvas' })
  const selected = elements.find(element => element.id === selectedId) ?? null
  const existingTypes = useMemo(() => new Set(elements.map(element => element.type)), [elements])

  function addElement(type: ReportElementType, index = elements.length) {
    if (!settings.allowed_blocks.includes(type)) return
    if (STRUCTURAL.includes(type) && existingTypes.has(type)) return
    const element = defaultElement(type)
    setElements(current => {
      const next = [...current]
      next.splice(index, 0, element)
      return next
    })
    setSelectedId(element.id)
  }

  function handleDragEnd(event: DragEndEvent) {
    const sourceType = event.active.data.current?.source
    if (sourceType === 'palette') {
      const type = event.active.data.current?.type as ReportElementType
      const overIndex = event.over ? elements.findIndex(item => item.id === event.over!.id) : -1
      addElement(type, overIndex >= 0 ? overIndex : elements.length)
      return
    }
    if (!event.over || event.active.id === event.over.id) return
    const oldIndex = elements.findIndex(item => item.id === event.active.id)
    const newIndex = elements.findIndex(item => item.id === event.over!.id)
    if (oldIndex >= 0 && newIndex >= 0) setElements(current => arrayMove(current, oldIndex, newIndex))
  }

  function updateSelected(patch: Partial<ReportElement>) {
    if (!selected) return
    setElements(current => current.map(item => item.id === selected.id ? { ...item, ...patch } : item))
  }

  function moveElement(id: string, direction: -1 | 1) {
    const index = elements.findIndex(item => item.id === id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= elements.length) return
    setElements(current => arrayMove(current, index, target))
  }

  function removeElement(element: ReportElement) {
    if (settings.required_blocks.includes(element.type)) return
    setElements(current => current.filter(item => item.id !== element.id))
    if (selectedId === element.id) setSelectedId(null)
  }

  function duplicateElement(element: ReportElement) {
    if (!REPEATABLE.includes(element.type)) return
    const copy = { ...element, id: makeId(element.type) }
    const index = elements.findIndex(item => item.id === element.id)
    setElements(current => { const next = [...current]; next.splice(index + 1, 0, copy); return next })
    setSelectedId(copy.id)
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
        blocks: elements,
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
        <p className="section-kicker">Diseñador visual</p>
        <h3 id="report-designer-heading">{template ? 'Editar plantilla' : 'Nueva plantilla'}</h3>
      </div>
      <Button variant="ghost" onClick={onClose} aria-label="Cerrar diseñador"><X aria-hidden="true" /></Button>
    </header>
    <p className="resource-description">
      {institutional
        ? 'Esta plantilla institucional estará disponible para los docentes.'
        : 'Tu plantilla es personal y solo utiliza las opciones habilitadas por Dirección.'}
    </p>
    <div className="report-designer-meta">
      <div className="field"><label htmlFor="report-template-name">Nombre<span aria-hidden="true"> *</span></label><input id="report-template-name" value={name} onChange={event => setName(event.target.value)} maxLength={120} /></div>
      <div className="field"><label htmlFor="report-template-title">Título</label><input id="report-template-title" value={title} onChange={event => setTitle(event.target.value)} maxLength={160} placeholder="Título automático" /></div>
      <div className="field"><label htmlFor="report-template-orientation">Orientación</label><select id="report-template-orientation" value={orientation} onChange={event => setOrientation(event.target.value as 'portrait' | 'landscape')}>{settings.allowed_orientations.map(item => <option key={item} value={item}>{item === 'portrait' ? 'Vertical' : 'Horizontal'}</option>)}</select></div>
    </div>
    <div className="report-designer-toggles">
      <label className="report-check"><input type="checkbox" checked={showGender} onChange={event => setShowGender(event.target.checked)} /> Mostrar datos por género</label>
      <label className="report-check"><input type="checkbox" checked={showJustifications} onChange={event => setShowJustifications(event.target.checked)} /> Mostrar estado de justificaciones</label>
    </div>

    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="report-designer-layout">
        <aside className="report-palette" aria-label="Elementos disponibles">
          <h4>Elementos</h4>
          <p>Arrastra al lienzo o pulsa para añadir.</p>
          {settings.allowed_blocks.map(type => <PaletteItem key={type} type={type} exists={existingTypes.has(type)} onAdd={() => addElement(type)} />)}
        </aside>
        <div ref={setCanvasRef} className={`report-canvas${isOver ? ' is-over' : ''}`} aria-label="Lienzo de la plantilla">
          <div className={`report-page is-${orientation}`} style={{ borderTopColor: settings.accent_color }}>
            <div className="report-page-title">
              {settings.logo_url && existingTypes.has('logo') && <img src={settings.logo_url} alt="Logotipo institucional" />}
              <span>{settings.institution_name}</span>
              <h4>{title || 'Título del reporte'}</h4>
            </div>
            <SortableContext items={elements.map(item => item.id)} strategy={verticalListSortingStrategy}>
              <ul className="report-canvas-list">
                {elements.map(element => <SortableBlock
                  key={element.id}
                  element={element}
                  selected={selectedId === element.id}
                  required={settings.required_blocks.includes(element.type)}
                  onSelect={() => setSelectedId(element.id)}
                  onMove={direction => moveElement(element.id, direction)}
                  onDuplicate={() => duplicateElement(element)}
                  onRemove={() => removeElement(element)}
                />)}
              </ul>
            </SortableContext>
            {elements.length === 0 && <p className="report-canvas-empty">Arrastra elementos aquí para comenzar.</p>}
          </div>
        </div>
        <aside className="report-properties" aria-label="Propiedades del elemento">
          <h4>Propiedades</h4>
          {!selected && <p>Selecciona un bloque del lienzo.</p>}
          {selected && <>
            <p className="report-property-title">{LABELS[selected.type]}</p>
            {selected.type === 'text' && <>
              <div className="field"><label htmlFor="report-text-content">Texto</label><textarea id="report-text-content" rows={4} value={selected.content ?? ''} onChange={event => updateSelected({ content: event.target.value })} maxLength={2000} /></div>
              <div className="field"><label htmlFor="report-text-size">Tamaño</label><input id="report-text-size" type="number" min={8} max={24} value={selected.size ?? 10} onChange={event => updateSelected({ size: Number(event.target.value) })} /></div>
              <div className="field"><label htmlFor="report-text-align">Alineación</label><select id="report-text-align" value={selected.align ?? 'left'} onChange={event => updateSelected({ align: event.target.value as ReportElement['align'] })}><option value="left">Izquierda</option><option value="center">Centro</option><option value="right">Derecha</option></select></div>
            </>}
            {selected.type === 'spacer' && <div className="field"><label htmlFor="report-spacer-height">Altura (mm)</label><input id="report-spacer-height" type="number" min={4} max={60} value={selected.height ?? 10} onChange={event => updateSelected({ height: Number(event.target.value) })} /></div>}
            {selected.type === 'divider' && <div className="field"><label htmlFor="report-divider-style">Estilo</label><select id="report-divider-style" value={selected.style ?? 'solid'} onChange={event => updateSelected({ style: event.target.value as ReportElement['style'] })}><option value="solid">Sólido</option><option value="dashed">Discontinuo</option><option value="dotted">Punteado</option></select></div>}
            {['header', 'logo', 'summary', 'roster', 'details', 'signatures', 'footer', 'page_break'].includes(selected.type) && <p className="report-canvas-hint">Este bloque usa el contenido automático del reporte. Puedes moverlo o eliminarlo si no es obligatorio.</p>}
            {settings.required_blocks.includes(selected.type) && <p className="report-required">Bloque obligatorio por Dirección.</p>}
            <div className="report-config-actions">
              <Button variant="outline" onClick={() => moveElement(selected.id, -1)}><ArrowUp aria-hidden="true" />Subir</Button>
              <Button variant="outline" onClick={() => moveElement(selected.id, 1)}><ArrowDown aria-hidden="true" />Bajar</Button>
              {REPEATABLE.includes(selected.type) && <Button variant="outline" onClick={() => duplicateElement(selected)}><Copy aria-hidden="true" />Duplicar</Button>}
              <Button variant="outline" disabled={settings.required_blocks.includes(selected.type)} onClick={() => removeElement(selected)}><Trash2 aria-hidden="true" />Eliminar</Button>
            </div>
          </>}
        </aside>
      </div>
    </DndContext>

    {error && <Alert variant="danger" className="alert-form">{error}</Alert>}
    <div className="report-config-actions">
      <Button onClick={() => void save()} disabled={saving}>{saving ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}{saving ? 'Guardando…' : 'Guardar plantilla'}</Button>
      <Button variant="outline" onClick={onClose} disabled={saving}>Cancelar</Button>
    </div>
  </section>
}
