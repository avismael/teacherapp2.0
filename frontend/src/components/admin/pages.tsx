import { useCallback, useEffect, useState } from 'react'
import type {
  AcademicPeriod,
  AcademicYear,
  Assignment,
  Permissions,
  Section,
  Student,
  Subject,
  Teacher,
} from '@/types'
import { DeletionAuditPanel, StudentGenderEditor, TeacherToggle } from './panels'
import { SectionRoster } from './section-roster'
import { TeacherRecord } from './teacher-record'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { AdminError, AdminLoading, AdminPage, describeError, loadResource, ResourcePanel, useLoader } from './shared'

export function AcademicYearsPage({ permissions }: { permissions: Permissions }) {
  const load = useCallback(
    () => loadResource<AcademicYear>('academic-years/').then(page => page.results),
    [],
  )
  const { state, reload } = useLoader(load)
  return (
    <AdminPage
      kicker="Administración académica"
      title="Años lectivos"
      description="El año agrupa secciones, matrículas y asignaciones."
    >
      {state.kind === 'loading' && <AdminLoading message="Cargando años lectivos…" />}
      {state.kind === 'error' && <AdminError message={state.message} onRetry={reload} />}
      {state.kind === 'ready' && <div className="resource-grid">
        <ResourcePanel
          title="Años lectivos"
          description="Crea el año antes de registrar secciones y matrículas."
          endpoint="academic-years/"
          fields={[
            { name: 'name', label: 'Nombre', required: true, placeholder: '2026' },
            { name: 'start_date', label: 'Inicio', type: 'date' },
            { name: 'end_date', label: 'Fin', type: 'date' },
          ]}
          items={state.data}
          renderPrimary={item => item.name}
          renderMeta={item => [item.start_date && `Inicio ${item.start_date}`, item.end_date && `Fin ${item.end_date}`].filter(Boolean) as string[]}
          canCreate={permissions.manage_catalogs}
          onSaved={reload}
          emptyText="Aún no hay años lectivos."
          entityLabel="año"
          createLabel="Nuevo año"
        />
      </div>}
    </AdminPage>
  )
}

export function SectionsPage({ permissions, canManageOrder = false }: {
  permissions: Permissions
  canManageOrder?: boolean
}) {
  const [selected, setSelected] = useState<Section | null>(null)
  const load = useCallback(async () => {
    const [years, sections, teachers, assignments] = await Promise.all([
      loadResource<AcademicYear>('academic-years/'),
      loadResource<Section>('sections/'),
      loadResource<Teacher>('teachers/'),
      loadResource<Assignment>('assignments/'),
    ])
    return {
      years: years.results,
      sections: sections.results,
      teachers: teachers.results,
      assignments: assignments.results,
    }
  }, [])
  const { state, reload } = useLoader(load)
  if (selected) return <SectionRoster
    key={selected.id}
    section={selected}
    canImport={permissions.manage_enrollments}
    canManageOrder={canManageOrder}
    onBack={() => setSelected(null)}
  />
  return (
    <AdminPage
      kicker="Administración académica"
      title="Secciones"
      description="Una sección pertenece a un año lectivo y a un grado."
    >
      {state.kind === 'loading' && <AdminLoading message="Cargando secciones…" />}
      {state.kind === 'error' && <AdminError message={state.message} onRetry={reload} />}
      {state.kind === 'ready' && (() => {
        const yearOptions = state.data.years.map(item => ({ value: String(item.id), label: item.name }))
        const teacherOptions = state.data.teachers.filter(item => item.is_active).map(item => ({ value: String(item.id), label: item.full_name }))
        const shiftOptions = [
          { value: 'morning', label: 'Matutino' },
          { value: 'afternoon', label: 'Vespertino' },
          { value: 'both', label: 'Ambos' },
        ]
        return <div className="resource-grid">
          <ResourcePanel
            title="Secciones"
            description="Crea la sección dentro de un año lectivo."
            endpoint="sections/"
            fields={[
              { name: 'grade', label: 'Grado', required: true, placeholder: '1°' },
              { name: 'name', label: 'Sección', required: true, placeholder: 'A' },
              { name: 'academic_year', label: 'Año lectivo', type: 'select', required: true, options: yearOptions, valueType: 'number' },
              { name: 'shift', label: 'Turno', type: 'select', required: true, options: shiftOptions },
              { name: 'lead_teacher', label: 'Orientador del grupo', type: 'select', options: teacherOptions, valueType: 'number' },
            ]}
            items={state.data.sections}
            renderPrimary={item => `${item.grade} ${item.name}`}
            onOpen={setSelected}
            renderMeta={item => [item.academic_year_name, item.shift_label && `Turno ${item.shift_label}`, item.lead_teacher_name && `Orientador: ${item.lead_teacher_name}`, `${state.data.assignments.filter(a => a.section === item.id).length} materias`].filter(Boolean) as string[]}
            canCreate={permissions.manage_catalogs && yearOptions.length > 0}
            onSaved={reload}
            emptyText="Aún no hay secciones."
            entityLabel="sección"
            createLabel="Nueva sección"
            hint={yearOptions.length === 0 ? 'Crea primero un año lectivo.' : undefined}
          />
        </div>
      })()}
    </AdminPage>
  )
}

