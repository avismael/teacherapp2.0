import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HealthPanel } from './health-panel'

const health = { status: 'ok', service: 'teacherapp-api', version: '0.1.0' }
const success = () => new Response(JSON.stringify(health), { status: 200 })

describe('Estado del servicio', () => {
  it('anuncia la carga y la respuesta real de la API', async () => {
    let resolve!: (response: Response) => void
    const fetchMock = vi.fn(() => new Promise<Response>(done => { resolve = done }))
    vi.stubGlobal('fetch', fetchMock)
    render(<HealthPanel />)
    expect(screen.getByRole('status')).toHaveTextContent('Comprobando conexión')
    expect(screen.getByRole('button', { name: 'Cancelar comprobación' })).toBeEnabled()
    await act(async () => resolve(success()))
    expect(screen.getByRole('status')).toHaveTextContent('Servicio conectado')
    expect(screen.getByRole('status')).toHaveTextContent('teacherapp-api · v0.1.0')
    expect(fetchMock).toHaveBeenCalledWith('/api/health/', expect.objectContaining({ signal: expect.any(AbortSignal) }))
  })

  it.each(['network', 'http', 'invalid'] as const)('permite recuperarse de un fallo %s mediante el botón', async failure => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    if (failure === 'network') fetchMock.mockRejectedValueOnce(new TypeError('offline'))
    else if (failure === 'http') fetchMock.mockResolvedValueOnce(new Response('', { status: 503 }))
    else fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ status: 'ok', service: 'another-api' })))
    fetchMock.mockResolvedValueOnce(success())
    vi.stubGlobal('fetch', fetchMock)
    render(<HealthPanel />)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Conexión no disponible'))
    await user.click(screen.getByRole('button', { name: 'Volver a comprobar' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Servicio conectado'))
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('cancela la solicitud y descarta una respuesta tardía', async () => {
    const user = userEvent.setup()
    let signal: AbortSignal | undefined
    let resolve!: (response: Response) => void
    vi.stubGlobal('fetch', vi.fn((_url: string, options: RequestInit) => {
      signal = options.signal as AbortSignal
      return new Promise<Response>(done => { resolve = done })
    }))
    render(<HealthPanel />)
    await user.click(screen.getByRole('button', { name: 'Cancelar comprobación' }))
    expect(signal?.aborted).toBe(true)
    expect(screen.getByRole('status')).toHaveTextContent('Comprobación cancelada')
    await act(async () => resolve(success()))
    expect(screen.getByRole('status')).toHaveTextContent('Comprobación cancelada')
    expect(screen.getByRole('button', { name: 'Volver a comprobar' })).toBeEnabled()
  })

  it('aborta la solicitud al desmontar el panel', () => {
    let signal: AbortSignal | undefined
    vi.stubGlobal('fetch', vi.fn((_url: string, options: RequestInit) => {
      signal = options.signal as AbortSignal
      return new Promise<Response>(() => {})
    }))
    const { unmount } = render(<HealthPanel />)
    unmount()
    expect(signal?.aborted).toBe(true)
  })

  it('anuncia el tiempo de espera y permite una nueva comprobación', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn((_url: string, options: RequestInit) => new Promise<Response>((_resolve, reject) => {
      options.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    })))
    render(<HealthPanel />)
    await act(async () => { await vi.advanceTimersByTimeAsync(10000) })
    expect(screen.getByRole('status')).toHaveTextContent('El servicio tardó demasiado en responder')
    expect(screen.getByRole('button', { name: 'Volver a comprobar' })).toBeEnabled()
  })
})
