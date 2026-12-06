import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, ChevronLeft, ChevronRight, LoaderCircle } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ConfirmDelete } from '@/components/confirm-delete'
import { FormDialog } from '@/components/ui/form-dialog'
import { SearchCombobox } from '@/components/ui/search-combobox'
import { AdminError, AdminLoading, AdminPage, describeError, loadResource, useLoader } from './shared'
import { EnrollmentStatus } from './panels'
import { SectionRoster } from './section-roster'
import { api } from '@/lib/api'
import { useDebounced } from '@/lib/use-debounced'
import type { AcademicYear, Enrollment, Paginated, Permissions, Section, Student } from '@/types'

function queryPath(base: string, params: Record<string, string>) {
  const search = new URLSearchParams({ page_size: '100', ...params })
  return `${base}?${search.toString()}`
}

function currentAcademicYear(years: AcademicYear[]) {
  const today = new Date().toISOString().slice(0, 10)
  return years.find(year =>
    year.start_date && year.end_date && year.start_date <= today && today <= year.end_date,
  ) ?? [...years].sort((a, b) => b.name.localeCompare(a.name))[0] ?? null
}

function StudentSearch({ selected, onSelect }: {
  selected: Student | null
  onSelect: (student: Student | null) => void
}) {
  const students = useRef(new Map<string, Student>())
  const loadOptions = useCallback(async (query: string) => {
    const page = await api.get<Paginated<Student>>(queryPath('students/', { search: query, page_size: '20' }))
    page.results.forEach(student => students.current.set(String(student.id), student))
    return page.results.map(student => ({
      value: String(student.id),
      label: student.full_name,
      detail: `NIE ${student.nie} · ${student.gender_label}`,
      match: student.nie,
    }))
  }, [])
  return <SearchCombobox
    id="student-search"
    label="Buscar estudiante"
    value={selected ? String(selected.id) : ''}
    selectedOption={selected ? {
      value: String(selected.id),
      label: selected.full_name,
      detail: `NIE ${selected.nie} · ${selected.gender_label}`,
    } : null}
    onChange={value => onSelect(value ? students.current.get(value) ?? null : null)}
    loadOptions={loadOptions}
    placeholder="NIE, nombres o apellidos"
    hint="Escribe al menos 2 caracteres. No cargamos toda la nómina."
    emptyText="No encontramos estudiantes con ese dato. Regístralo en Estudiantes."
    autoSelectExact
    autoFocus
  />
}

function SectionSearch({ sections, selected, onSelect }: {
  sections: Section[]
  selected: Section | null
  onSelect: (section: Section | null) => void
}) {
  return <SearchCombobox
    id="section-search"
    label="Sección destino"
    value={selected ? String(selected.id) : ''}
    selectedOption={selected ? {
      value: String(selected.id),
      label: `${selected.grade} ${selected.name}`,
      detail: selected.academic_year_name,
    } : null}
    options={sections.map(section => ({
      value: String(section.id),
      label: `${section.grade} ${section.name}`,
      detail: section.academic_year_name,
    }))}
    onChange={value => onSelect(sections.find(section => String(section.id) === value) ?? null)}
    placeholder="Buscar por grado o sección"
    emptyText="No hay secciones disponibles en este año."
  />
}