export function SubjectsPage({ permissions }: { permissions: Permissions }) {
  const load = useCallback(
    () => loadResource<Subject>('subjects/').then(page => page.results),
    [],
  )
  const { state, reload } = useLoader(load)
  return (
    <AdminPage
      kicker="Administración académica"
      title="Materias"
      description="Catálogo de materias que se asignan a las secciones."
    >
      {state.kind === 'loading' && <AdminLoading message="Cargando materias…" />}
      {state.kind === 'error' && <AdminError message={state.message} onRetry={reload} />}
      {state.kind === 'ready' && <div className="resource-grid">
        <ResourcePanel
          title="Materias"
          description="Registra las materias que se imparten en el centro."
          endpoint="subjects/"
          fields={[
            { name: 'name', label: 'Nombre', required: true, placeholder: 'Matemática' },
            {
              name: 'kind',
              label: 'Régimen de calificación',
              type: 'select',
              required: true,
              options: [
                { value: 'regular', label: 'Regular (por períodos)' },
                { value: 'modular', label: 'Modular (por módulos)' },
              ],
            },
          ]}
          items={state.data}
          renderPrimary={item => item.name}
          renderMeta={item => [item.kind_label]}
          canCreate={permissions.manage_catalogs}
          onSaved={reload}
          emptyText="Aún no hay materias."
          entityLabel="materia"
          createLabel="Nueva materia"
        />
      </div>}
    </AdminPage>
  )
}

export function AcademicPeriodsPage({ permissions }: { permissions: Permissions }) {
  const load = useCallback(async () => {
    const [years, periods] = await Promise.all([
      loadResource<AcademicYear>('academic-years/'),
      loadResource<AcademicPeriod>('academic-periods/'),
    ])
    return { years: years.results, periods: periods.results }
  }, [])
  const { state, reload } = useLoader(load)
  return (
    <AdminPage
      kicker="Administración académica"
      title="Calendario de períodos"
      description="Períodos de evaluación compartidos por todas las materias regulares."
    >
      {state.kind === 'loading' && <AdminLoading message="Cargando calendario…" />}
      {state.kind === 'error' && <AdminError message={state.message} onRetry={reload} />}
      {state.kind === 'ready' && <div className="resource-grid">
        <ResourcePanel
          title="Períodos del calendario"
          description="Al crear un período, se propaga a todas las materias regulares del año."
          endpoint="academic-periods/"
          fields={[
            {
              name: 'academic_year',
              label: 'Año lectivo',
              type: 'select',
              required: true,
              options: state.data.years.map(item => ({ value: String(item.id), label: item.name })),
              valueType: 'number',
            },
            { name: 'name', label: 'Nombre', required: true, placeholder: 'Período 1' },
            { name: 'start_date', label: 'Inicio', type: 'date' },
            { name: 'end_date', label: 'Fin', type: 'date' },
            { name: 'order', label: 'Orden', valueType: 'number', placeholder: '1' },
          ]}
          items={state.data.periods}
          renderPrimary={item => item.name}
          renderMeta={item => [
            `Orden ${item.order}`,
            item.start_date && `Inicio ${item.start_date}`,
            item.end_date && `Fin ${item.end_date}`,
          ].filter(Boolean) as string[]}
          canCreate={permissions.manage_catalogs && state.data.years.length > 0}
          onSaved={reload}
          emptyText="Aún no hay períodos en el calendario."
          entityLabel="período"
          createLabel="Nuevo período"
        />
      </div>}
    </AdminPage>
  )
}

const PAGE_SIZE = 20

