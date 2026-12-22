import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DashboardHome } from './dashboard-home'
import type { DashboardCounts, GenderBreakdown } from '@/types'

const ALL_STATUSES = ['present', 'absent', 'permission', 'escape', 'pending'] as const
const GENDERS = ['male', 'female', 'unspecified'] as const

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

function zeroGender(): GenderBreakdown {
  return Object.fromEntries(ALL_STATUSES.map(key => [key, { male: 0, female: 0, unspecified: 0 }])) as GenderBreakdown
}

function attSection(
  section: number,
  name: string,
  total: number,
  assignment: number,
  subjects: string[],
  options: { registered?: boolean; counts?: Partial<DashboardCounts>; by_gender?: Partial<GenderBreakdown> } = {},
) {
  const pending = options.counts?.pending ?? total
  const counts: DashboardCounts = { present: 0, absent: 0, permission: 0, escape: 0, pending, ...options.counts }
  const by_gender = zeroGender()
  for (const key of ALL_STATUSES) {
    by_gender[key] = { ...(options.by_gender?.[key] ?? { male: 0, female: 0, unspecified: 0 }) }
  }
  if (!options.by_gender) {
    for (const key of ALL_STATUSES) {
      by_gender[key] = { male: counts[key], female: 0, unspecified: 0 }
    }
  }
  const registered = options.registered ?? false
  return {
    section, section_name: name, subjects, assignment, registered,
    complete: registered && counts.pending === 0, session: registered ? 5 : null,
    counts, by_gender, total,
  }
}

function sumGender(sections: ReturnType<typeof attSection>[]): GenderBreakdown {
  const total = zeroGender()
  for (const row of sections) {
    for (const key of ALL_STATUSES) {
      for (const gender of GENDERS) total[key][gender] += row.by_gender[key][gender]
    }
  }
  return total
}

const defaultSections = () => [
  attSection(1, '1.º A', 6, 101, ['Matemática', 'Ciencias Naturales']),
  attSection(2, '1.º Demo móvil', 12, 102, ['Ciencias Naturales']),
  attSection(3, '2.º A', 4, 103, ['Matemática']),
]

const defaultContents = [{
  plan: 1, subject_name: 'Matemática', grade: '1.º', academic_year_name: '2026',
  sections: [
    { assignment: 101, section_name: '1.º A', completed: 2, total: 3, in_progress: ['Operadores lógicos y relacionales'] },
    { assignment: 104, section_name: '3.º B', completed: 0, total: 3, in_progress: [] },
  ],
}]

const pendingGrading = [
  { period: 1, assignment: 101, period_name: 'Trimestre 1', subject_name: 'Ciencias Naturales', section_name: '1.º A', captured: 17, total: 24, missing: 7 },
  { period: 2, assignment: 102, period_name: 'Trimestre 1', subject_name: 'Matemática', section_name: '1.º A', captured: 10, total: 12, missing: 2 },
  { period: 3, assignment: 103, period_name: 'Trimestre 1', subject_name: 'Lengua', section_name: '1.º A', captured: 4, total: 6, missing: 2 },
  { period: 4, assignment: 104, period_name: 'Trimestre 1', subject_name: 'Ciencias Naturales', section_name: '2.º A', captured: 8, total: 12, missing: 4 },
  { period: 5, assignment: 105, period_name: 'Trimestre 1', subject_name: 'Matemática', section_name: '2.º A', captured: 3, total: 4, missing: 1 },
  { period: 6, assignment: 106, period_name: 'Trimestre 2', subject_name: 'Lengua', section_name: '2.º A', captured: 23, total: 24, missing: 1 },
  { period: 7, assignment: 107, period_name: 'Trimestre 2', subject_name: 'Ciencias Sociales', section_name: '2.º A', captured: 23, total: 24, missing: 1 },
]

const completeGrading = [
  { period: 8, assignment: 101, period_name: 'Trimestre 2', subject_name: 'Ciencias Naturales', section_name: '1.º A', captured: 6, total: 6, missing: 0 },
  { period: 9, assignment: 102, period_name: 'Trimestre 2', subject_name: 'Matemática', section_name: '1.º A', captured: 8, total: 8, missing: 0 },
  { period: 10, assignment: 106, period_name: 'Trimestre 1', subject_name: 'Lengua', section_name: '2.º A', captured: 48, total: 48, missing: 0 },
]

