import { api } from '@/lib/api'
import type { Assignment, JournalEntry, Paginated, PortfolioEntry } from '@/types'

export const privacyNotice = 'La identidad oculta no garantiza anonimato. El texto libre puede contener nombres, detalles o contexto identificable. Revisa el contenido antes de compartirlo.'
export const identityLabel = 'Identidad oculta (seudonimizada)'
export const typeLabel = (type: string) => type === 'diary' ? 'Diario' : 'Anecdótico'
export const message = (cause: unknown) => cause instanceof Error ? cause.message : 'No pudimos completar la solicitud. Reintenta.'
export const assignmentLabel = (row: Assignment) => `${row.subject_name} · ${row.section_name} · ${row.academic_year_name}`
export async function allPages<T>(resource: string): Promise<T[]> {
  const rows: T[] = []
  let path: string | null = `${resource}${resource.includes('?') ? '&' : '?'}page_size=100`
  while (path) {
    const page: Paginated<T> = await api.get(path)
    rows.push(...page.results)
    const next: URL | null = page.next ? new URL(page.next, window.location.origin) : null
    path = next ? next.pathname.replace(/^\/api\//, '') + next.search : null
  }
  return rows
}
export function EntryText({ entry }: { entry: JournalEntry | PortfolioEntry }) {
  return <div className="journal-entry-text">
    <p className="whitespace-pre-wrap break-words">{entry.content}</p>
    {entry.measure && <div><strong>Medidas o acciones</strong><p className="whitespace-pre-wrap break-words">{entry.measure}</p></div>}
    {entry.follow_up && <div><strong>Seguimiento</strong><p className="whitespace-pre-wrap break-words">{entry.follow_up}</p></div>}
  </div>
}
