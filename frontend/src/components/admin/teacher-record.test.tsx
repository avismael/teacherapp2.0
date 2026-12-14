import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TeacherRecord } from './teacher-record'

const teacher = {
  id: 7, username: 'docente.a', full_name: 'Ana Pérez', first_name: 'Ana', last_name: 'Pérez',
  is_active: true,
} as never

const record = {
  id: 1, username: 'docente.a', first_name: 'Ana', last_name: 'Pérez', full_name: 'Ana Pérez',
  mineduc_start_date: '2015-02-01', position: 'Docente', nip: '123456', dui: '01234567-8',
  sex: 'female', sex_label: 'Femenino', marital_status: 'single', marital_status_label: 'Soltero/a',
  nationality: 'Salvadoreña', birth_date: '1990-05-01', birth_department: 'San Salvador',
  mobile_phone: '7777-1234', address: 'Colonia Escalón <b>', municipality: 'San Salvador Centro',
  updated_at: '2026-12-13T00:00:00Z',
  assignments: [
    { subject_name: 'Matemática', section_name: '1° A (2026)', academic_year_name: '2026' },
  ],
}

const json = (body: unknown) => new Response(JSON.stringify(body), {
  status: 200, headers: { 'Content-Type': 'application/json' },
})

describe('Ficha docente de Dirección', () => {
  it('muestra los datos y las asignaciones del docente', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(record)))
    const user = userEvent.setup()
    render(<TeacherRecord teacher={teacher} />)

    await user.click(screen.getByRole('button', { name: 'Ver ficha de Ana Pérez' }))
    const dialog = await screen.findByRole('dialog', { name: /Ficha docente · Ana Pérez/ })
    expect(within(dialog).getByText('01234567-8')).toBeInTheDocument()
    expect(within(dialog).getByText(/Matemática · 1° A \(2026\) · 2026/)).toBeInTheDocument()
  })

  it('imprime un documento con los datos escapados y las firmas', async () => {
    let html = ''
    const fakeWindow = {
      document: { write: (text: string) => { html += text }, close: vi.fn() },
      focus: vi.fn(),
      print: vi.fn(),
    }
    vi.stubGlobal('open', vi.fn(() => fakeWindow))
    vi.stubGlobal('fetch', vi.fn(async () => json(record)))
    const user = userEvent.setup()
    render(<TeacherRecord teacher={teacher} />)

    await user.click(screen.getByRole('button', { name: 'Ver ficha de Ana Pérez' }))
    await screen.findByRole('dialog', { name: /Ficha docente/ })
    await user.click(screen.getByRole('button', { name: 'Imprimir' }))

    expect(html).toContain('Ana Pérez')
    expect(html).toContain('01234567-8')
    expect(html).toContain('Matemática')
    expect(html).toContain('Docente')
    expect(html).toContain('Dirección')
    // El texto interpolado se escapa: no se inyecta HTML del dato.
    expect(html).toContain('Colonia Escalón &lt;b&gt;')
    expect(html).not.toContain('<b>')
  })
})
