import { useEffect, useRef, useState } from 'react'
import { BookOpen, CalendarDays, ChevronDown, FilterX, Lock, Pencil, Plus, RefreshCw, Search } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FormDialog } from '@/components/ui/form-dialog'
import { SearchCombobox } from '@/components/ui/search-combobox'
import { api, ApiError } from '@/lib/api'
import type { AcademicYear, Assignment, JournalEntry, JournalIdentity, JournalRevision, Paginated } from '@/types'
import { JournalEditor, type JournalMode } from './journal-editor'
import { allPages, assignmentLabel, EntryText, identityLabel, message, privacyNotice, typeLabel } from './journal-shared'
import './journal-page.css'

const emptyPage: Paginated<JournalEntry> = { count: 0, next: null, previous: null, results: [] }
export function JournalPage({ userId, mode, onDirtyChange }: { userId: number; mode: JournalMode; onDirtyChange?: (dirty: boolean) => void }) {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [years, setYears] = useState<{ id: number; name: string }[]>([])
  const [sourceError, setSourceError] = useState('')
  const [sourceLoading, setSourceLoading] = useState(true)
  const [sourceAttempt, setSourceAttempt] = useState(0)
  const [page, setPage] = useState(emptyPage)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [filters, setFilters] = useState({ assignment: '', academic_year: '', archived: 'false', date_from: '', date_to: '' })
  const [pageNumber, setPageNumber] = useState(1)
  const [editor, setEditor] = useState<{ entry: JournalEntry | null } | null>(null)
  const [history, setHistory] = useState<JournalEntry | null>(null)
  const [exportEntry, setExportEntry] = useState<JournalEntry | null>(null)
  const [deleteEntry, setDeleteEntry] = useState<JournalEntry | null>(null)
  const [busy, setBusy] = useState(false)
  const mutationLock = useRef(false)
  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange])
  useEffect(() => {
    let active = true
    setSourceLoading(true)
    Promise.all([allPages<Assignment>('assignments/'), allPages<AcademicYear>('academic-years/')])
      .then(([rows, yearRows]) => { if (active) { setAssignments(rows.filter(row => row.teacher === userId)); setYears(yearRows); setSourceError('') } })
      .catch(cause => { if (active) setSourceError(message(cause)) })
      .finally(() => { if (active) setSourceLoading(false) })
    return () => { active = false }
  }, [userId, sourceAttempt])
  const params = new URLSearchParams({ page: String(pageNumber), page_size: '20', entry_type: mode === 'anecdotal' ? 'anecdotal' : 'diary' })
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value)
  const query = params.toString()
  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    api.get<Paginated<JournalEntry>>(`journal-entries/?${query}`).then(result => {
      if (!active) return
      setPage(result)
      setYears(current => [...new Map([...current, ...result.results.map(row => ({ id: row.academic_year, name: row.academic_year_name }))].map(row => [row.id, row])).values()])
    }).catch(cause => {
      if (!active) return
      if (cause instanceof ApiError && cause.status === 404 && pageNumber > 1) { setPageNumber(1); return }
      setError(message(cause))
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [query, attempt])
  function filter(key: keyof typeof filters, value: string) { setFilters(old => ({ ...old, [key]: value })); setPageNumber(1) }
  const heading = mode === 'anecdotal' ? 'Anecdótico' : 'Diario reflexivo'
  const newLabel = mode === 'anecdotal' ? 'Nuevo anecdótico' : 'Nueva reflexión'
  const emptyText = mode === 'anecdotal' ? 'No hay registros anecdóticos con estos filtros.' : 'No hay reflexiones con estos filtros.'
  async function archive(entry: JournalEntry) {
    if (mutationLock.current) return
    mutationLock.current = true; setBusy(true); setError(''); setNotice('')
    try {
      await api.post(`journal-entries/${entry.id}/${entry.archived ? 'restore' : 'archive'}/`, { version: entry.version })
      setNotice(entry.archived ? 'Entrada restaurada.' : 'Entrada archivada. Puedes restaurarla desde el filtro de archivadas.'); setPageNumber(1); setAttempt(n => n + 1)
    } catch (cause) { setError(message(cause)) }
    finally { mutationLock.current = false; setBusy(false) }
  }
  async function remove(entry: JournalEntry) {
    if (mutationLock.current) return
    mutationLock.current = true; setBusy(true); setError(''); setNotice('')
    try {
      await api.delete(`journal-entries/${entry.id}/`)
      setDeleteEntry(null)
      setNotice(mode === 'anecdotal' ? 'Anecdótico borrado definitivamente.' : 'Reflexión borrada definitivamente.')
      setPageNumber(1); setAttempt(n => n + 1)
    } catch (cause) { setError(message(cause)) }
    finally { mutationLock.current = false; setBusy(false) }
  }
  const contextAssignments = [...new Map([...assignments.map(row => ({ id: row.id, label: assignmentLabel(row) })), ...page.results.map(row => ({ id: row.assignment, label: `${row.subject_name} · ${row.section_name} · ${row.academic_year_name}` }))].map(row => [row.id, row])).values()]
  const subtitle = mode === 'anecdotal'
    ? 'Registra situaciones y observaciones relevantes del grupo.'
    : 'Registra lo que funcionó en clase y qué cambiarías la próxima vez.'
  const emptyHint = mode === 'anecdotal'
    ? 'Prueba con otras fechas o escribe un nuevo registro anecdótico.'
    : 'Prueba con otras fechas o escribe una nueva reflexión.'
  const activeFilters = Boolean(filters.assignment || filters.academic_year || filters.date_from || filters.date_to || filters.archived !== 'false')
  function clearFilters() {
    setFilters({ assignment: '', academic_year: '', archived: 'false', date_from: '', date_to: '' })
    setPageNumber(1)
  }
  return <section className="content-section journal-page" aria-labelledby="journal-heading">
    <header className="section-intro journal-head">
      <div>
        <h2 id="journal-heading">{heading}</h2>
        <p className="groups-subtitle">{subtitle}</p>
      </div>
      <Button disabled={sourceLoading || !!sourceError} onClick={() => { setNotice(''); setEditor({ entry: null }) }}>
        <Plus aria-hidden="true" />{newLabel}
      </Button>
    </header>

    <section className="journal-privacy" aria-labelledby="journal-privacy-title">
      <span className="journal-privacy-icon" aria-hidden="true"><Lock size={20} /></span>
      <div className="journal-privacy-text">
        <h3 id="journal-privacy-title">Solo tú puedes ver tus entradas</h3>
        <p>Tu diario, tus registros anecdóticos y su historial son privados.</p>
      </div>
      <details className="journal-info">
        <summary>Más información <ChevronDown aria-hidden="true" size={16} /></summary>
        <p className="journal-info-body">El diario, los registros anecdóticos y su historial son exclusivos del autor. Otras personas, incluida coordinación y Registro académico, no pueden consultarlos en TeacherApp.</p>
      </details>
    </section>

    {notice && <Alert variant="success" title="Guardado">{notice}</Alert>}
    {sourceLoading && <p role="status">Cargando asignaciones y años…</p>}
    {sourceError && <Alert variant="danger" title="No se pudieron cargar las opciones" action={<Button variant="outline" onClick={() => setSourceAttempt(n => n + 1)}>Reintentar opciones</Button>}>{sourceError}</Alert>}

    <section className="dash-card journal-card" aria-labelledby="journal-list-heading">
      <header className="dash-card-head journal-list-head">
        <span className="dashboard-icon"><BookOpen aria-hidden="true" /></span>
        <h3 id="journal-list-heading">{mode === 'anecdotal' ? 'Mis registros' : 'Mis reflexiones'}</h3>
        <span className="journal-count-pill" role="status">{loading ? 'Cargando entradas…' : `${page.count} entradas`}</span>
        <Button variant="outline" className="journal-refresh" disabled={loading} onClick={() => setAttempt(n => n + 1)} aria-label="Actualizar lista">
          <RefreshCw aria-hidden="true" />Actualizar
        </Button>
      </header>

      <div className="journal-filters" aria-label="Filtros del diario">
        <SearchCombobox id="journal-filter-assignment" label="Asignación del diario" value={filters.assignment} options={contextAssignments.map(row => ({ value: String(row.id), label: row.label }))} onChange={value => filter('assignment', value)} />
        <SearchCombobox id="journal-filter-year" label="Año del diario" value={filters.academic_year} options={years.map(row => ({ value: String(row.id), label: row.name }))} onChange={value => filter('academic_year', value)} />
        <div className="journal-field"><label htmlFor="journal-filter-archive">Estado</label><select id="journal-filter-archive" value={filters.archived} onChange={e => filter('archived', e.target.value)}><option value="false">Activas</option><option value="true">Archivadas</option><option value="">Todas</option></select></div>
        <fieldset className="journal-dates">
          <legend>Fechas</legend>
          <div className="journal-dates-inputs">
            <CalendarDays aria-hidden="true" size={16} />
            <label className="sr-only" htmlFor="journal-filter-date_from">Desde</label>
            <input id="journal-filter-date_from" type="date" value={filters.date_from} onChange={e => filter('date_from', e.target.value)} />
            <span aria-hidden="true">—</span>
            <label className="sr-only" htmlFor="journal-filter-date_to">Hasta</label>
            <input id="journal-filter-date_to" type="date" value={filters.date_to} onChange={e => filter('date_to', e.target.value)} />
          </div>
        </fieldset>
      </div>

      {error && <Alert variant="danger" title="No se pudo completar la operación" action={<Button variant="outline" onClick={() => setAttempt(n => n + 1)}>Reintentar lista</Button>}>{error}</Alert>}

      {!loading && !error && !page.results.length && <div className="journal-empty">
        <div className="journal-empty-art" aria-hidden="true">
          <BookOpen size={64} />
          <span className="journal-empty-art-side"><Search size={30} /></span>
          <span className="journal-empty-art-pencil"><Pencil size={26} /></span>
        </div>
        <h3>{emptyText}</h3>
        <p>{emptyHint}</p>
        <Button variant="outline" onClick={clearFilters} disabled={!activeFilters}>
          <FilterX aria-hidden="true" />Limpiar filtros
        </Button>
      </div>}

      {!loading && !error && page.results.length > 0 && <ol className="journal-timeline">{page.results.map(entry => <li key={entry.id}><article className="journal-entry">
        <header><span className={`journal-badge journal-badge-${entry.entry_type}`}>{typeLabel(entry.entry_type)}</span><time dateTime={entry.entry_date}>{entry.entry_date}</time>{entry.archived && <span>Archivada</span>}</header>
        <h3>{entry.subject_name} · {entry.section_name}</h3><p>{entry.academic_year_name}{entry.student_name ? ` · ${entry.student_name}` : ''}</p>{entry.content_node_title && <p>Contenido: {entry.content_node_title}</p>}
        <EntryText entry={entry} /><p className="journal-version">Versión {entry.version}</p>
        <div className="journal-actions"><Button variant="outline" disabled={busy} onClick={() => setEditor({ entry })}>Editar</Button><Button variant="ghost" onClick={() => setHistory(entry)}>Historial</Button><Button variant="ghost" disabled={busy} onClick={() => archive(entry)}>{entry.archived ? 'Restaurar' : 'Archivar'}</Button><Button variant="ghost" onClick={() => setExportEntry(entry)}>Exportar PDF</Button><Button variant="ghost" disabled={busy} onClick={() => setDeleteEntry(entry)}>Borrar</Button></div>
      </article></li>)}</ol>}
    </section>

    <nav className="journal-actions" aria-label="Paginación del diario"><Button variant="outline" disabled={loading || pageNumber === 1} onClick={() => setPageNumber(n => n - 1)}>Anterior</Button><span>Página {pageNumber}</span><Button variant="outline" disabled={loading || !page.next} onClick={() => setPageNumber(n => n + 1)}>Siguiente</Button></nav>
    {editor && <JournalEditor mode={mode} entry={editor.entry} assignments={assignments} onDirtyChange={onDirtyChange} onClose={() => setEditor(null)} onSaved={() => { setEditor(null); setNotice(mode === 'anecdotal' ? 'Anecdótico guardado.' : 'Reflexión guardada.'); setPageNumber(1); setAttempt(n => n + 1) }} />}
    {history && <JournalHistory entry={history} onClose={() => setHistory(null)} />}
    {deleteEntry && <JournalDelete entry={deleteEntry} busy={busy} onCancel={() => setDeleteEntry(null)} onConfirm={() => remove(deleteEntry)} />}
    {exportEntry && <JournalExport entry={exportEntry} onClose={() => setExportEntry(null)} />}
  </section>
}

