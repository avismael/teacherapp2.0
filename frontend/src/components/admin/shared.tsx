import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { LoaderCircle, Plus, RefreshCw } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Pencil } from 'lucide-react'
import { ConfirmDelete } from '@/components/confirm-delete'
import { FormDialog } from '@/components/ui/form-dialog'
import { SearchCombobox } from '@/components/ui/search-combobox'
import { ApiError, api, listPath } from '@/lib/api'

export type Option = { value: string; label: string }

export type FieldDef = {
  name: string
  label: string
  type?: 'text' | 'date' | 'password' | 'select'
  required?: boolean
  options?: Option[]
  searchable?: boolean
  valueType?: 'string' | 'number'
  placeholder?: string
  autoComplete?: string
}

export type Identified = { id: number }

export type LoadState<T> =
  | { kind: 'loading' }
  | { kind: 'ready'; data: T }
  | { kind: 'error'; message: string }

export function describeError(cause: unknown) {
  return cause instanceof ApiError
    ? cause.message
    : 'No pudimos completar la operación. Inténtalo de nuevo.'
}

export async function loadResource<T>(path: string): Promise<{ results: T[] }> {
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

export function useLoader<T>(loader: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setState({ kind: 'loading' })
    loader()
      .then(data => { if (active) setState({ kind: 'ready', data }) })
      .catch(cause => { if (active) setState({ kind: 'error', message: describeError(cause) }) })
    return () => { active = false }
  }, [loader, attempt])
  return { state, reload: () => setAttempt(value => value + 1) }
}

export function AdminPage({ kicker, title, description, action, children }: {
  kicker: string; title: string; description: string; action?: ReactNode; children: ReactNode
}) {
  const id = useId()
  return (
    <section className="content-section" aria-labelledby={id}>
      <div className="section-intro">
        <div>
          <p className="section-kicker">{kicker}</p>
          <h2 id={id}>{title}</h2>
        </div>
        <div className="section-intro-aside">
          <p>{description}</p>
          {action}
        </div>
      </div>
      {children}
    </section>
  )
}

export function AdminLoading({ message }: { message: string }) {
  return (
    <div className="loading-panel" role="status">
      <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={24} />
      <p>{message}</p>
    </div>
  )
}

export function AdminError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Alert
      variant="danger"
      title="No pudimos cargar la información"
      action={<Button variant="outline" onClick={onRetry}><RefreshCw aria-hidden="true" />Reintentar</Button>}
    >
      <p>{message}</p>
    </Alert>
  )
}

export type ResourcePanelProps<T extends Identified> = {
  title: string
  description: string
  endpoint: string
  fields: FieldDef[]
  items: T[]
  renderPrimary: (item: T) => string
  onOpen?: (item: T) => void
  renderMeta?: (item: T) => string[]
  canCreate: boolean
  canEdit?: boolean
  onSaved: () => void
  emptyText: string
  hint?: string
  action?: (item: T) => ReactNode
  entityLabel?: string
  createLabel?: string
}

