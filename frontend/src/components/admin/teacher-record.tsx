import { useEffect, useState } from 'react'
import { Printer, FileText } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FormDialog } from '@/components/ui/form-dialog'
import { api } from '@/lib/api'
import type { Teacher, TeacherRecord as TeacherRecordData } from '@/types'

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char] as string))
}

const ROWS: { key: keyof TeacherRecordData; label: string }[] = [
  { key: 'dui', label: 'DUI' },
  { key: 'nip', label: 'NIP' },
  { key: 'position', label: 'Cargo' },
  { key: 'mineduc_start_date', label: 'Ingreso al MINEDUCYT' },
  { key: 'sex_label', label: 'Sexo' },
  { key: 'marital_status_label', label: 'Estado civil' },
  { key: 'nationality', label: 'Nacionalidad' },
  { key: 'birth_date', label: 'Fecha de nacimiento' },
  { key: 'birth_department', label: 'Departamento de nacimiento' },
  { key: 'mobile_phone', label: 'Teléfono móvil' },
  { key: 'address', label: 'Dirección de residencia' },
  { key: 'municipality', label: 'Municipio' },
]

function printRecord(record: TeacherRecordData) {
  const win = window.open('', '_blank', 'width=960,height=1000')
  if (!win) return
  const today = new Date().toLocaleDateString('es-SV', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const rows = ROWS.map(row => {
    const raw = record[row.key]
    const value = raw == null || raw === '' ? '—' : String(raw)
    return `<tr><th scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(value)}</td></tr>`
  }).join('')
  const assignments = record.assignments?.length
    ? `<table class="list"><thead><tr><th>Materia</th><th>Sección</th><th>Año lectivo</th></tr></thead><tbody>
        ${record.assignments.map(item => `<tr><td>${escapeHtml(item.subject_name)}</td><td>${escapeHtml(item.section_name)}</td><td>${escapeHtml(item.academic_year_name)}</td></tr>`).join('')}
      </tbody></table>`
    : '<p class="empty">Sin asignaciones registradas.</p>'
  win.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
    <title>Ficha docente · ${escapeHtml(record.full_name)}</title>
    <style>
      * { box-sizing: border-box; }
      body { font-family: "Times New Roman", Georgia, serif; margin: 0; color: #111; font-size: 11pt; }
      .sheet { padding: 16mm 14mm; }
      header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #0B3D91; padding-bottom: 10px; }
      .institution strong { display: block; font-size: 13pt; }
      .institution span { font-size: 9.5pt; color: #444; }
      .code { text-align: right; font-size: 9.5pt; color: #444; line-height: 1.5; }
      h1 { font-size: 13pt; margin: 16px 0 4px; text-transform: uppercase; letter-spacing: .06em; text-align: center; }
      .subtitle { margin: 0 0 14px; text-align: center; font-size: 10.5pt; color: #333; }
      table { width: 100%; border-collapse: collapse; }
      .data th, .data td { border: 1px solid #9aa7b4; padding: 5px 7px; font-size: 9.5pt; text-align: left; }
      .data th { background: #E6F4FF; width: 34%; font-weight: 600; }
      .list { margin-top: 14px; }
      .list th, .list td { border: 1px solid #9aa7b4; padding: 6px 7px; font-size: 9pt; text-align: left; }
      .list thead th { background: #0B3D91; color: #fff; }
      .empty { margin-top: 14px; font-size: 10pt; color: #555; }
      h2 { font-size: 11pt; margin: 18px 0 6px; }
      .signatures { display: grid; grid-template-columns: repeat(2, 1fr); gap: 40px; margin-top: 46px; }
      .signatures div { border-top: 1px solid #333; padding-top: 6px; text-align: center; font-size: 9.5pt; }
      footer { margin-top: 22px; border-top: 1px solid #c8d1da; padding-top: 7px; font-size: 8.5pt; color: #555; }
      @page { margin: 12mm; size: A4 portrait; }
    </style></head><body>
    <div class="sheet">
      <header>
        <div class="institution"><strong>Ficha docente</strong><span>Datos institucionales del personal docente</span></div>
        <div class="code">Emitido: ${today}</div>
      </header>
      <h1>${escapeHtml(record.full_name)}</h1>
      <p class="subtitle">Usuario ${escapeHtml(record.username)}</p>
      <table class="data"><tbody>${rows}</tbody></table>
      <h2>Asignaciones</h2>
      ${assignments}
      <div class="signatures"><div>Docente</div><div>Dirección</div></div>
      <footer>Documento generado por TeacherApp · ${today}</footer>
    </div>
    </body></html>`)
  win.document.close()
  win.focus()
  win.print()
}

export function TeacherRecord({ teacher }: { teacher: Teacher }) {
  const [open, setOpen] = useState(false)
  const [record, setRecord] = useState<TeacherRecordData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    let active = true
    setLoading(true)
    setError('')
    api.get<TeacherRecordData>(`teachers/${teacher.id}/profile/`)
      .then(data => { if (active) setRecord(data) })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'No pudimos cargar la ficha.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [open, teacher.id])

  return <>
    <Button variant="outline" className="admin-action" aria-label={`Ver ficha de ${teacher.full_name}`} onClick={() => setOpen(true)}>
      <FileText aria-hidden="true" /><span className="admin-action-label">Ver ficha</span>
    </Button>
    {open && <FormDialog
      title={`Ficha docente · ${teacher.full_name}`}
      description="Dirección consulta esta ficha; los datos los edita el propio docente."
      onClose={() => setOpen(false)}
      onSubmit={event => { event.preventDefault(); if (record) printRecord(record) }}
      footer={<>
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cerrar</Button>
        <Button type="submit" disabled={loading || !record}><Printer aria-hidden="true" />Imprimir</Button>
      </>}
    >
      {loading && <p role="status">Cargando la ficha…</p>}
      {error && <Alert variant="danger" title="No se pudo cargar la ficha">{error}</Alert>}
      {record && <table className="grade-table">
        <caption className="sr-only">Datos del docente</caption>
        <tbody>
          {ROWS.map(row => {
            const raw = record[row.key]
            return <tr key={String(row.key)}>
              <th scope="row">{row.label}</th>
              <td>{raw == null || raw === '' ? '—' : String(raw)}</td>
            </tr>
          })}
        </tbody>
      </table>}
      {record && <>
        <h4>Asignaciones</h4>
        {record.assignments?.length
          ? <ul className="content-list">{record.assignments.map(item => (
            <li key={`${item.section_name}-${item.subject_name}`}>{item.subject_name} · {item.section_name} · {item.academic_year_name}</li>
          ))}</ul>
          : <p>Sin asignaciones registradas.</p>}
      </>}
    </FormDialog>}
  </>
}
