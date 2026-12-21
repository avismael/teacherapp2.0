import { useEffect, useState } from 'react'
import { Settings } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AdminError, AdminLoading, AdminPage } from '@/components/admin/shared'
import { api } from '@/lib/api'
import type { ReportSettings } from '@/types'
import { ReportSettingsModal } from './report-settings-modal'

export function ReportSettingsPage() {
  const [settings, setSettings] = useState<ReportSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [message, setMessage] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    api.get<{ settings: ReportSettings; logo_url?: string | null }>('report-settings/')
      .then(options => {
        if (!active) return
        setSettings({ ...options.settings, logo_url: options.logo_url ?? null })
        setError('')
      })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'No pudimos cargar la configuración.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt])

  return <AdminPage
    kicker="Administración académica"
    title="Configuración institucional"
    description="Identidad y formato que llevan los reportes del centro."
    action={settings && <Button variant="outline" aria-label="Abrir configuración institucional" onClick={() => setSettingsOpen(true)}>
      <Settings aria-hidden="true" />Configuración
    </Button>}
  >
    {loading && <AdminLoading message="Cargando configuración de reportes…" />}
    {error && <AdminError message={error} onRetry={() => setAttempt(value => value + 1)} />}
    {!loading && !error && settings && <>
      <article className="resource-panel settings-summary">
        <div>
          <p className="section-kicker">Configuración institucional</p>
          <h3>{settings.institution_name}</h3>
          <p className="resource-description">
            {[settings.center_code, settings.department, settings.municipality, settings.district].filter(Boolean).join(' · ') || 'Sin código ni ubicación'} · {settings.allowed_orientations.map(item => item === 'portrait' ? 'Vertical' : 'Horizontal').join(' / ')} · PF: promedio de todos los períodos; pendientes en 0.00
          </p>
        </div>
        <Button variant="outline" onClick={() => setSettingsOpen(true)}><Settings aria-hidden="true" />Editar configuración</Button>
      </article>
      {message && <Alert variant="success" className="alert-spaced">{message}</Alert>}

      {settingsOpen && <ReportSettingsModal
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSaved={saved => {
          setSettings(saved.settings)
          setSettingsOpen(false)
          setMessage('Configuración institucional guardada.')
        }}
      />}
    </>}
  </AdminPage>
}
