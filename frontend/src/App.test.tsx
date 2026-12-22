import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { AuthProvider } from '@/lib/auth'

const anonymous = { authenticated: false, user: null, csrfToken: 'csrf-anon' }
const teacherSession = {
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
const directorSession = {
  ...teacherSession,
  csrfToken: 'csrf-director',
  user: {
    ...teacherSession.user,
    id: 2,
    username: 'direccion',
    full_name: 'Dirección Demo',
    roles: ['director'],
    permissions: {
      manage_catalogs: true,
      manage_enrollments: true,
      manage_assignments: true,
      manage_teachers: true,
    },
  },
}
const registrarSession = {
  ...teacherSession,
  csrfToken: 'csrf-registrar',
  user: {
    ...teacherSession.user,
    id: 5,
    username: 'secretaria',
    full_name: 'Registro Académico Demo',
    roles: ['secretary'],
    permissions: {
      manage_catalogs: false,
      manage_enrollments: true,
      manage_assignments: false,
      manage_teachers: false,
    },
  },
}
const assignment = {
  id: 1,
  teacher: 4,
  subject: 1,
  section: 1,
  teacher_name: 'Docente Grupo A',
  subject_name: 'Matemática',
  section_name: '1° A (2026)',
  grade: '1°',
  academic_year: 1,
  academic_year_name: '2026',
}
const dashboard = {
  date: '2026-10-30',
  shift: 'morning',
  shift_label: 'Mañana',
  teacher: { attendance: [], contents: [], grading: [] },
  coordination: null,
}
const roster = {
  count: 1,
  next: null,
  previous: null,
  results: [
    {
      id: 1,
      student: 1,
      section: 1,
      status: 'active',
      academic_year: 1,
      student_name: 'Ana Martínez',
      student_nie: '900000001',
      section_name: '1° A (2026)',
    },
  ],
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function renderApp() {
  return render(
    <AuthProvider>
      <App />
    </AuthProvider>,
  )
}

describe('Navegación privada del diario E7', () => {
  it('guards journal navigation and clears dirty state after discard/unmount', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/auth/session/')) return json(teacherSession)
      if (url.includes('/dashboard/')) return json(dashboard)
      if (url.includes('/content-plans/')) return json([])
      return json({ count: 0, next: null, previous: null, results: [] })
    }))
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderApp(); const user = userEvent.setup()
    const nav = await screen.findByRole('navigation', { name: 'Módulos' })
    await user.click(within(nav).getByRole('button', { name: 'Diario reflexivo' }))
    await user.click(await screen.findByRole('button', { name: 'Nueva reflexión' }))
    await user.type(screen.getByLabelText('Contenido'), 'Borrador privado')
    await user.click(within(nav).getByRole('button', { name: 'Inicio' }))
    expect(confirm).toHaveBeenCalledOnce()
    expect(screen.getByLabelText('Contenido')).toHaveValue('Borrador privado')
    confirm.mockReturnValue(true)
    await user.click(within(nav).getByRole('button', { name: 'Inicio' }))
    expect(await screen.findByRole('heading', { name: 'Resumen del día' })).toBeInTheDocument()
    await user.click(within(nav).getByRole('button', { name: 'Diario reflexivo' }))
    await screen.findByRole('heading', { name: 'Diario reflexivo' })
    await user.click(within(nav).getByRole('button', { name: 'Inicio' }))
    expect(confirm).toHaveBeenCalledTimes(2)
  })
  it('opens the lazy teacher journal from mobile More', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/auth/session/')) return json(teacherSession)
      if (url.includes('/dashboard/')) return json(dashboard)
      if (url.includes('/content-plans/')) return json([])
      return json({ count: 0, next: null, previous: null, results: [] })
    }))
    renderApp(); const user = userEvent.setup()
    const nav = await screen.findByRole('navigation', { name: 'Módulos' })
    expect(within(nav).getByRole('button', { name: 'Diario reflexivo' })).toBeInTheDocument()
    expect(within(nav).getByRole('button', { name: 'Anecdótico' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const dialog = screen.getByRole('dialog', { name: 'Módulos' })
    await user.click(within(dialog).getByRole('button', { name: 'Diario reflexivo' }))
    expect(await screen.findByRole('heading', { name: 'Diario reflexivo' })).toBeInTheDocument()
    expect(screen.getByText('Solo tú puedes ver tus entradas')).toBeInTheDocument()
  })
  it.each([directorSession, registrarSession])('does not offer journal without teacher role (%s)', async session => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => String(input).includes('/auth/session/') ? json(session) : json(dashboard)))
    renderApp(); const user = userEvent.setup()
    await screen.findByRole('navigation', { name: 'Módulos' })
    expect(screen.queryByRole('button', { name: 'Diario reflexivo' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const drawer = screen.getByRole('dialog', { name: 'Módulos' })
    expect(within(drawer).queryByRole('button', { name: 'Diario reflexivo' })).not.toBeInTheDocument()
    fireEvent(drawer, new Event('cancel', { bubbles: true, cancelable: true }))
    await screen.findByRole('heading', { name: 'Resumen del día' })
    expect(screen.queryByRole('dialog', { name: 'Módulos' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveFocus()
  })
})

it.each([['director', directorSession], ['registrar', registrarSession]] as const)(
  'section roster import is reachable for %s',
  async (role, session) => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/auth/session/')) return json(session)
      if (url.includes('/dashboard/')) return json(dashboard)
      if (url.includes('/academic-years/')) return json({ results: [{ id: 1, name: '2026' }] })
      if (url.includes('/sections/')) return json({ results: [{ id: 1, grade: '1°', name: 'A', academic_year: 1, academic_year_name: '2026' }] })
      if (url.includes('/enrollments/')) return json(roster)
      return json({ results: [] })
    }))
    renderApp()
    await screen.findByRole('heading', { name: 'Resumen del día' })
    const sidebar = screen.getByRole('complementary', { name: 'Panel de módulos' })
    const user = userEvent.setup()
    if (role === 'director') {
      await user.click(within(sidebar).getByRole('button', { name: 'Secciones' }))
      await user.click(await screen.findByRole('button', { name: '1° A' }))
    } else {
      await user.click(within(sidebar).getByRole('button', { name: 'Matrículas' }))
      await user.selectOptions(await screen.findByLabelText('Sección'), '1')
      await user.click(screen.getByRole('button', { name: 'Ver nómina e importar CSV' }))
    }
    expect(await screen.findByRole('heading', { name: 'Nómina de 1° A' })).toBeInTheDocument()
    expect(await screen.findByText('Ana Martínez')).toBeInTheDocument()
    expect(screen.getByLabelText('Archivo CSV')).toBeInTheDocument()
  },
)

