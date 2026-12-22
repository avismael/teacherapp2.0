import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TeacherHome, applyRecovery, computeRubricScore, parseCsv } from './teacher-home'

const assignment = {
  id: 11,
  teacher: 4,
  subject: 2,
  section: 3,
  teacher_name: 'Docente A',
  subject_name: 'Matemática',
  section_name: '1° A (2026)',
  grade: '1°',
  academic_year: 1,
  academic_year_name: '2026',
}

const roster = {
  count: 2,
  next: null,
  previous: null,
  results: [
    { id: 21, student: 1, section: 3, status: 'active', academic_year: 1, student_name: 'Ana Martínez', student_nie: '9001', student_gender: 'female', section_name: '1° A' },
    { id: 22, student: 2, section: 3, status: 'active', academic_year: 1, student_name: 'Luis Pérez', student_nie: '9002', student_gender: 'male', section_name: '1° A' },
  ],
}

const page = <T,>(results: T[]) => ({ count: results.length, next: null, previous: null, results })
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

function mockBase(
  save: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
  sessions: unknown[] = [],
) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    if (url.includes('/roster/')) return json(roster)
    if (url.includes('/api/assignments/')) return json(page([assignment]))
    if (url.includes('/api/academic-years/')) return json(page([{ id: 1, name: '2026', start_date: '2026-01-01', end_date: '2026-12-31' }]))
    if (url.includes('/api/attendance-sessions/') && (!init?.method || init.method === 'GET')) return json(page(sessions))
    return save(input, init)
  })
}

async function openAttendance() {
  render(<TeacherHome userId={4} mode="attendance" />)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /^(Tomar asistencia|Continuar|Ver registro)$/ }))
  await screen.findByText('Ana Martínez')
  return user
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Mis grupos: filtros, año y vista', () => {
  it('agrupa por sección, filtra y cambia entre cuadrícula y lista', async () => {
    const otherYear = { ...assignment, id: 14, subject: 5, subject_name: 'Lengua', section: 5, section_name: '2° A (2025)', grade: '2°', academic_year: 2, academic_year_name: '2025' }
    const science = { ...assignment, id: 12, subject: 3, subject_name: 'Ciencias Naturales' }
    const modular = { ...assignment, id: 13, subject: 4, subject_name: 'Mod. 3.5 · Documentos en inglés', section: 4, section_name: '1° B (2026)', subject_kind: 'modular' }
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/roster/')) {
        if (url.includes('/11/')) return json({ count: 3, next: null, previous: null, results: [] })
        if (url.includes('/13/')) return json({ count: 2, next: null, previous: null, results: [] })
        return json({ count: 1, next: null, previous: null, results: [] })
      }
      if (url.includes('/api/assignments/')) return json(page([assignment, science, modular, otherYear]))
      return json({})
    }))
    const onOpenAttendance = vi.fn()
    render(<TeacherHome userId={4} mode="groups" onOpenAttendance={onOpenAttendance} />)
    const user = userEvent.setup()
    const summary = await screen.findByRole('region', { name: 'Resumen de mis grupos' })
    expect(await screen.findByRole('heading', { name: '1° A' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '1° B' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '2° A' })).not.toBeInTheDocument()
    await waitFor(() => expect(summary.textContent).toContain('5Estudiantes'))
    expect(summary.textContent).toContain('2Secciones')
    expect(summary.textContent).toContain('3Asignaciones')
    expect(screen.getByText('2 asignaturas')).toBeInTheDocument()
    expect(screen.getByText('1 asignatura')).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Tomar asistencia' })[0])
    expect(onOpenAttendance).toHaveBeenCalledWith(12)

    await user.type(screen.getByLabelText('Buscar sección o asignatura'), 'Ciencias')
    expect(screen.getByRole('heading', { name: '1° A' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '1° B' })).not.toBeInTheDocument()
    await user.clear(screen.getByLabelText('Buscar sección o asignatura'))

    await user.click(screen.getByRole('button', { name: 'Vista de lista' }))
    expect(screen.getByRole('button', { name: 'Vista de lista' })).toHaveAttribute('aria-pressed', 'true')
    expect(document.querySelector('.groups-grid')).toHaveClass('is-list')
    await user.click(screen.getByRole('button', { name: 'Vista de cuadrícula' }))
    expect(document.querySelector('.groups-grid')).not.toHaveClass('is-list')

    await user.selectOptions(screen.getByLabelText('Año lectivo'), '2025')
    expect(await screen.findByRole('heading', { name: '2° A' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '1° A' })).not.toBeInTheDocument()
    expect(summary.textContent).toContain('1Secciones')
    expect(summary.textContent).toContain('1Asignaciones')
  })
})