function JournalHistory({ entry, onClose }: { entry: JournalEntry; onClose: () => void }) {
  const [rows, setRows] = useState<JournalRevision[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    api.get<JournalRevision[]>(`journal-entries/${entry.id}/history/`).then(result => { if (active) setRows(result) })
      .catch(cause => { if (active) setError(message(cause)) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [entry.id, attempt])
  return <FormDialog title="Historial de la entrada" description="Revisiones de solo lectura, exclusivas del autor." onClose={onClose} onSubmit={e => e.preventDefault()} footer={<Button type="button" variant="outline" onClick={onClose}>Cerrar historial</Button>}>
    {loading && <p role="status">Cargando historial…</p>}{error && <Alert variant="danger" title="No se pudo cargar el historial" action={<Button type="button" variant="outline" onClick={() => setAttempt(n => n + 1)}>Reintentar historial</Button>}>{error}</Alert>}
    {rows.map(row => <article className="journal-entry" key={row.id}><h4>Versión {row.version} · {({ created: 'Creación', updated: 'Edición', archived: 'Archivo', restored: 'Restauración' } as Record<string, string>)[row.action] ?? row.action}</h4><p>{row.created_at} · {row.actor_name}</p><p>Fecha de entrada: {row.entry_date}</p><p className="whitespace-pre-wrap break-words">{row.content}</p>{row.measure && <p className="whitespace-pre-wrap break-words">Medidas: {row.measure}</p>}{row.follow_up && <p className="whitespace-pre-wrap break-words">Seguimiento: {row.follow_up}</p>}</article>)}
    {!loading && !error && !rows.length && <p>No hay revisiones disponibles.</p>}
  </FormDialog>
}
function JournalDelete({ entry, busy, onCancel, onConfirm }: { entry: JournalEntry; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  const [ack, setAck] = useState(false)
  return <FormDialog title="Borrar entrada definitivamente" onClose={onCancel} busy={busy} onSubmit={e => { e.preventDefault(); if (ack) onConfirm() }} footer={<><Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Cancelar</Button><Button type="submit" disabled={busy || !ack}>{busy ? 'Borrando…' : 'Borrar definitivamente'}</Button></>}>
    <Alert variant="warning" title="Esta acción no se puede deshacer">Se eliminará la entrada del {typeLabel(entry.entry_type).toLowerCase()} del {entry.entry_date} junto con su historial completo. No hay papelera ni restauración, y el sistema no conservará ninguna constancia de que existió.</Alert>
    <EntryText entry={entry} />
    <label className="journal-ack"><input type="checkbox" checked={ack} disabled={busy} onChange={e => setAck(e.target.checked)} />Entiendo que el contenido y su historial se destruyen de forma definitiva.</label>
  </FormDialog>
}

function JournalExport({ entry, onClose }: { entry: JournalEntry; onClose: () => void }) {
  const [reviewedEntry, setReviewedEntry] = useState(entry)
  const [stale, setStale] = useState(false)
  const [identity, setIdentity] = useState<JournalIdentity>('pseudonymized')
  const [ack, setAck] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)
  async function download() {
    if (lock.current || stale || (identity === 'pseudonymized' && !ack)) return
    lock.current = true; setBusy(true); setError('')
    try { await api.download(`journal-entries/${reviewedEntry.id}/export/?identity=${identity}&version=${reviewedEntry.version}`, 'entrada-docente.pdf') }
    catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) { setStale(true); setAck(false); setError('La entrada cambió desde tu revisión. Actualiza la vista y vuelve a revisar el texto antes de descargar.') }
      else setError(message(cause))
    }
    finally { lock.current = false; setBusy(false) }
  }
  async function refresh() {
    if (lock.current) return
    lock.current = true; setBusy(true); setAck(false); setError('')
    try { setReviewedEntry(await api.get<JournalEntry>(`journal-entries/${entry.id}/`)); setStale(false) }
    catch (cause) { setError(message(cause)) }
    finally { lock.current = false; setBusy(false) }
  }
  return <FormDialog title="Exportar entrada PDF" onClose={onClose} busy={busy} onSubmit={e => { e.preventDefault(); download() }} footer={<><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancelar</Button><Button type="submit" disabled={busy || stale || (identity === 'pseudonymized' && !ack)}>{busy ? 'Preparando PDF…' : 'Descargar PDF'}</Button></>}>
    <label htmlFor="entry-export-identity">Identidad del PDF</label><select id="entry-export-identity" disabled={busy} value={identity} onChange={e => { setIdentity(e.target.value as JournalIdentity); setAck(false) }}><option value="pseudonymized">{identityLabel}</option><option value="identified">Identificada (expediente)</option></select>
    <Alert variant="warning" title="Revisa el texto antes de compartir">{privacyNotice}</Alert><p>Versión revisada: {reviewedEntry.version}</p><EntryText entry={reviewedEntry} />
    {stale && <Button type="button" variant="outline" disabled={busy} onClick={refresh}>Actualizar entrada para revisar</Button>}
    {identity === 'pseudonymized' && <label className="journal-ack"><input type="checkbox" checked={ack} disabled={busy || stale} onChange={e => setAck(e.target.checked)} />He revisado nombres y contexto del texto libre antes de descargar con identidad oculta.</label>}
    {error && <Alert variant="danger" title="No se pudo descargar el PDF">{error}</Alert>}
  </FormDialog>
}