export function ResourcePanel<T extends Identified>({
  title,
  description,
  endpoint,
  fields,
  items,
  renderPrimary,
  onOpen,
  renderMeta,
  canCreate,
  canEdit,
  onSaved,
  emptyText,
  hint,
  action,
  entityLabel = 'registro',
  createLabel = 'Nuevo registro',
}: ResourcePanelProps<T>) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<T | null>(null)
  const [dialog, setDialog] = useState<'create' | 'edit' | null>(null)
  const initialValues = useRef<Record<string, string>>({})
  const savingLock = useRef(false)
  const prefix = useId()
  const canManage = canEdit ?? canCreate
  const dirty = dialog !== null && fields.some(field =>
    (values[field.name] ?? '') !== (initialValues.current[field.name] ?? ''),
  )

  function update(name: string, value: string) {
    setValues(current => ({ ...current, [name]: value }))
    setError(null)
  }

  function openCreate() {
    setEditing(null)
    setValues({})
    initialValues.current = {}
    setError(null)
    setSuccess(false)
    setDialog('create')
  }

  function edit(item: T) {
    const source = item as unknown as Record<string, unknown>
    const next = Object.fromEntries(fields.map(field => [
      field.name,
      field.type === 'password' || source[field.name] == null || source[field.name] === 'unspecified'
        ? '' : String(source[field.name]),
    ]))
    setEditing(item)
    setValues(next)
    initialValues.current = next
    setError(null)
    setSuccess(false)
    setDialog('edit')
  }

  function closeDialog() {
    if (savingLock.current) return
    setDialog(null)
    setEditing(null)
    setValues({})
    initialValues.current = {}
    setError(null)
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
      initialValues.current = {}
      setEditing(null)
      setDialog(null)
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

  function renderField(field: FieldDef, index: number) {
    const id = `${prefix}-${field.name}`
    const currentValue = values[field.name] ?? ''
    const currentOption = field.options?.find(option => option.value === currentValue)
    const useCombobox = field.type === 'select' && (field.searchable || (field.options?.length ?? 0) > 8)
    return <div className="field" key={field.name}>
      {useCombobox ? <SearchCombobox
        id={id}
        label={editing && field.type === 'password' ? 'Nueva contraseña (opcional)' : field.label}
        value={currentValue}
        selectedOption={currentOption ?? (currentValue ? { value: currentValue, label: `Valor actual (#${currentValue})` } : null)}
        options={(field.options ?? []).map(option => ({ value: option.value, label: option.label }))}
        onChange={value => update(field.name, value)}
        required={field.required}
        disabled={saving}
        autoFocus={index === 0}
        placeholder={field.placeholder}
      /> : <>
        <label htmlFor={id}>{editing && field.type === 'password' ? 'Nueva contraseña (opcional)' : field.label}{field.required && !(editing && field.type === 'password') && <span aria-hidden="true"> *</span>}</label>
        {field.type === 'select' ? (
          <select
            id={id}
            value={currentValue}
            onChange={event => update(field.name, event.target.value)}
            disabled={saving}
            required={field.required}
            data-autofocus={index === 0 ? '' : undefined}
          >
            <option value="">Selecciona…</option>
            {editing && currentValue && !currentOption && <option value={currentValue}>Valor actual (#{currentValue})</option>}
            {(field.options ?? []).map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            type={field.type ?? 'text'}
            value={currentValue}
            onChange={event => update(field.name, event.target.value)}
            disabled={saving}
            required={field.required && !(editing && field.type === 'password')}
            placeholder={field.placeholder}
            autoComplete={field.autoComplete ?? 'off'}
            data-autofocus={index === 0 ? '' : undefined}
          />
        )}
      </>}
    </div>
  }

  const dialogTitle = dialog === 'edit' ? `Editar ${entityLabel}` : createLabel

  return (
    <article className="resource-panel">
      <div className="resource-heading">
        <div>
          <div className="resource-title-row"><h3>{title}</h3><Badge>{items.length}</Badge></div>
          <p className="resource-description">{description}</p>
        </div>
        {canCreate && <Button variant="outline" onClick={openCreate}><Plus aria-hidden="true" />{createLabel}</Button>}
      </div>

      {!canCreate && <p className="resource-hint">{hint ?? 'Tu rol puede consultar este listado, pero no crear registros.'}</p>}
      {success && <Alert variant="success" className="alert-spaced">Registro guardado.</Alert>}

      {items.length === 0 ? (
        <div className="record-empty">
          <p>{emptyText}</p>
          {canCreate && <Button variant="outline" onClick={openCreate}><Plus aria-hidden="true" />Crear {entityLabel}</Button>}
        </div>
      ) : (
        <ul className="record-list">
          {items.map(item => (
            <li className="record" key={item.id}>
              <div className="record-main">
                {onOpen
                  ? <Button variant="outline" onClick={() => onOpen(item)}>{renderPrimary(item)}</Button>
                  : <strong>{renderPrimary(item)}</strong>}
                {renderMeta && <span>{renderMeta(item).filter(Boolean).join(' · ')}</span>}
              </div>
              {action?.(item)}
              {canManage && <div className="kanban-controls">
                <Button variant="outline" className="admin-action" disabled={saving} aria-label={`Editar ${renderPrimary(item)}`} onClick={() => edit(item)}><Pencil aria-hidden="true" /><span className="admin-action-label">Editar</span></Button>
                <ConfirmDelete label={renderPrimary(item)} disabled={saving} onDelete={() => api.delete(`${endpoint}${item.id}/`)} onDeleted={() => {
                  if (editing?.id === item.id) { setDialog(null); setEditing(null); setValues({}) }
                  setError(null); setSuccess(true); onSaved()
                }} />
              </div>}
            </li>
          ))}
        </ul>
      )}

      {dialog && <FormDialog
        title={dialogTitle}
        description={dialog === 'edit' ? `Actualiza los datos de ${renderPrimary(editing as T)}.` : description}
        busy={saving}
        dirty={dirty}
        onClose={closeDialog}
        onSubmit={event => void handleSubmit(event)}
        footer={<div className="form-dialog-actions">
          <Button variant="outline" disabled={saving} onClick={closeDialog}>Cancelar</Button>
          <Button type="submit" disabled={saving}>
            {saving && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
            {saving ? 'Guardando…' : dialog === 'edit' ? 'Guardar cambios' : `Crear ${entityLabel}`}
          </Button>
        </div>}
      >
        {editing && <Alert variant="info" className="alert-form">Editando: {renderPrimary(editing)}</Alert>}
        {fields.map(renderField)}
        {error && <Alert variant="danger" className="alert-form">{error}</Alert>}
      </FormDialog>}
    </article>
  )
}