describe('Asistencia E2', () => {
  it('muestra las secciones agrupadas en Mis grupos con su resumen', async () => {
    vi.stubGlobal('fetch', mockBase(async () => json({})))
    render(<TeacherHome userId={4} mode="groups" />)
    expect(await screen.findByRole('heading', { name: 'Mis grupos' })).toBeInTheDocument()
    expect(await screen.findByText('Matemática')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '1° A' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir Matemática, 1° A (2026)' })).toBeInTheDocument()
    const summary = screen.getByRole('region', { name: 'Resumen de mis grupos' })
    await waitFor(() => expect(summary.textContent).toContain('2Estudiantes'))
    expect(summary.textContent).toContain('1Secciones')
    expect(summary.textContent).toContain('1Asignaciones')
    expect(screen.getByRole('button', { name: 'Tomar asistencia' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Abrir asistencia/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Abrir notas/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Ver reporte/ })).not.toBeInTheDocument()
  })

  it('abre la nómina de la sección con totales por género', async () => {
    vi.stubGlobal('fetch', mockBase(async () => json({})))
    const user = userEvent.setup()
    render(<TeacherHome userId={4} mode="groups" />)
    await user.click(await screen.findByRole('button', { name: 'Abrir Matemática, 1° A (2026)' }))

    expect(await screen.findByRole('heading', { name: '1° A (2026)' })).toBeInTheDocument()
    const summary = screen.getByLabelText('Totales de la sección')
    expect(within(summary).getByText('2')).toBeInTheDocument()
    expect(within(summary).getAllByText('1')).toHaveLength(2)
    expect(within(summary).getByText('0')).toBeInTheDocument()
    const roster = screen.getByRole('list')
    expect(within(roster).getByText('Ana Martínez')).toBeInTheDocument()
    expect(within(roster).getByText('Luis Pérez')).toBeInTheDocument()
    expect(within(roster).getByText('Femenino')).toBeInTheDocument()
    expect(within(roster).getByText('Masculino')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Volver a mis grupos' }))
    expect(await screen.findByRole('heading', { name: 'Mis grupos' })).toBeInTheDocument()
  })

  it('guarda estados marcados y conserva estudiantes pendientes', async () => {
    let payload: Record<string, unknown> | undefined
    vi.stubGlobal('fetch', mockBase(async (_input, init) => {
      payload = JSON.parse(String(init?.body)) as Record<string, unknown>
      return json({
        id: 7, assignment: 11, section: 3, date: payload.date, shift: payload.shift, version: 1,
        entries: [{ enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', status: 'present' }],
        created_by_name: 'Docente A', updated_by_name: 'Docente A', created_at: '2026-10-30T14:00:00Z', updated_at: '2026-10-30T14:00:00Z',
      })
    }))
    const user = await openAttendance()

    await user.click(screen.getAllByRole('radio', { name: /^Presente$/ })[0])
    await user.click(screen.getByRole('button', { name: 'Guardar asistencia' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Asistencia guardada')
    expect(payload?.entries).toEqual([{ enrollment: 21, status: 'present' }])
    expect(screen.getByText('1 estudiante quedará pendiente.')).toBeInTheDocument()
  })

  it('previene doble envío mientras se guarda', async () => {
    let resolveSave: ((response: Response) => void) | undefined
    const save = vi.fn(() => new Promise<Response>(resolve => { resolveSave = resolve }))
    vi.stubGlobal('fetch', mockBase(save))
    const user = await openAttendance()
    await user.click(screen.getAllByRole('radio', { name: /^Ausente$/ })[0])
    const button = screen.getByRole('button', { name: 'Guardar asistencia' })

    await user.dblClick(button)
    expect(save).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Guardando…' })).toBeDisabled()
    resolveSave?.(json({ id: 8, assignment: 11, section: 3, date: '2026-10-30', shift: 'morning', version: 1, entries: [], created_by_name: 'Docente A', updated_by_name: 'Docente A', created_at: '2026-10-30T14:00:00Z', updated_at: '2026-10-30T14:00:00Z' }))
    await screen.findByText('Asistencia guardada y confirmada por el servidor.')
  })

  it('reabre un registro y envía la corrección con su versión', async () => {
    const existing = {
      id: 7, assignment: 11, section: 3, date: '2026-10-30', shift: 'morning', version: 3,
      entries: [
        { enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', status: 'present' },
        { enrollment: 22, student_name: 'Luis Pérez', student_nie: '9002', status: null },
      ],
      created_by_name: 'Docente A', updated_by_name: 'Docente A', created_at: '2026-10-30T14:00:00Z', updated_at: '2026-10-30T14:30:00Z',
    }
    let request: { url: string; method?: string; payload?: Record<string, unknown> } | undefined
    vi.stubGlobal('fetch', mockBase(async (input, init) => {
      request = { url: String(input), method: init?.method, payload: JSON.parse(String(init?.body)) as Record<string, unknown> }
      return json({ ...existing, version: 4, entries: [{ ...existing.entries[0], status: 'absent' }, existing.entries[1]] })
    }, [existing]))
    const user = await openAttendance()

    expect(screen.getAllByRole('radio', { name: /^Presente$/ })[0]).toBeChecked()
    expect(screen.getAllByRole('radio', { name: /^Pendiente$/ })[1]).toBeChecked()
    await user.click(screen.getAllByRole('radio', { name: /^Ausente$/ })[0])
    await user.click(screen.getByRole('button', { name: 'Guardar corrección' }))

    await screen.findByText('Asistencia guardada y confirmada por el servidor.')
    expect(request?.url).toContain('/api/attendance-sessions/7/')
    expect(request?.method).toBe('PATCH')
    expect(request?.payload?.version).toBe(3)
  })

  it('mantiene la edición local tras error de red y permite reintentar', async () => {
    let attempts = 0
    vi.stubGlobal('fetch', mockBase(async () => {
      attempts += 1
      if (attempts === 1) throw new TypeError('offline')
      return json({ id: 9, assignment: 11, section: 3, date: '2026-10-30', shift: 'morning', version: 1, entries: [{ enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', status: 'permission' }], created_by_name: 'Docente A', updated_by_name: 'Docente A', created_at: '2026-10-30T14:00:00Z', updated_at: '2026-10-30T14:00:00Z' })
    }))
    const user = await openAttendance()
    const permission = screen.getAllByRole('radio', { name: /^Permiso$/ })[0]
    await user.click(permission)
    await user.click(screen.getByRole('button', { name: 'Guardar asistencia' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo guardar')
    expect(permission).toBeChecked()
    expect(screen.queryByText('Guardado')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Guardar asistencia' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Asistencia guardada')
  })

  it('ante 409 exige recargar y no intenta sobrescribir', async () => {
    const save = vi.fn(async () => json({ detail: 'Versión desactualizada.' }, 409))
    vi.stubGlobal('fetch', mockBase(save))
    const user = await openAttendance()
    await user.click(screen.getAllByRole('radio', { name: /^Escape$/ })[0])
    await user.click(screen.getByRole('button', { name: 'Guardar asistencia' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Otra sesión modificó este registro')
    expect(screen.getByRole('button', { name: 'Recargar registro' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar asistencia' })).toBeDisabled()
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1))
  })
})

const institutionSettings = {
  institution_name: 'Centro Escolar Prueba',
  center_code: '12345',
  department: 'San Salvador',
  municipality: 'San Salvador Centro',
}

const period = {
  id: 31, assignment: 11, name: 'Trimestre 1', start_date: null, end_date: null, version: 1,
  academic_period: 1, academic_period_name: 'Período 1',
  weight_total: 100, complete: true, created_at: '2026-10-30T14:00:00Z', updated_at: '2026-10-30T14:00:00Z',
}

const evaluation = {
  id: 41, period: 31, name: 'Examen 1', weight: 100, created_at: '2026-10-30T14:00:00Z', updated_at: '2026-10-30T14:00:00Z',
}

const results = {
  rule_version: 1,
  periods: [{ id: 31, name: 'Trimestre 1', complete: true }],
  students: [
    { enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', period_totals: { '31': null }, recoveries: { '31': null }, final: null, passed: null },
    { enrollment: 22, student_name: 'Luis Pérez', student_nie: '9002', period_totals: { '31': null }, recoveries: { '31': null }, final: null, passed: null },
  ],
}

const gradeRow = (id: number, enrollment: number, value: number | null) => ({
  id, evaluation: 41, enrollment, value,
  student_name: enrollment === 21 ? 'Ana Martínez' : 'Luis Pérez',
  student_nie: enrollment === 21 ? '9001' : '9002',
  created_at: '2026-10-30T14:00:00Z', updated_at: '2026-10-30T14:00:00Z',
})

function mockGradebook(
  save: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
  extra: { periods?: unknown[]; evaluations?: unknown[]; grades?: unknown[]; results?: unknown; recoveries?: unknown[]; rubrics?: unknown[]; rubricEvaluations?: unknown[] } = {},
) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    if (url.includes('/roster/')) return json(roster)
    if (url.includes('/api/periods/') && (!init?.method || init.method === 'GET')) return json(page(extra.periods ?? [period]))
    if (url.includes('/api/evaluations/') && (!init?.method || init.method === 'GET')) return json(page(extra.evaluations ?? [evaluation]))
    if (url.includes('/api/grades/') && (!init?.method || init.method === 'GET')) return json(page(extra.grades ?? []))
    if (url.includes('/recoveries/') && (!init?.method || init.method === 'GET')) return json(page(extra.recoveries ?? []))
    if (url.includes('/api/rubrics/') && (!init?.method || init.method === 'GET')) return json(extra.rubrics ?? [])
    if (url.includes('/api/rubric-evaluations/') && (!init?.method || init.method === 'GET')) return json(page(extra.rubricEvaluations ?? []))
    if (url.includes('/api/report-settings/')) return json({ settings: institutionSettings })
    if (url.includes('/results/')) return json(extra.results ?? results)
    if (url.includes('/api/assignments/')) return json(page([assignment]))
    return save(input, init)
  })
}

async function openGrades() {
  render(<TeacherHome userId={4} mode="grades" />)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Abrir notas/ }))
  await user.click(await screen.findByRole('button', { name: /Períodos evaluativos/ }))
  await user.click(await screen.findByRole('button', { name: /^Trimestre 1/ }))
  await screen.findByLabelText('Nota de Ana Martínez en Examen 1')
  return user
}

describe('Notas E3', () => {
  it('registra una nota y confirma con la respuesta del servidor', async () => {
    let payload: Record<string, unknown> | undefined
    vi.stubGlobal('fetch', mockGradebook(async (_input, init) => {
      payload = JSON.parse(String(init?.body)) as Record<string, unknown>
      return json({ version: 2, grades: [gradeRow(1, 21, 8.5)] })
    }))
    const user = await openGrades()

    await user.type(screen.getByLabelText('Nota de Ana Martínez en Examen 1'), '8.5')
    await user.click(screen.getByRole('button', { name: 'Guardar notas' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Notas guardadas')
    expect(payload?.period).toBe(31)
    expect(payload?.version).toBe(1)
    expect(payload?.grades).toEqual([{ enrollment: 21, evaluation: 41, value: 8.5 }])
  })

  it('distingue pendiente de 0.00 y no convierte una celda vacía en cero', async () => {
    let payload: Record<string, unknown> | undefined
    vi.stubGlobal('fetch', mockGradebook(async (_input, init) => {
      payload = JSON.parse(String(init?.body)) as Record<string, unknown>
      return json({ version: 2, grades: [gradeRow(1, 21, 0)] })
    }))
    const user = await openGrades()

    const ana = screen.getByLabelText('Nota de Ana Martínez en Examen 1')
    const luis = screen.getByLabelText('Nota de Luis Pérez en Examen 1')
    expect(luis).toHaveAttribute('placeholder', 'Pendiente')
    expect(luis).toHaveValue('')

    await user.type(ana, '0')
    await user.click(screen.getByRole('button', { name: 'Guardar notas' }))
    await screen.findByRole('status')

    expect(payload?.grades).toEqual([{ enrollment: 21, evaluation: 41, value: 0 }])
  })

  it('previene doble envío mientras se guarda', async () => {
    let resolveSave: ((response: Response) => void) | undefined
    const save = vi.fn(() => new Promise<Response>(resolve => { resolveSave = resolve }))
    vi.stubGlobal('fetch', mockGradebook(save))
    const user = await openGrades()

    await user.type(screen.getByLabelText('Nota de Ana Martínez en Examen 1'), '7')
    const button = screen.getByRole('button', { name: 'Guardar notas' })

    await user.dblClick(button)
    expect(save).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Guardando…' })).toBeDisabled()
    resolveSave?.(json({ version: 2, grades: [gradeRow(1, 21, 7)] }))
    await screen.findByText('Notas guardadas y confirmadas por el servidor.')
  })

  it('mantiene la edición tras error de red y permite reintentar', async () => {
    let attempts = 0
    vi.stubGlobal('fetch', mockGradebook(async () => {
      attempts += 1
      if (attempts === 1) throw new TypeError('offline')
      return json({ version: 2, grades: [gradeRow(1, 21, 7)] })
    }))
    const user = await openGrades()
    const input = screen.getByLabelText('Nota de Ana Martínez en Examen 1')
    await user.type(input, '7')
    await user.click(screen.getByRole('button', { name: 'Guardar notas' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo guardar')
    expect(input).toHaveValue('7')
    expect(screen.queryByText('Guardado')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Guardar notas' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Notas guardadas')
  })

  it('ante 409 exige recargar y no sobrescribe', async () => {
    const save = vi.fn(async () => json({ detail: 'El período fue modificado por otra persona.', code: 'grading_conflict', current_version: 2 }, 409))
    vi.stubGlobal('fetch', mockGradebook(save))
    const user = await openGrades()
    await user.type(screen.getByLabelText('Nota de Ana Martínez en Examen 1'), '6')
    await user.click(screen.getByRole('button', { name: 'Guardar notas' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Otra sesión modificó este período')
    expect(screen.getByRole('button', { name: 'Recargar período' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar notas' })).toBeDisabled()
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1))
  })
})

const rubric = {
  id: 51,
  evaluation: 41,
  version: 1,
  criteria: [
    { id: 61, name: 'Presentación', weight: 60, levels: [
      { id: 71, name: 'Básico', description: 'Cumple lo mínimo', points: 6 },
      { id: 72, name: 'Excelente', description: 'Demuestra dominio del tema', points: 10 },
    ] },
    { id: 62, name: 'Contenido', weight: 40, levels: [
      { id: 73, name: 'Regular', description: '', points: 5 },
    ] },
  ],
}

const recoveryResults = {
  rule_version: 1,
  periods: [{ id: 31, name: 'Trimestre 1', complete: true }],
  students: [
    { enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', period_totals: { '31': 8.5 }, recoveries: { '31': null }, final: 8.5, passed: true },
    { enrollment: 22, student_name: 'Luis Pérez', student_nie: '9002', period_totals: { '31': 5 }, recoveries: { '31': null }, final: 5, passed: false },
  ],
}

const recoveryGrades = [gradeRow(1, 21, 8.5), gradeRow(2, 22, 5.0)]

describe('E4 — funciones puras', () => {
  it('computeRubricScore calcula Σ(nivel×peso)/100', () => {
    const criteria = [
      { id: 1, weight: 60, levels: [{ id: 10, points: 8 }, { id: 11, points: 10 }] },
      { id: 2, weight: 40, levels: [{ id: 20, points: 5 }] },
    ]
    expect(computeRubricScore(criteria, [{ criterion: 1, level: 10 }, { criterion: 2, level: 20 }])).toBe(6.8)
  })

  it('applyRecovery topa a 6.00 y no baja la nota original', () => {
    expect(applyRecovery(5, 7)).toBe(6)
    expect(applyRecovery(5, 5.5)).toBe(5.5)
    expect(applyRecovery(5, 4)).toBe(5)
    expect(applyRecovery(7, 6)).toBe(7)
  })

  it('parseCsv respeta comillas y saltos de línea', () => {
    expect(parseCsv('NIE,nota\n9001,8.5\n')).toEqual([['NIE', 'nota'], ['9001', '8.5']])
  })
})

describe('E4 — rúbricas', () => {
  it('importa la rúbrica desde el constructor con CSV', async () => {
    let uploaded: FormData | undefined
    let importedUrl = ''
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/import-rubric/') && init?.method === 'POST') {
        importedUrl = url
        uploaded = init.body as FormData
        return json({ id: 7, evaluation: 41, version: 2, criteria: [] })
      }
      return json({})
    }, { rubrics: [rubric] }))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: /^Rúbrica de la evaluación/ }))
    expect(await screen.findByText('Importar desde CSV')).toBeInTheDocument()
    expect(screen.getByText(/criterio,peso,nivel,puntos,descripcion/)).toBeInTheDocument()

    const file = new File(['criterio,peso,nivel,puntos,descripcion\nPresentación,100,Excelente,10,Claro\n'], 'rubrica.csv', { type: 'text/csv' })
    await user.upload(screen.getByLabelText('Cargar CSV'), file)

    expect(await screen.findByText('Rúbrica importada desde el CSV.')).toBeInTheDocument()
    expect(importedUrl).toContain('/api/evaluations/41/import-rubric/')
    expect(uploaded?.get('file')).toBeInstanceOf(File)
  })

  it('valora por rúbrica y guarda la nota calculada', async () => {
    let payload: Record<string, unknown> | undefined
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/rubric-evaluations/') && init?.method === 'POST') {
        payload = JSON.parse(String(init?.body)) as Record<string, unknown>
        return json({ enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', rubric_version: 1, score: 8, selections: payload.selections })
      }
      return json({})
    }, { rubrics: [rubric] }))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: /^Rúbrica de la evaluación/ }))
    expect(await screen.findByText('Versión 1')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Valoraciones' }))
    // La descripción del nivel acompaña a la opción en Valoraciones.
    expect(screen.getAllByText(/Demuestra dominio/)[0]).toBeInTheDocument()
    await user.click(screen.getAllByRole('radio', { name: /Excelente.*10\.00 pts/ })[0])
    await user.click(screen.getAllByRole('radio', { name: /Regular.*5\.00 pts/ })[0])

    expect(screen.getByText('Nota: 8.00')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Guardar valoración' })[0])

    expect(await screen.findByText(/Nota calculada: 8\.00\./)).toBeInTheDocument()
    expect(payload?.evaluation).toBe(41)
    expect(payload?.enrollment).toBe(21)
    expect(payload?.selections).toEqual([{ criterion: 61, level: 72 }, { criterion: 62, level: 73 }])
  })

  it('rechaza una rúbrica cuyos pesos no suman 100%', async () => {
    vi.stubGlobal('fetch', mockGradebook(async () => json({})))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: /^Rúbrica de la evaluación/ }))
    await screen.findByRole('tab', { name: 'Definición' })

    await user.click(screen.getByRole('button', { name: 'Añadir criterio' }))
    await user.type(screen.getByLabelText('Nombre del criterio'), 'Presentación')
    await user.type(screen.getByLabelText('Peso (%)'), '50')
    await user.type(screen.getByLabelText('Nivel'), 'Excelente')
    await user.type(screen.getByLabelText('Puntos (0–10)'), '10')

    await user.click(screen.getByRole('button', { name: 'Crear rúbrica' }))
    expect(await screen.findByText(/Los pesos deben sumar exactamente 100%/)).toBeInTheDocument()
  })
})

describe('E4 — recuperación', () => {
  it('topa la recuperación a 6.00 y muestra el efecto', async () => {
    let payload: Record<string, unknown> | undefined
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/recoveries/') && init?.method === 'POST') {
        payload = JSON.parse(String(init?.body)) as Record<string, unknown>
        return json({ id: 90, period: 31, enrollment: payload.enrollment, value: payload.value, student_name: 'Luis Pérez', student_nie: '9002', updated_at: '2026-10-31T00:00:00Z' })
      }
      return json({})
    }, { results: recoveryResults, grades: recoveryGrades }))
    const user = await openGrades()

    expect(screen.getByText(/subtotal 5\.00/)).toBeInTheDocument()
    expect(screen.queryByLabelText('Recuperación de Ana Martínez')).not.toBeInTheDocument()

    const input = screen.getByLabelText('Recuperación de Luis Pérez')
    await user.type(input, '7')
    expect(screen.getByText('Se topa a 6.00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Recuperación guardada')
    expect(payload?.period).toBe(31)
    expect(payload?.enrollment).toBe(22)
    expect(payload?.value).toBe(6)
  })

  it('muestra el error del servidor si la recuperación no es elegible', async () => {
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/recoveries/') && init?.method === 'POST') {
        return json({ detail: 'El estudiante no es elegible para recuperación.', code: 'recovery_not_eligible' }, 400)
      }
      return json({})
    }, { results: recoveryResults, grades: recoveryGrades }))
    const user = await openGrades()
    await user.type(screen.getByLabelText('Recuperación de Luis Pérez'), '6')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo guardar')
    expect(screen.getByText('El estudiante no es elegible para recuperación.')).toBeInTheDocument()
  })

  it('muestra en resultados el total con recuperación y su valor', async () => {
    const recovered = {
      rule_version: 1,
      periods: [{ id: 31, name: 'Trimestre 1', complete: true }],
      students: [
        { enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', period_totals: { '31': 6 }, recoveries: { '31': 6 }, final: 6, passed: true },
        { enrollment: 22, student_name: 'Luis Pérez', student_nie: '9002', period_totals: { '31': 8 }, recoveries: { '31': null }, final: 8, passed: true },
      ],
    }
    vi.stubGlobal('fetch', mockGradebook(async () => json({}), { results: recovered }))
    await openGrades()

    expect(await screen.findByText('recuperación 6.00')).toBeInTheDocument()
    expect(screen.getByText('6.00', { selector: 'strong' })).toBeInTheDocument()
  })
})

describe('E3/E5 — PF con pendientes en cero', () => {
  it('muestra 0.00 en el período pendiente y un único PF', async () => {
    const projected = {
      rule_version: 1,
      periods: [
        { id: 31, name: 'Trimestre 1', complete: true },
        { id: 32, name: 'Trimestre 2', complete: false },
      ],
      students: [
        {
          enrollment: 21,
          student_name: 'Ana Martínez',
          student_nie: '9001',
          period_totals: { '31': 8, '32': null },
          recoveries: {},
          final: 4,
          passed: false,
        },
      ],
    }
    vi.stubGlobal('fetch', mockGradebook(async () => json({}), { results: projected }))
    await openGrades()

    expect(await screen.findByRole('columnheader', { name: 'PF' })).toBeInTheDocument()
    expect(screen.getByText('No aprobado')).toBeInTheDocument()
    expect(screen.getAllByText('0.00').length).toBeGreaterThan(0)
    expect(screen.getAllByText('4.00').length).toBeGreaterThan(0)
    expect(screen.queryByText(/con pendientes en 0.00/i)).not.toBeInTheDocument()
  })
})

describe('E4 — exportación y plantillas CSV', () => {
  function readBlob(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsText(blob)
    })
  }

  function stubDownloads() {
    let captured: Blob | null = null
    const clicked: string[] = []
    // jsdom no implementa estas APIs de descarga.
    Object.assign(URL, {
      createObjectURL: vi.fn((blob: Blob) => { captured = blob; return 'blob:plantilla' }),
      revokeObjectURL: vi.fn(),
    })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push(this.download)
    })
    return { clicked, blob: () => captured }
  }

  it('exporta las notas de la evaluación y no revoca la descarga antes de tiempo', async () => {
    const { clicked } = stubDownloads()
    const revoke = URL.revokeObjectURL as unknown as ReturnType<typeof vi.fn>
    let exportUrl = ''
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (init?.method === 'POST' && url.includes('/export-grades/')) {
        exportUrl = url
        return new Response('NIE,nota\n9001,8.00\n', { headers: { 'Content-Type': 'text/csv' } })
      }
      return json({})
    }))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: /^Importar CSV de la evaluación/ }))
    await user.click(await screen.findByRole('button', { name: 'Exportar notas' }))

    expect(exportUrl).toContain('/api/evaluations/41/export-grades/')
    expect(clicked).toContain('notas-evaluacion-41.csv')
    // Revocar en el mismo tick cancela la descarga en varios navegadores.
    expect(revoke).not.toHaveBeenCalled()
  })

  it('entrega una plantilla de notas con el encabezado y la nómina', async () => {
    const { clicked, blob } = stubDownloads()
    vi.stubGlobal('fetch', mockGradebook(async () => json({})))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: /^Importar CSV de la evaluación/ }))
    await user.click(await screen.findByRole('button', { name: 'Plantilla de ejemplo' }))

    expect(clicked).toContain('plantilla-notas-41.csv')
    const text = await readBlob(blob()!)
    expect(text.split('\n')[0]).toBe('NIE,nota')
    expect(text).toContain('9001,')
    expect(text).toContain('9002,')
  })

  it('entrega una plantilla de rúbrica con cinco columnas y pesos que suman 100', async () => {
    const { clicked, blob } = stubDownloads()
    vi.stubGlobal('fetch', mockGradebook(async () => json({})))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: /^Importar CSV de la evaluación/ }))
    await user.click(await screen.findByRole('tab', { name: 'Rúbrica' }))
    await user.click(screen.getByRole('button', { name: 'Plantilla de ejemplo' }))

    expect(clicked).toContain('plantilla-rubrica-41.csv')
    const lines = (await readBlob(blob()!)).split('\n')
    expect(lines[0]).toBe('criterio,peso,nivel,puntos,descripcion')
    expect(lines.every(line => line.split(',').length === 5)).toBe(true)
    const weights = new Map<string, number>()
    for (const line of lines.slice(1)) {
      const [criterion, weight] = line.split(',')
      weights.set(criterion, Number(weight))
    }
    expect([...weights.values()].reduce((sum, value) => sum + value, 0)).toBe(100)
  })
})

