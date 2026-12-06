import type { ReportElementType, ReportKind } from '@/types'

export const DOCUMENT_FIELDS = [
  ['institution', 'Nombre del centro', 'header'],
  ['section', 'Sección', 'header'],
  ['school_year', 'Año lectivo', 'header'],
  ['subject', 'Materia', 'header', 'notes'],
  ['issued_on', 'Fecha de emisión', 'header'],
  ['student', 'Nombre del estudiante', 'header', 'individual'],
  ['student_nie', 'NIE del estudiante', 'header', 'individual'],
  ['attendance_rate', 'Porcentaje de asistencia', 'summary', 'attendance'],
  ['passing_grade', 'Nota mínima de aprobación', 'summary', 'notes'],
  ['grades', 'Tabla de calificaciones', 'roster', 'notes'],
  ['attendance', 'Tabla de asistencia', 'roster', 'attendance'],
  ['logo', 'Logotipo institucional', 'logo'],
  ['signature', 'Firma y sello', 'signatures'],
  ['footer', 'Pie institucional', 'footer'],
  ['divider', 'Línea divisoria', 'divider'],
  ['space', 'Espacio', 'spacer'],
  ['page_break', 'Salto de página', 'page_break'],
] as const

export type DocumentField = (typeof DOCUMENT_FIELDS)[number][0]
export type Mark = 'bold' | 'italic' | 'underline'
export type TextStyle = 'body' | 'title' | 'heading' | 'small'
export type Run = ({ text: string } | { field: DocumentField }) & { marks?: Mark[] }
export type Paragraph = {
  type: 'paragraph'; style?: TextStyle; align?: 'left' | 'center' | 'right'; runs: Run[]
}
export type TemplateDocument = {
  version: 1; content: (Paragraph | { type: 'field'; field: DocumentField })[]
}
export type ResolvedDocument = (Paragraph | { type: 'table'; headers: string[]; rows: (string | number | null)[][] }
  | { type: 'logo' | 'signature' | 'page_break' | 'divider' | 'space' })[]

export const BLOCK_FIELDS = new Set<DocumentField>(['grades', 'attendance', 'logo', 'signature', 'page_break', 'divider', 'space', 'footer'])
const fieldLabels = new Map<DocumentField, string>(DOCUMENT_FIELDS.map(([id, name]) => [id, name]))

export type LegacyBlock = ReportElementType | {
  type: ReportElementType
  content?: string
  align?: 'left' | 'center' | 'right'
}

export function documentFromBlocks(
  config: { blocks?: LegacyBlock[] } | undefined,
  kind: ReportKind,
): TemplateDocument {
  const content: TemplateDocument['content'] = []
  const seen = new Set<ReportElementType>()
  const blocks = config?.blocks ?? []
  for (const entry of blocks) {
    const block = typeof entry === 'string' ? entry : entry.type
    if (seen.has(block)) continue
    seen.add(block)
    if (block === 'header') {
      content.push({ type: 'paragraph', style: 'title', runs: [{ field: 'institution' }] })
      content.push({ type: 'paragraph', runs: [
        { field: 'section' }, { text: ' · ' }, { field: 'school_year' },
      ] })
      if (kind.endsWith('individual')) content.push({
        type: 'paragraph', runs: [{ field: 'student' }, { text: ' · NIE ' }, { field: 'student_nie' }],
      })
    } else if (block === 'logo' || block === 'signatures' || block === 'page_break') {
      content.push({ type: 'field', field: block === 'signatures' ? 'signature' : block })
    } else if (block === 'footer') {
      content.push({ type: 'field', field: 'footer' })
    } else if (block === 'divider') {
      content.push({ type: 'field', field: 'divider' })
    } else if (block === 'spacer') {
      content.push({ type: 'field', field: 'space' })
    } else if (block === 'summary') {
      content.push({ type: 'field', field: kind.startsWith('attendance') ? 'attendance_rate' : 'passing_grade' })
    } else if (block === 'roster') {
      content.push({ type: 'field', field: kind.startsWith('attendance') ? 'attendance' : 'grades' })
    } else if (block === 'details' && kind === 'attendance_individual' && !seen.has('roster')) {
      content.push({ type: 'field', field: 'attendance' })
    } else if (block === 'text' && typeof entry !== 'string' && entry.content?.trim()) {
      content.push({
        type: 'paragraph',
        align: entry.align ?? 'left',
        runs: [{ text: entry.content }],
      })
    }
  }
  return content.length ? { version: 1, content } : { version: 1, content: [] }
}

