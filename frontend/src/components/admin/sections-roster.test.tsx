import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { api } from '@/lib/api'
import type { Permissions } from '@/types'
import { SectionsPage } from './pages'
import { SectionRoster } from './section-roster'
import type { Section } from '@/types'

test('opens the selected section roster and refreshes it after uploading a CSV', async () => {
  const roster = 'enrollments/?section=12&status=active&page=1'
  const get = vi.spyOn(api, 'get').mockImplementation(async (path) => {
    if (path === roster) {
      return { count: 1, results: [{ id: 25, student_name: 'Sample Student', student_nie: '001' }] } as never
    }
    const results = path.startsWith('sections/') ? [{ id: 12, grade: '1°', name: 'A', academic_year_name: '2027' }] : []
    return { results } as never
  })
  const upload = vi.spyOn(api, 'upload').mockResolvedValue({ students_created: 1, enrolled: 1, already_enrolled: 0 })
  try {
    render(<SectionsPage permissions={{ manage_enrollments: true } as Permissions} />)
    fireEvent.click(await screen.findByRole('button', { name: '1° A' }))
    expect(await screen.findByText('Sample Student')).toBeInTheDocument()
    expect(get).toHaveBeenCalledWith(roster)
    const file = new File(['nie,first_name,last_name,gender\n001,Sample,Student,F'], 'sample.csv')
    fireEvent.change(screen.getByLabelText('Archivo CSV'), { target: { files: [file] } })
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }))
    expect(await screen.findByText(/1 matrículas creadas/)).toBeInTheDocument()
    expect(upload).toHaveBeenCalledWith('sections/12/import-enrollments/', expect.any(FormData))
    await waitFor(() => expect(get.mock.calls.filter(([path]) => path === roster)).toHaveLength(2))
  } finally {
    get.mockRestore()
    upload.mockRestore()
  }
})

test('Direction can move students manually and save a section-specific order', async () => {
  const original = {
    mode: 'name', version: 3,
    students: [{ id: 1, name: 'Ana Bravo', nie: '01' }, { id: 2, name: 'Luis Zulu', nie: '02' }],
  }
  const get = vi.spyOn(api, 'get').mockImplementation(async path =>
    (path.endsWith('roster-order/') ? original : { count: 0, results: [], next: null }) as never)
  const patch = vi.spyOn(api, 'patch').mockResolvedValue({
    mode: 'manual', version: 4, students: [...original.students].reverse(),
  })
  try {
    render(<SectionRoster section={{ id: 12, grade: '1°', name: 'A' } as Section}
      canImport={false} canManageOrder onBack={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Configurar orden' }))
    fireEvent.change(await screen.findByLabelText('Orden de la nómina'), { target: { value: 'manual' } })
    fireEvent.click(screen.getByRole('button', { name: 'Subir Luis Zulu' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar orden' }))
    await waitFor(() => expect(patch).toHaveBeenCalledWith('sections/12/roster-order/',
      { mode: 'manual', version: 3, enrollments: [2, 1] }))
    expect(await screen.findByText('Orden guardado.')).toBeInTheDocument()
  } finally {
    get.mockRestore()
    patch.mockRestore()
  }
})
