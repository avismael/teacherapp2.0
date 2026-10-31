import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TeacherHome } from './teacher-home'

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
    { id: 21, student: 1, section: 3, status: 'active', academic_year: 1, student_name: 'Ana Martínez', student_nie: '9001', section_name: '1° A' },
    { id: 22, student: 2, section: 3, status: 'active', academic_year: 1, student_name: 'Luis Pérez', student_nie: '9002', section_name: '1° A' },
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
  render(<TeacherHome userId={4} />)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Abrir asistencia/ }))
  await screen.findByText('Ana Martínez')
  return user
}

afterEach(() => vi.unstubAllGlobals())

describe('Asistencia E2', () => {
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

const period = {
  id: 31, assignment: 11, name: 'Trimestre 1', start_date: null, end_date: null, version: 1,
  weight_total: 100, complete: true, created_at: '2026-10-30T14:00:00Z', updated_at: '2026-10-30T14:00:00Z',
}

const evaluation = {
  id: 41, period: 31, name: 'Examen 1', weight: 100, created_at: '2026-10-30T14:00:00Z', updated_at: '2026-10-30T14:00:00Z',
}

const results = {
  rule_version: 1,
  periods: [{ id: 31, name: 'Trimestre 1', complete: true }],
  students: [
    { enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001', period_totals: { '31': null }, final: null, passed: null },
    { enrollment: 22, student_name: 'Luis Pérez', student_nie: '9002', period_totals: { '31': null }, final: null, passed: null },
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
  extra: { periods?: unknown[]; evaluations?: unknown[]; grades?: unknown[]; results?: unknown } = {},
) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    if (url.includes('/roster/')) return json(roster)
    if (url.includes('/api/periods/') && (!init?.method || init.method === 'GET')) return json(page(extra.periods ?? [period]))
    if (url.includes('/api/evaluations/') && (!init?.method || init.method === 'GET')) return json(page(extra.evaluations ?? [evaluation]))
    if (url.includes('/api/grades/') && (!init?.method || init.method === 'GET')) return json(page(extra.grades ?? []))
    if (url.includes('/results/')) return json(extra.results ?? results)
    if (url.includes('/api/assignments/')) return json(page([assignment]))
    return save(input, init)
  })
}

async function openGrades() {
  render(<TeacherHome userId={4} />)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Abrir notas/ }))
  await user.click(await screen.findByRole('button', { name: /Trimestre 1/ }))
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
