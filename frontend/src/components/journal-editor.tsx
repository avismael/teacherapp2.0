import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { BookOpen, CalendarDays, ChevronDown, Cloud, Lightbulb, LoaderCircle, Lock, Pencil, Save, X } from 'lucide-react'
import { FormDialog } from '@/components/ui/form-dialog'
import { SearchCombobox, type ComboboxOption } from '@/components/ui/search-combobox'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { api, ApiError } from '@/lib/api'
import type { Assignment, Enrollment, JournalEntry, Paginated } from '@/types'
import { assignmentLabel, EntryText, message } from './journal-shared'

type Plan = { id: number; subject: number; academic_year: number; grade: string }
type Node = { id: number; title: string; effective_archived: boolean; archived: boolean }
export type JournalMode = 'anecdotal' | 'reflection'
export function JournalEditor({ mode, entry, assignments, onClose, onSaved, onDirtyChange }: {
  mode: JournalMode; entry: JournalEntry | null; assignments: Assignment[]; onClose: () => void
  onSaved: () => void; onDirtyChange?: (dirty: boolean) => void
}) {
  const initial = useRef({ entry_type: entry?.entry_type ?? (mode === 'anecdotal' ? 'anecdotal' : 'diary'), assignment: entry ? String(entry.assignment) : '',
    student: entry?.student ? String(entry.student) : '', content_node: entry?.content_node ? String(entry.content_node) : '',
    entry_date: entry?.entry_date ?? new Date().toLocaleDateString('en-CA'), content: entry?.content ?? '',
    measure: entry?.measure ?? '', follow_up: entry?.follow_up ?? '' })
  const [draft, setDraft] = useState(initial.current)
  const [studentOption, setStudentOption] = useState<ComboboxOption | null>(null)
  const [nodes, setNodes] = useState<Node[]>([])
  const [nodeStatus, setNodeStatus] = useState('')
  const [nodeAttempt, setNodeAttempt] = useState(0)
  const [error, setError] = useState('')
  const [fields, setFields] = useState<Record<string, string[]>>({})
  const [busy, setBusy] = useState(false)
  const [conflict, setConflict] = useState(false)
  const [currentEntry, setCurrentEntry] = useState<JournalEntry | null>(null)
  const [currentError, setCurrentError] = useState('')
  const [currentLoading, setCurrentLoading] = useState(false)
  const lock = useRef(false)
  const [guideOpen, setGuideOpen] = useState(true)
  const errorRef = useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial.current)
  const assignment = assignments.find(row => String(row.id) === draft.assignment)
  const isAnecdotal = mode === 'anecdotal'
  useEffect(() => {
    onDirtyChange?.(dirty)
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    if (dirty) window.addEventListener('beforeunload', warn)
    return () => { onDirtyChange?.(false); window.removeEventListener('beforeunload', warn) }
  }, [dirty, onDirtyChange])
  useEffect(() => { if (error) errorRef.current?.focus() }, [error, fields])
  useEffect(() => {
    let active = true
    setNodes([])
    if (entry || !assignment || isAnecdotal) { setNodeStatus(''); return }
    setNodeStatus('Cargando contenidos opcionales…')
    api.get<Plan[]>('content-plans/').then(async plans => {
      const plan = plans.find(p => p.subject === assignment.subject && p.academic_year === assignment.academic_year && p.grade === assignment.grade)
      const detail = plan ? await api.get<{ nodes: Node[] }>(`content-plans/${plan.id}/`) : null
      if (active) { setNodes(detail?.nodes.filter(n => !n.effective_archived && !n.archived) ?? []); setNodeStatus(detail ? '' : 'Sin programa compatible. Puedes guardar sin contenido relacionado.') }
    }).catch(() => { if (active) setNodeStatus('No se pudieron cargar los contenidos opcionales. Puedes guardar sin vincularlos o reintentar.') })
    return () => { active = false }
  }, [assignment, entry, isAnecdotal, nodeAttempt])
  const loadStudents = useCallback(async (search: string) => {
    if (!assignment) return []
    const params = new URLSearchParams({ section: String(assignment.section), status: 'active', search, page_size: '20' })
    const page = await api.get<Paginated<Enrollment>>(`enrollments/?${params}`)
    return page.results.map(row => ({ value: String(row.student), label: row.student_name, detail: row.student_nie }))
  }, [assignment])
  function set(key: keyof typeof draft, value: string) { setDraft(old => ({ ...old, [key]: value })) }
  async function save(event: FormEvent) {
    event.preventDefault()
    if (lock.current) return
    const invalid: Record<string, string[]> = {}
    if (!draft.assignment) invalid.assignment = ['Selecciona una asignación.']
    if (isAnecdotal && !draft.student) invalid.student = ['Selecciona un estudiante.']
    if (!draft.entry_date) invalid.entry_date = ['Indica la fecha.']
    if (!draft.content.trim()) invalid.content = ['Escribe el contenido de la entrada.']
    setFields(invalid)
    if (Object.keys(invalid).length) { setError('Revisa los campos marcados.'); return }
    lock.current = true; setBusy(true); setError('')
    const editable = { entry_date: draft.entry_date, content: draft.content, measure: draft.measure, follow_up: draft.follow_up }
    try {
      if (entry) await api.patch(`journal-entries/${entry.id}/`, { ...editable, version: entry.version })
      else await api.post('journal-entries/', { ...editable, entry_type: draft.entry_type, assignment: Number(draft.assignment),
        student: isAnecdotal ? Number(draft.student) : null, content_node: isAnecdotal ? null : draft.content_node ? Number(draft.content_node) : null })
      onDirtyChange?.(false); onSaved()
    } catch (cause) {
      setFields(cause instanceof ApiError ? cause.fields ?? {} : {})
      setConflict(cause instanceof ApiError && cause.status === 409)
      setError(cause instanceof ApiError && cause.status === 409
        ? 'Esta entrada cambió en otra sesión. Conservamos tu borrador; consulta el historial y la versión actual antes de volver a editar. No se sobrescribió ningún cambio.' : message(cause))
    } finally { lock.current = false; setBusy(false) }
  }
  async function readCurrent() {
    if (!entry || currentLoading) return
    setCurrentLoading(true); setCurrentError('')
    try { setCurrentEntry(await api.get<JournalEntry>(`journal-entries/${entry.id}/`)) }
    catch (cause) { setCurrentError(message(cause)) }
    finally { setCurrentLoading(false) }
  }
  const fieldError = (key: string) => fields[key] && <p id={`journal-${key}-error`} className="text-destructive" role="alert">{fields[key].join(' ')}</p>
  const title = entry ? (isAnecdotal ? 'Editar anecdótico' : 'Editar reflexión') : (isAnecdotal ? 'Nuevo anecdótico' : 'Nueva reflexión')
  const wordCount = draft.content.trim() ? draft.content.trim().split(/\s+/).length : 0
  const contentId = 'journal-content'
  const contentPlaceholder = isAnecdotal ? 'Describe lo observado...' : 'Escribe aquí tu reflexión...'
  const footer = <>
    <p className="journal-editor-status" role="status">
      <Cloud aria-hidden="true" size={18} />
      <span>{busy ? 'Guardando…' : dirty ? 'Cambios sin guardar' : 'Sin cambios pendientes'}</span>
    </p>
    <div className="journal-editor-actions">
      <Button type="button" variant="outline" disabled={busy} onClick={() => { if (!dirty || window.confirm('Hay cambios sin guardar. ¿Quieres descartarlos?')) onClose() }}>Cancelar</Button>
      <Button type="submit" disabled={busy}>
        {busy ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <Save aria-hidden="true" />}
        {busy ? 'Guardando…' : 'Guardar entrada'}
      </Button>
    </div>
  </>
  return <FormDialog
    className="journal-editor-dialog"
    title={title}
    dirty={dirty}
    busy={busy}
    onClose={onClose}
    onSubmit={save}
    header={({ titleId, requestClose }) => (
      <header className="form-dialog-header journal-editor-head">
        <span className="journal-editor-art" aria-hidden="true">
          <BookOpen size={46} />
          <Pencil size={20} className="journal-editor-art-pencil" />
        </span>
        <div className="journal-editor-heading">
          <h3 id={titleId}>{title}</h3>
          <p className="journal-editor-privacy"><Lock aria-hidden="true" size={15} /> Solo tú puedes ver esta entrada.</p>
          {entry && <p className="journal-editor-version">Versión {entry.version} · al guardar se agrega una revisión nueva y se conservan las anteriores.</p>}
        </div>
        <Button type="button" variant="ghost" className="journal-editor-close" aria-label="Cerrar" disabled={busy} onClick={requestClose}>
          <X aria-hidden="true" />
        </Button>
      </header>
    )}
    footer={footer}
  >
    <div className="journal-editor">
    {error && <div ref={errorRef} tabIndex={-1}><Alert variant="danger" title="No se pudo guardar">{error}<ul>{Object.entries(fields).map(([key, values]) => <li key={key}><a href={`#journal-${key}`} onClick={event => {
      const target = document.getElementById(`journal-${key}`)
      if (target) { event.preventDefault(); (target.querySelector<HTMLElement>('input:not(:disabled), button:not(:disabled)') ?? target).focus() }
    }}>{values.join(' ')}</a></li>)}</ul></Alert></div>}
    {conflict && <div><Button type="button" variant="outline" disabled={currentLoading || busy} onClick={readCurrent}>{currentLoading ? 'Consultando versión…' : 'Consultar versión actual sin cambiar el borrador'}</Button>
      {currentError && <Alert variant="danger" title="No se pudo consultar la versión actual">{currentError}</Alert>}
      {currentEntry && <div className="journal-entry"><h4>Versión guardada {currentEntry.version} · {currentEntry.entry_date}</h4><EntryText entry={currentEntry} /><p>Tu borrador sigue intacto. Revisa las diferencias antes de cerrar y volver a editar; no se ha actualizado ni sobrescrito automáticamente.</p></div>}
    </div>}
    {entry && <Alert variant="info" title="Contexto original">{entry.subject_name} · {entry.section_name} · {entry.academic_year_name}. {entry.student_name} {entry.content_node_title} El tipo, la asignación, el estudiante y el contenido relacionado no se pueden cambiar.</Alert>}

    <div className="journal-editor-row">
      {!entry && <div id="journal-assignment" className="journal-editor-field" role="group" aria-label="Validación de asignación" tabIndex={-1} aria-invalid={!!fields.assignment} aria-describedby={fields.assignment ? 'journal-assignment-error' : undefined}>
        <SearchCombobox id="journal-assignment-input" label="Asignatura y sección" required value={draft.assignment} disabled={busy} invalid={!!fields.assignment} describedBy={fields.assignment ? 'journal-assignment-error' : undefined}
          options={assignments.map(row => ({ value: String(row.id), label: assignmentLabel(row) }))}
          onChange={value => { setDraft(old => ({ ...old, assignment: value, student: '', content_node: '' })); setStudentOption(null) }} />{fieldError('assignment')}</div>}
      <div className="journal-editor-field journal-date-field">
        <label htmlFor="journal-entry_date">Fecha de la entrada</label>
        <div className="journal-input-icon">
          <CalendarDays aria-hidden="true" size={18} />
          <input id="journal-entry_date" type="date" value={draft.entry_date} disabled={busy} aria-invalid={!!fields.entry_date} aria-describedby={fields.entry_date ? 'journal-entry_date-error' : undefined} onChange={e => set('entry_date', e.target.value)} />
        </div>
        {fieldError('entry_date')}
      </div>
    </div>

    {!entry && isAnecdotal && <div id="journal-student" className="journal-editor-field" role="group" aria-label="Validación de estudiante" tabIndex={-1} aria-invalid={!!fields.student} aria-describedby={fields.student ? 'journal-student-error' : undefined}>
      <SearchCombobox key={`${draft.assignment}-${draft.entry_type}`} id="journal-student-input" label="Estudiante" required value={draft.student} selectedOption={studentOption} loadOptions={loadStudents} disabled={busy || !assignment} invalid={!!fields.student} describedBy={fields.student ? 'journal-student-error' : undefined}
        hint="Busca por nombre o NIE entre las matrículas activas de la sección." onChange={(value, option) => { set('student', value); setStudentOption(option) }} />{fieldError('student')}
    </div>}

    {!entry && !isAnecdotal && <div className="journal-editor-field">
      <SearchCombobox id="journal-content_node" label="Contenido relacionado (opcional)" placeholder="Buscar un contenido de esta asignatura" value={draft.content_node} options={nodes.map(n => ({ value: String(n.id), label: n.title }))} disabled={busy || !nodes.length} onChange={value => set('content_node', value)} />{fieldError('content_node')}
      {nodeStatus && <p role="status">{nodeStatus}</p>}{nodeStatus.startsWith('No se') && <Button type="button" variant="outline" onClick={() => setNodeAttempt(n => n + 1)}>Reintentar contenidos</Button>}
    </div>}

    <div className="journal-editor-field journal-reflection-field">
      <div className="journal-reflection-head">
        <h4 id="journal-reflection-title">{isAnecdotal ? 'Mi registro anecdótico' : 'Mi reflexión'}</h4>
        <button type="button" className="journal-guide-toggle" aria-expanded={guideOpen} aria-controls="journal-guide" onClick={() => setGuideOpen(value => !value)}>
          <Lightbulb aria-hidden="true" size={18} />Preguntas guía<ChevronDown aria-hidden="true" size={18} />
        </button>
      </div>
      {guideOpen && <div id="journal-guide" className="journal-guide-box">
        <ul>
          {(isAnecdotal
            ? ['¿Qué situación observaste y en qué contexto?', '¿Qué medida aplicarás y cómo harás el seguimiento?']
            : ['¿Qué funcionó bien en la clase de hoy?', '¿Qué cambiaría en la próxima sesión?']
          ).map(question => <li key={question}>{question}</li>)}
        </ul>
      </div>}
      <label className="sr-only" htmlFor={contentId}>Contenido</label>
      <div className="journal-textarea-wrap">
        <textarea ref={undefined} id={contentId} value={draft.content} rows={7} maxLength={10000} disabled={busy} placeholder={contentPlaceholder} aria-invalid={!!fields.content} aria-describedby={fields.content ? 'journal-content-error' : undefined} onChange={e => set('content', e.target.value)} />
        <span className="journal-wordcount" aria-live="polite">{wordCount} {wordCount === 1 ? 'palabra' : 'palabras'}</span>
      </div>
      {fieldError('content')}
    </div>

    {isAnecdotal && (['measure', 'follow_up'] as const).map(key => <div key={key} className="journal-editor-field"><label htmlFor={`journal-${key}`}>{({ measure: 'Medidas o acciones (opcional)', follow_up: 'Seguimiento (opcional)' })[key]}</label><textarea id={`journal-${key}`} value={draft[key]} rows={3} maxLength={10000} disabled={busy} aria-invalid={!!fields[key]} aria-describedby={fields[key] ? `journal-${key}-error` : undefined} onChange={e => set(key, e.target.value)} />{fieldError(key)}</div>)}
    </div>
  </FormDialog>
}
