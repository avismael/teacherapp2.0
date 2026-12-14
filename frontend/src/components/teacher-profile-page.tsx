import { useEffect, useRef, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { api, ApiError } from '@/lib/api'
import type { TeacherProfile } from '@/types'

type Draft = {
  first_name: string
  last_name: string
  dui: string
  nip: string
  position: string
  mineduc_start_date: string
  sex: string
  marital_status: string
  nationality: string
  birth_date: string
  birth_department: string
  mobile_phone: string
  address: string
  municipality: string
}

const EMPTY: Draft = {
  first_name: '', last_name: '', dui: '', nip: '', position: '', mineduc_start_date: '',
  sex: '', marital_status: '', nationality: '', birth_date: '', birth_department: '',
  mobile_phone: '', address: '', municipality: '',
}

function toDraft(profile: TeacherProfile): Draft {
  return {
    first_name: profile.first_name ?? '',
    last_name: profile.last_name ?? '',
    dui: profile.dui ?? '',
    nip: profile.nip ?? '',
    position: profile.position ?? '',
    mineduc_start_date: profile.mineduc_start_date ?? '',
    sex: profile.sex ?? '',
    marital_status: profile.marital_status ?? '',
    nationality: profile.nationality ?? '',
    birth_date: profile.birth_date ?? '',
    birth_department: profile.birth_department ?? '',
    mobile_phone: profile.mobile_phone ?? '',
    address: profile.address ?? '',
    municipality: profile.municipality ?? '',
  }
}

export function TeacherProfilePage({ userId, onDirtyChange }: { userId: number; onDirtyChange?: (dirty: boolean) => void }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [profile, setProfile] = useState<TeacherProfile | null>(null)
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [fields, setFields] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const lock = useRef(false)

  const baseline = profile ? toDraft(profile) : EMPTY
  const dirty = Object.keys(EMPTY).some(key => draft[key as keyof Draft] !== baseline[key as keyof Draft])
  useEffect(() => { onDirtyChange?.(dirty) }, [dirty, onDirtyChange])

  useEffect(() => {
    let active = true
    setState('loading')
    api.get<TeacherProfile>('teacher-profile/')
      .then(data => {
        if (!active) return
        setProfile(data)
        setDraft(toDraft(data))
        setError('')
        setState('ready')
      })
      .catch(cause => {
        if (!active) return
        setError(cause instanceof Error ? cause.message : 'No pudimos cargar tu perfil.')
        setState('error')
      })
    return () => { active = false }
  }, [userId, attempt])

  function set(key: keyof Draft, value: string) {
    setDraft(current => ({ ...current, [key]: value }))
    setNotice('')
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (lock.current || saving) return
    lock.current = true
    setSaving(true)
    setFields({})
    setError('')
    setNotice('')
    try {
      const saved = await api.patch<TeacherProfile>('teacher-profile/', draft)
      setProfile(saved)
      setDraft(toDraft(saved))
      setNotice('Perfil guardado y confirmado por el servidor.')
      onDirtyChange?.(false)
    } catch (cause) {
      setFields(cause instanceof ApiError ? cause.fields ?? {} : {})
      setError(cause instanceof Error ? cause.message : 'No pudimos guardar tu perfil.')
    } finally {
      lock.current = false
      setSaving(false)
    }
  }

  const fieldError = (key: keyof Draft) => fields[key]
    ? <p className="text-destructive" role="alert">{fields[key].join(' ')}</p>
    : null

  return <section className="content-section" aria-labelledby="profile-heading">
    <div className="section-intro">
      <div>
        <p className="section-kicker">Datos institucionales</p>
        <h2 id="profile-heading">Mi perfil</h2>
      </div>
      <p>Estos datos los consulta Dirección en tu ficha docente. Solo vos podés editarlos.</p>
    </div>

    {state === 'loading' && <p role="status">Cargando tu perfil…</p>}
    {state === 'error' && <Alert variant="danger" title="No pudimos cargar tu perfil"
      action={<Button variant="outline" onClick={() => setAttempt(value => value + 1)}>Reintentar</Button>}>
      {error}
    </Alert>}

    {state === 'ready' && <form className="profile-form" onSubmit={save} noValidate>
      {error && <Alert variant="danger" title="No se pudo guardar">{error}</Alert>}
      {notice && <Alert variant="success" title="Guardado">{notice}</Alert>}

      <fieldset>
        <legend>Identificación</legend>
        <div className="gradebook-form-grid">
          <div className="field">
            <label htmlFor="profile-first-name">Nombre</label>
            <input id="profile-first-name" value={draft.first_name} disabled={saving} onChange={event => set('first_name', event.target.value)} />
            {fieldError('first_name')}
          </div>
          <div className="field">
            <label htmlFor="profile-last-name">Apellidos</label>
            <input id="profile-last-name" value={draft.last_name} disabled={saving} onChange={event => set('last_name', event.target.value)} />
            {fieldError('last_name')}
          </div>
          <div className="field">
            <label htmlFor="profile-dui">DUI</label>
            <input id="profile-dui" value={draft.dui} disabled={saving} placeholder="12345678-9" onChange={event => set('dui', event.target.value)} />
            {fieldError('dui')}
          </div>
          <div className="field">
            <label htmlFor="profile-nip">NIP</label>
            <input id="profile-nip" inputMode="numeric" value={draft.nip} disabled={saving} onChange={event => set('nip', event.target.value)} />
            {fieldError('nip')}
          </div>
          <div className="field">
            <label htmlFor="profile-position">Cargo</label>
            <input id="profile-position" value={draft.position} disabled={saving} onChange={event => set('position', event.target.value)} />
            {fieldError('position')}
          </div>
          <div className="field">
            <label htmlFor="profile-mineduc">Fecha de ingreso al MINEDUCYT</label>
            <input id="profile-mineduc" type="date" value={draft.mineduc_start_date} disabled={saving} onChange={event => set('mineduc_start_date', event.target.value)} />
            {fieldError('mineduc_start_date')}
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Datos personales</legend>
        <div className="gradebook-form-grid">
          <div className="field">
            <label htmlFor="profile-sex">Sexo</label>
            <select id="profile-sex" value={draft.sex} disabled={saving} onChange={event => set('sex', event.target.value)}>
              <option value="">Sin especificar</option>
              <option value="female">Femenino</option>
              <option value="male">Masculino</option>
            </select>
            {fieldError('sex')}
          </div>
          <div className="field">
            <label htmlFor="profile-marital">Estado civil</label>
            <select id="profile-marital" value={draft.marital_status} disabled={saving} onChange={event => set('marital_status', event.target.value)}>
              <option value="">Sin especificar</option>
              <option value="single">Soltero/a</option>
              <option value="married">Casado/a</option>
              <option value="divorced">Divorciado/a</option>
              <option value="widowed">Viudo/a</option>
              <option value="union">Unión libre</option>
            </select>
            {fieldError('marital_status')}
          </div>
          <div className="field">
            <label htmlFor="profile-nationality">Nacionalidad</label>
            <input id="profile-nationality" value={draft.nationality} disabled={saving} onChange={event => set('nationality', event.target.value)} />
            {fieldError('nationality')}
          </div>
          <div className="field">
            <label htmlFor="profile-birth-date">Fecha de nacimiento</label>
            <input id="profile-birth-date" type="date" value={draft.birth_date} disabled={saving} onChange={event => set('birth_date', event.target.value)} />
            {fieldError('birth_date')}
          </div>
          <div className="field">
            <label htmlFor="profile-birth-department">Departamento de nacimiento</label>
            <input id="profile-birth-department" value={draft.birth_department} disabled={saving} onChange={event => set('birth_department', event.target.value)} />
            {fieldError('birth_department')}
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Contacto</legend>
        <div className="gradebook-form-grid">
          <div className="field">
            <label htmlFor="profile-phone">Teléfono móvil</label>
            <input id="profile-phone" inputMode="tel" value={draft.mobile_phone} disabled={saving} placeholder="7777-1234" onChange={event => set('mobile_phone', event.target.value)} />
            {fieldError('mobile_phone')}
          </div>
          <div className="field">
            <label htmlFor="profile-municipality">Municipio</label>
            <input id="profile-municipality" value={draft.municipality} disabled={saving} onChange={event => set('municipality', event.target.value)} />
            {fieldError('municipality')}
          </div>
        </div>
        <div className="field">
          <label htmlFor="profile-address">Dirección de residencia</label>
          <input id="profile-address" value={draft.address} disabled={saving} onChange={event => set('address', event.target.value)} />
          {fieldError('address')}
        </div>
      </fieldset>

      <div className="kanban-controls">
        <Button type="submit" disabled={saving || !dirty}>{saving ? 'Guardando…' : 'Guardar perfil'}</Button>
        {!dirty && <span className="panel-note">Sin cambios pendientes.</span>}
      </div>
    </form>}
  </section>
}
