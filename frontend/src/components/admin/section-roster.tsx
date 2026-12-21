import { useCallback, useRef, useState, type FormEvent } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import type { Assignment, Enrollment, Section } from '@/types'
import { AdminError, AdminLoading, AdminPage, describeError, loadResource, useLoader } from './shared'
import { RosterOrderEditor } from './roster-order-editor'

type RosterPage = { count: number; results: Enrollment[]; next: string | null }
type ImportResult = { students_created: number; enrolled: number; already_enrolled: number }

export function SectionRoster({ section, canImport, canManageOrder = false, onBack, backLabel = 'Volver a secciones' }: {
  section: Section
  canImport: boolean
  canManageOrder?: boolean
  onBack: () => void
  backLabel?: string
}) {
  const [page, setPage] = useState(1)
  const load = useCallback(
    () => api.get<RosterPage>(`enrollments/?section=${section.id}&status=active&page=${page}`),
    [section.id, page],
  )
  const { state, reload } = useLoader(load)
  const loadSubjects = useCallback(
    () => loadResource<Assignment>(`assignments/?section=${section.id}`).then(page => page.results),
    [section.id],
  )
  const { state: subjectsState, reload: reloadSubjects } = useLoader(loadSubjects)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [editingOrder, setEditingOrder] = useState(false)
  const [orderSaved, setOrderSaved] = useState(false)
  const uploading = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file || uploading.current) return
    const form = event.currentTarget
    const payload = new FormData()
    payload.append('file', file)
    uploading.current = true
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      setResult(await api.upload<ImportResult>(`sections/${section.id}/import-enrollments/`, payload))
      form.reset()
      setFile(null)
      setPage(1)
      reload()
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      uploading.current = false
      setBusy(false)
    }
  }

  return <AdminPage
    kicker="Administración académica"
    title={`Nómina de ${section.grade} ${section.name}`}
    description={`Matrículas activas · ${section.academic_year_name}`}
  >
    <div className="kanban-controls">
      <Button variant="outline" onClick={onBack} disabled={busy || editingOrder}>{backLabel}</Button>
      {canManageOrder && !editingOrder && <Button variant="outline" disabled={busy}
        onClick={() => { setEditingOrder(true); setOrderSaved(false); setFile(null) }}>Configurar orden</Button>}
    </div>
    {editingOrder && <RosterOrderEditor sectionId={section.id}
      onClose={() => setEditingOrder(false)}
      onSaved={() => { setEditingOrder(false); setOrderSaved(true); setPage(1); reload() }} />}
    {orderSaved && <Alert variant="success">Orden guardado.</Alert>}
    {canImport && !editingOrder && <form className="resource-panel" onSubmit={event => void submit(event)}>
      <div className="field">
        <label htmlFor="section-enrollments-csv">Archivo CSV</label>
        <input id="section-enrollments-csv" type="file" accept=".csv,text/csv"
          aria-describedby="section-enrollments-csv-help" disabled={busy}
          onChange={event => setFile(event.currentTarget.files?.[0] ?? null)} />
        <p id="section-enrollments-csv-help">
          Encabezado: <code className="break-all">nie,first_name,last_name,gender</code>.
          Para un NIE nuevo, indica nombres, apellidos y sexo (M o F).
        </p>
      </div>
      <Button type="submit" disabled={!file || busy}>{busy ? 'Importando…' : 'Importar CSV'}</Button>
      {error && <Alert variant="danger" className="alert-spaced">{error}</Alert>}
      {result && <Alert variant="success" className="alert-spaced">
        {result.enrolled} matrículas creadas · {result.students_created} estudiantes dados de alta · {result.already_enrolled} ya matriculados.
      </Alert>}
    </form>}
    {subjectsState.kind === 'loading' && <AdminLoading message="Cargando materias…" />}
    {subjectsState.kind === 'error' && <AdminError message={subjectsState.message} onRetry={reloadSubjects} />}
    {subjectsState.kind === 'ready' && <section className="resource-panel" aria-label="Materias de la sección">
      <h3>Materias de la sección ({subjectsState.data.length})</h3>
      {subjectsState.data.length === 0
        ? <p>Esta sección no tiene materias asignadas.</p>
        : <ul className="record-list">{subjectsState.data.map(item => <li className="record" key={item.id}>
          <div className="record-main"><strong>{item.subject_name}</strong>
            <span>{item.subject_kind === 'modular' ? 'Modular' : 'Regular'} · {item.teacher_name}</span></div>
        </li>)}</ul>}
    </section>}
    {state.kind === 'loading' && <AdminLoading message="Cargando nómina…" />}
    {state.kind === 'error' && <AdminError message={state.message} onRetry={reload} />}
    {state.kind === 'ready' && <section className="resource-panel" aria-label="Estudiantes matriculados">
      <h3>Estudiantes matriculados ({state.data.count})</h3>
      {state.data.results.length === 0
        ? <p>No hay estudiantes matriculados en esta sección.</p>
        : <ul className="record-list">{state.data.results.map(item => <li className="record" key={item.id}>
          <div className="record-main"><strong>{item.student_name}</strong><span>NIE: {item.student_nie}</span></div>
        </li>)}</ul>}
      {(page > 1 || state.data.next) && <div className="kanban-controls">
        <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</Button>
        <span>Página {page}</span>
        <Button variant="outline" disabled={!state.data.next} onClick={() => setPage(page + 1)}>Siguiente</Button>
      </div>}
    </section>}
  </AdminPage>
}
