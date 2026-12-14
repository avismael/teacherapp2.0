import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StudentsPage } from './pages'

const permissions = {
  manage_catalogs: true,
  manage_enrollments: true,
  manage_assignments: true,
  manage_teachers: true,
}

const student = {
  id: 1, nie: '910000001', first_name: 'Ana', last_name: 'Martínez',
  gender: 'female', gender_label: 'Femenino', full_name: 'Ana Martínez',
  section_name: '1° A (2026)', academic_year_name: '2026',
}
const sinMatricula = {
  id: 2, nie: '910000002', first_name: 'Luis', last_name: 'Ramírez',
  gender: 'male', gender_label: 'Masculino', full_name: 'Luis Ramírez',
  section_name: null, academic_year_name: null,
}
const json = (body: unknown) => new Response(JSON.stringify(body), {
  status: 200, headers: { 'Content-Type': 'application/json' },
})

function stub(rows: unknown[], total = rows.length) {
  const calls: string[] = []
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    calls.push(url)
    if (url.includes('/api/students/')) {
      const page = Number(new URL(url, 'http://localhost').searchParams.get('page') ?? '1')
      const hasNext = total > page * 20
      return json({
        count: total,
        next: hasNext ? `http://localhost/api/students/?page=${page + 1}` : null,
        previous: page > 1 ? `http://localhost/api/students/?page=${page - 1}` : null,
        results: rows,
      })
    }
    return json({ count: 0, next: null, previous: null, results: [] })
  }))
  return calls
}

describe('Estudiantes (Dirección)', () => {
  it('muestra la sección de la matrícula activa y avisa cuando no hay', async () => {
    stub([student, sinMatricula])
    render(<StudentsPage permissions={permissions} />)

    expect(await screen.findByText(/1° A \(2026\) · 2026/)).toBeInTheDocument()
    expect(screen.getByText(/Sin matrícula activa/)).toBeInTheDocument()
  })

  it('busca en el servidor por nombre o NIE', async () => {
    const calls = stub([student])
    const user = userEvent.setup()
    render(<StudentsPage permissions={permissions} />)
    await screen.findByText('Ana Martínez')

    await user.type(screen.getByLabelText('Buscar estudiante por nombre o NIE'), '910000001')

    await waitFor(() => expect(calls.some(url => url.includes('search=910000001'))).toBe(true))
    expect(await screen.findByText(/1 coincidencia/)).toBeInTheDocument()
  })

  it('pagina de veinte en veinte sin cargar todo de golpe', async () => {
    const calls = stub([student], 45)
    const user = userEvent.setup()
    render(<StudentsPage permissions={permissions} />)
    await screen.findByText('Ana Martínez')

    expect(calls[0]).toContain('page_size=20')
    expect(screen.getByText('Página 1 de 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    await waitFor(() => expect(calls.some(url => url.includes('page=2'))).toBe(true))
    expect(await screen.findByText('Página 2 de 3')).toBeInTheDocument()
  })
})