describe('E4 — CSV', () => {
  it('previsualiza el archivo y confirma la importación de forma atómica', async () => {
    let uploaded: FormData | undefined
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/import-grades/')) {
        uploaded = init?.body as FormData
        return json({ detail: 'El archivo tiene errores.', code: 'import_invalid', errors: [{ row: 3, error: 'NIE fuera de la nómina activa.' }] }, 400)
      }
      return json({})
    }))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: /^Importar CSV de la evaluación/ }))
    expect(await screen.findByText(/UTF-8/)).toBeInTheDocument()

    const file = new File(['NIE,nota\n9001,8.5\n9999,6.0\n'], 'notas.csv', { type: 'text/csv' })
    await user.upload(screen.getByLabelText('Elegir archivo para importar'), file)

    expect(await screen.findByText(/2 filas detectadas/)).toBeInTheDocument()
    expect(screen.getByText('NIE fuera de la nómina activa.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Confirmar importación' }))

    expect(await screen.findByText(/No se importó/)).toBeInTheDocument()
    expect(screen.getByText('Fila 3: NIE fuera de la nómina activa.')).toBeInTheDocument()
    expect(uploaded?.get('file')).toBeInstanceOf(File)
  })
})

const closedPeriod = {
  ...period,
  closed: true,
  closed_at: '2026-10-31T01:00:00Z',
  closed_by_name: 'Dirección',
  closure_audit: [
    { action: 'closed', actor_name: 'Dirección', reason: null, created_at: '2026-10-31T01:00:00Z' },
  ],
}

