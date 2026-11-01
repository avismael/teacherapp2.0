import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { KanbanBoard } from './kanban-board'

const task = { id: 1, title: 'Preparar clase', description: 'Material de apoyo', status: 'pending', position: 0, archived: false }
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

describe('Kanban personal E6', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('crea con teclado y confirma solo después de respuesta del servidor', async () => {
    let finish: ((response: Response) => void) | undefined
    const fetch = vi.fn((_: unknown, init?: RequestInit) => init?.method === 'POST'
      ? new Promise<Response>(resolve => { finish = resolve })
      : Promise.resolve(json({ version: 0, tasks: [] })))
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<KanbanBoard />)
    await screen.findByText('0 tareas activas')
    await user.click(screen.getByLabelText('Título'))
    await user.keyboard('Preparar clase')
    await user.tab() // Descripción
    await user.tab() // Crear
    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'Guardando…' })).toBeDisabled()
    expect(screen.queryByText('Cambio guardado y confirmado por el servidor.')).not.toBeInTheDocument()
    expect(fetch.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(1)
    finish?.(json({ version: 1, tasks: [task] }, 201))
    expect(await screen.findByRole('article', { name: task.title })).toBeInTheDocument()
    expect(screen.getByText('Cambio guardado y confirmado por el servidor.')).toBeInTheDocument()
  })

  it('no mueve visualmente ante fallo de red y permite reintentar', async () => {
    let failed = false
    vi.stubGlobal('fetch', vi.fn(async (_: unknown, init?: RequestInit) => {
      if (init?.method === 'PATCH') {
        if (!failed) { failed = true; throw new TypeError('offline') }
        return json({ version: 2, tasks: [{ ...task, status: 'done' }] })
      }
      return json({ version: 1, tasks: [task] })
    }))
    const user = userEvent.setup()
    render(<KanbanBoard />)
    await screen.findByRole('article', { name: task.title })
    await user.selectOptions(screen.getByLabelText('Mover a'), 'done')
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar')
    expect(screen.getByLabelText('Mover a')).toHaveValue('pending')
    await user.selectOptions(screen.getByLabelText('Mover a'), 'done')
    await waitFor(() => expect(screen.getByLabelText('Mover a')).toHaveValue('done'))
  })

  it('conflicto bloquea escrituras hasta recargar y conserva borrador', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_: unknown, init?: RequestInit) => init?.method === 'POST'
      ? json({ code: 'kanban_conflict', detail: 'Versión obsoleta' }, 409)
      : json({ version: 1, tasks: [task] })))
    const user = userEvent.setup()
    render(<KanbanBoard />)
    await screen.findByRole('article', { name: task.title })
    await user.type(screen.getByLabelText('Título'), 'Borrador nuevo')
    await user.click(screen.getByRole('button', { name: 'Crear tarea' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('otra sesión')
    expect(screen.getByRole('button', { name: 'Crear tarea' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Recargar tablero' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Crear tarea' })).toBeEnabled())
    expect(screen.getByLabelText('Título')).toHaveValue('Borrador nuevo')
  })

  it('muestra asa de arrastre y conserva el selector como alternativa', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ version: 1, tasks: [task] })))
    render(<KanbanBoard />)
    await screen.findByRole('article', { name: task.title })
    expect(screen.getByRole('button', { name: `Arrastrar ${task.title}` })).toBeInTheDocument()
    expect(screen.getByLabelText('Mover a')).toBeInTheDocument()
    expect(screen.getByText(/Arrastra con el asa o usa el selector de estado/)).toBeInTheDocument()
  })

  it('archiva y restaura manteniendo contenido', async () => {
    let board = { version: 1, tasks: [task] }
    vi.stubGlobal('fetch', vi.fn(async (_: unknown, init?: RequestInit) => {
      if (init?.method === 'PATCH') {
        const change = JSON.parse(String(init.body))
        board = { version: board.version + 1, tasks: [{ ...task, archived: change.archived }] }
      }
      return json(board)
    }))
    const user = userEvent.setup()
    render(<KanbanBoard />)
    await screen.findByRole('article', { name: task.title })
    await user.click(screen.getByRole('button', { name: /^Archivar$/ }))
    await waitFor(() => expect(screen.queryByRole('article')).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Ver archivadas' }))
    const archived = await screen.findByRole('article', { name: task.title })
    expect(within(archived).getByText(task.description)).toBeInTheDocument()
    await user.click(within(archived).getByRole('button', { name: 'Restaurar' }))
    await waitFor(() => expect(screen.queryByRole('article')).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Volver a tareas activas' }))
    expect(await screen.findByRole('article', { name: task.title })).toBeInTheDocument()
  })
})
