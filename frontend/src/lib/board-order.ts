export type BoardStatus = 'pending' | 'in_progress' | 'completed'

/**
 * Orden de una columna: primero el orden de tablero guardado y, si una tarjeta
 * aún no tiene posición explícita, el orden curricular original.
 */
export function orderedColumn<S extends string>(
  curriculum: number[],
  statusOf: (id: number) => S,
  positions: Record<number, number>,
  status: S,
): number[] {
  const curriculumIndex = new Map(curriculum.map((id, index) => [id, index]))
  return curriculum
    .filter(id => statusOf(id) === status)
    .sort((a, b) => {
      const left = positions[a]
      const right = positions[b]
      if (left === undefined && right === undefined) {
        return (curriculumIndex.get(a) ?? 0) - (curriculumIndex.get(b) ?? 0)
      }
      if (left === undefined) return 1
      if (right === undefined) return -1
      return left - right
    })
}

/**
 * Traduce el destino de un arrastre a estado + índice. No muta datos.
 * `overId` puede ser un id de tarjeta o la columna (`column-<estado>`).
 */
export function resolveDrop<S extends string>(args: {
  curriculum: number[]
  statusOf: (id: number) => S
  positions: Record<number, number>
  activeId: number
  overId: number | string | null
}): { status: S; position: number } | null {
  const { curriculum, statusOf, positions, activeId, overId } = args
  if (overId === null) return null
  if (typeof overId === 'string' && overId.startsWith('column-')) {
    const status = overId.replace('column-', '') as S
    const list = orderedColumn(curriculum, statusOf, positions, status).filter(id => id !== activeId)
    return { status, position: list.length }
  }
  const overNode = Number(overId)
  if (!curriculum.includes(overNode)) return null
  const status = statusOf(overNode)
  const list = orderedColumn(curriculum, statusOf, positions, status).filter(id => id !== activeId)
  const index = list.indexOf(overNode)
  return { status, position: index < 0 ? list.length : index }
}

export function isNoopMove<S extends string>(
  current: number[],
  activeId: number,
  target: { status: S; position: number },
  statusOf: (id: number) => S,
): boolean {
  if (statusOf(activeId) !== target.status) return false
  return current.indexOf(activeId) === target.position
}
