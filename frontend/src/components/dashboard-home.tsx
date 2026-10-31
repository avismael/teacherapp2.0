import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BookOpen, ClipboardCheck, GraduationCap, LoaderCircle,
  RefreshCw, ShieldCheck, Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import type { DashboardResponse, DashboardSectionAttendance } from '@/types'

const SHIFTS = [
  { value: 'morning', label: 'Mañana' },
  { value: 'afternoon', label: 'Tarde' },
]

function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function currentShift() {
  return new Date().getHours() < 12 ? 'morning' : 'afternoon'
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('es-SV', { dateStyle: 'long' }).format(date)
}

function describe(cause: unknown) {
  return cause instanceof Error ? cause.message : 'No pudimos cargar el resumen. Reintenta.'
}

function attendanceBadge(row: DashboardSectionAttendance) {
  if (!row.total) return { label: 'Sin estudiantes', variant: 'default' as const }
  if (!row.registered) return { label: 'Sin registrar', variant: 'default' as const }
  if (row.counts.pending === 0) return { label: 'Completa', variant: 'success' as const }
  return { label: 'Incompleta', variant: 'development' as const }
}

function Counts({ row }: { row: DashboardSectionAttendance }) {
  return <span className="dashboard-counts">
    Presentes {row.counts.present} · Ausentes {row.counts.absent} · Permisos {row.counts.permission}
    {' '}· Escapes {row.counts.escape} · Pendientes {row.counts.pending}
  </span>
}

function Progress({ completed, total }: { completed: number; total: number }) {
  const percent = total ? Math.round((completed / total) * 100) : 0
  return <div className="dashboard-progress" role="img" aria-label={`${completed} de ${total} contenidos finalizados`}>
    <span style={{ width: `${percent}%` }} />
  </div>
}