export function StudentsPage({ permissions }: { permissions: Permissions }) {
  const [input, setInput] = useState('')
  const [term, setTerm] = useState('')
  const [page, setPage] = useState(1)
  const [state, setState] = useState<{
    kind: 'loading' | 'ready' | 'error'
    results?: Student[]
    count?: number
    next?: string | null
    previous?: string | null
    message?: string
  }>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)

  // La búsqueda va al servidor, con una pausa para no consultar en cada tecla.
  useEffect(() => {
    const timer = window.setTimeout(() => { setTerm(input.trim()); setPage(1) }, 300)
    return () => window.clearTimeout(timer)
  }, [input])

  useEffect(() => {
    let active = true
    setState(current => (current.kind === 'ready' ? current : { kind: 'loading' }))
    const params = new URLSearchParams({ page: String(page), page_size: String(PAGE_SIZE) })
    if (term) params.set('search', term)
    api.get<{ results: Student[]; count: number; next: string | null; previous: string | null }>(`students/?${params}`)
      .then(data => { if (active) setState({ kind: 'ready', ...data }) })
      .catch(cause => { if (active) setState({ kind: 'error', message: describeError(cause) }) })
    return () => { active = false }
  }, [page, term, attempt])

  const results = state.results ?? []
  const count = state.count ?? 0
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE))

  return (
    <AdminPage
      kicker="Administración académica"
      title="Estudiantes"
      description="El NIE identifica al estudiante y conserva sus ceros iniciales. La sección mostrada es la matrícula activa del año más reciente."
    >
      <div className="admin-toolbar">
        <label className="admin-search-field">
          <span className="sr-only">Buscar estudiante por nombre o NIE</span>
          <input
            type="search"
            value={input}
            placeholder="Buscar por nombre o NIE…"
            aria-label="Buscar estudiante por nombre o NIE"
            onChange={event => setInput(event.target.value)}
          />
        </label>
        <p className="admin-toolbar-count" role="status" aria-live="polite">
          {term
            ? `${count} ${count === 1 ? 'coincidencia' : 'coincidencias'}`
            : `${count} estudiantes`}
        </p>
      </div>

      {state.kind === 'loading' && <AdminLoading message="Cargando estudiantes…" />}
      {state.kind === 'error' && <AdminError message={state.message ?? ''} onRetry={() => setAttempt(value => value + 1)} />}

      {state.kind === 'ready' && <>
        <ResourcePanel
          title="Estudiantes"
          description="Registra los datos personales y el género del estudiante."
          endpoint="students/"
          fields={[
            { name: 'nie', label: 'NIE', required: true, placeholder: '900000001' },
            { name: 'first_name', label: 'Nombres', required: true },
            { name: 'last_name', label: 'Apellidos', required: true },
            {
              name: 'gender',
              label: 'Género',
              type: 'select',
              required: true,
              options: [
                { value: 'female', label: 'Femenino' },
                { value: 'male', label: 'Masculino' },
              ],
            },
          ]}
          items={results}
          renderPrimary={item => item.full_name}
          renderMeta={item => [
            `NIE ${item.nie}`,
            item.gender_label,
            item.section_name
              ? `${item.section_name} · ${item.academic_year_name ?? ''}`.trim()
              : 'Sin matrícula activa',
          ]}
          canCreate={permissions.manage_enrollments}
          onSaved={() => setAttempt(value => value + 1)}
          emptyText={term ? 'Ningún estudiante coincide con la búsqueda.' : 'Aún no hay estudiantes.'}
          entityLabel="estudiante"
          createLabel="Nuevo estudiante"
          action={permissions.manage_enrollments
            ? item => <StudentGenderEditor student={item} onSaved={() => setAttempt(value => value + 1)} />
            : undefined}
        />

        {totalPages > 1 && <nav className="admin-pagination" aria-label="Paginación de estudiantes">
          <Button variant="outline" disabled={!state.previous} onClick={() => setPage(value => Math.max(1, value - 1))}>Anterior</Button>
          <span>Página {page} de {totalPages}</span>
          <Button variant="outline" disabled={!state.next} onClick={() => setPage(value => value + 1)}>Siguiente</Button>
        </nav>}
      </>}
    </AdminPage>
  )
}

