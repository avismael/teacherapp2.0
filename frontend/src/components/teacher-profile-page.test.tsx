import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TeacherProfilePage } from './teacher-profile-page'

const profile = {
  id: 1, username: 'docente.a', first_name: 'Ana', last_name: 'Pérez', full_name: 'Ana Pérez',
  mineduc_start_date: '2015-02-01', position: 'Docente', nip: '123456', dui: '01234567-8',
  sex: 'female', sex_label: 'Femenino', marital_status: 'single', marital_status_label: 'Soltero/a',
  nationality: 'Salvadoreña', birth_date: '1990-05-01', birth_department: 'San Salvador',
  mobile_phone: '7777-1234', address: 'Colonia Escalón', municipality: 'San Salvador Centro',
  updated_at: '2026-12-13T00:00:00Z',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json' },
})

describe('Mi perfil del docente', () => {
  it('carga el perfil y guarda los cambios con PATCH', async () => {
    let sent: Record<string, unknown> | undefined
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/teacher-profile/') && init?.method === 'PATCH') {
        sent = JSON.parse(String(init.body))
        return json({ ...profile, ...(sent as object) })
      }
      if (url.includes('/api/teacher-profile/')) return json(profile)
      return json({})
    }))
    const user = userEvent.setup()
    render(<TeacherProfilePage userId={4} />)

    expect(await screen.findByDisplayValue('Ana Pérez'.split(' ')[0])).toBeInTheDocument()
    expect(screen.getByLabelText('DUI')).toHaveValue('01234567-8')

    await user.clear(screen.getByLabelText('Cargo'))
    await user.type(screen.getByLabelText('Cargo'), 'Coordinadora')
    await user.click(screen.getByRole('button', { name: 'Guardar perfil' }))

    await waitFor(() => expect(sent?.position).toBe('Coordinadora'))
    expect(await screen.findByText(/Perfil guardado y confirmado por el servidor/)).toBeInTheDocument()
  })

  it('muestra el error de validación del servidor junto al campo', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/teacher-profile/') && init?.method === 'PATCH') {
        return json({ dui: ['El DUI debe tener el formato 12345678-9.'] }, 400)
      }
      if (url.includes('/api/teacher-profile/')) return json(profile)
      return json({})
    }))
    const user = userEvent.setup()
    render(<TeacherProfilePage userId={4} />)

    const dui = await screen.findByLabelText('DUI')
    await user.clear(dui)
    await user.type(dui, '123')
    await user.click(screen.getByRole('button', { name: 'Guardar perfil' }))

    expect((await screen.findAllByText(/formato 12345678-9/)).length).toBeGreaterThan(1)
  })
})
