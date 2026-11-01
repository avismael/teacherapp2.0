import { useCallback } from 'react'
import { SearchCombobox, type ComboboxOption } from '@/components/ui/search-combobox'
import { api } from '@/lib/api'
import type { Enrollment, Paginated } from '@/types'

type RosterStudentComboboxProps = {
  id?: string
  sectionId: number
  value: string
  selectedOption: ComboboxOption | null
  onChange: (value: string, option: ComboboxOption | null) => void
  autoFocus?: boolean
}

export function RosterStudentCombobox({
  id = 'report-student',
  sectionId,
  value,
  selectedOption,
  onChange,
  autoFocus = false,
}: RosterStudentComboboxProps) {
  const loadOptions = useCallback(async (query: string) => {
    const params = new URLSearchParams({
      page_size: '20',
      section: String(sectionId),
      status: 'active',
      search: query,
    })
    const page = await api.get<Paginated<Enrollment>>(`enrollments/?${params.toString()}`)
    return page.results.map(item => ({
      value: String(item.id),
      label: item.student_name,
      detail: `NIE ${item.student_nie}`,
      match: item.student_nie,
    }))
  }, [sectionId])

  return <SearchCombobox
    id={id}
    label="Estudiante"
    value={value}
    selectedOption={selectedOption}
    onChange={onChange}
    loadOptions={loadOptions}
    placeholder="NIE, nombres o apellidos"
    hint="Busca por NIE o nombre. No se descarga toda la nómina."
    emptyText="No hay estudiantes activos con ese dato en esta sección."
    autoSelectExact
    autoFocus={autoFocus}
  />
}