function mockTeacherFetch(over: {
  sections?: ReturnType<typeof attSection>[]
  contents?: unknown[]
  grading?: unknown[]
  fail?: Partial<Record<'attendance' | 'contents' | 'grading', number>>
} = {}) {
  const sections = over.sections ?? defaultSections()
  const contents = over.contents ?? defaultContents
  const grading = over.grading ?? [...pendingGrading, ...completeGrading]
  const totals = { students: sections.reduce((sum, row) => sum + row.total, 0), sections: sections.length }
  const gender_totals = sumGender(sections)
  const failures: Record<string, number> = { ...(over.fail ?? {}) }
  const teacherBlock = (part: 'attendance' | 'contents' | 'grading' | 'full') => ({
    attendance: part === 'attendance' || part === 'full' ? sections : [],
    contents: part === 'contents' || part === 'full' ? contents : [],
    grading: part === 'grading' || part === 'full' ? grading : [],
    totals,
    gender_totals,
  })
  const fetch = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input), 'http://localhost')
    if (!url.pathname.includes('/dashboard/')) return json({ detail: 'no encontrado' }, 404)
    const only = url.searchParams.get('only')
    const key = only ?? 'full'
    if ((failures[key] ?? 0) > 0) {
      failures[key] -= 1
      return json({ detail: 'Fallo temporal' }, 500)
    }
    return json({
      date: '2026-12-21', shift: 'afternoon', shift_label: 'Tarde',
      teacher: teacherBlock((only as 'attendance' | 'contents' | 'grading' | null) ?? 'full'),
      coordination: null,
    })
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

function renderDashboard(props: Partial<Parameters<typeof DashboardHome>[0]> = {}) {
  const onOpenAttendance = vi.fn()
  const onOpenGrades = vi.fn()
  const onNavigate = vi.fn()
  render(<DashboardHome
    onOpenAttendance={onOpenAttendance}
    onOpenGrades={onOpenGrades}
    onNavigate={onNavigate}
    userName="Fernanda Díaz"
    {...props}
  />)
  return { onOpenAttendance, onOpenGrades, onNavigate }
}

beforeEach(() => vi.restoreAllMocks())
afterEach(() => vi.unstubAllGlobals())

