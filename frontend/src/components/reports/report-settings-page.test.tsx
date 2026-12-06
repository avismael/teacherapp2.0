import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/lib/api'
import type { ReportSettings } from '@/types'
import { ReportSettingsPage } from './report-settings-page'

const settings: ReportSettings = {
  institution_name: 'Colegio Demo',
  center_code: '20000',
  department: 'San Salvador',
  municipality: 'Soyapango',
  district: 'Distrito 3',
  allowed_blocks: ['header', 'logo', 'summary', 'roster', 'details', 'text', 'spacer', 'divider', 'page_break', 'signatures', 'footer'],
  required_blocks: ['header'],
  allowed_orientations: ['portrait', 'landscape'],
  accent_color: '#176b63',
}

describe('Configuración de reportes', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('abre la configuración en un modal con vista previa y la guarda', async () => {
    vi.spyOn(api, 'get').mockImplementation(async path =>
      (path === 'report-settings/'
        ? { settings, logo_url: null }
        : path === 'report-templates/' ? [] : {}) as never)
    const patch = vi.spyOn(api, 'patch').mockResolvedValue({
      settings: { ...settings, institution_name: 'Nuevo Colegio' },
      logo_url: null,
    } as never)
    const user = userEvent.setup()
    render(<ReportSettingsPage />)

    expect(await screen.findByRole('heading', { name: 'Plantillas de reportes' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Nombre de la institución')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Abrir configuración institucional' }))
    expect(await screen.findByRole('heading', { name: 'Configuración de reportes' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Identidad institucional' })).toBeInTheDocument()
    expect(screen.getByText('Vista previa')).toBeInTheDocument()

    const input = screen.getByLabelText('Nombre de la institución')
    await user.clear(input)
    await user.type(input, 'Nuevo Colegio')
    expect(screen.getByText('Nuevo Colegio')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Guardar configuración' }))
    await waitFor(() => expect(patch).toHaveBeenCalledWith('report-settings/', expect.objectContaining({
      institution_name: 'Nuevo Colegio',
    })))
    expect(await screen.findByText('Configuración institucional guardada.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Configuración de reportes' })).not.toBeInTheDocument()
  })
})
