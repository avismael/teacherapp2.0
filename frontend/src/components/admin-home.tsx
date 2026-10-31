import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { LoaderCircle, RefreshCw } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ConfirmDelete } from '@/components/confirm-delete'
import { ApiError, api, listPath } from '@/lib/api'
import type {
  AcademicYear,
  Assignment,
  Enrollment,
  Permissions,
  Section,
  Student,
  Subject,
  Teacher,
} from '@/types'

type Option = { value: string; label: string }

type FieldDef = {
  name: string
  label: string
  type?: 'text' | 'date' | 'password' | 'select'
  required?: boolean
  options?: Option[]
  valueType?: 'string' | 'number'
  placeholder?: string
  autoComplete?: string
}

type Identified = { id: number }

type Data = {
  years: AcademicYear[]
  sections: Section[]
  subjects: Subject[]
  students: Student[]
  enrollments: Enrollment[]
  assignments: Assignment[]
  teachers: Teacher[]
}

type TabId = 'catalogs' | 'enrollment' | 'assignments' | 'teachers' | 'audit'

const TABS: { id: TabId; label: string }[] = [
  { id: 'catalogs', label: 'Catálogos' },
  { id: 'enrollment', label: 'Estudiantes y matrículas' },
  { id: 'assignments', label: 'Asignaciones' },
  { id: 'teachers', label: 'Docentes' },
  { id: 'audit', label: 'Auditoría de eliminaciones' },
]

function describeError(cause: unknown) {
  return cause instanceof ApiError
    ? cause.message
    : 'No pudimos completar la operación. Inténtalo de nuevo.'
}

