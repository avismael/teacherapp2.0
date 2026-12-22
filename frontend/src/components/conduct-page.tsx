import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Award, CalendarDays, ChevronDown, Download, Handshake, History, MinusCircle, Plus, RefreshCw, ShieldCheck, UserRound, Users } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FormDialog } from '@/components/ui/form-dialog'
import { SearchCombobox } from '@/components/ui/search-combobox'
import { api, ApiError } from '@/lib/api'
import type {
  Assignment, ConductEvent, ConductEventType, ConductMonthly, Enrollment, Paginated, Section,
} from '@/types'
import './conduct-page.css'

const TYPES: { value: ConductEventType; label: string }[] = [
  { value: 'demerit', label: 'Demérito' },
  { value: 'redemption', label: 'Redención' },
  { value: 'recognition', label: 'Reconocimiento' },
]
const CODES: Record<ConductEventType, { value: string; label: string }[]> = {
  demerit: [
    { value: 'A', label: 'A · No saludar al entrar o salir del aula' },
    { value: 'B', label: 'B · Omitir «Por favor» al hacer una petición' },
    { value: 'C', label: 'C · Omitir «Gracias» al recibir un favor' },
    { value: 'D', label: 'D · Tono grosero o irrespetuoso' },
  ],
  redemption: [
    { value: 'A', label: 'A · Semana completa de cortesía' },
    { value: 'B', label: 'B · Apoyo voluntario en orden y limpieza' },
    { value: 'C', label: 'C · Campaña de valores' },
  ],
  recognition: [
    { value: 'A', label: 'A · Diploma' },
    { value: 'B', label: 'B · Mención en mural escolar' },
  ],
}
const errorText = (cause: unknown) => cause instanceof Error ? cause.message : 'No pudimos completar la solicitud.'
const displayDate = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString('es-SV')
const today = () => new Date().toLocaleDateString('en-CA')
const typeLabel = (type: ConductEventType) => TYPES.find(item => item.value === type)?.label ?? type
const codeLabel = (type: ConductEventType, code: string) => CODES[type].find(item => item.value === code)?.label ?? code

