import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { AuthProvider } from '@/lib/auth'

const session = {
  authenticated: true,
  csrfToken: 'csrf-teacher',
  user: {
    id: 4,
    username: 'docente.a',
    full_name: 'Docente Grupo A',
    roles: ['teacher'],
    permissions: {
      manage_catalogs: false,
      manage_enrollments: false,
      manage_assignments: false,
      manage_teachers: false,
    },
  },
}
const json = (body: unknown) => new Response(JSON.stringify(body), {
  status: 200,
  headers: { 'Content-Type': 'application/json' },
})

function stubApi() {
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes('/auth/session/')) return json(session)
    if (url.includes('/dashboard/')) {
      return json({
        date: '2026-10-30', shift: 'morning', shift_label: 'Mañana',
        teacher: { attendance: [], contents: [], grading: [] }, coordination: null,
      })
    }
    return json({ count: 0, next: null, previous: null, results: [] })
  }))
}

function renderApp() {
  return render(<AuthProvider><App /></AuthProvider>)
}

afterEach(() => {
  window.history.replaceState(null, '', '#/')
  vi.restoreAllMocks()
})

describe('Navegación por URL', () => {
  it('restaura la vista desde el hash al cargar', async () => {
    window.history.replaceState(null, '', '#/journal')
    stubApi()
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Diario reflexivo' })).toBeInTheDocument()
  })

  it('escribe el hash al navegar y responde a Atrás', async () => {
    stubApi()
    renderApp()
    const user = userEvent.setup()
    await screen.findByRole('heading', { name: 'Resumen del día' })

    const sidebar = screen.getByRole('complementary', { name: 'Panel de módulos' })
    await user.click(within(sidebar).getByRole('button', { name: 'Notas' }))
    expect(window.location.hash).toBe('#/teacher-grades')

    // Simula el botón Atrás del navegador.
    window.history.replaceState(null, '', '#/')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    expect(await screen.findByRole('heading', { name: 'Resumen del día' })).toBeInTheDocument()
  })

  it('manda a Inicio cuando el rol no puede abrir la vista del enlace', async () => {
    window.history.replaceState(null, '', '#/admin-students')
    stubApi()
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Resumen del día' })).toBeInTheDocument()
    expect(window.location.hash).toBe('#/')
    expect(within(screen.getByRole('complementary', { name: 'Panel de módulos' })).queryByRole('button', { name: 'Estudiantes' })).not.toBeInTheDocument()
  })
})
