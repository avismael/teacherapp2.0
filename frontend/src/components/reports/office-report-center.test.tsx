import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OfficeReportCenter } from './office-report-center'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const section = { id: 3, name: 'A', grade: '1°', academic_year: 1, academic_year_name: '2026' }
const enrollment = {
  id: 21, student: 1, section: 3, status: 'active', academic_year: 1,
  student_name: 'Ana Martínez', student_nie: '9001', student_gender: 'female',
  section_name: '1° A (2026)',
}
const settings = {
  institution_name: 'TeacherApp',
  allowed_blocks: ['header', 'summary', 'roster', 'details', 'footer'],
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
    attendance_percentage: 100,
    details: [{ date: '2026-10-01', shift_label: 'Mañana', status_label: 'Presente', justification_status: null }],
  },
  generated_at: '2026-10-31T12:00:00Z',
}
const config = {
  title: '', subtitle: '', institution_name: 'TeacherApp', accent_color: '#176b63',
  orientation: 'portrait', blocks: settings.allowed_blocks, show_gender: true,
  show_justifications: true,
}

describe('Reportes institucionales', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('busca la matrícula por NIE sin cargar toda la sección', async () => {
    const fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/sections/?')) return json({ count: 1, next: null, previous: null, results: [section] })
      if (url.includes('/api/report-settings/')) return json({ settings })
      if (url.includes('/api/report-templates/')) return json([])
      if (url.includes('/api/enrollments/?')) return json({ count: 1, next: null, previous: null, results: [enrollment] })
      if (url.includes('/api/reports/?')) return json({ report, config, template: null, templates: [] })
      throw new Error(`Solicitud inesperada: ${url}`)
    })
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<OfficeReportCenter />)

    await user.click(await screen.findByRole('button', { name: 'Asistencia individual' }))
    await user.type(await screen.findByRole('combobox', { name: 'Estudiante' }), '9001')

    expect(await screen.findByText('Ana Martínez')).toBeInTheDocument()
    expect(fetch.mock.calls.some(([url]) => String(url).includes('/api/enrollments/?page_size=20&section=3&status=active&search=9001'))).toBe(true)
    expect(fetch.mock.calls.some(([url]) => String(url).includes('/api/enrollments/?page_size=100&section=3'))).toBe(false)

    await user.click(screen.getByRole('button', { name: 'Vista previa' }))
    await waitFor(() => expect(screen.getByText('100%')).toBeInTheDocument())
  })
})