export function DashboardHome({ onOpenAttendance, onNavigate }: {
  onOpenAttendance: (assignment: number, date: string, shift: string) => void
  onNavigate: (view: 'groups' | 'contents' | 'admin') => void
}) {
  const [date, setDate] = useState(todayIso)
  const [shift, setShift] = useState(currentShift)
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const requestId = useRef(0)

  useEffect(() => {
    let active = true
    const current = ++requestId.current
    setLoading(true)
    api.get<DashboardResponse>(`dashboard/?date=${date}&shift=${shift}`).then(response => {
      if (!active || current !== requestId.current) return
      setData(response); setError('')
    }).catch(cause => {
      if (active) setError(describe(cause))
    }).finally(() => {
      if (active && current === requestId.current) setLoading(false)
    })
    return () => { active = false }
  }, [date, shift, attempt])

  const teacher = data?.teacher
  const coordination = data?.coordination
  const withStudents = teacher?.attendance.filter(row => row.total > 0) ?? []
  const registered = withStudents.filter(row => row.registered).length

  return (
    <section className="content-section dashboard" aria-labelledby="dashboard-heading">
      <div className="section-intro">
        <div>
          <p className="section-kicker">Inicio</p>
          <h2 id="dashboard-heading">Resumen del día</h2>
        </div>
        <p>{data ? `${formatDate(data.date)} · Turno ${data.shift_label}` : 'Asistencia, contenidos y notas.'}</p>
      </div>

      <div className="dashboard-toolbar">
        <div className="field">
          <label htmlFor="dashboard-date">Fecha</label>
          <input id="dashboard-date" type="date" value={date} max={todayIso()} onChange={event => setDate(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="dashboard-shift">Turno</label>
          <select id="dashboard-shift" value={shift} onChange={event => setShift(event.target.value)}>
            {SHIFTS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
      </div>

      {loading && <div className="loading-panel" role="status"><LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={22} /><p>Cargando el resumen…</p></div>}
      {error && <div className="empty-panel" role="alert">
        <h3>No pudimos cargar el resumen</h3><p>{error}</p>
        <Button variant="outline" onClick={() => setAttempt(value => value + 1)}><RefreshCw aria-hidden="true" />Reintentar</Button>
      </div>}

      {!loading && !error && !teacher && !coordination && <div className="empty-panel">
        <ShieldCheck aria-hidden="true" size={28} />
        <h3>Sin información para tu rol</h3>
        <p>Pide a coordinación que revise los permisos de tu cuenta.</p>
      </div>}

      {teacher && <>
        <h3 className="dashboard-section-title">Tu trabajo de hoy</h3>
        <div className="dashboard-grid">
          <article className="dashboard-card" aria-labelledby="dash-attendance">
            <header className="dashboard-card-head">
              <span className="dashboard-icon"><ClipboardCheck aria-hidden="true" /></span>
              <div><h4 id="dash-attendance">Asistencia de hoy</h4><p>{registered} de {withStudents.length} secciones registradas</p></div>
            </header>
            {!teacher.attendance.length && <p className="dashboard-empty">No tienes secciones asignadas.</p>}
            <ul className="dashboard-rows">
              {teacher.attendance.map(row => {
                const badge = attendanceBadge(row)
                return <li key={row.section} className="dashboard-row">
                  <div className="dashboard-row-main">
                    <strong>{row.section_name}</strong>
                    <small>{row.subjects?.join(' · ')}</small>
                    <Counts row={row} />
                  </div>
                  <div className="dashboard-row-side">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <Button variant="outline" disabled={!row.assignment || row.total === 0} onClick={() => row.assignment && onOpenAttendance(row.assignment, date, shift)}>
                      {row.registered ? 'Revisar' : 'Tomar asistencia'}
                    </Button>
                  </div>
                </li>
              })}
            </ul>
          </article>

          <article className="dashboard-card" aria-labelledby="dash-contents">
            <header className="dashboard-card-head">
              <span className="dashboard-icon"><BookOpen aria-hidden="true" /></span>
              <div><h4 id="dash-contents">Contenidos en desarrollo</h4><p>Avance por sección</p></div>
            </header>
            {!teacher.contents.length && <p className="dashboard-empty">Aún no hay programas con contenidos. <Button variant="ghost" onClick={() => onNavigate('contents')}>Preparar contenidos</Button></p>}
            <ul className="dashboard-rows">
              {teacher.contents.map(plan => <li key={plan.plan} className="dashboard-block">
                <strong>{plan.subject_name} · {plan.grade} · {plan.academic_year_name}</strong>
                {plan.sections.map(section => <div key={section.assignment} className="dashboard-progress-row">
                  <span>{section.section_name}</span>
                  <Progress completed={section.completed} total={section.total} />
                  <small>{section.completed}/{section.total}</small>
                  {section.in_progress.length > 0 && <span className="dashboard-chip">{section.in_progress[0]}{section.in_progress.length > 1 ? ` +${section.in_progress.length - 1}` : ''}</span>}
                </div>)}
              </li>)}
            </ul>
            {teacher.contents.length > 0 && <Button variant="ghost" onClick={() => onNavigate('contents')}>Abrir contenidos <ArrowRight aria-hidden="true" /></Button>}
          </article>

          <article className="dashboard-card" aria-labelledby="dash-grading">
            <header className="dashboard-card-head">
              <span className="dashboard-icon"><GraduationCap aria-hidden="true" /></span>
              <div><h4 id="dash-grading">Notas pendientes</h4><p>Períodos abiertos</p></div>
            </header>
            {!teacher.grading.length && <p className="dashboard-empty">No hay períodos abiertos con notas pendientes.</p>}
            <ul className="dashboard-rows">
              {teacher.grading.map(item => <li key={item.period} className="dashboard-row">
                <div className="dashboard-row-main">
                  <strong>{item.section_name}</strong>
                  <small>{item.subject_name} · {item.period_name}</small>
                  <Progress completed={item.captured} total={item.total} />
                </div>
                <div className="dashboard-row-side">
                  <Badge variant={item.captured === item.total ? 'success' : 'development'}>{item.captured}/{item.total}</Badge>
                </div>
              </li>)}
            </ul>
            {teacher.grading.length > 0 && <Button variant="ghost" onClick={() => onNavigate('groups')}>Ir a mis grupos <ArrowRight aria-hidden="true" /></Button>}
          </article>
        </div>
      </>}

      {coordination && <>
        <h3 className="dashboard-section-title">Panorama del centro</h3>
        <div className="dashboard-totals">
          {[
            { label: 'Estudiantes activos', value: coordination.totals.students, icon: Users },
            { label: 'Secciones', value: coordination.totals.sections, icon: BookOpen },
            { label: 'Docentes', value: coordination.totals.teachers, icon: GraduationCap },
            { label: 'Asignaciones', value: coordination.totals.assignments, icon: ClipboardCheck },
          ].map(item => <div key={item.label} className="dashboard-total">
            <item.icon aria-hidden="true" size={18} />
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>)}
        </div>

        {coordination.alerts.length > 0 && <div className="dashboard-alert" role="status">
          <AlertTriangle aria-hidden="true" size={18} />
          <span>{coordination.alerts.length} {coordination.alerts.length === 1 ? 'sección sin asistencia registrada' : 'secciones sin asistencia registrada'} para este turno: {coordination.alerts.map(alert => alert.section_name).join(', ')}</span>
        </div>}

        <div className="dashboard-grid">
          <article className="dashboard-card" aria-labelledby="dash-center-attendance">
            <header className="dashboard-card-head">
              <span className="dashboard-icon"><ClipboardCheck aria-hidden="true" /></span>
              <div><h4 id="dash-center-attendance">Asistencia por sección</h4><p>{coordination.attendance.filter(row => row.registered).length} de {coordination.attendance.length} registradas</p></div>
            </header>
            {!coordination.attendance.length && <p className="dashboard-empty">No hay secciones con estudiantes activos.</p>}
            <ul className="dashboard-rows">
              {coordination.attendance.map(row => {
                const badge = attendanceBadge(row)
                return <li key={row.section} className="dashboard-row">
                  <div className="dashboard-row-main"><strong>{row.section_name}</strong><Counts row={row} /></div>
                  <div className="dashboard-row-side"><Badge variant={badge.variant}>{badge.label}</Badge></div>
                </li>
              })}
            </ul>
          </article>

          <article className="dashboard-card" aria-labelledby="dash-periods">
            <header className="dashboard-card-head">
              <span className="dashboard-icon"><GraduationCap aria-hidden="true" /></span>
              <div><h4 id="dash-periods">Períodos y notas</h4><p>{coordination.periods.pending_grades} notas pendientes</p></div>
            </header>
            <ul className="dashboard-rows">
              <li className="dashboard-row"><div className="dashboard-row-main"><strong>{coordination.periods.open}</strong><small>Períodos abiertos</small></div></li>
              <li className="dashboard-row"><div className="dashboard-row-main"><strong>{coordination.periods.closed}</strong><small>Períodos cerrados</small></div></li>
            </ul>
            {coordination.periods.open_periods.length > 0 && <ul className="dashboard-rows">
              {coordination.periods.open_periods.slice(0, 6).map(item => <li key={item.period} className="dashboard-row">
                <div className="dashboard-row-main"><strong>{item.section_name}</strong><small>{item.subject_name} · {item.period_name}</small></div>
                <div className="dashboard-row-side"><Badge variant={item.missing ? 'development' : 'success'}>{item.captured}/{item.total}</Badge></div>
              </li>)}
            </ul>}
            <Button variant="ghost" onClick={() => onNavigate('admin')}>Abrir administración <ArrowRight aria-hidden="true" /></Button>
          </article>
        </div>
      </>}
    </section>
  )
}
