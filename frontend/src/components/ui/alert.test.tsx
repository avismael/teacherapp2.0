import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Alert } from './alert'

describe('Alert', () => {
  it('usa role alert para errores y advertencias', () => {
    const { rerender } = render(<Alert variant="danger" title="No se pudo guardar">Revisa la conexión.</Alert>)
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo guardar')
    expect(screen.getByRole('alert')).toHaveAttribute('aria-atomic', 'true')
    rerender(<Alert variant="warning">Necesitas recargar.</Alert>)
    expect(screen.getByRole('alert')).toHaveTextContent('Necesitas recargar')
  })

  it('anuncia éxito e información de forma cortés', () => {
    render(<>
      <Alert variant="success">Registro guardado.</Alert>
      <Alert variant="info" icon={false}>Editando materia.</Alert>
    </>)
    expect(screen.getAllByRole('status')).toHaveLength(2)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('conserva la acción dentro del aviso y permite sobrescribir el rol', () => {
    render(<Alert variant="warning" role="status" action={<button type="button">Recargar</button>}>
      Contenido largo con <strong>detalle</strong> y lista.
      <ul><li>Primer bloqueo</li><li>Segundo bloqueo</li></ul>
    </Alert>)
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Contenido largo')
    expect(within(status).getByRole('button', { name: 'Recargar' })).toBeInTheDocument()
    expect(within(status).getAllByRole('listitem')).toHaveLength(2)
  })
})