export function AssignmentsPage({ permissions }: { permissions: Permissions }) {
  const load = useCallback(async () => {
    const [assignments, teachers, subjects, sections] = await Promise.all([
      loadResource<Assignment>('assignments/'),
      loadResource<Teacher>('teachers/'),
      loadResource<Subject>('subjects/'),
      loadResource<Section>('sections/'),
    ])
    return {
      assignments: assignments.results,
      teachers: teachers.results,
      subjects: subjects.results,
      sections: sections.results,
    }
  }, [])
  const { state, reload } = useLoader(load)
  return (
    <AdminPage
      kicker="Administración académica"
      title="Asignaciones"
      description="Cada asignación combina docente, materia y sección."
    >
      {state.kind === 'loading' && <AdminLoading message="Cargando asignaciones…" />}
      {state.kind === 'error' && <AdminError message={state.message} onRetry={reload} />}
      {state.kind === 'ready' && (() => {
        const teacherOptions = state.data.teachers
          .filter(item => item.is_active)
          .map(item => ({ value: String(item.id), label: `${item.full_name} · ${item.username}` }))
        const subjectOptions = state.data.subjects.map(item => ({ value: String(item.id), label: item.name }))
        const sectionOptions = state.data.sections.map(item => ({
          value: String(item.id),
          label: `${item.grade} ${item.name} · ${item.academic_year_name}`,
        }))
        return <div className="resource-grid">
          <ResourcePanel
            title="Asignaciones docentes"
            description="Solo docentes activos pueden recibir nuevas asignaciones."
            endpoint="assignments/"
            fields={[
              { name: 'teacher', label: 'Docente', type: 'select', required: true, options: teacherOptions, valueType: 'number', searchable: true },
              { name: 'subject', label: 'Materia', type: 'select', required: true, options: subjectOptions, valueType: 'number' },
              { name: 'section', label: 'Sección', type: 'select', required: true, options: sectionOptions, valueType: 'number', searchable: true },
            ]}
            items={state.data.assignments}
            renderPrimary={item => `${item.teacher_name} · ${item.subject_name}`}
            renderMeta={item => [item.section_name, item.academic_year_name]}
            canCreate={permissions.manage_assignments && teacherOptions.length > 0 && subjectOptions.length > 0 && sectionOptions.length > 0}
            canEdit={permissions.manage_assignments}
            onSaved={reload}
            emptyText="Aún no hay asignaciones."
            entityLabel="asignación"
            createLabel="Nueva asignación"
            hint="Necesitas docentes activos, materias y secciones."
          />
        </div>
      })()}
    </AdminPage>
  )
}

export function TeachersPage({ permissions }: { permissions: Permissions }) {
  const load = useCallback(
    () => loadResource<Teacher>('teachers/').then(page => page.results),
    [],
  )
  const { state, reload } = useLoader(load)
  return (
    <AdminPage
      kicker="Administración académica"
      title="Docentes"
      description="Crea cuentas con rol docente. La contraseña no se muestra después de guardar."
    >
      {state.kind === 'loading' && <AdminLoading message="Cargando docentes…" />}
      {state.kind === 'error' && <AdminError message={state.message} onRetry={reload} />}
      {state.kind === 'ready' && <div className="resource-grid">
        <ResourcePanel
          title="Cuentas docentes"
          description="Activa o desactiva cuentas y actualiza sus datos."
          endpoint="teachers/"
          fields={[
            { name: 'username', label: 'Usuario', required: true, autoComplete: 'off' },
            { name: 'first_name', label: 'Nombres', required: true },
            { name: 'last_name', label: 'Apellidos', required: true },
            { name: 'password', label: 'Contraseña inicial', type: 'password', required: true, autoComplete: 'new-password' },
          ]}
          items={state.data}
          renderPrimary={item => item.full_name}
          renderMeta={item => [item.username, item.is_active ? 'Activa' : 'Inactiva']}
          canCreate={permissions.manage_teachers}
          onSaved={reload}
          emptyText="Aún no hay cuentas docentes."
          entityLabel="docente"
          createLabel="Nuevo docente"
          action={item => <>
            <TeacherRecord teacher={item} />
            {permissions.manage_teachers && <TeacherToggle teacher={item} onSaved={reload} />}
          </>}
        />
      </div>}
    </AdminPage>
  )
}

export function AuditPage() {
  return (
    <AdminPage
      kicker="Administración académica"
      title="Auditoría de eliminaciones"
      description="Borrados académicos aceptados, con su actor y referencias mínimas."
    >
      <DeletionAuditPanel />
    </AdminPage>
  )
}