describe('Inicio del docente', () => {
  it('muestra el encabezado, la franja y las secciones ordenadas con su acción', async () => {
    mockTeacherFetch()
    const { onOpenAttendance } = renderDashboard()

    expect(await screen.findByRole('heading', { level: 2, name: 'Resumen del día' })).toBeInTheDocument()
    expect(screen.getByText(/Buen(os|as) (días|tardes|noches), Fernanda/)).toBeInTheDocument()
    expect(screen.getByLabelText('Fecha')).toBeInTheDocument()
    expect(screen.getByLabelText('Turno')).toBeInTheDocument()

    const summary = screen.getByRole('region', { name: 'Indicadores del día' })
    await waitFor(() => expect(within(summary).getByText('22')).toBeInTheDocument())
    expect(within(summary).getByText('Estudiantes')).toBeInTheDocument()
    expect(within(summary).getByText('0 de 3')).toBeInTheDocument()
    expect(within(summary).getByText('18')).toBeInTheDocument()
    expect(within(summary).getByText('en 7 registros')).toBeInTheDocument()

    const attendanceCard = await screen.findByRole('article', { name: 'Asistencia de hoy' })
    const sectionRows = Array.from(attendanceCard.querySelectorAll('.dash-attend-row'))
    expect(sectionRows.map(row => row.textContent)).toEqual([
      expect.stringContaining('1.º A'),
      expect.stringContaining('1.º Demo móvil'),
      expect.stringContaining('2.º A'),
    ])
    expect(within(sectionRows[0] as HTMLElement).getByText('Sin registrar')).toBeInTheDocument()
    const action = within(sectionRows[0] as HTMLElement).getByRole('button', { name: 'Tomar asistencia' })
    const user = userEvent.setup()
    await user.click(action)
    expect(onOpenAttendance).toHaveBeenCalledTimes(1)
    const [assignment, date, shift] = onOpenAttendance.mock.calls[0] as [number, string, string]
    expect(assignment).toBe(101)
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(['morning', 'afternoon']).toContain(shift)
  })

  it('pide acción Continuar o Ver registro según el estado y conserva el detalle desplegable', async () => {
    mockTeacherFetch({
      sections: [
        attSection(1, '1.º A', 6, 101, ['Matemática'], {
          registered: true, counts: { present: 5, pending: 1, absent: 0 },
          by_gender: {
            present: { male: 3, female: 2, unspecified: 0 },
            pending: { male: 0, female: 1, unspecified: 0 },
          },
        }),
        attSection(2, '1.º Demo móvil', 12, 102, ['Ciencias Naturales']),
        attSection(3, '2.º A', 4, 103, ['Matemática'], {
          registered: true, counts: { present: 3, absent: 1, pending: 0 },
          by_gender: {
            present: { male: 2, female: 1, unspecified: 0 },
            absent: { male: 1, female: 0, unspecified: 0 },
          },
        }),
      ],
    })
    renderDashboard()
    await within(screen.getByRole('region', { name: 'Indicadores del día' })).findByText('2 de 3')

    const attendanceCard = await screen.findByRole('article', { name: 'Asistencia de hoy' })
    const rows = Array.from(attendanceCard.querySelectorAll('.dash-attend-row'))
    expect(rows.map(row => row.querySelector('.dash-row-title')?.textContent)).toEqual([
      '1.º Demo móvil',
      '1.º A',
      '2.º A',
    ])
    expect(within(rows[0] as HTMLElement).getByRole('button', { name: 'Tomar asistencia' })).toBeInTheDocument()
    expect(within(rows[1] as HTMLElement).getByRole('button', { name: 'Continuar' })).toBeInTheDocument()
    expect(within(rows[2] as HTMLElement).getByRole('button', { name: 'Ver registro' })).toBeInTheDocument()

    const user = userEvent.setup()
    const toggle = within(rows[1] as HTMLElement).getByRole('button', { name: 'Ver detalle de 1.º A' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const detail = document.getElementById('attendance-detail-1')
    expect(detail?.textContent).toContain('Matemática')
    expect(detail?.textContent).toContain('Desglose por sexo')
    expect(detail?.textContent).toContain('No especificado')
    await user.click(toggle)
    expect(screen.queryByText('Desglose por sexo')).not.toBeInTheDocument()
  })

  it('resume presentes, ausentes, permisos, escapes y pendientes del turno', async () => {
    mockTeacherFetch({
      sections: [
        attSection(1, '1.º A', 6, 101, ['Matemática'], {
          registered: true,
          counts: { present: 3, absent: 1, permission: 1, escape: 1, pending: 0 },
        }),
      ],
    })
    renderDashboard()
    const summary = await screen.findByLabelText('Resumen de asistencia')
    for (const label of ['Presentes', 'Ausentes', 'Permisos', 'Escapes', 'Pendientes']) {
      expect(within(summary).getByText(label)).toBeInTheDocument()
    }
    expect(within(summary).getAllByText('1').length).toBeGreaterThanOrEqual(3)
    expect(within(summary).getByText('3')).toBeInTheDocument()
  })

  it('al cambiar fecha y turno solo recarga asistencia y descarta respuestas viejas', async () => {
    const fetch = mockTeacherFetch()
    renderDashboard()
    await within(screen.getByRole('region', { name: 'Indicadores del día' })).findByText('0 de 3')
    const callsBefore = fetch.mock.calls.map(call => String(call[0]))
    expect(callsBefore.filter(url => url.includes('only=attendance'))).toHaveLength(1)
    expect(callsBefore.filter(url => url.includes('only=contents'))).toHaveLength(1)
    expect(callsBefore.filter(url => url.includes('only=grading'))).toHaveLength(1)

    const user = userEvent.setup()
    await user.selectOptions(screen.getByLabelText('Turno'), 'afternoon')
    await waitFor(() => {
      const urls = fetch.mock.calls.map(call => String(call[0]))
      expect(urls.some(url => url.includes('only=attendance') && url.includes('shift=afternoon'))).toBe(true)
    })
    const urls = fetch.mock.calls.map(call => String(call[0]))
    expect(urls.filter(url => url.includes('only=contents'))).toHaveLength(1)
    expect(urls.filter(url => url.includes('only=grading'))).toHaveLength(1)
  })

  it('abre la asistencia con la fecha y el turno activos', async () => {
    mockTeacherFetch()
    const { onOpenAttendance } = renderDashboard()
    await within(screen.getByRole('region', { name: 'Indicadores del día' })).findByText('0 de 3')
    const user = userEvent.setup()
    await user.selectOptions(screen.getByLabelText('Turno'), 'afternoon')
    const dateInput = screen.getByLabelText('Fecha')
    await user.clear(dateInput)
    await user.type(dateInput, '2026-12-20')
    await waitFor(() => {
      const urls = (globalThis.fetch as unknown as { mock: { calls: [unknown][] } }).mock.calls.map(call => String(call[0]))
      expect(urls.some(url => url.includes('date=2026-12-20') && url.includes('shift=afternoon'))).toBe(true)
    })
    await user.click(screen.getAllByRole('button', { name: 'Tomar asistencia' })[0])
    expect(onOpenAttendance).toHaveBeenCalledWith(101, '2026-12-20', 'afternoon')
  })

  it('una respuesta anterior de asistencia no pisa una consulta más reciente', async () => {
    const resolvers: Array<(value: Response) => void> = []
    const fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input), 'http://localhost')
      if (url.searchParams.get('only') !== 'attendance') {
        if (url.searchParams.get('only') === 'contents') {
          return json({ date: '2026-12-21', shift: 'morning', shift_label: 'Mañana', teacher: { attendance: [], contents: defaultContents, grading: [], totals: { students: 0, sections: 0 }, gender_totals: zeroGender() }, coordination: null })
        }
        return json({ date: '2026-12-21', shift: 'morning', shift_label: 'Mañana', teacher: { attendance: [], contents: [], grading: [], totals: { students: 0, sections: 0 }, gender_totals: zeroGender() }, coordination: null })
      }
      return new Promise<Response>(resolve => resolvers.push(resolve))
    })
    vi.stubGlobal('fetch', fetch)
    renderDashboard()
    await waitFor(() => expect(resolvers).toHaveLength(1))
    const response = (sections: ReturnType<typeof attSection>[]) => json({
      date: '2026-12-21', shift: 'morning', shift_label: 'Mañana',
      teacher: {
        attendance: sections, contents: [], grading: [],
        totals: { students: sections.reduce((sum, row) => sum + row.total, 0), sections: sections.length },
        gender_totals: sumGender(sections),
      },
      coordination: null,
    })
    resolvers[0](response([attSection(1, '1.º A', 6, 101, ['Matemática'])]))

    const user = userEvent.setup()
    const dateInput = screen.getByLabelText('Fecha')
    await user.clear(dateInput)
    await user.type(dateInput, '2026-12-20')
    await user.clear(dateInput)
    await user.type(dateInput, '2026-12-21')
    await waitFor(() => expect(resolvers.length).toBeGreaterThanOrEqual(3))
    const newest = resolvers.at(-1)!
    const stale = resolvers.at(-2)!
    newest(response([attSection(1, 'Sección nueva', 9, 101, ['Matemática'])]))
    await screen.findByText('Sección nueva')
    stale(response([attSection(1, 'Sección vieja', 3, 101, ['Matemática'])]))
    await waitFor(() => expect(screen.queryByText('Sección vieja')).not.toBeInTheDocument())
    expect(screen.getAllByText('Sección nueva').length).toBeGreaterThan(0)
  })

  it('calificaciones: pendientes primero, ver todos, ingresar notas y completos aparte', async () => {
    mockTeacherFetch()
    const { onOpenGrades } = renderDashboard()
    expect(await screen.findByRole('tab', { name: 'Pendientes (7)' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Completos (3)' })).toBeInTheDocument()

    const groupOne = screen.getByRole('region', { name: '1.º A' })
    expect(within(groupOne).getByText('Ciencias Naturales')).toBeInTheDocument()
    expect(within(groupOne).getByText('Trimestre 1 · 17 de 24')).toBeInTheDocument()
    expect(within(groupOne).getByText('Faltan 7')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Ingresar notas/ })).toHaveLength(5)
    expect(screen.queryByText('Trimestre 1 · 3 de 4')).not.toBeInTheDocument()

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: /Ver todos los pendientes/ }))
    expect(screen.getAllByRole('button', { name: /^Ingresar notas/ })).toHaveLength(7)
    expect(screen.getByText('Trimestre 1 · 3 de 4')).toBeInTheDocument()
    expect(screen.getAllByText('Trimestre 2 · 23 de 24')).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'Mostrar menos' }))
    expect(screen.getAllByRole('button', { name: /^Ingresar notas/ })).toHaveLength(5)
    expect(screen.getByRole('tab', { name: 'Pendientes (7)' })).toHaveAttribute('aria-selected', 'true')

    const cienciasRow = within(groupOne).getByText('Ciencias Naturales').closest('li')!
    await user.click(within(cienciasRow).getByRole('button', { name: /^Ingresar notas/ }))
    expect(onOpenGrades).toHaveBeenCalledWith(101, 1)

    await user.click(screen.getByRole('tab', { name: 'Completos (3)' }))
    expect(screen.getByText('Trimestre 2 · 6 de 6')).toBeInTheDocument()
    expect(screen.getByText('Trimestre 1 · 48 de 48')).toBeInTheDocument()
    expect(screen.getAllByText('Completo')).toHaveLength(3)
    expect(screen.queryByText(/Faltan/)).not.toBeInTheDocument()
  })

  it('sin pendientes avisa que todas las notas están registradas y deja abrir Completos', async () => {
    mockTeacherFetch({
      grading: [
        ...completeGrading,
        { period: 99, assignment: 109, period_name: 'Sin evaluaciones', subject_name: 'Taller', section_name: '3.º C', captured: 0, total: 0, missing: 0 },
      ],
    })
    renderDashboard()
    expect(await screen.findByRole('tab', { name: 'Pendientes (0)' })).toBeInTheDocument()
    expect(screen.getByText('Todas las notas están registradas')).toBeInTheDocument()
    const user = userEvent.setup()
    await user.click(screen.getByRole('tab', { name: 'Completos (3)' }))
    expect(screen.getByText('Trimestre 2 · 6 de 6')).toBeInTheDocument()
  })

  it('contenidos muestra el tema actual, Sin iniciar y abre contenidos', async () => {
    mockTeacherFetch()
    const { onNavigate } = renderDashboard()
    const card = await screen.findByRole('article', { name: 'Contenidos en desarrollo' })
    expect(await within(card).findByText('Operadores lógicos y relacionales')).toBeInTheDocument()
    expect(within(card).getByText('Matemática · 1.º A')).toBeInTheDocument()
    expect(within(card).getByText('2 de 3')).toBeInTheDocument()
    expect(within(card).getByText('Sin iniciar')).toBeInTheDocument()
    expect(within(card).getByText('Matemática · 3.º B')).toBeInTheDocument()
    expect(within(card).getByText('0 de 3')).toBeInTheDocument()
    await userEvent.setup().click(within(card).getByRole('button', { name: /Abrir contenidos/ }))
    expect(onNavigate).toHaveBeenCalledWith('contents')
  })

  it('sin secciones muestra el estado vacío y no se confunde con carga', async () => {
    mockTeacherFetch({ sections: [] })
    renderDashboard()
    expect(await screen.findByText('No hay secciones para este turno.')).toBeInTheDocument()
    expect(screen.queryByText('Cargando asistencia…')).not.toBeInTheDocument()
  })

  it('error de un módulo conserva los demás y Reintentar solo recarga ese módulo', async () => {
    const fetch = mockTeacherFetch({ fail: { contents: 1 } })
    renderDashboard()
    expect(await screen.findByText('No pudimos cargar los contenidos')).toBeInTheDocument()
    expect(await screen.findByRole('tab', { name: 'Pendientes (7)' })).toBeInTheDocument()
    expect(await screen.findByText('1.º Demo móvil')).toBeInTheDocument()
    const attendanceCalls = fetch.mock.calls.filter(call => String(call[0]).includes('only=attendance')).length
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Operadores lógicos y relacionales')).toBeInTheDocument()
    expect(fetch.mock.calls.filter(call => String(call[0]).includes('only=attendance')).length).toBe(attendanceCalls)
  })

  it('sin roles muestra el aviso correspondiente', async () => {
    renderDashboard({ isTeacher: false, hasCoordination: false, userName: undefined })
    expect(await screen.findByText('Sin información para tu rol')).toBeInTheDocument()
  })
})

