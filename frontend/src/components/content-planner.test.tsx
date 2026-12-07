import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ContentPlanner } from './content-planner'

const assignments = [
  { id: 11, teacher: 4, subject: 1, academic_year: 1, grade: '1', subject_name: 'Matemática', academic_year_name: '2028', section_name: '1 A (2028)' },
  { id: 12, teacher: 4, subject: 1, academic_year: 1, grade: '1', subject_name: 'Matemática', academic_year_name: '2028', section_name: '1 B (2028)' },
  { id: 13, teacher: 4, subject: 2, academic_year: 1, grade: '1', subject_name: 'Lengua', academic_year_name: '2028', section_name: '1 A (2028)' },
]
const plan = {
  id: 1, title: 'Matemática', subject: 1, subject_name: 'Matemática', academic_year: 1, academic_year_name: '2028', grade: '1', version: 5, node_count: 3,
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
  board_orders: [],
  progress: [{ node: 3, assignment: 11, status: 'completed', started_on: '2028-01-10', finished_on: '2028-01-11', next_step: '',
    history: [] as { id: number; from_status: string; to_status: string; note: string; next_step: string; actor_name: string; created_at: string }[] }],
}
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status })

function mockApi(options: { plans?: unknown[]; detail?: typeof plan; write?: (url: string, init: RequestInit) => Promise<Response> } = {}) {
  const list = options.plans ?? [options.detail ?? plan]
  const fetch = vi.fn(async (input: unknown, init?: RequestInit) => {
    const url = String(input)
    const method = (init?.method ?? 'GET').toUpperCase()
    if (url.includes('assignments/')) return json({ count: 3, next: null, results: assignments })
    if (url.endsWith('content-plans/') && method === 'POST') {
      return options.write ? options.write(url, init as RequestInit) : json(plan, 201)
    }
    if (url.endsWith('content-plans/') && method === 'GET') return json(list)
    if (url.endsWith('content-plans/1/') && method === 'GET') return json(options.detail ?? plan)
    if (method !== 'GET') return options.write ? options.write(url, init as RequestInit) : json(plan)
    throw new Error(`Unexpected URL: ${url}`)
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

async function open() {
  const user = userEvent.setup()
  render(<ContentPlanner userId={4} />)
  await user.click(await screen.findByRole('button', { name: /Matemática · 1 · 2028/ }))
  await screen.findByRole('button', { name: 'Abrir unidad Álgebra' })
  return user
}

const rowOf = (title: string) => screen.getByText(title).closest('li') as HTMLElement

/** Navega hasta el subtema Sencillas para operar sobre él. */
async function openSubtopic(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Abrir unidad Álgebra' }))
  await user.click(await screen.findByRole('button', { name: 'Abrir tema Ecuaciones' }))
  return screen.findByText('Sencillas')
}

describe('Desarrollo de contenidos E6', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('agrupa un solo programa por materia, grado y año con todas sus secciones', async () => {
    mockApi({ plans: [] })
    render(<ContentPlanner userId={4} />)
    const math = await screen.findByRole('button', { name: /Matemática · 1 · 2028/ })
    expect(math).toHaveTextContent('Secciones: 1 A (2028), 1 B (2028)')
    expect(math).toHaveTextContent('Sin contenidos · Preparar programa')
    expect(screen.getByRole('button', { name: /Lengua · 1 · 2028/ })).toHaveTextContent('Sin contenidos · Preparar programa')
    expect(screen.getByText(/todas tus secciones comparten los mismos contenidos/i)).toBeInTheDocument()
  })

  it('abre el programa preparado sin volver a pedir secciones', async () => {
    mockApi({ plans: [{ id: 1, title: 'Matemática', subject: 1, subject_name: 'Matemática', academic_year: 1, academic_year_name: '2028', grade: '1', node_count: 3 }] })
    const user = userEvent.setup()
    render(<ContentPlanner userId={4} />)
    const math = await screen.findByRole('button', { name: /Matemática · 1 · 2028/ })
    expect(math).toHaveTextContent('3 contenidos · Abrir programa')
    await user.click(math)
    expect(await screen.findByRole('heading', { name: 'Matemática · 1 · 2028' })).toBeInTheDocument()
    expect(screen.getByText('1. Prepara el programa.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Nombre de la planificación')).not.toBeInTheDocument()
  })

  it('crea el programa a partir de una asignación propia sin duplicarlo', async () => {
    let body: Record<string, unknown> = {}
    mockApi({ plans: [], write: async (_, init) => { body = JSON.parse(String(init.body)); return json(plan, 201) } })
    const user = userEvent.setup()
    render(<ContentPlanner userId={4} />)
    await user.click(await screen.findByRole('button', { name: /Matemática · 1 · 2028/ }))
    await screen.findByRole('heading', { name: 'Matemática · 1 · 2028' })
    expect(body).toEqual({ assignment: 11 })
  })

  it('muestra avance independiente y padres calculados en programa, avance y comparación', async () => {
    mockApi()
    const user = await open()
    // La unidad no se evalúa: solo los contenidos seguibles muestran estado.
    expect(within(rowOf('Álgebra')).queryByRole('combobox')).not.toBeInTheDocument()
    await openSubtopic(user)
    expect(screen.getByLabelText('Estado de Sencillas')).toHaveValue('completed')
    await user.click(screen.getByRole('button', { name: /1 B \(2028\)/ }))
    expect(screen.getByLabelText('Estado de Sencillas')).toHaveValue('pending')
    await user.click(screen.getByRole('button', { name: 'Avance por sección' }))
    const pending = screen.getByRole('region', { name: /^Pendiente/ })
    expect(within(pending).getByRole('article', { name: 'Sencillas' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Comparar secciones/ }))
    const row = screen.getByRole('row', { name: /Subtema · Sencillas/ })
    expect(within(row).getByText('Finalizado')).toBeInTheDocument()
    expect(within(row).getByText('Pendiente')).toBeInTheDocument()
  })

  it('registra seguimiento junto a la tarjeta con contexto de sección e historial', async () => {
    let body: Record<string, unknown> = {}
    mockApi({
      write: async (_, init) => {
        body = JSON.parse(String(init.body))
        return json({ ...plan, version: 6, progress: [{ ...plan.progress[0], next_step: 'Ejercicios', history: [{ id: 1, from_status: 'completed', to_status: 'completed', note: 'Terminamos el contenido', next_step: 'Ejercicios', actor_name: 'Docente', created_at: '2028-01-11T12:00:00Z' }] }] })
      },
    })
    const user = await open()
    await openSubtopic(user)
    await user.click(within(rowOf('Sencillas')).getByRole('button', { name: 'Seguimiento' }))
    const dialog = await screen.findByRole('dialog', { name: 'Seguimiento de Sencillas' })
    await user.type(within(dialog).getByLabelText('Anotación de seguimiento'), 'Terminamos el contenido')
    await user.type(within(dialog).getByLabelText('Próximo paso'), 'Ejercicios')
    await user.click(within(dialog).getByRole('button', { name: 'Guardar seguimiento' }))
    await waitFor(() => expect(body).toMatchObject({ node: 3, assignment: 11, version: 5, note: 'Terminamos el contenido', next_step: 'Ejercicios' }))
    // La ventana sigue abierta y limpia para continuar registrando.
    expect(within(dialog).getByLabelText('Anotación de seguimiento')).toHaveValue('')
  })

  it('abre el historial de seguimiento en un modal de solo lectura', async () => {
    const conHistorial = { ...plan, progress: [{ ...plan.progress[0], history: [
      { id: 9, from_status: 'pending' as const, to_status: 'completed' as const, note: 'Primera observación', next_step: '', actor_name: 'Docente', created_at: '2028-01-11T12:00:00Z' },
    ] }] }
    mockApi({ detail: conHistorial })
    const user = await open()
    await openSubtopic(user)

    await user.click(within(rowOf('Sencillas')).getByRole('button', { name: 'Ver seguimiento' }))
    const dialog = await screen.findByRole('dialog', { name: 'Historial de Sencillas' })
    expect(within(dialog).getByText(/Inicio:/)).toBeInTheDocument()
    expect(within(dialog).getByText(/Primera observación/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Cerrar historial' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Historial de Sencillas' })).not.toBeInTheDocument())
  })

  it('fallo de red no mueve contenido y conflicto exige recargar sin perder borrador', async () => {
    let count = 0
    mockApi({
      write: async () => {
        count++
        if (count === 1) throw new TypeError('offline')
        return json({ detail: 'Otra sesión', code: 'content_conflict' }, 409)
      },
    })
    const user = await open()
    await openSubtopic(user)
    await user.selectOptions(screen.getByLabelText('Estado de Sencillas'), 'in_progress')
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar')
    expect(screen.getByLabelText('Estado de Sencillas')).toHaveValue('completed')
    await user.click(within(rowOf('Sencillas')).getByRole('button', { name: 'Seguimiento' }))
    await user.type(screen.getByLabelText('Anotación de seguimiento'), 'Borrador')
    await user.click(screen.getByRole('button', { name: 'Guardar seguimiento' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('otra sesión')
    expect(screen.getByRole('button', { name: 'Guardar seguimiento' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Recargar planificación' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Guardar seguimiento' })).toBeEnabled())
    expect(screen.getByLabelText('Anotación de seguimiento')).toHaveValue('Borrador')
  })

  it('crea una unidad desde el editor y entra a sus temas', async () => {
    const bodies: Record<string, unknown>[] = []
    mockApi({ write: async (_, init) => { bodies.push(JSON.parse(String(init.body))); return json(plan) } })
    const user = await open()

    // En el primer nivel solo se ofrece crear unidades.
    expect(screen.getByRole('button', { name: /Nueva unidad/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Nuevo tema/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Nueva unidad/ }))
    await user.type(screen.getByLabelText('Título'), 'Geometría')
    await user.click(screen.getByRole('button', { name: /Crear unidad/ }))

    await waitFor(() => expect(bodies).toHaveLength(1))
    expect(bodies[0]).toMatchObject({ title: 'Geometría', kind: 'unit', parent: null, version: 5 })
    expect(bodies[0]).not.toHaveProperty('position')
  })

  it('crea un tema dentro de la unidad abierta', async () => {
    const bodies: Record<string, unknown>[] = []
    mockApi({ write: async (_, init) => { bodies.push(JSON.parse(String(init.body))); return json(plan) } })
    const user = await open()

    await user.click(screen.getByRole('button', { name: 'Abrir unidad Álgebra' }))
    expect(screen.getByRole('button', { name: /Nuevo tema/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Nueva unidad/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Nuevo tema/ }))
    await user.type(screen.getByLabelText('Título'), 'Factorización')
    await user.click(screen.getByRole('button', { name: /Crear tema/ }))

    await waitFor(() => expect(bodies).toHaveLength(1))
    expect(bodies[0]).toMatchObject({ title: 'Factorización', kind: 'topic', parent: 1, version: 5 })
  })

  it('crea un subtema dentro del tema abierto', async () => {
    const bodies: Record<string, unknown>[] = []
    mockApi({ write: async (_, init) => { bodies.push(JSON.parse(String(init.body))); return json(plan) } })
    const user = await open()

    await user.click(screen.getByRole('button', { name: 'Abrir unidad Álgebra' }))
    await user.click(await screen.findByRole('button', { name: 'Abrir tema Ecuaciones' }))
    expect(screen.getByRole('button', { name: /Nuevo subtema/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Nuevo tema/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Nuevo subtema/ }))
    await user.type(screen.getByLabelText('Título'), 'Fracciones')
    await user.click(screen.getByRole('button', { name: /Crear subtema/ }))

    await waitFor(() => expect(bodies).toHaveLength(1))
    expect(bodies[0]).toMatchObject({ title: 'Fracciones', kind: 'subtopic', parent: 2, version: 5 })
  })

  it('muestra asas de arrastre y conserva el selector como alternativa accesible', async () => {
    mockApi()
    const user = await open()
    await user.click(screen.getByRole('button', { name: 'Avance por sección' }))
    expect(screen.getByRole('button', { name: 'Arrastrar Sencillas' })).toBeInTheDocument()
    expect(screen.getByLabelText('Estado de Sencillas')).toBeInTheDocument()
    expect(screen.getByText(/Arrastra con el asa o usa el selector de estado/)).toBeInTheDocument()
  })
})
