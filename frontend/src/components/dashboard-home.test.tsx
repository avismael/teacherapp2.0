import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DashboardHome } from './dashboard-home'

const teacherDashboard = {
  date: '2026-10-30',
  shift: 'morning',
  shift_label: 'Mañana',
  teacher: {
    attendance: [
      {
        section: 1, section_name: '1° A (2026)', subjects: ['Matemática'], assignment: 11,
        registered: true, complete: false, session: 5,
        counts: { present: 1, absent: 1, permission: 0, escape: 0, pending: 1 }, total: 3,
      },
      {
        section: 2, section_name: '1° B (2026)', subjects: ['Matemática'], assignment: 12,
        registered: false, complete: false, session: null,
        counts: { present: 0, absent: 0, permission: 0, escape: 0, pending: 2 }, total: 2,
      },
    ],
    contents: [{
      plan: 3, subject_name: 'Matemática', grade: '1°', academic_year_name: '2026',
      sections: [{ assignment: 11, section_name: '1° A (2026)', completed: 1, total: 2, in_progress: ['Fracciones'] }],
    }],
    grading: [{
      period: 4, period_name: 'Trimestre 1', subject_name: 'Matemática',
      section_name: '1° A (2026)', captured: 3, total: 6,
    }],
  },
  coordination: null,
}

const coordinationDashboard = {
  ...teacherDashboard,
  teacher: null,
  coordination: {
    totals: { students: 45, sections: 3, teachers: 4, assignments: 7 },
    attendance: [
      {
        section: 1, section_name: '1° A (2026)', registered: true, complete: true, session: 5,
        counts: { present: 3, absent: 0, permission: 0, escape: 0, pending: 0 }, total: 3,
      },
      {
        section: 2, section_name: '1° B (2026)', registered: false, complete: false, session: null,
        counts: { present: 0, absent: 0, permission: 0, escape: 0, pending: 2 }, total: 2,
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

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

function mockDashboard(body: unknown = teacherDashboard, status = 200) {
  const fetch = vi.fn(async () => json(body, status))
  vi.stubGlobal('fetch', fetch)
  return fetch
}

function renderDashboard(onOpenAttendance = vi.fn(), onNavigate = vi.fn()) {
  render(<DashboardHome onOpenAttendance={onOpenAttendance} onNavigate={onNavigate} />)
  return { onOpenAttendance, onNavigate }
}

beforeEach(() => vi.restoreAllMocks())
afterEach(() => vi.unstubAllGlobals())

describe('Dashboard', () => {
  it('muestra asistencia, contenidos y notas del docente y abre la jornada', async () => {
    const fetch = mockDashboard()
    const { onOpenAttendance } = renderDashboard()
    expect(await screen.findByText('1 de 2 secciones registradas')).toBeInTheDocument()
    expect(screen.getByText(/Presentes 1 · Ausentes 1/)).toBeInTheDocument()
    expect(screen.getByText('Incompleta')).toBeInTheDocument()
    expect(screen.getByText('Sin registrar')).toBeInTheDocument()
    expect(screen.getByText('1/2')).toBeInTheDocument()
    expect(screen.getByText('Fracciones')).toBeInTheDocument()
    expect(screen.getByText('3/6')).toBeInTheDocument()

    const user = userEvent.setup()
    await user.clear(screen.getByLabelText('Fecha'))
    await user.type(screen.getByLabelText('Fecha'), '2026-10-30')
    await user.selectOptions(screen.getByLabelText('Turno'), 'morning')
    await user.click(screen.getAllByRole('button', { name: 'Revisar' })[0])
    expect(onOpenAttendance).toHaveBeenCalledWith(11, '2026-10-30', 'morning')
    const url = String((fetch.mock.calls[0] as unknown as [unknown])[0])
    expect(url).toContain('/api/dashboard/')
  })

  it('vuelve a consultar al cambiar fecha y turno', async () => {
    const fetch = mockDashboard()
    renderDashboard()
    await screen.findByText('1 de 2 secciones registradas')
    const user = userEvent.setup()
    await user.clear(screen.getByLabelText('Fecha'))
    await user.type(screen.getByLabelText('Fecha'), '2026-10-29')
    await user.selectOptions(screen.getByLabelText('Turno'), 'afternoon')
    await waitFor(() => {
      const last = String((fetch.mock.calls.at(-1) as unknown as [unknown])?.[0])
      expect(last).toContain('date=2026-10-29')
      expect(last).toContain('shift=afternoon')
    })
  })

  it('muestra el panorama de coordinación con alertas y pendientes', async () => {
    mockDashboard(coordinationDashboard)
    renderDashboard()
    expect(await screen.findByText('45')).toBeInTheDocument()
    expect(screen.getByText('Estudiantes activos')).toBeInTheDocument()
    expect(screen.getByText(/1 sección sin asistencia registrada/)).toBeInTheDocument()
    expect(screen.getByText('4 notas pendientes')).toBeInTheDocument()
    expect(screen.getByText('Períodos abiertos')).toBeInTheDocument()
    expect(screen.getByText('Completa')).toBeInTheDocument()
  })

  it('muestra error y permite reintentar', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(json({ detail: 'Fallo temporal' }, 500))
      .mockResolvedValueOnce(json(teacherDashboard))
    vi.stubGlobal('fetch', fetch)
    renderDashboard()
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar el resumen')
    await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('1 de 2 secciones registradas')).toBeInTheDocument()
  })
})
