import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AssignmentsPage, StudentsPage, SubjectsPage, TeachersPage } from './admin/pages'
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


  it('oculta el formulario y crea docentes desde un modal', async () => {
    const created = { id: 9, username: 'nuevo', first_name: 'Nuevo', last_name: 'Docente', full_name: 'Nuevo Docente', is_active: true }
    const fetch = vi.fn(async (_path: unknown, init?: RequestInit) => {
      if (init?.method === 'POST') return json(created, 201)
      return json({ results: [], next: null })
    })
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<TeachersPage permissions={permissions} />)

    expect(await screen.findByRole('button', { name: 'Nuevo docente' })).toBeInTheDocument()
    expect(screen.queryByLabelText(/Usuario/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Nuevo docente' }))

    const dialog = await screen.findByRole('dialog', { name: 'Nuevo docente' })
    expect(dialog).toBeInTheDocument()
    expect(screen.getByLabelText(/Usuario/)).toHaveFocus()
    await user.type(screen.getByLabelText(/Usuario/), 'nuevo')
    await user.type(screen.getByLabelText(/Nombres/), 'Nuevo')
    await user.type(screen.getByLabelText(/Apellidos/), 'Docente')
    await user.type(screen.getByLabelText(/Contraseña inicial/), 'Clave2026')
    await user.click(within(dialog).getByRole('button', { name: 'Crear docente' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByText('Registro guardado.')).toBeInTheDocument()
    const post = fetch.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({
      username: 'nuevo', first_name: 'Nuevo', last_name: 'Docente', password: 'Clave2026',
    })
  })

  it('confirma el descarte de cambios antes de cerrar el modal', async () => {
    const teacher = { id: 7, username: 'profesor', first_name: 'Ana', last_name: 'Docente', full_name: 'Ana Docente', is_active: true }
    vi.stubGlobal('fetch', vi.fn(async () => json({ results: [teacher], next: null })))
    const user = userEvent.setup()
    render(<TeachersPage permissions={permissions} />)

    const trigger = await screen.findByRole('button', { name: 'Editar Ana Docente' })
    await user.click(trigger)
    await user.clear(screen.getByLabelText(/Nombres/))
    await user.type(screen.getByLabelText(/Nombres/), 'María')
    await user.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(await screen.findByText('Hay cambios sin guardar')).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Descartar cambios' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })


  it('usa combobox para docente y sección al crear una asignación', async () => {
    const teachers = Array.from({ length: 10 }, (_, index) => ({
      id: index + 1,
      username: `docente.${index + 1}`,
      first_name: 'Docente',
      last_name: `Número ${index + 1}`,
      full_name: `Docente Número ${index + 1}`,
      is_active: true,
    }))
    const subject = { id: 1, name: 'Matemática' }
    const section = { id: 3, name: 'A', grade: '1°', academic_year: 1, academic_year_name: '2026' }
    let posted: Record<string, unknown> | undefined
    const fetch = vi.fn(async (path: unknown, init?: RequestInit) => {
      const url = String(path)
      if (url.includes('/api/assignments/') && init?.method === 'POST') {
        posted = JSON.parse(String(init.body)) as Record<string, unknown>
        return json({ id: 30 }, 201)
      }
      if (url.includes('/api/assignments/')) return json({ results: [], next: null })
      if (url.includes('/api/teachers/')) return json({ results: teachers, next: null })
      if (url.includes('/api/subjects/')) return json({ results: [subject], next: null })
      if (url.includes('/api/sections/')) return json({ results: [section], next: null })
      throw new Error(`Solicitud inesperada: ${url}`)
    })
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<AssignmentsPage permissions={permissions} />)

    await user.click(await screen.findByRole('button', { name: 'Nueva asignación' }))
    const dialog = await screen.findByRole('dialog', { name: 'Nueva asignación' })
    const teacher = within(dialog).getByRole('combobox', { name: 'Docente' })
    await user.type(teacher, 'Número 9')
    await user.click(within(dialog).getByRole('option', { name: /Docente Número 9/ }))
    await user.selectOptions(within(dialog).getByLabelText(/Materia/), '1')
    await user.click(within(dialog).getByRole('combobox', { name: 'Sección' }))
    await user.click(within(dialog).getByRole('option', { name: /1° A/ }))
    await user.click(within(dialog).getByRole('button', { name: 'Crear asignación' }))

    await waitFor(() => expect(posted).toEqual({ teacher: 9, subject: 1, section: 3 }))
    expect(await screen.findByText('Registro guardado.')).toBeInTheDocument()
  })

  it('edita docente con datos precargados y omite contraseña vacía', async () => {
    const teacher = { id: 7, username: 'profesor', first_name: 'Ana', last_name: 'Docente', full_name: 'Ana Docente', is_active: true }
    const fetch = vi.fn(async (path: unknown, init?: RequestInit) => {
      if (init?.method === 'PATCH') return json(teacher)
      return json({ results: String(path).includes('/teachers/') ? [teacher] : [], next: null })
    })
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<TeachersPage permissions={permissions} />)
    await user.click(await screen.findByRole('button', { name: 'Editar Ana Docente' }))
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
    render(<SubjectsPage permissions={permissions} />)
    await user.click(await screen.findByRole('button', { name: 'Eliminar Segunda página' }))
    expect(fetch.mock.calls.filter(([, init]) => init?.method === 'DELETE')).toHaveLength(0)
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Confirmar eliminación' }))
    await waitFor(() => expect(screen.queryByText('Segunda página')).not.toBeInTheDocument())
    expect(fetch.mock.calls.filter(([, init]) => init?.method === 'DELETE')).toHaveLength(1)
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
    render(<StudentsPage permissions={{ ...permissions, manage_catalogs: false, manage_teachers: false, manage_assignments: false }} />)
    expect(await screen.findByRole('button', { name: 'Editar Estudiante Permiso' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Eliminar Estudiante Permiso' })).toBeInTheDocument()
  })
})