export function availableFields(kind: ReportKind, allowed: ReportElementType[]) {
  return DOCUMENT_FIELDS.filter(([, , block, scope]) => allowed.includes(block) && (
    !scope || (scope === 'individual' ? kind.endsWith(scope) : kind.startsWith(scope))
  ))
}

export function fieldLabel(field: DocumentField) {
  return fieldLabels.get(field) ?? ''
}

export function fieldElement(field: DocumentField) {
  const token = document.createElement('span')
  token.dataset.reportField = field
  token.setAttribute('contenteditable', 'false')
  token.className = 'document-field-token'
  token.textContent = fieldLabel(field)
  return token
}

const FORMAT_TAGS = { body: 'p', title: 'h1', heading: 'h2', small: 'h3' }
const MARK_TAGS = { bold: 'strong', italic: 'em', underline: 'u' }

export function writeDocument(sheet: HTMLElement, value?: TemplateDocument) {
  const nodes = value?.content ?? []
  sheet.replaceChildren(...nodes.map(node => {
    const block = document.createElement(node.type === 'paragraph' ? FORMAT_TAGS[node.style ?? 'body'] : 'p')
    if (node.type === 'field') block.append(fieldElement(node.field))
    else {
      block.style.textAlign = node.align ?? 'left'
      for (const run of node.runs) {
        let item: Node = 'text' in run ? document.createTextNode(run.text) : fieldElement(run.field)
        for (const mark of run.marks ?? []) {
          const wrapper = document.createElement(MARK_TAGS[mark])
          wrapper.append(item)
          item = wrapper
        }
        block.append(item)
      }
    }
    if (!block.childNodes.length) block.append(document.createElement('br'))
    return block
  }))
}

function parseRuns(node: Node, marks: Mark[] = []): Run[] {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = (node.textContent ?? '').replace(/\u200b/g, '')
    return text ? [{ text, marks }] : []
  }
  if (!(node instanceof HTMLElement)) return []
  const field = node.dataset.reportField as DocumentField
  if (fieldLabels.has(field)) return [{ field, marks }]
  if (node.tagName === 'BR') return [{ text: '\n', marks }]
  const next = new Set(marks)
  if (['B', 'STRONG'].includes(node.tagName) || ['bold', '700'].includes(node.style.fontWeight)) next.add('bold')
  if (['I', 'EM'].includes(node.tagName) || node.style.fontStyle === 'italic') next.add('italic')
  if (node.tagName === 'U' || node.style.textDecoration.includes('underline')) next.add('underline')
  return Array.from(node.childNodes).flatMap(child => parseRuns(child, [...next]))
}

