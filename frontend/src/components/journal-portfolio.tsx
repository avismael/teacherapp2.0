import { useEffect, useRef, useState } from 'react'
import { SearchCombobox } from '@/components/ui/search-combobox'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { api, ApiError } from '@/lib/api'
import type { Assignment, JournalEntry, JournalIdentity, JournalPortfolio } from '@/types'
import { allPages, assignmentLabel, EntryText, identityLabel, message, privacyNotice, typeLabel } from './journal-shared'

export function JournalPortfolioPanel({ years, assignments, refreshKey = 0 }: { years: { id: number; name: string }[]; assignments: Assignment[]; refreshKey?: number }) {
  const [year, setYear] = useState('')
  const [assignment, setAssignment] = useState('')
  const [student, setStudent] = useState('')
  const [students, setStudents] = useState<{ value: string; label: string }[]>([])
  const [historicalAssignments, setHistoricalAssignments] = useState<{ value: string; label: string }[]>([])
  const [studentError, setStudentError] = useState('')
  const [studentsLoading, setStudentsLoading] = useState(false)
  const [studentAttempt, setStudentAttempt] = useState(0)
  const [identity, setIdentity] = useState<JournalIdentity>('pseudonymized')
  const [acknowledged, setAcknowledged] = useState(false)
  const [preview, setPreview] = useState<JournalPortfolio | null>(null)
  const [previewQuery, setPreviewQuery] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const generation = useRef(0)
  const lock = useRef(false)
  const params = new URLSearchParams({ academic_year: year, identity })
  if (assignment) params.set('assignment', assignment)
  if (student) params.set('student', student)
  const query = params.toString()
  useEffect(() => {
    generation.current += 1; setPreview(null); setError(''); setAcknowledged(false)
  }, [query, refreshKey])
  const validPreview = previewQuery === query && !!preview?.review_token
  useEffect(() => () => { generation.current += 1 }, [])
  useEffect(() => {
    let active = true
    setStudents([]); setHistoricalAssignments([]); setStudentError('')
    if (!year) { setStudentsLoading(false); return }
    setStudentsLoading(true)
    // Own journal history, not current enrollments: former students remain selectable.
    allPages<JournalEntry>(`journal-entries/?academic_year=${encodeURIComponent(year)}${assignment ? `&assignment=${encodeURIComponent(assignment)}` : ''}`)
      .then(rows => {
        if (!active) return
        setStudents([...new Map(rows.filter(row => row.student !== null).map(row => [row.student, { value: String(row.student), label: row.student_name }])).values()])
        setHistoricalAssignments([...new Map(rows.map(row => [row.assignment, { value: String(row.assignment), label: `${row.subject_name} · ${row.section_name} · ${row.academic_year_name}` }])).values()])
      })
      .catch(cause => { if (active) setStudentError(message(cause)) })
      .finally(() => { if (active) setStudentsLoading(false) })
    return () => { active = false }
  }, [year, assignment, studentAttempt])
  async function run(download: boolean) {
    if (!year || lock.current || (download && (!validPreview || (identity === 'pseudonymized' && !acknowledged)))) return
    lock.current = true; setBusy(true); setError('')
    if (!download) { setPreview(null); setAcknowledged(false); setPreviewQuery('') }
    const current = generation.current
    try {
      if (download) {
        const exportParams = new URLSearchParams(query)
        exportParams.set('review_token', preview!.review_token)
        await api.download(`journal-entries/portfolio/export/?${exportParams}`, 'portafolio-docente.pdf')
      }
      else {
        const result = await api.get<JournalPortfolio>(`journal-entries/portfolio/?${query}`)
        if (current === generation.current) { setPreview(result); setPreviewQuery(query) }
      }
    } catch (cause) {
      if (current !== generation.current) return
      if (cause instanceof ApiError && cause.status === 409) {
        setPreview(null); setPreviewQuery(''); setAcknowledged(false)
        setError('El portafolio cambió desde tu revisión. Solicita una nueva vista previa y vuelve a revisar el contenido antes de descargar.')
      } else setError(message(cause))
    }
    finally { lock.current = false; setBusy(false) }
  }
  return <section className="journal-portfolio" aria-labelledby="journal-portfolio-title">
    <h3 id="journal-portfolio-title">Portafolio anual</h3>
    <p>Compilación cronológica de tus reflexiones y registros anecdóticos, incluidas las entradas archivadas. Los conteos no constituyen un análisis automático.</p>
    <div className="journal-filters">
      <SearchCombobox id="portfolio-year" label="Año del portafolio" value={year} disabled={busy} options={years.map(row => ({ value: String(row.id), label: row.name }))} onChange={value => { setYear(value); setAssignment(''); setStudent('') }} />
      <SearchCombobox id="portfolio-assignment" label="Asignación del portafolio (opcional)" value={assignment} disabled={busy || !year} options={[...new Map([...assignments.filter(row => String(row.academic_year) === year).map(row => ({ value: String(row.id), label: assignmentLabel(row) })), ...historicalAssignments].map(row => [row.value, row])).values()]} onChange={value => { setAssignment(value); setStudent('') }} />
      <SearchCombobox key={`${year}-${assignment}`} id="portfolio-student" label="Estudiante del portafolio (opcional)" value={student} disabled={busy || !year || studentsLoading} options={students} onChange={value => setStudent(value)} />
      <div className="journal-field"><label htmlFor="portfolio-identity">Identidad del portafolio</label><select id="portfolio-identity" value={identity} disabled={busy} onChange={e => setIdentity(e.target.value as JournalIdentity)}><option value="pseudonymized">{identityLabel}</option><option value="identified">Identificada (expediente)</option></select></div>
    </div>
    {studentsLoading && <p role="status">Cargando estudiantes de tu historial del año…</p>}
    {studentError && <Alert variant="danger" title="No se pudieron cargar los estudiantes del año" action={<Button variant="outline" onClick={() => setStudentAttempt(n => n + 1)}>Reintentar estudiantes</Button>}>{studentError}</Alert>}
    <Alert variant="warning" title="Revisión antes de compartir">{privacyNotice}</Alert>
    {identity === 'pseudonymized' && <label className="journal-ack"><input type="checkbox" checked={acknowledged} disabled={busy || !validPreview} onChange={e => setAcknowledged(e.target.checked)} />He revisado nombres y contexto del texto libre antes de descargar con identidad oculta.</label>}
    <div className="journal-actions"><Button variant="outline" disabled={!year || busy} onClick={() => run(false)}>Vista previa JSON</Button><Button variant="outline" disabled={!year || busy || !validPreview || (identity === 'pseudonymized' && !acknowledged)} onClick={() => run(true)}>Descargar portafolio PDF</Button></div>
    {busy && <p role="status">Preparando portafolio…</p>}
    {error && <Alert variant="danger" title="No se pudo preparar el portafolio">{error} Puedes volver a intentarlo con los mismos filtros.</Alert>}
    {preview && <div className="journal-preview" aria-label="Vista previa del portafolio"><h4>{preview.academic_year_name} · {preview.identity === 'pseudonymized' ? identityLabel : 'Identificada'}</h4><p role="status">{preview.count} entradas: {preview.counts.diary} de diario y {preview.counts.anecdotal} anecdóticas.</p><p>{preview.privacy_notice}</p>{preview.entries.map((row, index) => <article className="journal-entry" key={index}><h4>{typeLabel(row.entry_type)} · {row.entry_date}</h4>{row.student_name && <p>{row.student_name}</p>}<EntryText entry={row} /></article>)}</div>}
  </section>
}