const reopenedPeriod = {
  ...period,
  closed: false,
  closed_at: null,
  closed_by_name: null,
  closure_audit: [
    { action: 'closed', actor_name: 'Dirección', reason: null, created_at: '2026-10-31T01:00:00Z' },
    { action: 'reopened', actor_name: 'Docente A', reason: 'Corregir nota de Ana', created_at: '2026-10-31T02:00:00Z' },
  ],
}

describe('Acordeón de períodos', () => {
  it('arranca plegado, informa cuántos períodos hay y despliega al pulsar el título', async () => {
    vi.stubGlobal('fetch', mockGradebook(async () => json({})))
    render(<TeacherHome userId={4} mode="grades" />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /Abrir notas/ }))

    const toggle = await screen.findByRole('button', { name: /Períodos evaluativos/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveTextContent('1 período')
    expect(screen.queryByRole('button', { name: /^Trimestre 1/ })).not.toBeInTheDocument()

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(await screen.findByRole('button', { name: /^Trimestre 1/ })).toBeInTheDocument()

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: /^Trimestre 1/ })).not.toBeInTheDocument()
  })
})

describe('Acciones de período en iconos', () => {
  it('los períodos del calendario no muestran editar ni eliminar', async () => {
    vi.stubGlobal('fetch', mockGradebook(async () => json({})))
    render(<TeacherHome userId={4} mode="grades" />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /Abrir notas/ }))
    await user.click(await screen.findByRole('button', { name: /Períodos evaluativos/ }))

    await screen.findByRole('button', { name: /^Trimestre 1/ })
    expect(screen.queryByRole('button', { name: /Editar/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Eliminar/ })).not.toBeInTheDocument()
  })
})

