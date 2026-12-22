import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

type FormDialogProps = {
  title: string
  description?: string
  busy?: boolean
  dirty?: boolean
  className?: string
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  children: ReactNode
  footer: ReactNode
  header?: (args: { titleId: string; descriptionId?: string; requestClose: () => void }) => ReactNode
}

export function FormDialog({
  title,
  description,
  busy = false,
  dirty = false,
  className = '',
  onClose,
  onSubmit,
  children,
  footer,
  header,
}: FormDialogProps) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const [discardOpen, setDiscardOpen] = useState(false)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (typeof element.showModal === 'function') element.showModal()
    else element.setAttribute('open', '')
    const target = element.querySelector<HTMLElement>('[data-autofocus], input, select, textarea')
    target?.focus()
    return () => {
      if (element.open && typeof element.close === 'function') element.close()
      if (returnFocus.current?.isConnected) returnFocus.current.focus()
    }
  }, [])

  useEffect(() => {
    if (!dirty) setDiscardOpen(false)
  }, [dirty])

  function requestClose() {
    if (busy) return
    if (dirty && !discardOpen) {
      setDiscardOpen(true)
      return
    }
    if (dirty && discardOpen) {
      setDiscardOpen(false)
      return
    }
    onClose()
  }

  return <dialog
    ref={dialog}
    className={`form-dialog${className ? ` ${className}` : ''}`}
    aria-modal="true"
    aria-labelledby={`${id}-title`}
    aria-describedby={description ? `${id}-description` : undefined}
    onCancel={event => { event.preventDefault(); requestClose() }}
  >
    <form className="form-dialog-form" onSubmit={onSubmit} noValidate>
      {header ? header({ titleId: `${id}-title`, descriptionId: description ? `${id}-description` : undefined, requestClose }) : (
        <header className="form-dialog-header">
          <div>
            <h3 id={`${id}-title`}>{title}</h3>
            {description && <p id={`${id}-description`}>{description}</p>}
          </div>
          <Button type="button" variant="ghost" aria-label="Cerrar" disabled={busy} onClick={requestClose}>
            <X aria-hidden="true" />
          </Button>
        </header>
      )}
      <div className="form-dialog-body">
        {children}
      </div>
      <footer className="form-dialog-footer">
        {discardOpen ? <div className="form-dialog-discard">
          <Alert variant="warning" title="Hay cambios sin guardar">
            Puedes seguir editando o descartar los cambios.
          </Alert>
          <div className="form-dialog-actions">
            <Button type="button" variant="outline" disabled={busy} onClick={() => setDiscardOpen(false)}>Seguir editando</Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={onClose}>Descartar cambios</Button>
          </div>
        </div> : footer}
      </footer>
    </form>
  </dialog>
}
