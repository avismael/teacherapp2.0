import { describe, expect, it } from 'vitest'
import { isNoopMove, orderedColumn, resolveDrop } from './board-order'

const statuses = {
  1: 'pending',
  2: 'pending',
  3: 'in_progress',
  4: 'completed',
} as const
const statusOf = (id: number) => statuses[id as keyof typeof statuses] ?? 'pending'
const curriculum = [1, 2, 3, 4]

describe('orden de tablero', () => {
  it('usa el orden curricular cuando no hay posiciones explícitas', () => {
    expect(orderedColumn(curriculum, statusOf, {}, 'pending')).toEqual([1, 2])
    expect(orderedColumn(curriculum, statusOf, {}, 'completed')).toEqual([4])
  })

  it('respetan las posiciones explícitas y dejan al final las tarjetas sin posición', () => {
    expect(orderedColumn([1, 2, 3, 4], statusOf, { 2: 0 }, 'pending')).toEqual([2, 1])
    expect(orderedColumn([1, 2, 3], () => 'pending', { 3: 0, 1: 1 }, 'pending')).toEqual([3, 1, 2])
  })

  it('resuelve soltar sobre una columna como fin de esa columna', () => {
    expect(resolveDrop({ curriculum, statusOf, positions: {}, activeId: 1, overId: 'column-completed' }))
      .toEqual({ status: 'completed', position: 1 })
    expect(resolveDrop({ curriculum, statusOf, positions: {}, activeId: 4, overId: 'column-pending' }))
      .toEqual({ status: 'pending', position: 2 })
  })

  it('resuelve soltar sobre una tarjeta como el índice de esa tarjeta', () => {
    expect(resolveDrop({ curriculum, statusOf, positions: {}, activeId: 1, overId: 2 }))
      .toEqual({ status: 'pending', position: 0 })
    expect(resolveDrop({ curriculum, statusOf, positions: {}, activeId: 2, overId: 4 }))
      .toEqual({ status: 'completed', position: 0 })
  })

  it('devuelve null si el destino no pertenece al tablero', () => {
    expect(resolveDrop({ curriculum, statusOf, positions: {}, activeId: 1, overId: null })).toBeNull()
    expect(resolveDrop({ curriculum, statusOf, positions: {}, activeId: 1, overId: 99 })).toBeNull()
  })

  it('detecta movimientos sin efecto', () => {
    const column = orderedColumn(curriculum, statusOf, {}, 'pending')
    expect(isNoopMove(column, 1, { status: 'pending', position: 0 }, statusOf)).toBe(true)
    expect(isNoopMove(column, 1, { status: 'pending', position: 1 }, statusOf)).toBe(false)
    expect(isNoopMove(column, 1, { status: 'completed', position: 0 }, statusOf)).toBe(false)
  })
})
