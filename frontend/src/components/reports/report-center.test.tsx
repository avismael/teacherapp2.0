import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ReportCenter } from './report-center'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const assignment = {
  id: 11, teacher: 4, subject: 2, section: 3, teacher_name: 'Docente A',
  subject_name: 'Matemática', section_name: '1° A (2026)', grade: '1°',
  academic_year: 1, academic_year_name: '2026',
}
const student = {
  id: 21, student: 1, section: 3, status: 'active', academic_year: 1,
  student_name: 'Ana Martínez', student_nie: '9001', student_gender: 'female',
  section_name: '1° A (2026)',
}
const settings = {
  institution_name: 'TeacherApp',
  allowed_blocks: ['header', 'logo', 'summary', 'roster', 'details', 'text', 'spacer', 'divider', 'page_break', 'signatures', 'footer'],
  required_blocks: ['header'],
  allowed_orientations: ['portrait', 'landscape'],
  accent_color: '#176b63',
}
const report = {
  kind: 'attendance_individual',
  section: { id: 3, name: '1° A (2026)', academic_year_name: '2026' },
  summary: {
    total_students: 1, total_sessions: 1, attendance_percentage: 100,
    pending_permissions: 0, preliminary: false,
  },
  student: {
    enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001',
    attendance_percentage: 100, details: [
      { date: '2026-10-01', shift_label: 'Mañana', status_label: 'Presente', justification_status: null },
    ],
  },
  generated_at: '2026-10-31T12:00:00Z',
}
const config = {
  title: '', subtitle: '', institution_name: 'TeacherApp', accent_color: '#176b63',
  orientation: 'portrait', blocks: settings.allowed_blocks, show_gender: true,
  show_justifications: true,
}

describe('Centro de reportes', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('muestra las cuatro opciones y previsualiza asistencia individual', async () => {
    const fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/assignments/?page_size=100')) return json({ count: 1, next: null, previous: null, results: [assignment] })
      if (url.includes('/api/report-settings/')) return json({ settings, blocks: {} })
      if (url.includes('/api/report-templates/')) return json([])
      if (url.includes('/api/enrollments/?')) return json({ count: 1, next: null, previous: null, results: [student] })
      if (url.includes('/api/reports/?')) return json({ report, config, template: null, templates: [] })
      throw new Error(`Solicitud inesperada: ${url}`)
    })
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<ReportCenter userId={4} />)

    expect(await screen.findByRole('button', { name: 'Notas de la sección' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Notas individuales' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Asistencia de la sección' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Asistencia individual' }))
    await screen.findByLabelText('Estudiante')
    await user.type(screen.getByRole('combobox', { name: 'Estudiante' }), '9001')
    expect(await screen.findByText('Ana Martínez')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Vista previa' }))

    await waitFor(() => expect(screen.getByText('100%')).toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'PDF' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Markdown' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Excel' })).toBeInTheDocument()
    expect(fetch.mock.calls.some(([url]) => String(url).includes('/roster/'))).toBe(false)
  })

  it('muestra PF y 0.00 para un período pendiente en notas', async () => {
    const notesReport = {
      kind: 'notes_section',
      section: { id: 3, name: '1° A (2026)', academic_year_name: '2026' },
      assignment: { id: 11, subject_name: 'Matemática' },
      rule_version: 1,
      periods: [{ id: 31, name: 'Trimestre 1' }, { id: 32, name: 'Trimestre 2' }],
      students: [{
        enrollment: 21, student_name: 'Ana Martínez', student_nie: '9001',
        periods: [
          { period_id: 31, total: 8, pending: false },
          { period_id: 32, total: null, pending: true },
        ],
        final: 4, passed: false,
      }],
      generated_at: '2026-10-31T12:00:00Z',
    }
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/assignments/?page_size=100')) return json({ count: 1, next: null, previous: null, results: [assignment] })
      if (url.includes('/api/report-settings/')) return json({ settings, blocks: {} })
      if (url.includes('/api/report-templates/')) return json([])
      if (url.includes('/api/reports/?')) return json({ report: notesReport, config, template: null, templates: [] })
      throw new Error(`Solicitud inesperada: ${url}`)
    }))
    const user = userEvent.setup()
    render(<ReportCenter userId={4} />)
    await user.click(await screen.findByRole('button', { name: 'Notas de la sección' }))
    await user.click(screen.getByRole('button', { name: 'Vista previa' }))

    expect(await screen.findByRole('columnheader', { name: 'PF' })).toBeInTheDocument()
    expect(screen.getByText('0.00')).toBeInTheDocument()
    expect(screen.getByText('4.00')).toBeInTheDocument()
    expect(screen.getByText('Reprobado')).toBeInTheDocument()
  })

  it('abre el diseñador con opciones institucionales', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/assignments/?page_size=100')) return json({ count: 1, next: null, previous: null, results: [assignment] })
      if (url.includes('/api/report-settings/')) return json({ settings, blocks: {} })
      if (url.includes('/api/report-templates/')) return json([])
      throw new Error(`Solicitud inesperada: ${url}`)
    }))
    const user = userEvent.setup()
    render(<ReportCenter userId={4} />)
    await user.click(await screen.findByRole('button', { name: 'Asistencia de la sección' }))
    await user.click(await screen.findByRole('button', { name: 'Diseñar plantilla' }))
    expect(await screen.findByRole('heading', { name: 'Nueva plantilla' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Contenido de la plantilla' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tabla de asistencia' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Negrita' })).toBeInTheDocument()
  })
})