async function allPages<T>(path: string): Promise<T[]> {
  const rows: T[] = []
  let next: string | null = `${path}${path.includes('?') ? '&' : '?'}page_size=100`
  while (next) {
    const page: Paginated<T> = await api.get(next)
    rows.push(...page.results)
    if (!page.next) break
    const url = new URL(page.next, window.location.origin)
    next = url.pathname.replace(/^\/api\//, '') + url.search
  }
  return rows
}

function eventSummary(events: ConductEvent[]) {
  return {
    demerits: events.filter(item => item.event_type === 'demerit').length,
    redemptions: events.filter(item => item.event_type === 'redemption').length,
    recognitions: events.filter(item => item.event_type === 'recognition').length,
  }
}

export function ConductPage({ userId, canManageAll, onDirtyChange }: {
  userId: number; canManageAll: boolean; onDirtyChange?: (dirty: boolean) => void
}) {
  const [sections, setSections] = useState<Section[]>([])
  const [sectionId, setSectionId] = useState('')
  const [students, setStudents] = useState<Enrollment[]>([])
  const [studentId, setStudentId] = useState('')
  const [events, setEvents] = useState<ConductEvent[]>([])
  const [monthly, setMonthly] = useState<ConductMonthly | null>(null)
  const [tab, setTab] = useState<'card' | 'monthly'>('card')
  const [loading, setLoading] = useState(true)
  const [studentLoading, setStudentLoading] = useState(false)
  const [eventLoading, setEventLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editor, setEditor] = useState<{ event: ConductEvent | null; correct: boolean } | null>(null)
  const [showAllMonths, setShowAllMonths] = useState(false)
  const [voidTarget, setVoidTarget] = useState<ConductEvent | null>(null)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const section = sections.find(item => String(item.id) === sectionId) ?? null
  const student = students.find(item => String(item.student) === studentId) ?? null

  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange])

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([allPages<Section>('sections/'), allPages<Assignment>('assignments/')])
      .then(([allSections, assignments]) => {
        if (!active) return
        const allowed = canManageAll ? allSections : allSections.filter(item => assignments.some(row => row.teacher === userId && row.section === item.id))
        setSections(allowed)
        setSectionId(current => current || (allowed[0] ? String(allowed[0].id) : ''))
        setError('')
      })
      .catch(cause => { if (active) setError(errorText(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [canManageAll, userId])

  useEffect(() => {
    if (!sectionId) return
    let active = true
    setStudents([]); setStudentId(''); setEvents([]); setMonthly(null); setError('')
    setStudentLoading(true)
    allPages<Enrollment>(`enrollments/?section=${sectionId}&status=active`)
      .then(rows => { if (active) setStudents(rows) })
      .catch(cause => { if (active) setError(errorText(cause)) })
      .finally(() => { if (active) setStudentLoading(false) })
    return () => { active = false }
  }, [sectionId])

  const loadEvents = useCallback(async () => {
    if (!section || !studentId) return
    setEventLoading(true); setError('')
    try {
      const page = await api.get<Paginated<ConductEvent>>(`conduct-events/?section=${section.id}&student=${studentId}&academic_year=${section.academic_year}&status=active&page_size=100`)
      setEvents(page.results)
    } catch (cause) { setError(errorText(cause)) }
    finally { setEventLoading(false) }
  }, [section, studentId])

  useEffect(() => { void loadEvents() }, [loadEvents])

  async function loadMonthly() {
    if (!section) return
    setEventLoading(true); setError(''); setMonthly(null)
    try { setMonthly(await api.get<ConductMonthly>(`conduct/sections/${section.id}/monthly/?academic_year=${section.academic_year}`)) }
    catch (cause) { setError(errorText(cause)) }
    finally { setEventLoading(false) }
  }

  useEffect(() => { if (tab === 'monthly') void loadMonthly() }, [tab, sectionId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function download(path: string, name: string) {
    if (lock.current) return
    lock.current = true; setBusy(true); setError('')
    try { await api.download(path, name) }
    catch (cause) { setError(errorText(cause)) }
    finally { lock.current = false; setBusy(false) }
  }

  async function voidEvent(reason: string) {
    if (!voidTarget || lock.current) return
    lock.current = true; setBusy(true); setError('')
    try {
      await api.post(`conduct-events/${voidTarget.id}/void/`, { reason })
      setVoidTarget(null); setNotice('Evento anulado y auditado.')
      await loadEvents()
    } catch (cause) { setError(errorText(cause)) }
    finally { lock.current = false; setBusy(false) }
  }

  const totals = eventSummary(events)

  const initials = student
    ? student.student_name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase() ?? '').join('')
    : ''
  const maskedNie = student ? `NIE •••• ${student.student_nie.slice(-4)}` : ''
  return <section className="content-section conduct-page" aria-labelledby="conduct-heading">
    <header className="section-intro conduct-head">
      <div>
        <p className="section-kicker">Convivencia escolar</p>
        <h2 id="conduct-heading">Deméritos y reconocimientos</h2>
      </div>
      <Button disabled={!section || !studentId || busy} onClick={() => setEditor({ event: null, correct: false })}>
        <Plus aria-hidden="true" />Registrar evento
      </Button>
    </header>

    <section className="conduct-banner" aria-labelledby="conduct-banner-title">
      <span className="conduct-banner-icon" aria-hidden="true"><ShieldCheck size={24} /></span>
      <div>
        <h3 id="conduct-banner-title">Registro institucional de convivencia</h3>
        <p>Dirección y Subdirección supervisan los registros. Cada anulación conserva autor, fecha y motivo.</p>
      </div>
    </section>

    {notice && <Alert variant="success" title="Guardado">{notice}</Alert>}
    {loading && <p role="status">Cargando secciones…</p>}
    {error && <Alert variant="danger" title="No se pudo completar la operación" action={<Button variant="outline" onClick={() => { void loadEvents(); void loadMonthly() }}>Reintentar</Button>}>{error}</Alert>}

    <div className={`conduct-toolbar${tab === 'monthly' ? ' is-monthly' : ''}`}>
      <div className="journal-field"><label htmlFor="conduct-section">Sección</label><select id="conduct-section" value={sectionId} disabled={busy || !sections.length} onChange={e => setSectionId(e.target.value)}>{sections.map(item => <option key={item.id} value={item.id}>{item.grade} {item.name} · {item.academic_year_name} · {item.shift_label ?? 'Matutino'}</option>)}</select></div>
      <div className="journal-field"><label htmlFor="conduct-tab">Vista</label><select id="conduct-tab" value={tab} onChange={e => setTab(e.target.value as 'card' | 'monthly')}><option value="card">Tarjeta individual</option><option value="monthly">Consolidado anual</option></select></div>
      {tab === 'monthly' && section && <div className="conduct-toolbar-action">
        <Button className="conduct-pdf-monthly" disabled={busy || !section?.lead_teacher} onClick={() => void download(`conduct/sections/${section?.id}/monthly/export/?academic_year=${section?.academic_year}`, 'convivencia-002.pdf')}>
          <Download aria-hidden="true" />Descargar PDF 002
        </Button>
      </div>}
      {tab === 'card' && <SearchCombobox id="conduct-student" label="Estudiante" value={studentId} disabled={studentLoading || !section} options={students.map(item => ({ value: String(item.student), label: item.student_name, detail: `NIE ${item.student_nie}` }))} onChange={value => setStudentId(value)} placeholder={studentLoading ? 'Cargando nómina…' : 'Busca por nombre o NIE'} emptyText="No hay estudiantes activos en la sección." />}
    </div>

    {tab === 'card' ? <>
      {!section && !loading && <div className="empty-panel"><h3>No tienes secciones disponibles</h3><p>Cuando tengas una asignación aparecerán aquí.</p></div>}
      {student && <>
        <article className="dash-card conduct-student-card" aria-label="Tarjeta del estudiante">
          <header className="conduct-student-head">
            <span className="conduct-avatar" aria-hidden="true">{initials}</span>
            <div className="conduct-student-name">
              <strong>{student.student_name}</strong>
              <span>{maskedNie}</span>
            </div>
            <Button variant="outline" className="conduct-pdf" disabled={busy} onClick={() => void download(`conduct/students/${student.student}/card/export/?academic_year=${section?.academic_year}&section=${section?.id}`, 'convivencia-001.pdf')}>
              <Download aria-hidden="true" />Descargar PDF 001
            </Button>
          </header>
          <div className="conduct-stats" aria-label="Resumen de convivencia">
            <div className="conduct-stat is-demerit">
              <span className="conduct-stat-icon" aria-hidden="true"><MinusCircle size={26} /></span>
              <strong>{totals.demerits}</strong>
              <span>Deméritos</span>
            </div>
            <div className="conduct-stat is-redemption">
              <span className="conduct-stat-icon" aria-hidden="true"><RefreshCw size={24} /></span>
              <strong>{totals.redemptions}</strong>
              <span>Redenciones</span>
            </div>
            <div className="conduct-stat is-recognition">
              <span className="conduct-stat-icon" aria-hidden="true"><Award size={26} /></span>
              <strong>{totals.recognitions}</strong>
              <span>Reconocimientos</span>
            </div>
          </div>
          {totals.demerits >= 15 && <Alert variant="warning">15 o más deméritos: requiere revisión de Dirección. No se aplica no-promoción automática.</Alert>}
        </article>

        {eventLoading && <p role="status">Cargando eventos…</p>}
        <section className="dash-card conduct-history" aria-labelledby="conduct-history-title">
          <header className="dash-card-head conduct-history-head">
            <span className="dashboard-icon"><History aria-hidden="true" /></span>
            <h3 id="conduct-history-title">Historial de eventos</h3>
            <label className="sr-only" htmlFor="conduct-event-filter">Estado de eventos</label>
            <select id="conduct-event-filter" value="active" onChange={() => {}}>
              <option value="active">Eventos activos</option>
            </select>
          </header>
          {!eventLoading && !events.length
            ? <div className="conduct-empty">
                <div className="conduct-empty-art" aria-hidden="true">
                  <Handshake size={48} />
                  <span className="conduct-empty-shield"><ShieldCheck size={24} /></span>
                  <span className="conduct-empty-star"><Award size={20} /></span>
                </div>
                <h4>Sin eventos activos</h4>
                <p>Los eventos que registres para esta estudiante aparecerán aquí.</p>
              </div>
            : <ol className="conduct-events">{events.map(item => <li key={item.id} className="conduct-event">
                <header><span className={`conduct-badge conduct-badge-${item.event_type}`}>{typeLabel(item.event_type)}</span><time dateTime={item.event_date}>{displayDate(item.event_date)}</time><strong>{codeLabel(item.event_type, item.code)}</strong></header>
                {item.description && <p>{item.description}</p>}
                <p className="conduct-meta">Registró: {item.recorded_by_name}{item.redemption_responsible_name && ` · Responsable: ${item.redemption_responsible_name}`}{item.student_acknowledged && ' · Constancia del estudiante'}</p>
                <div className="journal-actions">{canManageAll || item.recorded_by === userId ? <><Button variant="outline" disabled={busy} onClick={() => setEditor({ event: item, correct: true })}>Corregir</Button><Button variant="ghost" disabled={busy} onClick={() => setVoidTarget(item)}>Anular</Button></> : <span className="conduct-meta">Solo lectura</span>}</div>
              </li>)}</ol>}
        </section>
      </>}
    </> : <>
      {section && !section.lead_teacher && <Alert variant="warning" title="Falta el orientador del grupo">Asigna un orientador en Secciones antes de imprimir el instrumento 002. El reporte puede consultarse, pero no imprimirse.</Alert>}
      {eventLoading && <p role="status">Calculando consolidado…</p>}
      {monthly && <section className="dash-card conduct-monthly-card" aria-labelledby="conduct-monthly-title">
        <header className="conduct-monthly-head">
          <span className="dashboard-icon"><CalendarDays aria-hidden="true" /></span>
          <h3 id="conduct-monthly-title">Resumen mensual</h3>
          <span className="conduct-month-pill">{monthly.section.name.replace(/\s*\([^)]*\)\s*$/, '')} · {monthly.section.academic_year_name}</span>
          <span className="conduct-month-advisor"><UserRound aria-hidden="true" size={18} />Orientador: {monthly.section.lead_teacher_name || 'Sin asignar'}</span>
        </header>
        {monthly.warning && <Alert variant="warning">{monthly.warning}</Alert>}
        <div className="conduct-table-scroll">
          <table className="conduct-table conduct-monthly-table">
            <caption className="sr-only">Totales anuales por mes</caption>
            <thead><tr>
              <th scope="col"><span className="conduct-th"><CalendarDays aria-hidden="true" size={16} />Mes</span></th>
              <th scope="col"><span className="conduct-th"><Users aria-hidden="true" size={16} />Matrícula</span></th>
              <th scope="col"><span className="conduct-th is-demerit"><MinusCircle aria-hidden="true" size={16} />Deméritos</span></th>
              <th scope="col"><span className="conduct-th is-redemption"><RefreshCw aria-hidden="true" size={16} />Redenciones</span></th>
              <th scope="col"><span className="conduct-th is-recognition"><Award aria-hidden="true" size={16} />Reconocimientos</span></th>
            </tr></thead>
            <tbody>{(showAllMonths ? monthly.months : monthly.months.slice(0, 9)).map(row => <tr key={row.month}>
              <th scope="row">{new Date(2020, row.month - 1, 1).toLocaleDateString('es-SV', { month: 'long' }).replace(/^./, letter => letter.toUpperCase())}</th>
              <td>{row.enrollment.total}</td>
              <td>{row.demerits.total}</td>
              <td>{row.redemptions.total}</td>
              <td>{row.recognitions.total}</td>
            </tr>)}</tbody>
            <tfoot><tr><th>Total</th><td>{monthly.months[0]?.enrollment.total ?? 0}</td><td>{monthly.totals.demerits.total}</td><td>{monthly.totals.redemptions.total}</td><td>{monthly.totals.recognitions.total}</td></tr></tfoot>
          </table>
        </div>
        {monthly.months.length > 9 && <div className="conduct-months-toggle">
          <button type="button" onClick={() => setShowAllMonths(value => !value)}>
            {showAllMonths ? 'Mostrar menos' : 'Mostrar los 12 meses'}<ChevronDown aria-hidden="true" size={16} />
          </button>
        </div>}
      </section>}
    </>}
    {editor && <EventDialog event={editor.event} correct={editor.correct} section={section} student={student} onDirtyChange={onDirtyChange} onClose={() => { setEditor(null); onDirtyChange?.(false) }} onSaved={async () => { setEditor(null); onDirtyChange?.(false); setNotice(editor.correct ? 'Evento corregido y auditado.' : 'Evento registrado.'); await loadEvents(); if (tab === 'monthly') await loadMonthly() }} />}
    {voidTarget && <VoidDialog event={voidTarget} busy={busy} onClose={() => setVoidTarget(null)} onConfirm={voidEvent} />}
  </section>
}

function EventDialog({ event, correct, section, student, onClose, onSaved, onDirtyChange }: {
  event: ConductEvent | null; correct: boolean; section: Section | null; student: Enrollment | null
  onClose: () => void; onSaved: () => Promise<void>; onDirtyChange?: (dirty: boolean) => void
}) {
  const [type, setType] = useState<ConductEventType>(event?.event_type ?? 'demerit')
  const [code, setCode] = useState(event?.code ?? 'A')
  const [date, setDate] = useState(event?.event_date ?? today())
  const [description, setDescription] = useState(event?.description ?? '')
  const [acknowledged, setAcknowledged] = useState(event?.student_acknowledged ?? false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const dirty = correct ? reason.trim().length > 0 : description.trim().length > 0 || date !== today() || type !== 'demerit'
  useEffect(() => { onDirtyChange?.(dirty) }, [dirty, onDirtyChange])
  async function submit(eventForm: FormEvent) {
    eventForm.preventDefault()
    if (!section || !student) return
    setBusy(true); setError('')
    try {
      const payload = { student: student.student, section: section.id, event_date: date, event_type: type, code, description, student_acknowledged: acknowledged }
      if (correct && event) await api.post(`conduct-events/${event.id}/correct/`, { ...payload, reason })
      else await api.post('conduct-events/', payload)
      await onSaved()
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : errorText(cause)) }
    finally { setBusy(false) }
  }
  return <FormDialog title={correct ? 'Corregir evento' : 'Registrar evento'} description={student ? `${student.student_name} · ${student.student_nie}` : ''} dirty={dirty} busy={busy} onClose={onClose} onSubmit={submit} footer={<div className="form-dialog-actions"><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancelar</Button><Button type="submit" disabled={busy}>{busy ? 'Guardando…' : correct ? 'Guardar corrección' : 'Registrar'}</Button></div>}>
    <div className="journal-editor">
      <div className="journal-field"><label htmlFor="conduct-type">Tipo</label><select id="conduct-type" value={type} disabled={busy} onChange={e => { const next = e.target.value as ConductEventType; setType(next); setCode(CODES[next][0].value) }}>{TYPES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
      <div className="journal-field"><label htmlFor="conduct-code">Causal</label><select id="conduct-code" value={code} disabled={busy} onChange={e => setCode(e.target.value)}>{CODES[type].map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
      <div className="journal-field"><label htmlFor="conduct-date">Fecha</label><input id="conduct-date" type="date" value={date} disabled={busy} onChange={e => setDate(e.target.value)} /></div>
      <div className="journal-field"><label htmlFor="conduct-description">Observación (opcional)</label><textarea id="conduct-description" value={description} rows={4} maxLength={2000} disabled={busy} onChange={e => setDescription(e.target.value)} /></div>
      <label className="journal-ack"><input type="checkbox" checked={acknowledged} disabled={busy} onChange={e => setAcknowledged(e.target.checked)} />Constancia de conocimiento del estudiante</label>
      {correct && <div className="journal-field"><label htmlFor="conduct-reason">Motivo de corrección</label><textarea id="conduct-reason" value={reason} rows={3} maxLength={1000} disabled={busy} onChange={e => setReason(e.target.value)} required /></div>}
      {error && <Alert variant="danger" title="No se pudo guardar">{error}</Alert>}
    </div>
  </FormDialog>
}

function VoidDialog({ event, busy, onClose, onConfirm }: { event: ConductEvent; busy: boolean; onClose: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState('')
  return <FormDialog title="Anular evento" description={`${event.student_name} · ${displayDate(event.event_date)}`} busy={busy} dirty={reason.trim().length > 0} onClose={onClose} onSubmit={e => { e.preventDefault(); if (reason.trim()) onConfirm(reason.trim()) }} footer={<div className="form-dialog-actions"><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancelar</Button><Button type="submit" disabled={busy || !reason.trim()}>{busy ? 'Anulando…' : 'Anular evento'}</Button></div>}>
    <div className="journal-field"><label htmlFor="conduct-void-reason">Motivo de anulación</label><textarea id="conduct-void-reason" value={reason} rows={4} maxLength={1000} disabled={busy} required onChange={e => setReason(e.target.value)} /></div>
  </FormDialog>
}