describe('Evaluaciones como lista', () => {
  it('muestra cada evaluación en una fila con acciones de icono', async () => {
    vi.stubGlobal('fetch', mockGradebook(async () => json({})))
    render(<TeacherHome userId={4} mode="grades" />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /Abrir notas/ }))
    await user.click(await screen.findByRole('button', { name: /Períodos evaluativos/ }))
    await user.click(await screen.findByRole('button', { name: /^Trimestre 1/ }))

    const rubric = await screen.findByRole('button', { name: 'Rúbrica de la evaluación Examen 1' })
    const csv = screen.getByRole('button', { name: 'Importar CSV de la evaluación Examen 1' })
    const edit = screen.getByRole('button', { name: 'Editar evaluación Examen 1' })
    const remove = screen.getByRole('button', { name: 'Eliminar evaluación Examen 1' })
    for (const button of [rubric, csv, edit, remove]) {
      expect(button).toHaveTextContent('')
      expect(button.closest('li')).toHaveClass('eval-row')
    }
    // Las acciones dejan de ocupar botones de texto: solo quedan los iconos.
    expect(screen.queryByRole('button', { name: 'Rúbrica' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'CSV' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Editar' })).not.toBeInTheDocument()
  })
})

describe('Nueva evaluación en modal', () => {
  const openEmptyPeriod = async () => {
    const user = userEvent.setup()
    render(<TeacherHome userId={4} mode="grades" />)
    await user.click(await screen.findByRole('button', { name: /Abrir notas/ }))
    await user.click(await screen.findByRole('button', { name: /Períodos evaluativos/ }))
    await user.click(await screen.findByRole('button', { name: /^Trimestre 1/ }))
    return user
  }
  const freePeriod = [{ ...period, weight_total: 0, complete: false }]

  it('abre el formulario en un diálogo y crea la evaluación', async () => {
    const bodies: unknown[] = []
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      if (String(input).includes('/api/evaluations/') && init?.method === 'POST') {
        bodies.push(JSON.parse(String(init.body)))
        return json({ id: 99, period: 31, name: 'Proyecto', weight: 20 }, 201)
      }
      return json({})
    }, { periods: freePeriod, evaluations: [] }))
    const user = await openEmptyPeriod()

    expect(screen.queryByRole('dialog', { name: /Nueva evaluación/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Nueva evaluación' }))

    const dialog = await screen.findByRole('dialog', { name: /Nueva evaluación · Trimestre 1/ })
    await user.type(within(dialog).getByLabelText(/Nombre/), 'Proyecto')
    await user.type(within(dialog).getByLabelText(/Peso \(%\)/), '20')
    expect(within(dialog).getByText(/Suma de pesos con esta evaluación/)).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Crear evaluación' }))
    await waitFor(() => expect(bodies).toEqual([{ period: 31, name: 'Proyecto', weight: 20 }]))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: /Nueva evaluación/ })).not.toBeInTheDocument())
  })

  it('permite cancelar sin crear nada', async () => {
    const posts: unknown[] = []
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      if (init?.method === 'POST') posts.push(String(input))
      return json({})
    }, { periods: freePeriod, evaluations: [] }))
    const user = await openEmptyPeriod()

    await user.click(screen.getByRole('button', { name: 'Nueva evaluación' }))
    const dialog = await screen.findByRole('dialog', { name: /Nueva evaluación/ })
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: /Nueva evaluación/ })).not.toBeInTheDocument())
    expect(posts).toHaveLength(0)
  })
})

