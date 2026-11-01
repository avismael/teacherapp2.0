import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EnrollmentsPage } from './enrollment-panel'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const permissions = { manage_catalogs: true, manage_teachers: true, manage_assignments: true, manage_enrollments: true }
const student = {
  id: 7, nie: '910000001', first_name: 'Ana', last_name: 'Martínez',
  gender: 'female', gender_label: 'Femenino', full_name: 'Ana Martínez',
}
const section = { id: 3, name: 'A', grade: '1°', academic_year: 1, academic_year_name: '2026' }
const year = { id: 1, name: '2026', start_date: '2020-01-01', end_date: '2030-12-31' }

describe('Matrícula rápida', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('busca por NIE y matricula sin cargar la nómina completa', async () => {
    let posted: Record<string, unknown> | undefined
    const fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/academic-years/')) return json({ count: 1, next: null, previous: null, results: [year] })
      if (url.includes('/api/sections/')) return json({ count: 1, next: null, previous: null, results: [section] })
      if (url.includes('/api/students/')) return json({ count: 1, next: null, previous: null, results: [student] })
      if (url.includes('/api/enrollments/') && init?.method === 'POST') {
        posted = JSON.parse(String(init.body)) as Record<string, unknown>
        return json({ id: 20 }, 201)
      }
      if (url.includes('/api/enrollments/')) return json({ count: 0, next: null, previous: null, results: [] })
      throw new Error(`Solicitud inesperada: ${url}`)
    })
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<EnrollmentsPage permissions={permissions} />)

    await screen.findByRole('heading', { name: 'Matrícula rápida' })
    await user.type(screen.getByRole('combobox', { name: 'Buscar estudiante' }), '910000001')
    expect(await screen.findByText('Ana Martínez')).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'Sección destino' }))
    fireEvent.click(within(await screen.findByRole('listbox', { name: 'Sección destino' })).getByRole('option', { name: /1° A/ }))
    await user.click(screen.getByRole('button', { name: 'Matricular estudiante' }))

    await waitFor(() => expect(posted).toEqual({ student: 7, section: 3, status: 'active' }))
    expect(await screen.findByText(/quedó matriculado/)).toBeInTheDocument()
    expect(fetch.mock.calls.some(([url]) => String(url).includes('/api/students/?page_size=20&search='))).toBe(true)
  })


  it('traslada una matrícula desde un modal con búsqueda de sección', async () => {
    const other = { id: 4, name: 'B', grade: '1°', academic_year: 1, academic_year_name: '2026' }
    const enrollment = {
      id: 30, student: 7, section: 3, status: 'active', academic_year: 1,
      student_name: 'Ana Martínez', student_nie: '910000001',
      section_name: '1° A', academic_year_name: '2026',
    }
    let transferred: Record<string, unknown> | undefined
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/academic-years/')) return json({ count: 1, next: null, previous: null, results: [year] })
      if (url.includes('/api/sections/')) return json({ count: 2, next: null, previous: null, results: [section, other] })
      if (url.includes('/transfer/') && init?.method === 'POST') {
        transferred = JSON.parse(String(init.body)) as Record<string, unknown>
        return json({ id: 30 })
      }
      if (url.includes('/api/enrollments/')) return json({ count: 1, next: null, previous: null, results: [enrollment] })
      throw new Error(`Solicitud inesperada: ${url}`)
    }))
    const user = userEvent.setup()
    render(<EnrollmentsPage permissions={permissions} />)

    await user.click(await screen.findByRole('button', { name: 'Trasladar' }))
    const dialog = await screen.findByRole('dialog', { name: 'Trasladar matrícula' })
    await user.click(within(dialog).getByRole('combobox', { name: 'Nueva sección' }))
    await user.click(within(dialog).getByRole('option', { name: /1° B/ }))
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar traslado' }))

    await waitFor(() => expect(transferred).toEqual({ section: 4 }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('muestra filtros y pagina la lista sin desplegar estudiantes', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/academic-years/')) return json({ count: 1, next: null, previous: null, results: [year] })
      if (url.includes('/api/sections/')) return json({ count: 1, next: null, previous: null, results: [section] })
      if (url.includes('/api/enrollments/')) return json({ count: 26, next: 'http://localhost/api/enrollments/?page=2', previous: null, results: [] })
      throw new Error(`Solicitud inesperada: ${url}`)
    }))
    render(<EnrollmentsPage permissions={permissions} />)
    expect(await screen.findByLabelText('Buscar')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /Siguiente/ })).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Estudiante' })).not.toBeInTheDocument()
  })
})