const coordinationResponse = {
  date: '2026-12-21', shift: 'afternoon', shift_label: 'Tarde',
  teacher: null,
  coordination: {
    totals: { students: 45, sections: 3, teachers: 4, assignments: 7 },
    gender_totals: {
      ...zeroGender(),
      present: { male: 3, female: 0, unspecified: 0 },
      pending: { male: 1, female: 1, unspecified: 0 },
    },
    attendance: [
      {
        section: 1, section_name: '1° A (2026)', registered: true, complete: true, session: 5,
        counts: { present: 3, absent: 0, permission: 0, escape: 0, pending: 0 },
        by_gender: { ...zeroGender(), present: { male: 3, female: 0, unspecified: 0 } },
        total: 3,
      },
      {
        section: 2, section_name: '1° B (2026)', registered: false, complete: false, session: null,
        counts: { present: 0, absent: 0, permission: 0, escape: 0, pending: 2 },
        by_gender: { ...zeroGender(), pending: { male: 1, female: 1, unspecified: 0 } },
        total: 2,
      },
    ],
    alerts: [{ section: 2, section_name: '1° B (2026)', reason: 'attendance_missing' }],
    periods: {
      open: 2, closed: 1, pending_grades: 4,
      open_periods: [{
        period: 4, period_name: 'Trimestre 1', subject_name: 'Matemática',
        section_name: '1° A (2026)', captured: 3, total: 6, missing: 3,
      }],
    },
  },
}