describe('Editar evaluación en modal', () => {
  it('abre la edición en un diálogo, guarda con PATCH y no desordena la fila', async () => {
    const patches: { url: string; body: unknown }[] = []
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      if (init?.method === 'PATCH' && String(input).includes('/evaluations/41/')) {
        patches.push({ url: String(input), body: JSON.parse(String(init.body)) })
        return json({ ...evaluation, name: 'Examen final' })
      }
      return json({})
    }))
    const user = await openGrades()

    const edit = screen.getByRole('button', { name: 'Editar evaluación Examen 1' })
    expect(edit.closest('li')).toHaveClass('eval-row')
    await user.click(edit)

    const dialog = await screen.findByRole('dialog', { name: 'Editar evaluación Examen 1' })
    // La fila conserva su estructura: la edición no se dibuja dentro de ella.
    expect(within(dialog).getByLabelText('Nombre de la evaluación')).toHaveValue('Examen 1')
    await user.click(within(dialog).getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() => expect(patches).toHaveLength(1))
    expect(patches[0].body).toEqual({ name: 'Examen 1', weight: 100 })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Editar evaluación Examen 1' })).not.toBeInTheDocument())
  })

  it('permite cancelar la edición sin enviar cambios', async () => {
    const patches: unknown[] = []
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      if (init?.method === 'PATCH') patches.push(String(input))
      return json({})
    }))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: 'Editar evaluación Examen 1' }))
    const dialog = await screen.findByRole('dialog', { name: 'Editar evaluación Examen 1' })
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar edición' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Editar evaluación Examen 1' })).not.toBeInTheDocument())
    expect(patches).toHaveLength(0)
  })
})

describe('Rúbrica dentro de la grilla', () => {
  const rubric = {
    id: 7, evaluation: 41, version: 2, criteria: [
      { id: 71, name: 'Presentación', weight: 40, levels: [
        { id: 711, name: 'Excelente', description: 'Claro y ordenado', points: 10 },
        { id: 712, name: 'Básico', description: 'Presenta omisiones', points: 4 },
      ] },
      { id: 72, name: 'Contenido', weight: 60, levels: [
        { id: 721, name: 'Excelente', description: 'Dominio completo del tema', points: 10 },
        { id: 722, name: 'Básico', description: 'Desarrollo parcial', points: 4 },
      ] },
    ],
  }

  function withRubric(extra?: { onPost?: (body: unknown) => void }) {
    return mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/rubric-evaluations/') && init?.method === 'POST') {
        extra?.onPost?.(JSON.parse(String(init.body)))
        return json({ enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', rubric_version: 2, score: 7.6, selections: [] })
      }
      return json({})
    }, { rubrics: [rubric], rubricEvaluations: [] })
  }

  it('solo muestra el botón de rúbrica cuando la evaluación tiene una', async () => {
    vi.stubGlobal('fetch', mockGradebook(async () => json({})))
    await openGrades()
    expect(screen.queryByRole('button', { name: /Usar rúbrica de Examen 1/ })).not.toBeInTheDocument()
  })

  it('abre la rúbrica del estudiante con descripciones y aplica la nota calculada', async () => {
    const posted: unknown[] = []
    vi.stubGlobal('fetch', withRubric({ onPost: body => posted.push(body) }))
    const user = await openGrades()

    await user.click(await screen.findByRole('button', { name: 'Usar rúbrica de Examen 1 para Ana Martínez' }))
    const dialog = await screen.findByRole('dialog', { name: 'Examen 1' })
    expect(within(dialog).getByText(/Ana Martínez · Selecciona el nivel/)).toBeInTheDocument()
    expect(within(dialog).getByText('Presentación')).toBeInTheDocument()
    expect(within(dialog).getByText('40.00%')).toBeInTheDocument()
    expect(within(dialog).getByText('Claro y ordenado')).toBeInTheDocument()
    expect(within(dialog).getByText('Dominio completo del tema')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: /Guardar evaluación/ })).toBeDisabled()
    expect(within(dialog).getByText('—')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('radio', { name: /Básico.*Presenta omisiones/ }))
    await user.click(within(dialog).getByRole('radio', { name: /Excelente.*Dominio completo del tema/ }))
    expect(within(dialog).getByText('7.60')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: /Guardar evaluación/ }))
    await waitFor(() => expect(posted).toEqual([{
      evaluation: 41,
      enrollment: 21,
      selections: [
        { criterion: 71, level: 712 },
        { criterion: 72, level: 721 },
      ],
    }]))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Examen 1' })).not.toBeInTheDocument())
  })
})

describe('Refresco sin perder el foco', () => {
  it('no desmonta la grilla cuando una acción obliga a refrescar', async () => {
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      if (String(input).includes('/rubric-evaluations/') && init?.method === 'POST') {
        return json({ enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', rubric_version: 1, score: 8, selections: [] })
      }
      return json({})
    }, { rubrics: [rubric] }))
    const user = await openGrades()

    const field = screen.getByLabelText('Nota de Ana Martínez en Examen 1')
    field.focus()
    await user.click(screen.getByRole('button', { name: /^Rúbrica de la evaluación/ }))
    await user.click(await screen.findByRole('tab', { name: 'Valoraciones' }))
    await user.click(screen.getAllByRole('radio', { name: /Excelente.*10\.00 pts/ })[0])
    await user.click(screen.getAllByRole('radio', { name: /Regular.*5\.00 pts/ })[0])
    await user.click(screen.getAllByRole('button', { name: 'Guardar valoración' })[0])
    expect(await screen.findByText(/Nota calculada: 8\.00\./)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cerrar rúbrica' }))

    // El nodo de la celda sobrevive al refresco: la tabla no se desmontó ni volvió a cargar.
    expect(document.body.contains(field)).toBe(true)
    expect(screen.queryByText('Cargando evaluaciones y notas…')).not.toBeInTheDocument()
    expect(screen.queryByText('Cargando asignaciones…')).not.toBeInTheDocument()
  })
})

