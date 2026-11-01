import { useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SearchCombobox, type ComboboxOption } from './search-combobox'

function LocalHarness() {
  const [value, setValue] = useState('')
  const [selected, setSelected] = useState<ComboboxOption | null>(null)
  return <SearchCombobox
    id="subject"
    label="Materia"
    value={value}
    selectedOption={selected}
    onChange={(next, option) => { setValue(next); setSelected(option) }}
    options={[
      { value: '1', label: 'Matemática' },
      { value: '2', label: 'Lengua Española' },
      { value: '3', label: 'Ciencias' },
    ]}
  />
}

function RemoteHarness() {
  const [value, setValue] = useState('')
  const [selected, setSelected] = useState<ComboboxOption | null>(null)
  return <SearchCombobox
    id="student"
    label="Estudiante"
    value={value}
    selectedOption={selected}
    onChange={(next, option) => { setValue(next); setSelected(option) }}
    loadOptions={async () => [{ value: '21', label: 'Ana Martínez', detail: 'NIE 9001', match: '9001' }]}
    autoSelectExact
  />
}

describe('SearchCombobox', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('filtra sin distinguir tildes y selecciona con clic', async () => {
    const user = userEvent.setup()
    render(<LocalHarness />)
    const input = screen.getByRole('combobox', { name: 'Materia' })

    await user.type(input, 'lengua espanola')
    await user.click(screen.getByRole('option', { name: 'Lengua Española' }))

    expect(screen.getByText('Lengua Española')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cambiar' })).toBeInTheDocument()
  })

  it('navega con teclado y confirma con Enter', async () => {
    const user = userEvent.setup()
    render(<LocalHarness />)
    const input = screen.getByRole('combobox', { name: 'Materia' })

    await user.type(input, 'ma')
    await user.keyboard('{ArrowDown}{Enter}')

    expect(screen.getByText('Matemática')).toBeInTheDocument()
  })

  it('busca de forma remota y auto-selecciona un NIE exacto', async () => {
    const user = userEvent.setup()
    render(<RemoteHarness />)
    const input = screen.getByRole('combobox', { name: 'Estudiante' })

    await user.type(input, '9001')

    await waitFor(() => expect(screen.getByText('Ana Martínez')).toBeInTheDocument())
    expect(screen.getByText('NIE 9001')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cambiar' })).toBeInTheDocument()
  })

  it('anuncia cuando no hay coincidencias', async () => {
    const user = userEvent.setup()
    render(<LocalHarness />)
    const input = screen.getByRole('combobox', { name: 'Materia' })

    await user.type(input, 'zzz')

    expect(screen.getByText('No encontramos coincidencias.')).toBeInTheDocument()
  })
})
