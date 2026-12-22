import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ConductPage } from './conduct-page'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const section = { id: 3, name: 'A', grade: '1°', academic_year: 2, academic_year_name: '2026', shift: 'morning', shift_label: 'Matutino', lead_teacher: 4, lead_teacher_name: 'Docente A' }
const assignment = { id: 11, teacher: 4, subject: 2, section: 3, teacher_name: 'Docente A', subject_name: 'Ciencias', section_name: '1° A', grade: '1°', academic_year: 2, academic_year_name: '2026' }
const enrollment = { id: 21, student: 42, section: 3, status: 'active', academic_year: 2, student_name: 'Ana Martínez', student_nie: '9001', student_gender: 'female', section_name: '1° A' }
const event = { id: 7, student: 42, student_name: 'Ana Martínez', student_nie: '9001', student_gender: 'female', section: 3, section_name: '1° A', section_shift: 'Matutino', academic_year: 2, event_date: '2026-03-02', event_type: 'demerit', code: 'A', code_label: 'No saludar al entrar o salir del aula', description: 'Observación sintética', recorded_by: 4, recorded_by_name: 'Docente A', redemption_responsible: null, redemption_responsible_name: '', student_acknowledged: true, status: 'active', void_reason: '', voided_by_name: '', voided_at: null, replaces: null, created_at: '2026-03-02T00:00:00Z' }
const monthly = { section: { id: 3, name: '1° A', grade: '1°', section: 'A', shift: 'Matutino', academic_year_name: '2026', lead_teacher_name: 'Docente A' }, academic_year: 2, warning: '', months: Array.from({ length: 11 }, (_, i) => ({ month: i + 1, enrollment: { female: 1, male: 1, total: 2 }, demerits: { female: 0, male: 0, total: 0, by_code: { A: 0, B: 0, C: 0, D: 0 } }, redemptions: { female: 0, male: 0, total: 0, by_code: { A: 0, B: 0, C: 0 } }, recognitions: { female: 0, male: 0, total: 0 } })), totals: { demerits: { female: 0, male: 0, total: 0, by_code: { A: 0, B: 0, C: 0, D: 0 } }, redemptions: { female: 0, male: 0, total: 0, by_code: { A: 0, B: 0, C: 0 } }, recognitions: { female: 0, male: 0, total: 0 } } }

describe('Convivencia', () => {
  beforeEach(() => vi.restoreAllMocks())
  it('carga tarjeta, registra un evento y calcula el consolidado', async () => {
    const fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('/api/sections/')) return json({ results: [section], count: 1, next: null, previous: null })
      if (url.includes('/api/assignments/')) return json({ results: [assignment], count: 1, next: null, previous: null })
      if (url.includes('/api/enrollments/')) return json({ results: [enrollment], count: 1, next: null, previous: null })
      if (url.includes('/api/conduct-events/') && init?.method === 'POST') return json(event, 201)
      if (url.includes('/api/conduct-events/')) return json({ results: [event], count: 1, next: null, previous: null })
      if (url.includes('/monthly/')) return json(monthly)
      throw new Error(`Solicitud inesperada: ${url}`)
    })
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<ConductPage userId={4} canManageAll={false} />)

    expect(await screen.findByRole('heading', { name: 'Deméritos y reconocimientos' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Estudiante' })).toBeEnabled())
    await user.click(screen.getByRole('combobox', { name: 'Estudiante' }))
    await user.click(screen.getByRole('option', { name: /Ana Martínez/ }))
    expect(await screen.findByText('Observación sintética')).toBeInTheDocument()
    const stats = screen.getByLabelText('Resumen de convivencia')
    expect(within(stats).getByText('Deméritos')).toBeInTheDocument()
    expect(within(stats).getByText('1')).toBeInTheDocument()
    expect(within(stats).getByText('Redenciones')).toBeInTheDocument()
    expect(within(stats).getByText('Reconocimientos')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Registrar evento' }))
    const dialog = within(screen.getByRole('dialog'))
    await user.type(dialog.getByLabelText('Observación (opcional)'), 'Nueva observación')
    await user.click(dialog.getByRole('button', { name: 'Registrar' }))
    await waitFor(() => expect(fetch.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(true))
  })

  it('muestra consolidado y advierte si falta orientador', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/sections/')) return json({ results: [{ ...section, lead_teacher: null, lead_teacher_name: '' }], count: 1, next: null, previous: null })
      if (url.includes('/api/assignments/')) return json({ results: [assignment], count: 1, next: null, previous: null })
      if (url.includes('/api/enrollments/')) return json({ results: [enrollment], count: 1, next: null, previous: null })
      if (url.includes('/monthly/')) return json({ ...monthly, section: { ...monthly.section, lead_teacher_name: '' }, warning: 'Falta orientador' })
      if (url.includes('/api/conduct-events/')) return json({ results: [], count: 0, next: null, previous: null })
      throw new Error(`Solicitud inesperada: ${url}`)
    }))
    const user = userEvent.setup()
    render(<ConductPage userId={4} canManageAll={false} />)
    await waitFor(() => expect(screen.getByLabelText('Vista')).toBeInTheDocument())
    await user.selectOptions(screen.getByLabelText('Vista'), 'monthly')
    expect(await screen.findByText('Falta orientador')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Descargar PDF 002/ })).toBeDisabled()
  })
})