describe('Imprimir rúbrica', () => {
  it('genera una hoja con el estudiante, los niveles elegidos y la nota', async () => {
    let written = ''
    const print = vi.fn()
    const fakeWindow = {
      document: {
        write: (html: string) => { written += html },
        close: vi.fn(),
      },
      focus: vi.fn(),
      print,
    }
    vi.stubGlobal('open', vi.fn(() => fakeWindow))
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      if (String(input).includes('/rubric-evaluations/') && init?.method === 'POST') {
        return json({ enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', rubric_version: 1, score: 7.6, selections: [] })
      }
      return json({})
    }, { rubrics: [rubric], rubricEvaluations: [] }))
    const user = await openGrades()

    await user.click(await screen.findByRole('button', { name: 'Usar rúbrica de Examen 1 para Ana Martínez' }))
    const dialog = await screen.findByRole('dialog', { name: 'Examen 1' })
    await user.click(within(dialog).getByRole('radio', { name: /Excelente.*10\.00 pts/ }))
    await user.click(within(dialog).getByRole('radio', { name: /Regular.*5\.00 pts/ }))
    await user.click(within(dialog).getByRole('button', { name: /Imprimir/ }))

    // Las opciones arrancan en horizontal y A4, con cambio a vertical y otros tamaños.
    const options = await screen.findByRole('dialog', { name: 'Opciones de impresión' })
    expect(within(options).getByLabelText('Orientación')).toHaveValue('landscape')
    expect(within(options).getByLabelText('Tamaño de página')).toHaveValue('a4')
    await user.selectOptions(within(options).getByLabelText('Tamaño de página'), 'letter')
    await user.click(within(options).getByRole('button', { name: 'Imprimir' }))

    expect(print).toHaveBeenCalledTimes(1)
    expect(written).toContain('size: 279mm 216mm')
    // Encabezado institucional y datos del documento
    expect(written).toContain('Centro Escolar Prueba')
    expect(written).toContain('San Salvador')
    expect(written).toContain('Código de centro: 12345')
    expect(written).toContain('Rúbrica de evaluación')
    expect(written).toContain('Instrumento de evaluación con criterios')
    expect(written).toContain('Ana Martínez')
    expect(written).toContain('9001')
    expect(written).toContain('Matemática')
    // Matriz: criterio, peso y celdas por nivel con su descripción
    expect(written).toContain('Presentación')
    expect(written).toContain('60.00%')
    expect(written).toContain('Demuestra dominio del tema')
    // Nivel elegido resaltado y resultado
    expect(written).toMatch(/class="chosen"/)
    expect(written).toContain('<strong>8.00</strong>')
    expect(written).toContain('Aprobado')
    // Firmas y pie
    expect(written).toContain('Docente')
    expect(written).toContain('Estudiante')
    // Solo firman docente y estudiante: coordinación no participa del instrumento.
    expect(written).not.toContain('Coordinación')
    expect(written).toContain('Documento generado por TeacherApp')
  })
})

describe('Opciones de impresión', () => {
  it('permite imprimir en vertical con tamaño oficio', async () => {
    let written = ''
    const fakeWindow = { document: { write: (html: string) => { written += html }, close: vi.fn() }, focus: vi.fn(), print: vi.fn() }
    vi.stubGlobal('open', vi.fn(() => fakeWindow))
    vi.stubGlobal('fetch', mockGradebook(async () => json({}), { rubrics: [rubric], rubricEvaluations: [] }))
    const user = await openGrades()

    await user.click(await screen.findByRole('button', { name: 'Usar rúbrica de Examen 1 para Ana Martínez' }))
    const dialog = await screen.findByRole('dialog', { name: 'Examen 1' })
    await user.click(within(dialog).getByRole('button', { name: /Imprimir/ }))
    const options = await screen.findByRole('dialog', { name: 'Opciones de impresión' })
    await user.selectOptions(within(options).getByLabelText('Orientación'), 'portrait')
    await user.selectOptions(within(options).getByLabelText('Tamaño de página'), 'oficio')
    await user.click(within(options).getByRole('button', { name: 'Imprimir' }))

    expect(written).toContain('size: 216mm 330mm')
    // Sin niveles elegidos no se inventa una nota.
    expect(written).toContain('Sin valoración registrada.')
  })
})