function QuickEnrollment({ currentYear, sections, onSaved }: {
  currentYear: AcademicYear | null
  sections: Section[]
  onSaved: () => void
}) {
  const [student, setStudent] = useState<Student | null>(null)
  const [section, setSection] = useState<Section | null>(null)
  const [active, setActive] = useState<Enrollment | null>(null)
  const [loadingActive, setLoadingActive] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const targetSections = sections.filter(item => item.academic_year === currentYear?.id)

  useEffect(() => {
    if (!student || !currentYear) {
      setActive(null)
      return
    }
    let alive = true
    setLoadingActive(true)
    api.get<Paginated<Enrollment>>(queryPath('enrollments/', {
      student: String(student.id),
      academic_year: String(currentYear.id),
      status: 'active',
    })).then(page => {
      if (alive) setActive(page.results[0] ?? null)
    }).catch(cause => { if (alive) setError(describeError(cause)) })
      .finally(() => { if (alive) setLoadingActive(false) })
    return () => { alive = false }
  }, [student, currentYear])

  function reset() {
    setStudent(null)
    setSection(null)
    setActive(null)
    setMessage('')
    setError('')
  }

  async function submit() {
    if (!student || !section || !currentYear) {
      setError('Selecciona un estudiante y una sección.')
      return
    }
    if (active?.section === section.id) {
      setError('El estudiante ya está matriculado en esta sección.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      if (active) {
        await api.post(`enrollments/${active.id}/transfer/`, { section: section.id })
      } else {
        await api.post('enrollments/', { student: student.id, section: section.id, status: 'active' })
      }
      setMessage(active
        ? `${student.full_name} fue trasladado a ${section.grade} ${section.name} (${section.academic_year_name}).`
        : `${student.full_name} quedó matriculado en ${section.grade} ${section.name} (${section.academic_year_name}).`)
      setStudent(null)
      setSection(null)
      setActive(null)
      onSaved()
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setSubmitting(false)
    }
  }

  return <article className="resource-panel quick-enrollment">
    <div className="resource-heading">
      <div><h3>Matrícula rápida</h3><p className="resource-description">Busca por NIE o nombre; no cargamos toda la nómina.</p></div>
      <Badge variant="success">{currentYear?.name ?? 'Sin año actual'}</Badge>
    </div>
    {!currentYear && <Alert variant="warning">No hay un año lectivo actual. Crea o activa un año antes de matricular.</Alert>}
    {currentYear && <>
      <StudentSearch selected={student} onSelect={value => { setStudent(value); setSection(null); setMessage(''); setError('') }} />
      {loadingActive && <p role="status">Consultando matrícula actual…</p>}
      {active && <Alert variant="warning" className="alert-spaced" title={`Matrícula activa en ${active.section_name}`}>Puedes trasladar al estudiante seleccionando otra sección del mismo año.</Alert>}
      {student && <SectionSearch sections={targetSections} selected={section} onSelect={setSection} />}
      {student && section && <div className="quick-enrollment-summary">
        <div><span>Estudiante</span><strong>{student.full_name}</strong><small>NIE {student.nie}</small></div>
        <div><span>Sección</span><strong>{section.grade} {section.name}</strong><small>{section.academic_year_name}</small></div>
        <div><span>Acción</span><strong>{active ? 'Traslado' : 'Nueva matrícula'}</strong></div>
      </div>}
      {error && <Alert variant="danger" className="alert-spaced">{error}</Alert>}
      {message && <Alert variant="success" className="alert-spaced" action={<Button variant="outline" onClick={reset}>Matricular otro</Button>}>{message}</Alert>}
      <div className="report-config-actions">
        <Button onClick={() => void submit()} disabled={!student || !section || submitting || loadingActive}>
          {submitting ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
          {submitting ? 'Guardando…' : active ? 'Trasladar matrícula' : 'Matricular estudiante'}
        </Button>
        {(student || section) && <Button variant="outline" onClick={reset}>Limpiar</Button>}
      </div>
    </>}
  </article>
}

function TransferControl({ enrollment, sections, onSaved }: {
  enrollment: Enrollment
  sections: Section[]
  onSaved: () => void
}) {
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const options = sections.filter(item =>
    item.academic_year === enrollment.academic_year && item.id !== enrollment.section,
  )
  const selected = options.find(item => String(item.id) === target) ?? null

  async function transfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!target) return
    setBusy(true); setError('')
    try {
      await api.post(`enrollments/${enrollment.id}/transfer/`, { section: Number(target) })
      setOpen(false)
      setTarget('')
      onSaved()
    } catch (cause) { setError(describeError(cause)) }
    finally { setBusy(false) }
  }

  function close() {
    if (busy) return
    setOpen(false)
    setTarget('')
    setError('')
  }

  return <>
    <Button variant="ghost" onClick={() => setOpen(true)}>Trasladar</Button>
    {open && <FormDialog
      title="Trasladar matrícula"
      description={`${enrollment.student_name} · ${enrollment.section_name}`}
      busy={busy}
      dirty={Boolean(target)}
      onClose={close}
      onSubmit={event => void transfer(event)}
      footer={<div className="form-dialog-actions">
        <Button variant="outline" disabled={busy} onClick={close}>Cancelar</Button>
        <Button type="submit" disabled={!target || busy}>{busy ? 'Trasladando…' : 'Confirmar traslado'}</Button>
      </div>}
    >
      <SearchCombobox
        id={`transfer-${enrollment.id}`}
        label="Nueva sección"
        value={target}
        selectedOption={selected ? {
          value: String(selected.id),
          label: `${selected.grade} ${selected.name}`,
          detail: selected.academic_year_name,
        } : null}
        options={options.map(item => ({
          value: String(item.id),
          label: `${item.grade} ${item.name}`,
          detail: item.academic_year_name,
        }))}
        onChange={setTarget}
        placeholder="Buscar sección del mismo año"
        emptyText="No hay otra sección disponible en este año."
        required
        autoFocus
      />
      {error && <Alert variant="danger" className="alert-spaced">{error}</Alert>}
    </FormDialog>}
  </>
}

