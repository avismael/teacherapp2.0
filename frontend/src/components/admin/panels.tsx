import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import type { Enrollment, Student, Teacher } from '@/types'
import { describeError, loadResource } from './shared'

export function EnrollmentStatus({ enrollment, onSaved }: { enrollment: Enrollment; onSaved: () => void }) {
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

export function StudentGenderEditor({ student, onSaved }: { student: Student; onSaved: () => void }) {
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
      <Button variant="outline" className="admin-action" aria-label={`Guardar género de ${student.full_name}`} onClick={save} disabled={pending || !value || value === student.gender}>
        <Save aria-hidden="true" /><span className="admin-action-label">{pending ? 'Guardando…' : 'Guardar'}</span>
      </Button>
      {error && <Alert variant="danger" className="alert-inline">{error}</Alert>}
    </div>
  )
}

export function TeacherToggle({ teacher, onSaved }: { teacher: Teacher; onSaved: () => void }) {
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

type AuditRow = {
  id: number
  entity: string
  object_id: number
  label: string
  actor_name: string
  created_at: string
  snapshot: Record<string, string>
}

export function DeletionAuditPanel() {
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