describe('Acceso E1', () => {
  it('inicia sesión y muestra solo la asignación del docente', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) return json(teacherSession)
        if (url.includes('/api/dashboard/')) return json(dashboard)
        if (url.includes('/roster/')) return json(roster)
        if (url.includes('/api/academic-years/')) return json({ count: 1, next: null, previous: null, results: [{ id: 1, name: '2026', start_date: '2026-01-01', end_date: '2026-12-31' }] })
        if (url.includes('/api/attendance-sessions/')) return json({ count: 0, next: null, previous: null, results: [] })
        if (url.includes('/api/assignments/')) {
          return json({ count: 1, next: null, previous: null, results: [assignment] })
        }
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    expect(await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Usuario'), 'docente.a')
    await user.type(screen.getByLabelText('Contraseña'), 'Docencia2026')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByRole('heading', { name: 'Resumen del día' })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Módulos' })
    await user.click(within(nav).getByRole('button', { name: 'Mis grupos' }))
    expect(await screen.findByRole('heading', { name: 'Mis grupos' })).toBeInTheDocument()
    expect(await screen.findByText('Matemática')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '1° A' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Abrir asistencia/ })).not.toBeInTheDocument()

    await user.click(within(nav).getByRole('button', { name: 'Asistencia' }))
    await user.click(await screen.findByRole('button', { name: /Registrar asistencia/ }))
    expect(await screen.findByText('Ana Martínez')).toBeInTheDocument()
    expect(screen.getByText('NIE 900000001')).toBeInTheDocument()
    expect(screen.getByText('1 estudiante activo')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar asistencia' })).toBeInTheDocument()
  })

  it('muestra un error comprensible con credenciales inválidas', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) {
          return json({ detail: 'Usuario o contraseña incorrectos.', code: 'invalid_credentials' }, 401)
        }
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })
    await user.type(screen.getByLabelText('Usuario'), 'docente.a')
    await user.type(screen.getByLabelText('Contraseña'), 'incorrecta')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Usuario o contraseña incorrectos, o la cuenta está inactiva.',
    )
    expect(screen.getByRole('heading', { name: 'Acceso institucional a TeacherApp' })).toBeInTheDocument()
  })

  it('orienta al docente que todavía no tiene asignaciones', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) return json(teacherSession)
        if (url.includes('/api/dashboard/')) return json(dashboard)
        if (url.includes('/api/assignments/')) {
          return json({ count: 0, next: null, previous: null, results: [] })
        }
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })
    await user.type(screen.getByLabelText('Usuario'), 'docente.a')
    await user.type(screen.getByLabelText('Contraseña'), 'Docencia2026')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    const nav = screen.getByRole('navigation', { name: 'Módulos' })
    await user.click(within(nav).getByRole('button', { name: 'Mis grupos' }))
    expect(await screen.findByRole('heading', { name: 'Aún no tienes asignaciones' })).toBeInTheDocument()
    expect(screen.getByText(/Solicita a coordinación/)).toBeInTheDocument()
  })

  it('explica cuando la cuenta no tiene rol académico', async () => {
    const user = userEvent.setup()
    const noRoleSession = {
      authenticated: true,
      csrfToken: 'csrf-no-role',
      user: {
        id: 9,
        username: 'sin.rol',
        full_name: 'Sin Rol',
        roles: [],
        permissions: {
          manage_catalogs: false,
          manage_enrollments: false,
          manage_assignments: false,
          manage_teachers: false,
        },
      },
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) return json(noRoleSession)
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })
    await user.type(screen.getByLabelText('Usuario'), 'sin.rol')
    await user.type(screen.getByLabelText('Contraseña'), 'Docencia2026')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(
      await screen.findByRole('heading', { name: 'Tu cuenta no tiene un rol académico' }),
    ).toBeInTheDocument()
  })

  it('muestra la etiqueta Registro académico para el rol secretary', async () => {
    const secretarySession = {
      ...teacherSession,
      csrfToken: 'csrf-secretary',
      user: {
        ...teacherSession.user,
        id: 5,
        username: 'secretaria',
        full_name: 'Registro Académico Demo',
        roles: ['secretary'],
        permissions: {
          ...teacherSession.user.permissions,
          manage_enrollments: true,
        },
      },
    }
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) return json(secretarySession)
        if (url.includes('/api/dashboard/')) return json(dashboard)
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })
    await user.type(screen.getByLabelText('Usuario'), 'secretaria')
    await user.type(screen.getByLabelText('Contraseña'), 'Docencia2026')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    await screen.findByRole('heading', { name: 'Resumen del día' })
    const sidebar = screen.getByRole('complementary', { name: 'Panel de módulos' })
    expect(within(sidebar).getByText('Registro académico')).toBeInTheDocument()
  })

  it('dirección recorre las opciones administrativas separadas y el menú lateral', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) return json(directorSession)
        if (url.includes('/api/dashboard/')) return json(dashboard)
        if (url.includes('/api/academic-years/')) {
          return json({ count: 1, next: null, previous: null, results: [{ id: 1, name: '2026', start_date: '2026-01-01', end_date: '2026-12-31' }] })
        }
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })
    await user.type(screen.getByLabelText('Usuario'), 'direccion')
    await user.type(screen.getByLabelText('Contraseña'), 'Docencia2026')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    await screen.findByRole('heading', { name: 'Resumen del día' })
    const sidebar = screen.getByRole('complementary', { name: 'Panel de módulos' })
    for (const label of ['Años lectivos', 'Secciones', 'Materias', 'Estudiantes', 'Matrículas', 'Asignaciones', 'Docentes', 'Auditoría de eliminaciones']) {
      expect(within(sidebar).getByRole('button', { name: label })).toBeInTheDocument()
    }
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const drawer = screen.getByRole('dialog', { name: 'Módulos' })
    for (const label of ['Inicio', 'Años lectivos', 'Secciones', 'Materias', 'Docentes', 'Auditoría de eliminaciones', 'Configuración institucional', 'Reportes institucionales']) {
      expect(within(drawer).getByRole('button', { name: label })).toBeInTheDocument()
    }
    expect(within(drawer).getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
    await user.click(within(drawer).getByRole('button', { name: 'Cerrar menú' }))
    expect(screen.queryByRole('dialog', { name: 'Módulos' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const drawerAgain = screen.getByRole('dialog', { name: 'Módulos' })
    await user.click(within(drawerAgain).getByRole('button', { name: 'Años lectivos' }))
    expect(await screen.findByRole('heading', { level: 2, name: 'Años lectivos' })).toBeInTheDocument()
  })

  it('registro académico solo ve estudiantes y matrículas', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) return json(registrarSession)
        if (url.includes('/api/dashboard/')) return json(dashboard)
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })
    await user.type(screen.getByLabelText('Usuario'), 'secretaria')
    await user.type(screen.getByLabelText('Contraseña'), 'Docencia2026')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    await screen.findByRole('heading', { name: 'Resumen del día' })
    const sidebar = screen.getByRole('complementary', { name: 'Panel de módulos' })
    expect(within(sidebar).getByRole('button', { name: 'Estudiantes' })).toBeInTheDocument()
    expect(within(sidebar).getByRole('button', { name: 'Matrículas' })).toBeInTheDocument()
    for (const label of ['Años lectivos', 'Secciones', 'Materias', 'Asignaciones', 'Docentes', 'Auditoría de eliminaciones']) {
      expect(within(sidebar).queryByRole('button', { name: label })).not.toBeInTheDocument()
    }
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const drawer = screen.getByRole('dialog', { name: 'Módulos' })
    for (const label of ['Inicio', 'Estudiantes', 'Matrículas', 'Reportes institucionales']) {
      expect(within(drawer).getByRole('button', { name: label })).toBeInTheDocument()
    }
    for (const label of ['Años lectivos', 'Docentes', 'Diario reflexivo']) {
      expect(within(drawer).queryByRole('button', { name: label })).not.toBeInTheDocument()
    }
  })

  it('docente no ve opciones de administración', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) return json(teacherSession)
        if (url.includes('/api/dashboard/')) return json(dashboard)
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })
    await user.type(screen.getByLabelText('Usuario'), 'docente.a')
    await user.type(screen.getByLabelText('Contraseña'), 'Docencia2026')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    await screen.findByRole('heading', { name: 'Resumen del día' })
    const sidebar = screen.getByRole('complementary', { name: 'Panel de módulos' })
    expect(within(sidebar).queryByRole('button', { name: 'Años lectivos' })).not.toBeInTheDocument()
    expect(within(sidebar).queryByRole('button', { name: 'Estudiantes' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const drawer = screen.getByRole('dialog', { name: 'Módulos' })
    for (const label of ['Inicio', 'Mis grupos', 'Asistencia', 'Notas', 'Reportes', 'Contenidos', 'Diario reflexivo', 'Anecdótico', 'Convivencia', 'Tareas personales', 'Mi perfil']) {
      expect(within(drawer).getByRole('button', { name: label })).toBeInTheDocument()
    }
  })

  it('multirrol combina docencia y administración en el menú lateral', async () => {
    const multiRoleSession = {
      ...directorSession,
      user: { ...directorSession.user, roles: ['teacher', 'director'] },
    }
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) return json(multiRoleSession)
        if (url.includes('/api/dashboard/')) return json(dashboard)
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })
    await user.type(screen.getByLabelText('Usuario'), 'direccion')
    await user.type(screen.getByLabelText('Contraseña'), 'Docencia2026')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    await screen.findByRole('heading', { name: 'Resumen del día' })
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const drawer = screen.getByRole('dialog', { name: 'Módulos' })
    for (const label of ['Inicio', 'Mis grupos', 'Asistencia', 'Notas', 'Contenidos', 'Tareas personales', 'Reportes', 'Matrículas', 'Reportes institucionales']) {
      expect(within(drawer).getByRole('button', { name: label })).toBeInTheDocument()
    }
  })

  it('vuelve al acceso cuando la sesión expira durante una consulta', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/api/auth/session/')) return json(anonymous)
        if (url.endsWith('/api/auth/login/')) return json(teacherSession)
        if (url.includes('/api/dashboard/')) {
          return json({ detail: 'No autenticado.', code: 'not_authenticated' }, 401)
        }
        if (url.includes('/api/assignments/')) {
          return json({ detail: 'No autenticado.', code: 'not_authenticated' }, 401)
        }
        throw new Error(`Solicitud inesperada: ${url}`)
      }),
    )

    renderApp()
    await screen.findByRole('heading', { name: 'Acceso institucional a TeacherApp' })
    await user.type(screen.getByLabelText('Usuario'), 'docente.a')
    await user.type(screen.getByLabelText('Contraseña'), 'Docencia2026')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByText(/Tu sesión terminó por inactividad/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Acceso institucional a TeacherApp' })).toBeInTheDocument()
  })
})