export function readDocument(sheet: HTMLElement): TemplateDocument {
  const content: TemplateDocument['content'] = []
  function append(nodes: Node[], style: TextStyle, align: NonNullable<Paragraph['align']>) {
    let runs: Run[] = []
    const flush = () => {
      if (runs.length) content.push({ type: 'paragraph', style, align, runs })
      runs = []
    }
    for (const run of nodes.flatMap(node => parseRuns(node))) {
      if ('field' in run && BLOCK_FIELDS.has(run.field)) {
        flush()
        content.push({ type: 'field', field: run.field })
      } else runs.push(run)
    }
    flush()
  }
  const isBlock = (node: Node): node is HTMLElement =>
    node instanceof HTMLElement && /^(DIV|P|H[1-3])$/.test(node.tagName)
  function scan(root: HTMLElement, inherited: NonNullable<Paragraph['align']> = 'left') {
    let pending: Node[] = []
    const alignment = root.style.textAlign
    const align = alignment === 'center' || alignment === 'right' || alignment === 'left' ? alignment : inherited
    const style = root.tagName === 'H1' ? 'title' : root.tagName === 'H2' ? 'heading' : root.tagName === 'H3' ? 'small' : 'body'
    for (const node of root.childNodes) {
      if (isBlock(node)) {
        append(pending, style, align)
        pending = []
        scan(node, align)
      } else pending.push(node)
    }
    append(pending, style, align)
  }
  scan(sheet)
  return { version: 1, content }
}

const SAMPLE_VALUES: Record<string, string> = {
  institution: 'Colegio Demo',
  section: '1° A',
  school_year: '2026',
  subject: 'Matemática',
  issued_on: new Date().toLocaleDateString('es-SV'),
  student: 'Ana Martínez',
  student_nie: '900000001',
  attendance_rate: '95%',
  passing_grade: '6.00',
  footer: 'Generado por Colegio Demo.',
}

function sampleTable(field: 'grades' | 'attendance', kind: ReportKind) {
  if (field === 'grades') {
    if (kind === 'notes_individual') {
      return {
        headers: ['Período', 'Subtotal', 'Recuperación', 'Total', 'Pendiente'],
        rows: [
          ['Trimestre 1', '8.70', '—', '8.70', 'No'],
          ['Trimestre 2', '7.40', '—', '7.40', 'No'],
        ],
      }
    }
    return {
      headers: ['NIE', 'Estudiante', 'Trimestre 1', 'Trimestre 2', 'Final', 'Estado'],
      rows: [
        ['900000001', 'Ana Martínez', '8.70', '7.40', '8.05', 'Aprobado'],
        ['900000002', 'Luis Ramírez', '6.00', '5.20', 'Pendiente', 'Pendiente'],
        ['900000003', 'Camila Torres', '9.10', '8.80', '8.95', 'Aprobado'],
      ],
    }
  }
  if (kind === 'attendance_individual') {
    return {
      headers: ['Fecha', 'Turno', 'Estado', 'Justificación'],
      rows: [
        ['01/10/2026', 'Mañana', 'Presente', '—'],
        ['02/10/2026', 'Mañana', 'Permiso', 'Validado'],
      ],
    }
  }
  return {
    headers: ['NIE', 'Estudiante', 'Presente', 'Ausente', 'Permiso', 'Escape', 'Asistencia'],
    rows: [
      ['900000001', 'Ana Martínez', '18', '1', '1', '0', '94%'],
      ['900000002', 'Luis Ramírez', '16', '3', '1', '0', '84%'],
      ['900000003', 'Camila Torres', '20', '0', '0', '0', '100%'],
    ],
  }
}

export function previewDocument(document: TemplateDocument, kind: ReportKind, institution?: string): ResolvedDocument {
  const values: Record<string, string> = { ...SAMPLE_VALUES, ...(institution ? { institution } : {}) }
  return document.content.map(node => {
    if (node.type === 'field') {
      if (node.field === 'grades' || node.field === 'attendance') {
        return { type: 'table', ...sampleTable(node.field, kind) }
      }
      if (node.field === 'logo' || node.field === 'signature' || node.field === 'page_break'
        || node.field === 'divider' || node.field === 'space') return { type: node.field }
      return { type: 'paragraph', runs: [{ text: values[node.field] ?? '—' }] }
    }
    return {
      ...node,
      runs: node.runs.map(run => 'text' in run
        ? run
        : { text: SAMPLE_VALUES[run.field] ?? '—', marks: run.marks }),
    }
  })
}
