import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ContentPlanner } from './content-planner'

const assignments = [
  { id: 11, teacher: 4, subject: 1, academic_year: 1, grade: '1', subject_name: 'Matemática', section_name: '1 A (2028)' },
  { id: 12, teacher: 4, subject: 1, academic_year: 1, grade: '1', subject_name: 'Matemática', section_name: '1 B (2028)' },
  { id: 13, teacher: 4, subject: 2, academic_year: 1, grade: '1', subject_name: 'Lengua', section_name: '1 A (2028)' },
]
const plan = {
  id: 1, title: 'Programa compartido', subject: 1, subject_name: 'Matemática', academic_year: 1, academic_year_name: '2028', grade: '1', version: 5,
  assignments: assignments.slice(0, 2).map(a => ({ id: a.id, section_name: a.section_name })),
  nodes: [
    { id: 1, parent: null, kind: 'unit', title: 'Álgebra', description: '', position: 0, archived: false, effective_archived: false, trackable: false },
    { id: 2, parent: 1, kind: 'topic', title: 'Ecuaciones', description: '', position: 0, archived: false, effective_archived: false, trackable: false },
    { id: 3, parent: 2, kind: 'subtopic', title: 'Sencillas', description: '', position: 0, archived: false, effective_archived: false, trackable: true },
  ],
  summaries: [1, 2, 3].flatMap(node => [
    { node, assignment: 11, status: 'completed', completed: 1, total: 1 },
    { node, assignment: 12, status: 'pending', completed: 0, total: 1 },
  ]),
  progress: [{ node: 3, assignment: 11, status: 'completed', started_on: '2028-01-10', finished_on: '2028-01-11', next_step: '', history: [] }],
}
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status })
function mockApi(write?: (url: string, init: RequestInit) => Promise<Response>) {
  const fetch = vi.fn(async (input: unknown, init?: RequestInit) => {
    const url = String(input)
    if (init?.method && init.method !== 'GET') return write ? write(url, init) : json(plan)
    if (url.includes('assignments/')) return json({ count: 3, next: null, results: assignments })
    if (url.endsWith('content-plans/')) return json([plan])
    if (url.endsWith('content-plans/1/')) return json(plan)
    throw new Error(`Unexpected URL: ${url}`)
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}
async function open() {
  const user = userEvent.setup()
  render(<ContentPlanner userId={4} />)
  await user.click(await screen.findByRole('button', { name: /Programa compartido/ }))
  await screen.findByRole('article', { name: /^Sencillas$/ })
  return user
}

describe('Desarrollo de contenidos E6', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('comparte una planificación entre secciones compatibles sin duplicar contenidos', async () => {
    let body: Record<string, unknown> = {}
    mockApi(async (_, init) => { body = JSON.parse(String(init.body)); return json(plan, 201) })
    const user = userEvent.setup()
    render(<ContentPlanner userId={4} />)
    await screen.findByRole('button', { name: /Programa compartido/ })
    await user.type(screen.getByLabelText('Nombre de la planificación'), 'Programa')
    await user.click(screen.getByRole('checkbox', { name: 'Matemática · 1 A (2028)' }))
    await user.click(screen.getByRole('checkbox', { name: 'Matemática · 1 B (2028)' }))
    expect(screen.getByRole('checkbox', { name: 'Lengua · 1 A (2028)' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Crear planificación' }))
    await screen.findByRole('heading', { name: 'Programa compartido' })
    expect(body.assignments).toEqual([11, 12])
    expect(screen.getAllByRole('article', { name: 'Sencillas' })).toHaveLength(1)
  })

  it('muestra avance independiente y padres calculados en mapa, tablero y comparativo', async () => {
    mockApi()
    const user = await open()
    expect(screen.getByLabelText('Estado de Sencillas')).toHaveValue('completed')
    expect(within(screen.getByRole('article', { name: 'Álgebra' })).queryByRole('combobox')).not.toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Sección de seguimiento'), '12')
    expect(screen.getByLabelText('Estado de Sencillas')).toHaveValue('pending')
    await user.click(screen.getByRole('button', { name: 'Tablero por sección' }))
    const pending = screen.getByRole('region', { name: /^Pendiente/ })
    expect(within(pending).getByRole('article', { name: 'Sencillas' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^Comparativo$/ }))
    const row = screen.getByRole('row', { name: /Subtema · Sencillas/ })
    expect(within(row).getByText('Finalizado')).toBeInTheDocument()
    expect(within(row).getByText('Pendiente')).toBeInTheDocument()
  })

  it('registra seguimiento con contexto de sección e historial confirmado por servidor', async () => {
    let body: Record<string, unknown> = {}
    mockApi(async (_, init) => {
      body = JSON.parse(String(init.body))
      return json({ ...plan, version: 6, progress: [{ ...plan.progress[0], next_step: 'Ejercicios', history: [{ id: 1, from_status: 'completed', to_status: 'completed', note: 'Terminamos el contenido', next_step: 'Ejercicios', actor_name: 'Docente', created_at: '2028-01-11T12:00:00Z' }] }] })
    })
    const user = await open()
    await user.click(within(screen.getByRole('article', { name: 'Sencillas' })).getByRole('button', { name: 'Seguimiento' }))
    await user.type(screen.getByLabelText('Anotación de seguimiento'), 'Terminamos el contenido')
    await user.type(screen.getByLabelText('Próximo paso'), 'Ejercicios')
    await user.click(screen.getByRole('button', { name: 'Guardar seguimiento' }))
    expect(await screen.findByText(/Terminamos el contenido · Próximo paso: Ejercicios/)).toBeInTheDocument()
    expect(body).toMatchObject({ node: 3, assignment: 11, version: 5, note: 'Terminamos el contenido', next_step: 'Ejercicios' })
    expect(screen.getByLabelText('Anotación de seguimiento')).toHaveValue('')
  })

  it('fallo de red no mueve contenido y conflicto exige recarga sin perder borrador', async () => {
    let count = 0
    mockApi(async () => {
      count++
      if (count === 1) throw new TypeError('offline')
      return json({ detail: 'Otra sesión', code: 'content_conflict' }, 409)
    })
    const user = await open()
    await user.selectOptions(screen.getByLabelText('Estado de Sencillas'), 'in_progress')
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar')
    expect(screen.getByLabelText('Estado de Sencillas')).toHaveValue('completed')
    await user.click(within(screen.getByRole('article', { name: 'Sencillas' })).getByRole('button', { name: 'Seguimiento' }))
    await user.type(screen.getByLabelText('Anotación de seguimiento'), 'Borrador')
    await user.click(screen.getByRole('button', { name: 'Guardar seguimiento' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('otra sesión')
    expect(screen.getByRole('button', { name: 'Guardar seguimiento' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Recargar planificación' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Guardar seguimiento' })).toBeEnabled())
    expect(screen.getByLabelText('Anotación de seguimiento')).toHaveValue('Borrador')
  })

  it('añade nodos dentro de la jerarquía con el orden gestionado por servidor', async () => {
    let body: Record<string, unknown> = {}
    mockApi(async (_, init) => { body = JSON.parse(String(init.body)); return json(plan) })
    const user = await open()
    await user.click(screen.getByText('Organizar contenidos y secciones'))
    await user.selectOptions(screen.getByLabelText('Nivel del contenido'), 'subtopic')
    await user.selectOptions(screen.getByLabelText('Tema al que pertenece'), '2')
    await user.type(screen.getByLabelText('Título del contenido'), 'Fracciones')
    await user.click(screen.getByRole('button', { name: /^Añadir contenido$/ }))
    await waitFor(() => expect(body.title).toBe('Fracciones'))
    expect(body).toMatchObject({ parent: 2, kind: 'subtopic', version: 5 })
    expect(body).not.toHaveProperty('position')
  })

  it('muestra asas de arrastre y conserva el selector como alternativa accesible', async () => {
    mockApi()
    const user = await open()
    await user.click(screen.getByRole('button', { name: 'Tablero por sección' }))
    expect(screen.getByRole('button', { name: 'Arrastrar Sencillas' })).toBeInTheDocument()
    expect(screen.getByLabelText('Estado de Sencillas')).toBeInTheDocument()
    expect(screen.getByText(/Arrastra con el asa o usa el selector de estado/)).toBeInTheDocument()
  })
})