async function loadResource<T>(path: string): Promise<{ results: T[] }> {
  const results: T[] = []
  let next: string | null = listPath(path)
  while (next) {
    const page: { results: T[]; next?: string | null } = await api.get(next)
    results.push(...page.results)
    if (page.next) {
      const url: URL = new URL(page.next, window.location.origin)
      next = url.pathname.replace(/^\/api\//, '') + url.search
    } else next = null
  }
  return { results }
}

export function AdminHome({ permissions }: { permissions: Permissions }) {
  const [tab, setTab] = useState<TabId>('catalogs')
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setError(null)
    Promise.all([
      loadResource<AcademicYear>('academic-years/'),
      loadResource<Section>('sections/'),
      loadResource<Subject>('subjects/'),
      loadResource<Student>('students/'),
      loadResource<Enrollment>('enrollments/'),
      loadResource<Assignment>('assignments/'),
      loadResource<Teacher>('teachers/'),
    ])
      .then(([years, sections, subjects, students, enrollments, assignments, teachers]) => {
        if (!active) return
        setData({
          years: years.results,
          sections: sections.results,
          subjects: subjects.results,
          students: students.results,
          enrollments: enrollments.results,
          assignments: assignments.results,
          teachers: teachers.results,
        })
      })
      .catch(cause => {
        if (active) setError(describeError(cause))
      })
    return () => {
      active = false
    }
  }, [attempt])

  function reload() {
    setAttempt(value => value + 1)
  }

  if (error) {
    return (
      <section className="content-section">
        <Alert
          variant="danger"
          title="No pudimos cargar la administración"
          action={<Button variant="outline" onClick={reload}><RefreshCw aria-hidden="true" />Reintentar</Button>}
        >
          <p>{error}</p>
        </Alert>
      </section>
    )
  }

  if (!data) {
    return (
      <section className="content-section">
        <div className="loading-panel" role="status">
          <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={24} />
          <p>Cargando catálogos y registros…</p>
        </div>
      </section>
    )
  }

  const yearOptions = data.years.map(item => ({ value: String(item.id), label: item.name }))
  const sectionOptions = data.sections.map(item => ({
    value: String(item.id),
    label: `${item.grade} ${item.name} · ${item.academic_year_name}`,
  }))
  const subjectOptions = data.subjects.map(item => ({ value: String(item.id), label: item.name }))
  const studentOptions = data.students.map(item => ({ value: String(item.id), label: `${item.full_name} · ${item.nie}` }))
  const teacherOptions = data.teachers
    .filter(item => item.is_active)
    .map(item => ({ value: String(item.id), label: `${item.full_name} · ${item.username}` }))

  return (
    <section className="content-section" aria-labelledby="admin-heading">
      <div className="section-intro">
        <div>
          <p className="section-kicker">Administración académica</p>
          <h2 id="admin-heading">Organiza el año escolar</h2>
        </div>
        <p>Crea, edita o elimina registros vacíos. Si hay historial, el servidor explica el bloqueo.</p>
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Áreas de administración">
        {TABS.filter(item => item.id !== 'audit' || permissions.manage_catalogs).map(item => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`tab-button${tab === item.id ? ' is-active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'audit' && permissions.manage_catalogs && <DeletionAuditPanel />}

      {tab === 'catalogs' && (
        <div className="resource-grid">
          <ResourcePanel
            title="Años lectivos"
            description="El año agrupa secciones, matrículas y asignaciones."
            endpoint="academic-years/"
            fields={[
              { name: 'name', label: 'Nombre', required: true, placeholder: '2026' },
              { name: 'start_date', label: 'Inicio', type: 'date' },
              { name: 'end_date', label: 'Fin', type: 'date' },
            ]}
            items={data.years}
            renderPrimary={item => item.name}
            renderMeta={item => [item.start_date && `Inicio ${item.start_date}`, item.end_date && `Fin ${item.end_date}`].filter(Boolean) as string[]}
            canCreate={permissions.manage_catalogs}
            onSaved={reload}
            emptyText="Aún no hay años lectivos."
          />
          <ResourcePanel
            title="Secciones"
            description="Una sección pertenece a un año lectivo y a un grado."
            endpoint="sections/"
            fields={[
              { name: 'grade', label: 'Grado', required: true, placeholder: '1°' },
              { name: 'name', label: 'Sección', required: true, placeholder: 'A' },
              { name: 'academic_year', label: 'Año lectivo', type: 'select', required: true, options: yearOptions, valueType: 'number' },
            ]}
            items={data.sections}
            renderPrimary={item => `${item.grade} ${item.name}`}
            renderMeta={item => [item.academic_year_name]}
            canCreate={permissions.manage_catalogs && yearOptions.length > 0}
            onSaved={reload}
            emptyText="Aún no hay secciones."
            hint={yearOptions.length === 0 ? 'Crea primero un año lectivo.' : undefined}
          />
          <ResourcePanel
            title="Materias"
            description="Catálogo de materias que se asignan a las secciones."
            endpoint="subjects/"
            fields={[{ name: 'name', label: 'Nombre', required: true, placeholder: 'Matemática' }]}
            items={data.subjects}
            renderPrimary={item => item.name}
            canCreate={permissions.manage_catalogs}
            onSaved={reload}
            emptyText="Aún no hay materias."
          />
        </div>
      )}

      {tab === 'enrollment' && (
        <div className="resource-grid">
          <ResourcePanel
            title="Estudiantes"
            description="El NIE identifica al estudiante y conserva sus ceros iniciales."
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
            items={data.students}
            renderPrimary={item => item.full_name}
            renderMeta={item => [`NIE ${item.nie}`, item.gender_label]}
            canCreate={permissions.manage_enrollments}
            onSaved={reload}
            emptyText="Aún no hay estudiantes."
            action={permissions.manage_enrollments
              ? item => <StudentGenderEditor student={item} onSaved={reload} />
              : undefined}
          />
          <ResourcePanel
            title="Matrículas"
            description="Una matrícula activa por estudiante y año. Conserva el historial al retirar."
            endpoint="enrollments/"
            fields={[
              { name: 'student', label: 'Estudiante', type: 'select', required: true, options: studentOptions, valueType: 'number' },
              { name: 'section', label: 'Sección', type: 'select', required: true, options: sectionOptions, valueType: 'number' },
              {
                name: 'status',
                label: 'Estado',
                type: 'select',
                required: true,
                options: [
                  { value: 'active', label: 'Activa' },
                  { value: 'withdrawn', label: 'Retirada' },
                ],
              },
            ]}
            items={data.enrollments}
            renderPrimary={item => item.student_name}
            renderMeta={item => [`NIE ${item.student_nie}`, item.section_name, item.status === 'active' ? 'Activa' : 'Retirada']}
            action={permissions.manage_enrollments ? item => <EnrollmentStatus enrollment={item} onSaved={reload} /> : undefined}
            canCreate={permissions.manage_enrollments && studentOptions.length > 0 && sectionOptions.length > 0}
            canEdit={permissions.manage_enrollments}
            onSaved={reload}
            emptyText="Aún no hay matrículas."
            hint={studentOptions.length === 0 || sectionOptions.length === 0 ? 'Necesitas al menos un estudiante y una sección.' : undefined}
          />
        </div>
      )}

      {tab === 'assignments' && (
        <div className="resource-grid">
          <ResourcePanel
            title="Asignaciones docentes"
            description="Cada asignación combina docente, materia y sección. Solo docentes activos."
            endpoint="assignments/"
            fields={[
              { name: 'teacher', label: 'Docente', type: 'select', required: true, options: teacherOptions, valueType: 'number' },
              { name: 'subject', label: 'Materia', type: 'select', required: true, options: subjectOptions, valueType: 'number' },
              { name: 'section', label: 'Sección', type: 'select', required: true, options: sectionOptions, valueType: 'number' },
            ]}
            items={data.assignments}
            renderPrimary={item => `${item.teacher_name} · ${item.subject_name}`}
            renderMeta={item => [item.section_name, item.academic_year_name]}
            canCreate={permissions.manage_assignments && teacherOptions.length > 0 && subjectOptions.length > 0 && sectionOptions.length > 0}
            canEdit={permissions.manage_assignments}
            onSaved={reload}
            emptyText="Aún no hay asignaciones."
            hint={teacherOptions.length === 0 ? 'Necesitas docentes activos, materias y secciones.' : undefined}
          />
        </div>
      )}

      {tab === 'teachers' && (
        <div className="resource-grid">
          <ResourcePanel
            title="Cuentas docentes"
            description="Crea cuentas con rol docente. La contraseña no se muestra después de guardar."
            endpoint="teachers/"
            fields={[
              { name: 'username', label: 'Usuario', required: true, autoComplete: 'off' },
              { name: 'first_name', label: 'Nombres', required: true },
              { name: 'last_name', label: 'Apellidos', required: true },
              { name: 'password', label: 'Contraseña inicial', type: 'password', required: true, autoComplete: 'new-password' },
            ]}
            items={data.teachers}
            renderPrimary={item => item.full_name}
            renderMeta={item => [item.username, item.is_active ? 'Activa' : 'Inactiva']}
            canCreate={permissions.manage_teachers}
            onSaved={reload}
            emptyText="Aún no hay cuentas docentes."
            action={
              permissions.manage_teachers
                ? item => <TeacherToggle teacher={item} onSaved={reload} />
                : undefined
            }
          />
        </div>
      )}
    </section>
  )
}

type ResourcePanelProps<T extends Identified> = {
  title: string
  description: string
  endpoint: string
  fields: FieldDef[]
  items: T[]
  renderPrimary: (item: T) => string
  renderMeta?: (item: T) => string[]
  canCreate: boolean
  canEdit?: boolean
  onSaved: () => void
  emptyText: string
  hint?: string
  action?: (item: T) => ReactNode
}

function ResourcePanel<T extends Identified>({
  title,
  description,
  endpoint,
  fields,
  items,
  renderPrimary,
  renderMeta,
  canCreate,
  canEdit,
  onSaved,
  emptyText,
  hint,
  action,
}: ResourcePanelProps<T>) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<T | null>(null)
  const firstField = useRef<HTMLInputElement | HTMLSelectElement | null>(null)
  const savingLock = useRef(false)
  const prefix = useId()
  const canManage = canEdit ?? canCreate

  function update(name: string, value: string) {
    setValues(current => ({ ...current, [name]: value }))
    setError(null)
    setSuccess(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingLock.current) return
    setError(null)
    setSuccess(false)
    const payload: Record<string, unknown> = {}
    for (const field of fields) {
      const raw = (values[field.name] ?? '').trim()
      if (!raw) {
        if (editing && field.type === 'password') continue
        if (field.required) {
          setError(`Completa «${field.label}».`)
          return
        }
        if (editing) payload[field.name] = field.type === 'date' ? null : ''
        continue
      }
      payload[field.name] = field.valueType === 'number' ? Number(raw) : raw
    }
    setSaving(true)
    savingLock.current = true
    try {
      if (editing) await api.patch(`${endpoint}${editing.id}/`, payload)
      else await api.post(endpoint, payload)
      setValues({})
      setEditing(null)
      setSuccess(true)
      onSaved()
    } catch (cause) {
      if (cause instanceof ApiError && cause.fields) {
        const labels = new Map(fields.map(field => [field.name, field.label]))
        const details = Object.entries(cause.fields)
          .map(([name, messages]) => `${labels.get(name) ?? name}: ${messages.join(' ')}`)
          .join(' ')
        setError(details || cause.message)
      } else {
        setError(describeError(cause))
      }
    } finally {
      setSaving(false)
      savingLock.current = false
    }
  }

  function edit(item: T) {
    const source = item as unknown as Record<string, unknown>
    setEditing(item)
    setValues(Object.fromEntries(fields.map(field => [
      field.name,
      field.type === 'password' || source[field.name] == null || source[field.name] === 'unspecified'
        ? '' : String(source[field.name]),
    ])))
    setError(null); setSuccess(false)
    window.setTimeout(() => firstField.current?.focus(), 0)
  }

  return (
    <article className="resource-panel">
      <div className="resource-heading">
        <h3>{title}</h3>
        <Badge>{items.length}</Badge>
      </div>
      <p className="resource-description">{description}</p>

      {(canCreate || (canManage && editing)) ? (
        <form className="resource-form" onSubmit={handleSubmit} noValidate>
          {editing && <Alert variant="info" className="alert-form">Editando: {renderPrimary(editing)}</Alert>}
          {fields.map((field, index) => {
            const id = `${prefix}-${field.name}`
            return (
              <div className="field" key={field.name}>
                <label htmlFor={id}>{editing && field.type === 'password' ? 'Nueva contraseña (opcional)' : field.label}{field.required && !(editing && field.type === 'password') && <span aria-hidden="true"> *</span>}</label>
                {field.type === 'select' ? (
                  <select
                    ref={element => { if (index === 0) firstField.current = element }}
                    id={id}
                    value={values[field.name] ?? ''}
                    onChange={event => update(field.name, event.target.value)}
                    disabled={saving}
                    required={field.required}
                  >
                    <option value="">Selecciona…</option>
                    {editing && values[field.name] && !(field.options ?? []).some(option => String(option.value) === values[field.name]) && <option value={values[field.name]}>Valor actual (#{values[field.name]})</option>}
                    {(field.options ?? []).map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    ref={element => { if (index === 0) firstField.current = element }}
                    id={id}
                    type={field.type ?? 'text'}
                    value={values[field.name] ?? ''}
                    onChange={event => update(field.name, event.target.value)}
                    disabled={saving}
                    required={field.required && !(editing && field.type === 'password')}
                    placeholder={field.placeholder}
                    autoComplete={field.autoComplete ?? 'off'}
                  />
                )}
              </div>
            )
          })}
          {error && <Alert variant="danger" className="alert-form">{error}</Alert>}
          {success && <Alert variant="success" className="alert-form">Registro guardado.</Alert>}
          <Button type="submit" disabled={saving}>
            {saving && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : `Agregar a ${title.toLowerCase()}`}
          </Button>
          {editing && <Button variant="outline" disabled={saving} onClick={() => { setEditing(null); setValues({}); setError(null); setSuccess(false) }}>Cancelar edición</Button>}
        </form>
      ) : (
        <p className="resource-hint">{hint ?? 'Tu rol puede consultar este listado, pero no crear registros.'}</p>
      )}

      {items.length === 0 ? (
        <p className="record-empty">{emptyText}</p>
      ) : (
        <ul className="record-list">
          {items.map(item => (
            <li className="record" key={item.id}>
              <div className="record-main">
                <strong>{renderPrimary(item)}</strong>
                {renderMeta && <span>{renderMeta(item).filter(Boolean).join(' · ')}</span>}
              </div>
              {action?.(item)}
              {canManage && <div className="kanban-controls">
                <Button variant="outline" disabled={saving} aria-label={`Editar ${renderPrimary(item)}`} onClick={() => edit(item)}>Editar</Button>
                <ConfirmDelete label={renderPrimary(item)} disabled={saving} onDelete={() => api.delete(`${endpoint}${item.id}/`)} onDeleted={() => {
                  if (editing?.id === item.id) { setEditing(null); setValues({}) }
                  setError(null); setSuccess(true); onSaved()
                }} />
              </div>}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

function EnrollmentStatus({ enrollment, onSaved }: { enrollment: Enrollment; onSaved: () => void }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  return <div>
    <Button variant="outline" disabled={pending} onClick={async () => {
      setPending(true); setError('')
      try {
        await api.patch(`enrollments/${enrollment.id}/`, { status: enrollment.status === 'active' ? 'withdrawn' : 'active' })
        onSaved()
      } catch (cause) { setError(describeError(cause)) }
      finally { setPending(false) }
    }}>{pending ? 'Guardando…' : enrollment.status === 'active' ? 'Retirar matrícula' : 'Reactivar matrícula'}</Button>
    {error && <Alert variant="danger" className="alert-inline">{error}</Alert>}
  </div>
}

type AuditRow = { id: number; entity: string; object_id: number; label: string; actor_name: string; created_at: string; snapshot: Record<string, string> }

function DeletionAuditPanel() {
  const [rows, setRows] = useState<AuditRow[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setLoading(true)
    loadResource<AuditRow>('deletion-audit/').then(page => {
      if (active) { setRows(page.results); setError('') }
    }).catch(cause => { if (active) setError(describeError(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt])
  return <article className="resource-panel">
    <h3>Auditoría de eliminaciones</h3>
    {loading && <p role="status">Cargando auditoría…</p>}
    {error && <Alert
      variant="danger"
      className="alert-spaced"
      action={<Button onClick={() => setAttempt(a => a + 1)}>Reintentar</Button>}
    >{error}</Alert>}
    {!loading && !error && !rows.length && <p>No hay eliminaciones registradas.</p>}
    <ul className="record-list">{rows.map(row => <li className="record" key={row.id}>
      <div className="record-main"><strong>{row.label}</strong><span>{row.entity} #{row.object_id} · {row.actor_name} · {new Date(row.created_at).toLocaleString('es-SV')}</span>
        <details><summary>Referencias conservadas</summary><dl>{Object.entries(row.snapshot).map(([field, value]) => <div key={field}><dt>{field}</dt><dd>{value}</dd></div>)}</dl></details>
      </div>
    </li>)}</ul>
  </article>
}

function StudentGenderEditor({ student, onSaved }: { student: Student; onSaved: () => void }) {
  const [value, setValue] = useState(student.gender === 'unspecified' ? '' : student.gender)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const id = `student-gender-${student.id}`

  async function save() {
    if (!value || value === student.gender) return
    setPending(true)
    setError(null)
    try {
      await api.patch(`students/${student.id}/`, { gender: value })
      onSaved()
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="gender-editor">
      <label htmlFor={id}>Género</label>
      <select
        id={id}
        value={value}
        disabled={pending}
        onChange={event => { setValue(event.target.value); setError(null) }}
      >
        <option value="">{student.gender === 'unspecified' ? 'Sin definir' : 'Selecciona…'}</option>
        <option value="female">Femenino</option>
        <option value="male">Masculino</option>
      </select>
      <Button variant="outline" onClick={save} disabled={pending || !value || value === student.gender}>
        {pending ? 'Guardando…' : 'Guardar'}
      </Button>
      {error && <Alert variant="danger" className="alert-inline">{error}</Alert>}
    </div>
  )
}

function TeacherToggle({ teacher, onSaved }: { teacher: Teacher; onSaved: () => void }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function toggle() {
    setPending(true)
    setError(null)
    try {
      await api.patch(`teachers/${teacher.id}/`, { is_active: !teacher.is_active })
      onSaved()
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="record-action">
      <Button variant="ghost" onClick={toggle} disabled={pending}>
        {pending ? 'Guardando…' : teacher.is_active ? 'Desactivar' : 'Activar'}
      </Button>
      {error && <Alert variant="danger" className="alert-inline">{error}</Alert>}
    </div>
  )
}