describe('Panorama de coordinación', () => {
  it('muestra alertas, tablas y permite copiar el resumen institucional', async () => {
    const fetch = vi.fn(async () => json(coordinationResponse))
    vi.stubGlobal('fetch', fetch)
    const { onOpenAttendance } = renderDashboard({ isTeacher: false, hasCoordination: true, onOpenGrades: undefined })

    expect(await screen.findByText('Estudiantes activos')).toBeInTheDocument()
    expect(screen.getByText(/1 sección sin asistencia registrada/)).toBeInTheDocument()
    expect(screen.getByText('4 notas pendientes')).toBeInTheDocument()
    expect(screen.getByText('Períodos abiertos')).toBeInTheDocument()
    expect(screen.getByText('Completa')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Abrir administración/ })).not.toBeInTheDocument()
    const tables = screen.getAllByRole('table')
    expect(tables.length).toBeGreaterThan(1)
    expect(tables.some(table => table.textContent?.includes('Total general'))).toBe(true)
    expect(onOpenAttendance).not.toHaveBeenCalled()

    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    await user.click(screen.getByRole('button', { name: 'Copiar resumen institucional' }))
    const text = String(writeText.mock.calls.at(-1)?.[0])
    expect(text).toContain('Resumen institucional de asistencia')
    expect(text).toContain('Presentes: 3 (M 3 · F 0)')
    expect(text).toContain('Pendientes: 2 (M 1 · F 1)')
    expect(text).toContain('1° A (2026): Presentes 3 (M3/F0)')
    expect(await screen.findByText('Copiado: resumen institucional')).toBeInTheDocument()
  })

  it('muestra error y permite reintentar', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(json({ detail: 'Fallo temporal' }, 500))
      .mockResolvedValueOnce(json(coordinationResponse))
    vi.stubGlobal('fetch', fetch)
    renderDashboard({ isTeacher: false, hasCoordination: true })
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar el panorama')
    await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Estudiantes activos')).toBeInTheDocument()
  })
})
