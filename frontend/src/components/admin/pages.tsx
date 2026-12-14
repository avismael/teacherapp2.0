import { useCallback, useEffect, useState } from 'react'
import type {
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
import { AdminError, AdminLoading, AdminPage, loadResource, ResourcePanel, useLoader } from './shared'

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
    const [years, sections, teachers] = await Promise.all([
      loadResource<AcademicYear>('academic-years/'),
      loadResource<Section>('sections/'),
      loadResource<Teacher>('teachers/'),
    ])
    return { years: years.results, sections: sections.results, teachers: teachers.results }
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
          { value: 'night', label: 'Nocturno' },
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
            renderMeta={item => [item.academic_year_name, item.shift_label && `Turno ${item.shift_label}`, item.lead_teacher_name && `Orientador: ${item.lead_teacher_name}`].filter(Boolean) as string[]}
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
          fields={[{ name: 'name', label: 'Nombre', required: true, placeholder: 'Matemática' }]}
          items={state.data}
          renderPrimary={item => item.name}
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

export function StudentsPage({ permissions }: { permissions: Permissions }) {
  const [input, setInput] = useState('')
  const [term, setTerm] = useState('')
  // La búsqueda va al servidor, con una pausa para no consultar en cada tecla.
  useEffect(() => {
    const timer = window.setTimeout(() => setTerm(input.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [input])
  const load = useCallback(
    () => loadResource<Student>(term ? `students/?search=${encodeURIComponent(term)}` : 'students/')
      .then(page => page.results),
    [term],
  )
  const { state, reload } = useLoader(load)
  return (
    <AdminPage
      kicker="Administración académica"
      title="Estudiantes"
      description="El NIE identifica al estudiante y conserva sus ceros iniciales. La sección mostrada es la matrícula activa del año más reciente."
    >
      {state.kind === 'loading' && <AdminLoading message="Cargando estudiantes…" />}
      {state.kind === 'error' && <AdminError message={state.message} onRetry={reload} />}
      {state.kind === 'ready' && <div className="resource-grid">
        <div className="admin-search">
          <input
            type="search"
            value={input}
            placeholder="Buscar por nombre o NIE"
            aria-label="Buscar estudiante por nombre o NIE"
            onChange={event => setInput(event.target.value)}
          />
          <span role="status" aria-live="polite">
            {term
              ? `${state.data.length} ${state.data.length === 1 ? 'coincidencia' : 'coincidencias'}`
              : `${state.data.length} estudiantes`}
          </span>
        </div>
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
          items={state.data}
          renderPrimary={item => item.full_name}
          renderMeta={item => [
            `NIE ${item.nie}`,
            item.gender_label,
            item.section_name
              ? `${item.section_name} · ${item.academic_year_name ?? ''}`.trim()
              : 'Sin matrícula activa',
          ]}
          canCreate={permissions.manage_enrollments}
          onSaved={reload}
          emptyText="Aún no hay estudiantes."
          entityLabel="estudiante"
          createLabel="Nuevo estudiante"
          action={permissions.manage_enrollments
            ? item => <StudentGenderEditor student={item} onSaved={reload} />
            : undefined}
        />
      </div>}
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
          action={permissions.manage_teachers
            ? item => <TeacherToggle teacher={item} onSaved={reload} />
            : undefined}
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
