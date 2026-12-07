import { useId, useRef, useState } from 'react'
import { Pencil } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FormDialog } from '@/components/ui/form-dialog'
import { ConfirmDelete } from '@/components/confirm-delete'
import { api } from '@/lib/api'

type EditField = { name: string; label: string; value: string | number | null; type?: 'text' | 'date' | 'number'; required?: boolean }

export function RecordActions({ label, endpoint, fields, disabled, onSaved, beforeAction, iconOnly = false, editForm = 'inline' }: {
  label: string; endpoint: string; fields: EditField[]; disabled?: boolean
  onSaved: () => void; beforeAction?: () => boolean; iconOnly?: boolean
  editForm?: 'inline' | 'dialog'
}) {
  const [editing, setEditing] = useState(false)
  const [values, setValues] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)
  const prefix = useId()

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (lock.current || disabled) return
    lock.current = true; setBusy(true); setError('')
    try {
      const payload = Object.fromEntries(fields.map(field => [
        field.name, field.type === 'date' ? values[field.name] || null
          : field.type === 'number' ? Number(values[field.name]) : values[field.name].trim(),
      ]))
      await api.patch(endpoint, payload)
      setEditing(false); onSaved()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No pudimos guardar. Reintenta.') }
    finally { lock.current = false; setBusy(false) }
  }

  const inputs = fields.map((field, index) => <div className="field" key={field.name}>
    <label htmlFor={`${prefix}-${field.name}`}>{field.label}</label>
    <input autoFocus={index === 0} id={`${prefix}-${field.name}`} type={field.type ?? 'text'} required={field.required} step={field.type === 'number' ? '.01' : undefined} disabled={disabled || busy} value={values[field.name] ?? ''} onChange={e => setValues(v => ({ ...v, [field.name]: e.target.value }))} />
  </div>)

  const closeEditor = () => { setEditing(false); setError('') }

  return <div className="record-actions">
    <div className="kanban-controls">
      <Button variant="outline" className={iconOnly ? 'icon-button' : undefined} disabled={disabled || busy} aria-label={`Editar ${label}`} onClick={() => {
        if (beforeAction && !beforeAction()) return
        setValues(Object.fromEntries(fields.map(field => [field.name, String(field.value ?? '')])))
        setError(''); setEditing(true)
      }}>{iconOnly ? <Pencil aria-hidden="true" /> : 'Editar'}</Button>
      <ConfirmDelete label={label} disabled={disabled || busy} beforeOpen={beforeAction} onDelete={() => api.delete(endpoint)} onDeleted={onSaved} iconOnly={iconOnly} />
    </div>
    {editing && editForm === 'dialog' && <FormDialog
      title={`Editar ${label}`}
      busy={busy}
      onClose={closeEditor}
      onSubmit={save}
      footer={<>
        <Button type="button" variant="outline" disabled={busy} onClick={closeEditor}>Cancelar edición</Button>
        <Button type="submit" disabled={disabled || busy}>{busy ? 'Guardando…' : 'Guardar cambios'}</Button>
      </>}
    >
      {inputs}
      {error && <Alert variant="danger" className="alert-form">{error}</Alert>}
    </FormDialog>}
    {editing && editForm === 'inline' && <form className="resource-form" aria-label={`Editar ${label}`} onSubmit={save}>
      <h4>Editar {label}</h4>
      {inputs}
      {error && <Alert variant="danger" className="alert-form">{error}</Alert>}
      <div className="kanban-controls"><Button disabled={disabled || busy} type="submit">{busy ? 'Guardando…' : 'Guardar cambios'}</Button><Button variant="outline" disabled={busy} onClick={closeEditor}>Cancelar edición</Button></div>
    </form>}
  </div>
}