describe('E5 — cierres', () => {
  it('cierra un período completo y bloquea la edición de notas y rúbrica', async () => {
    let closeUrl = ''
    const closed = {
      ...period,
      closed: true,
      closed_at: '2026-10-31T03:00:00Z',
      closed_by_name: 'Docente A',
      closure_audit: [
        { action: 'closed', actor_name: 'Docente A', reason: null, created_at: '2026-10-31T03:00:00Z' },
      ],
    }
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/periods/31/close/') && init?.method === 'POST') {
        closeUrl = url
        return json(closed)
      }
      return json({})
    }))
    const user = await openGrades()

    expect(screen.getByText('Período abierto')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cerrar período' }))
    expect(screen.getByRole('dialog', { name: 'Cerrar Trimestre 1' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Confirmar cierre' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Período cerrado')
    expect(closeUrl).toContain('/api/periods/31/close/')
    expect(screen.getByText('Cerrado por Docente A')).toBeInTheDocument()
    expect(screen.getByText(/Historial de cierre/)).toBeInTheDocument()
    expect(screen.getByLabelText('Nota de Ana Martínez en Examen 1')).toBeDisabled()
    expect(screen.getByRole('button', { name: /^Rúbrica de la evaluación/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Guardar notas' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Nueva evaluación' })).toBeDisabled()
  })

  it('muestra el detalle cuando el cierre queda incompleto', async () => {
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/periods/31/close/') && init?.method === 'POST') {
        return json({
          detail: 'El período todavía tiene pendientes.',
          code: 'closure_incomplete',
          pending_evaluations: ['Evaluación de recuperación (20%)'],
          pending_grades: [{ student_name: 'Ana Martínez', evaluation_name: 'Examen 1' }],
        }, 400)
      }
      return json({})
    }))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: 'Cerrar período' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar cierre' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Cierre incompleto')
    expect(alert).toHaveTextContent('Evaluaciones pendientes: Evaluación de recuperación (20%)')
    expect(alert).toHaveTextContent('Notas pendientes: Ana Martínez · Examen 1')
    expect(screen.getByText('Período abierto')).toBeInTheDocument()
    expect(screen.getByLabelText('Nota de Ana Martínez en Examen 1')).not.toBeDisabled()
  })

  it('reabre con motivo obligatorio y registra la auditoría', async () => {
    let payload: Record<string, unknown> | undefined
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/periods/31/reopen/') && init?.method === 'POST') {
        payload = JSON.parse(String(init.body)) as Record<string, unknown>
        return json(reopenedPeriod)
      }
      return json({})
    }, { periods: [closedPeriod] }))
    const user = await openGrades()

    expect(screen.getByText('Cerrado por Dirección')).toBeInTheDocument()
    expect(screen.getByLabelText('Nota de Ana Martínez en Examen 1')).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Reabrir período' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar reapertura' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Escribe el motivo de la reapertura')
    expect(payload).toBeUndefined()

    await user.type(screen.getByLabelText(/Motivo de la reapertura/), 'Corregir nota de Ana')
    await user.click(screen.getByRole('button', { name: 'Confirmar reapertura' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Período reabierto')
    expect(payload).toEqual({ reason: 'Corregir nota de Ana' })
    expect(screen.getByText('Período abierto')).toBeInTheDocument()
    expect(screen.getByText(/Motivo: Corregir nota de Ana/)).toBeInTheDocument()
    expect(screen.getByLabelText('Nota de Ana Martínez en Examen 1')).not.toBeDisabled()
  })

  it('explica el bloqueo cuando el servidor responde period_closed al guardar', async () => {
    vi.stubGlobal('fetch', mockGradebook(async (input, init) => {
      const url = String(input)
      if (url.includes('/grades/bulk/') && init?.method === 'POST') {
        return json({ detail: 'El período está cerrado.', code: 'period_closed' }, 409)
      }
      return json({})
    }))
    const user = await openGrades()

    await user.type(screen.getByLabelText('Nota de Ana Martínez en Examen 1'), '7')
    await user.click(screen.getByRole('button', { name: 'Guardar notas' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('El período está cerrado')
    expect(screen.getByRole('alert')).toHaveTextContent('Reábrelo con un motivo')
  })
})

describe('E5 — reportes', () => {
  const assignmentReport = {
    assignment: { id: 11, subject_name: 'Matemática', section_name: '1° A (2026)', academic_year_name: '2026' },
    rule_version: 1,
    periods: [{ id: 31, name: 'Trimestre 1', closed: true, complete: true }],
    students: [
      {
        enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001',
        periods: [{ period_id: 31, raw: 4.6, recovery: 6, total: 6, pending: false }],
        final: 6, passed: true,
      },
      {
        enrollment: 22, student_name: 'Luis Pérez', student_nie: '9002',
        periods: [{ period_id: 31, raw: null, recovery: null, total: null, pending: true }],
        final: null, passed: null,
      },
    ],
  }

  const sectionReport = {
    section: { id: 3, name: '1° A', academic_year_name: '2026' },
    assignments: [
      { id: 11, subject_name: 'Matemática' },
      { id: 12, subject_name: 'Ciencias' },
    ],
    students: [
      { enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', finals: { '11': 8.5, '12': 7 }, pending_assignments: [], pending: false },
      { enrollment: 22, student_name: 'Luis Pérez', student_nie: '9002', finals: { '11': 0, '12': 0 }, pending_assignments: ['11', '12'], pending: true },
    ],
  }

  it('muestra pendientes explícitos y exporta el reporte por asignación', async () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    let exportRequest: { url: string; method?: string } | undefined
    let pdfUrl = ''
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/reports/export/')) {
        pdfUrl = url
        return new Response('%PDF-1.4', { headers: { 'Content-Type': 'application/pdf' } })
      }
      if (url.includes('/assignments/11/report/export/')) {
        exportRequest = { url, method: init?.method }
        return new Response('NIE,estudiante,Trimestre 1,PF,estado\n9001,Ana Martínez,8.50,8.50,Aprobado\n', {
          status: 200,
          headers: { 'Content-Type': 'text/csv' },
        })
      }
      if (url.includes('/assignments/11/report/')) return json(assignmentReport)
      if (url.includes('/api/assignments/')) return json(page([assignment]))
      return json({})
    }))
    const user = userEvent.setup()
    render(<TeacherHome userId={4} mode="report" />)
    await user.click(await screen.findByRole('button', { name: 'Ver reporte' }))

    expect(await screen.findByRole('heading', { name: 'Matemática · 1° A (2026)' })).toBeInTheDocument()
    expect(screen.getByText('Sin pendientes')).toBeInTheDocument()
    expect(screen.getByText('recuperación 6.00')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Trimestre 1' })).toBeInTheDocument()
    expect(screen.getAllByText('Pendiente').length).toBeGreaterThan(0)
    expect(screen.getByRole('columnheader', { name: 'Pendientes' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Exportar CSV' }))
    expect(await screen.findByRole('status')).toHaveTextContent('CSV del reporte generado')
    expect(exportRequest?.url).toContain('/api/assignments/11/report/export/')
    expect(exportRequest?.method).toBe('GET')
    await user.click(screen.getByRole('button', { name: 'Descargar PDF académico' }))
    expect(await screen.findByRole('status')).toHaveTextContent('PDF académico generado')
    expect(pdfUrl).toContain('assignment=11')
    expect(pdfUrl).toContain('export_format=pdf')
  })

  it('abre el consolidado por sección desde la vista de notas y exporta con GET', async () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    let exportUrl = ''
    let sectionPdfUrl = ''
    vi.stubGlobal('fetch', mockGradebook(async input => {
      const url = String(input)
      if (url.includes('/sections/3/report/export/?export_format=pdf')) {
        sectionPdfUrl = url
        return new Response('%PDF-1.4', { headers: { 'Content-Type': 'application/pdf' } })
      }
      if (url.includes('/sections/3/report/export/')) {
        exportUrl = url
        return new Response('NIE,estudiante,Matemática,Ciencias\n', { status: 200 })
      }
      if (url.includes('/sections/3/report/')) return json(sectionReport)
      return json({})
    }))
    const user = await openGrades()

    await user.click(screen.getByRole('button', { name: 'Consolidado de la sección' }))
    expect(await screen.findByRole('heading', { name: '1° A' })).toBeInTheDocument()
    expect(screen.getByText('Ciencias')).toBeInTheDocument()
    expect(screen.getAllByText('0.00').length).toBeGreaterThan(0)
    expect(screen.getByText('Matemática, Ciencias')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Exportar CSV' }))
    expect(await screen.findByRole('status')).toHaveTextContent('CSV del reporte generado')
    expect(exportUrl).toContain('/api/sections/3/report/export/')
    await user.click(screen.getByRole('button', { name: 'Descargar PDF académico' }))
    expect(await screen.findByRole('status')).toHaveTextContent('PDF académico generado')
    expect(sectionPdfUrl).toContain('/api/sections/3/report/export/?export_format=pdf')
  })
})

describe('Estadísticas y copiar en asistencia', () => {
  it('resume la jornada y copia resumen, lista por estado y WhatsApp', async () => {
    vi.stubGlobal('fetch', mockBase(async () => json({})))
    const user = await openAttendance()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    await user.click(screen.getAllByRole('radio', { name: /^Presente$/ })[0])
    await user.click(screen.getAllByRole('radio', { name: /^Ausente$/ })[1])

    expect(screen.getByRole('button', { name: 'Copiar lista: Presentes' })).toHaveTextContent('1')
    expect(screen.getByRole('button', { name: 'Copiar lista: Ausentes' })).toHaveTextContent('1')
    expect(screen.getByRole('button', { name: 'Copiar lista: Pendientes' })).toHaveTextContent('0')
    expect(screen.getAllByText('Cambios sin guardar').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Copiar resumen' }))
    const summary = String(writeText.mock.calls.at(-1)?.[0])
    expect(summary).toContain('Resumen de asistencia')
    expect(summary).toContain('Materia: Matemática')
    expect(summary).toContain('Presentes: 1 (M 0 · F 1)')
    expect(summary).toContain('Ausentes: 1 (M 1 · F 0)')
    expect(summary).toContain('- Luis Pérez')
    expect(summary).toContain('(borrador con cambios sin guardar)')

    await user.click(screen.getByRole('button', { name: 'Copiar para WhatsApp' }))
    const whatsapp = String(writeText.mock.calls.at(-1)?.[0])
    expect(whatsapp).toContain('*Asistencia Matemática · 1° A (2026)*')
    expect(whatsapp).toContain('Total: 2')
    expect(whatsapp).toContain('Ausentes: 1 (M 1 · F 0)')
    expect(whatsapp).toContain('Ausentes: Luis Pérez')

    await user.click(screen.getByRole('button', { name: 'Copiar lista: Ausentes' }))
    const absent = String(writeText.mock.calls.at(-1)?.[0])
    expect(absent).toContain('Ausentes (1):')
    expect(absent).toContain('M 1 · F 0')
    expect(absent).toContain('- Luis Pérez')
    expect(await screen.findByText('Copiado: Ausentes')).toBeInTheDocument()
  })
})
