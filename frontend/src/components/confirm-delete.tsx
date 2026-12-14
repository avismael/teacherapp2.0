import { useEffect, useId, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api'

/** Confirmación modal nativa: foco en Cancelar y retorno al disparador. */
export function ConfirmDelete({ label, onDelete, disabled = false, onDeleted, description, beforeOpen, iconOnly = false }: {
  label: string; onDelete: () => Promise<unknown>; disabled?: boolean
  onDeleted?: () => void; description?: string
  beforeOpen?: () => boolean; iconOnly?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [blockers, setBlockers] = useState<string[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const id = useId()
  const lock = useRef(false)

  useEffect(() => {
    if (!open || !dialog.current) return
    if (typeof dialog.current.showModal === 'function') dialog.current.showModal()
    else dialog.current.setAttribute('open', '')
    cancel.current?.focus()
    return () => { if (trigger.current?.isConnected) trigger.current.focus() }
  }, [open])

  async function confirm() {
    if (lock.current) return
    lock.current = true; setPending(true); setError(''); setBlockers([])
    try {
      await onDelete()
      setOpen(false)
      onDeleted?.()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No pudimos eliminar. Reintenta.')
      if (cause instanceof ApiError && Array.isArray(cause.payload?.blockers)) {
        setBlockers(cause.payload.blockers.filter((value): value is string => typeof value === 'string'))
      }
    } finally { lock.current = false; setPending(false) }
  }

  return <>
    <Button ref={trigger} variant="outline" className={iconOnly ? 'delete-trigger icon-button' : 'delete-trigger'} disabled={disabled} aria-label={`Eliminar ${label}`} onClick={() => {
      if (beforeOpen && !beforeOpen()) return
      setError(''); setBlockers([]); setOpen(true)
    }}>{iconOnly ? <Trash2 aria-hidden="true" /> : <><Trash2 aria-hidden="true" /><span className="admin-action-label">Eliminar</span></>}</Button>
    {open && <dialog ref={dialog} className="delete-dialog" role="alertdialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`} onCancel={event => {
      event.preventDefault(); if (!pending) setOpen(false)
    }}>
      <h3 id={`${id}-title`}>Eliminar {label}</h3>
      <p id={`${id}-description`}>{description ?? 'Esta eliminación es definitiva. El servidor la rechazará si el registro tiene historial o está en uso.'}</p>
      {error && <Alert variant="danger">
        <p>{error}</p>
        {blockers.length > 0 && <ul>{blockers.map(item => <li key={item}>{item}</li>)}</ul>}
      </Alert>}
      <div className="kanban-controls">
        <Button ref={cancel} variant="outline" disabled={pending} onClick={() => setOpen(false)}>Cancelar</Button>
        <Button className="delete-confirm" disabled={pending} onClick={() => void confirm()}>{pending ? 'Eliminando…' : 'Confirmar eliminación'}</Button>
      </div>
    </dialog>}
  </>
}
