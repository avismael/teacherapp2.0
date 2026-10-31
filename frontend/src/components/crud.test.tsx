import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminHome } from './admin-home'
import { ConfirmDelete } from './confirm-delete'
import { ApiError } from '@/lib/api'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const permissions = { manage_catalogs: true, manage_teachers: true, manage_assignments: true, manage_enrollments: true }

describe('CRUD seguro', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('cancelar devuelve foco y nunca llama al borrado', async () => {
    const remove = vi.fn()
    const user = userEvent.setup()
    render(<ConfirmDelete label="Materia" onDelete={remove} />)
    const trigger = screen.getByRole('button', { name: 'Eliminar Materia' })
    await user.click(trigger)
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(trigger).toHaveFocus()
    expect(remove).not.toHaveBeenCalled()
  })

  it('muestra bloqueos, conserva el diálogo y reintenta sin falso éxito', async () => {
    const remove = vi.fn().mockRejectedValueOnce(new ApiError(409, 'En uso', 'cannot_delete', undefined, undefined, {
      code: 'cannot_delete', detail: 'En uso', blockers: ['Matrículas'],
    })).mockResolvedValue(null)
    const deleted = vi.fn()
    const user = userEvent.setup()
    render(<ConfirmDelete label="Sección" onDelete={remove} onDeleted={deleted} />)
    await user.click(screen.getByRole('button', { name: 'Eliminar Sección' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar eliminación' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Matrículas')
    expect(deleted).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Confirmar eliminación' }))
    await waitFor(() => expect(deleted).toHaveBeenCalledOnce())
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('edita docente con datos precargados y omite contraseña vacía', async () => {
    const teacher = { id: 7, username: 'profesor', first_name: 'Ana', last_name: 'Docente', full_name: 'Ana Docente', is_active: true }
    const fetch = vi.fn(async (path: unknown, init?: RequestInit) => {
      if (init?.method === 'PATCH') return json(teacher)
      return json({ results: String(path).includes('/teachers/') ? [teacher] : [], next: null })
    })
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<AdminHome permissions={permissions} />)
    await screen.findByRole('tab', { name: 'Docentes' })
    await user.click(screen.getByRole('tab', { name: 'Docentes' }))
    await user.click(screen.getByRole('button', { name: 'Editar Ana Docente' }))
    expect(screen.getByLabelText(/Usuario/)).toHaveValue('profesor')
    expect(screen.getByLabelText('Nueva contraseña (opcional)')).toHaveValue('')
    await user.clear(screen.getByLabelText(/Nombres/))
    await user.type(screen.getByLabelText(/Nombres/), 'María')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    const patch = fetch.mock.calls.find(([, init]) => init?.method === 'PATCH')
    expect(patch?.[0]).toBe('/api/teachers/7/')
    expect(JSON.parse(String(patch?.[1]?.body))).toEqual({ username: 'profesor', first_name: 'María', last_name: 'Docente' })
  })

  it('carga páginas adicionales y elimina con 204 solo después de confirmar', async () => {
    let removed = false
    const fetch = vi.fn(async (path: unknown, init?: RequestInit) => {
      if (init?.method === 'DELETE') { removed = true; return new Response(null, { status: 204 }) }
      if (String(path).includes('/subjects/')) {
        if (String(path).includes('page=2')) return json({ results: removed ? [] : [{ id: 9, name: 'Segunda página' }], next: null })
        return json({ results: [], next: 'http://localhost/api/subjects/?page=2' })
      }
      return json({ results: [], next: null })
    })
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<AdminHome permissions={permissions} />)
    await user.click(await screen.findByRole('button', { name: 'Eliminar Segunda página' }))
    expect(fetch.mock.calls.filter(([, init]) => init?.method === 'DELETE')).toHaveLength(0)
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Confirmar eliminación' }))
    await waitFor(() => expect(screen.queryByText('Segunda página')).not.toBeInTheDocument())
    expect(fetch.mock.calls.filter(([, init]) => init?.method === 'DELETE')).toHaveLength(1)
  })

  it('registro académico consulta catálogos sin edición ni auditoría de coordinación', async () => {
    vi.stubGlobal('fetch', vi.fn(async (path: unknown) => json({ results: String(path).includes('/subjects/') ? [{ id: 1, name: 'Materia' }] : [], next: null })))
    render(<AdminHome permissions={{ ...permissions, manage_catalogs: false, manage_teachers: false, manage_assignments: false }} />)
    await screen.findByText('Materia')
    expect(screen.queryByRole('button', { name: 'Eliminar Materia' })).not.toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Auditoría de eliminaciones' })).not.toBeInTheDocument()
  })

  it('muestra acciones de estudiantes cuando manage_enrollments está activo', async () => {
    const student = {
      id: 3, nie: '920000001', first_name: 'Estudiante', last_name: 'Permiso',
      full_name: 'Estudiante Permiso', gender: 'male', gender_label: 'Masculino',
    }
    vi.stubGlobal('fetch', vi.fn(async (path: unknown) => json({
      results: String(path).includes('/students/') ? [student] : [],
      next: null,
    })))
    const user = userEvent.setup()
    render(<AdminHome permissions={{ ...permissions, manage_catalogs: false, manage_teachers: false, manage_assignments: false }} />)
    await user.click(await screen.findByRole('tab', { name: 'Estudiantes y matrículas' }))
    expect(await screen.findByRole('button', { name: 'Editar Estudiante Permiso' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Eliminar Estudiante Permiso' })).toBeInTheDocument()
  })
})