export function EnrollmentsPage({ permissions }: { permissions: Permissions }) {
  const [rosterSection, setRosterSection] = useState<Section | null>(null)
  const catalog = useLoader(useCallback(async () => {
    const [years, sections] = await Promise.all([
      loadResource<AcademicYear>('academic-years/'),
      loadResource<Section>('sections/'),
    ])
    return { years: years.results, sections: sections.results }
  }, []))
  const [yearFilter, setYearFilter] = useState('')
  const [sectionFilter, setSectionFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounced(search)
  const [page, setPage] = useState(1)
  const [list, setList] = useState<{ count: number; next: string | null; previous: string | null; results: Enrollment[] } | null>(null)
  const [listError, setListError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const currentYear = catalog.state.kind === 'ready' ? currentAcademicYear(catalog.state.data.years) : null

  useEffect(() => {
    if (yearFilter || catalog.state.kind !== 'ready' || !currentYear) return
    setYearFilter(String(currentYear.id))
  }, [catalog.state, currentYear, yearFilter])

  useEffect(() => {
    if (!yearFilter) return
    let active = true
    setListError('')
    const params: Record<string, string> = { page: String(page), academic_year: yearFilter }
    if (sectionFilter) params.section = sectionFilter
    if (statusFilter) params.status = statusFilter
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
    api.get<Paginated<Enrollment>>(queryPath('enrollments/', params))
      .then(data => { if (active) setList(data) })
      .catch(cause => { if (active) setListError(describeError(cause)) })
    return () => { active = false }
  }, [yearFilter, sectionFilter, statusFilter, debouncedSearch, page, attempt])

  function refresh() {
    setAttempt(value => value + 1)
  }

  if (rosterSection) return <SectionRoster
    section={rosterSection}
    canImport={permissions.manage_enrollments}
    onBack={() => { setRosterSection(null); refresh() }}
    backLabel="Volver a matrículas"
  />

  if (catalog.state.kind === 'loading') return <AdminPage kicker="Administración académica" title="Matrículas" description="Matricula por NIE o nombre y conserva el historial al trasladar."><AdminLoading message="Cargando matrículas…" /></AdminPage>
  if (catalog.state.kind === 'error') return <AdminPage kicker="Administración académica" title="Matrículas" description="Matricula por NIE o nombre y conserva el historial al trasladar."><AdminError message={catalog.state.message} onRetry={catalog.reload} /></AdminPage>

  const { years, sections } = catalog.state.data
  const filteredSections = sections.filter(item => !yearFilter || item.academic_year === Number(yearFilter))
  const selectedSection = filteredSections.find(item => String(item.id) === sectionFilter)

  return <AdminPage
    kicker="Administración académica"
    title="Matrículas"
    description="Busca por NIE o nombre, matricula en segundos y traslada conservando el historial."
  >
    {permissions.manage_enrollments && <QuickEnrollment currentYear={currentYear} sections={sections} onSaved={refresh} />}

    <article className="resource-panel enrollment-list-panel">
      <div className="resource-heading"><div><h3>Matrículas registradas</h3><p className="resource-description">Filtra y pagina sin descargar toda la nómina.</p></div><Badge>{list?.count ?? 0}</Badge></div>
      <div className="enrollment-filters">
        <div className="field"><label htmlFor="enrollment-search">Buscar</label><input id="enrollment-search" value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} placeholder="NIE o nombre" /></div>
        <div className="field"><label htmlFor="enrollment-year">Año</label><select id="enrollment-year" value={yearFilter} onChange={event => { setYearFilter(event.target.value); setPage(1); setSectionFilter('') }}>{years.map(year => <option key={year.id} value={year.id}>{year.name}</option>)}</select></div>
        <div className="field"><label htmlFor="enrollment-section">Sección</label><select id="enrollment-section" value={sectionFilter} onChange={event => { setSectionFilter(event.target.value); setPage(1) }}><option value="">Todas</option>{filteredSections.map(item => <option key={item.id} value={item.id}>{item.grade} {item.name}</option>)}</select></div>
        <div className="field"><label htmlFor="enrollment-status">Estado</label><select id="enrollment-status" value={statusFilter} onChange={event => { setStatusFilter(event.target.value); setPage(1) }}><option value="">Todos</option><option value="active">Activas</option><option value="withdrawn">Retiradas</option></select></div>
      </div>
      {permissions.manage_enrollments && <div className="kanban-controls">
        <Button variant="outline" disabled={!selectedSection}
          onClick={() => { if (selectedSection) setRosterSection(selectedSection) }}>
          Ver nómina e importar CSV
        </Button>
        {!selectedSection && <span>Selecciona una sección para ver su nómina o importar un CSV.</span>}
      </div>}
      {listError && <Alert variant="danger" className="alert-spaced">{listError}</Alert>}
      {!list && !listError && <p role="status">Cargando matrículas…</p>}
      {list && list.results.length === 0 && <p className="record-empty">No hay matrículas con estos filtros.</p>}
      {list && list.results.length > 0 && <ul className="record-list">{list.results.map(enrollment => <li className="record enrollment-record" key={enrollment.id}>
        <div className="record-main"><strong>{enrollment.student_name}</strong><span>NIE {enrollment.student_nie} · {enrollment.section_name} · {enrollment.status === 'active' ? 'Activa' : 'Retirada'}</span></div>
        {permissions.manage_enrollments && <div className="kanban-controls">
          <EnrollmentStatus enrollment={enrollment} onSaved={refresh} />
          {enrollment.status === 'active' && <TransferControl enrollment={enrollment} sections={sections} onSaved={refresh} />}
          <ConfirmDelete label={`matrícula de ${enrollment.student_name}`} onDelete={() => api.delete(`enrollments/${enrollment.id}/`)} onDeleted={refresh} />
        </div>}
      </li>)}</ul>}
      <div className="enrollment-pagination">
        <Button variant="outline" disabled={!list?.previous} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronLeft aria-hidden="true" />Anterior</Button>
        <span>Página {page}</span>
        <Button variant="outline" disabled={!list?.next} onClick={() => setPage(value => value + 1)}>Siguiente<ChevronRight aria-hidden="true" /></Button>
      </div>
    </article>
  </AdminPage>
}
