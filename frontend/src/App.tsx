import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  BookOpen, CalendarDays, CalendarRange, ChevronDown, ChevronRight, ClipboardCheck, ClipboardList,
  FileText, History, Layers, LayoutDashboard, ListTodo, LoaderCircle, LogOut, Menu as MenuIcon,
  NotebookPen, PanelLeftClose, PanelLeftOpen, Settings, ShieldAlert, UserPlus, UserRound, Users, X,
  type LucideIcon,
} from 'lucide-react'
import { ContentPlanner } from '@/components/content-planner'
import { DashboardHome } from '@/components/dashboard-home'
import { KanbanBoard } from '@/components/kanban-board'
import { LoginPage } from '@/components/login-page'
import { TeacherHome } from '@/components/teacher-home'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'
import type { Role, SessionUser } from '@/types'

function initialsOf(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase() ?? '').join('') || 'TA'
}

const ROLE_LABELS: Record<Role, string> = {
  director: 'Dirección',
  subdirector: 'Subdirección',
  secretary: 'Registro académico',
  teacher: 'Docente',
}

type View =
  | 'dashboard'
  | 'groups'
  | 'teacher-attendance'
  | 'teacher-grades'
  | 'teacher-reports'
  | 'contents'
  | 'journal'
  | 'anecdotal'
  | 'conduct'
  | 'tasks'
  | 'teacher-profile'
  | 'admin-years'
  | 'admin-calendar'
  | 'admin-sections'
  | 'admin-subjects'
  | 'admin-students'
  | 'admin-enrollments'
  | 'admin-assignments'
  | 'admin-teachers'
  | 'admin-audit'
  | 'admin-report-templates'
  | 'admin-reports'

type NavGroup = 'teaching' | 'followup' | 'admin'

type NavItem = {
  view: View
  label: string
  short: string
  icon: LucideIcon
  group?: NavGroup
}

const SIDEBAR_KEY = 'teacherapp.sidebar.collapsed'
const TeacherProfilePage = lazy(() => import('@/components/teacher-profile-page').then(module => ({ default: module.TeacherProfilePage })))
const JournalPage = lazy(() => import('@/components/journal-page').then(module => ({ default: module.JournalPage })))
const ConductPage = lazy(() => import('@/components/conduct-page').then(module => ({ default: module.ConductPage })))
const ReportCenter = lazy(() => import('@/components/reports/report-center').then(module => ({ default: module.ReportCenter })))
const OfficeReportCenter = lazy(() => import('@/components/reports/office-report-center').then(module => ({ default: module.OfficeReportCenter })))
const ReportSettingsPage = lazy(() => import('@/components/reports/report-settings-page').then(module => ({ default: module.ReportSettingsPage })))
const adminPages = () => import('@/components/admin/pages')
const AcademicYearsPage = lazy(() => adminPages().then(module => ({ default: module.AcademicYearsPage })))
const AcademicPeriodsPage = lazy(() => adminPages().then(module => ({ default: module.AcademicPeriodsPage })))
const SectionsPage = lazy(() => adminPages().then(module => ({ default: module.SectionsPage })))
const SubjectsPage = lazy(() => adminPages().then(module => ({ default: module.SubjectsPage })))
const StudentsPage = lazy(() => adminPages().then(module => ({ default: module.StudentsPage })))
const AssignmentsPage = lazy(() => adminPages().then(module => ({ default: module.AssignmentsPage })))
const TeachersPage = lazy(() => adminPages().then(module => ({ default: module.TeachersPage })))
const AuditPage = lazy(() => adminPages().then(module => ({ default: module.AuditPage })))
const EnrollmentsPage = lazy(() => import('@/components/admin/enrollment-panel').then(module => ({ default: module.EnrollmentsPage })))

export default function App() {
  const { status } = useAuth()
  if (status === 'loading') return <Splash />
  if (status === 'anonymous') return <LoginPage />
  return <AuthenticatedApp />
}

function Splash() {
  return (
    <main className="splash" role="status">
      <img className="brand-symbol brand-symbol-image" src="/brand/brand/symbol.svg" alt="" width={32} height={32} />
      <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={22} />
      <p>Comprobando tu sesión…</p>
    </main>
  )
}

function AuthenticatedApp() {
  const { user, logout } = useAuth()
  if (!user) return null
  return <Workspace user={user} onLogout={logout} />
}

/** La vista actual vive en el hash: #/notas, #/diario… Inicio es #/. */
function viewFromHash(hash: string): string {
  return hash.replace(/^#\/?/, '').trim() || 'dashboard'
}

function hashForView(view: string): string {
  return view === 'dashboard' ? '#/' : `#/${view}`
}

function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function currentShift() {
  return new Date().getHours() < 12 ? 'morning' : 'afternoon'
}

function Workspace({ user, onLogout }: { user: SessionUser; onLogout: () => Promise<void> }) {
  const isTeacher = user.roles.includes('teacher')
  const isCoordination = user.roles.some(role => role === 'director' || role === 'subdirector')
  const isRegistrar = user.roles.includes('secretary')
  const isDirector = user.roles.includes('director')
  const [view, setView] = useState<View>('dashboard')
  const [leaving, setLeaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [attendanceTarget, setAttendanceTarget] = useState<{
    assignment: number; date: string; shift: string
  } | null>(null)
  const [gradesTarget, setGradesTarget] = useState<{
    assignment: number; period: number
  } | null>(null)
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(SIDEBAR_KEY) === '1' } catch { return false }
  })
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuDialog = useRef<HTMLDialogElement>(null)

  const teachingItems: NavItem[] = isTeacher ? [
    { view: 'groups', label: 'Mis grupos', short: 'Grupos', icon: Users, group: 'teaching' },
    { view: 'teacher-attendance', label: 'Asistencia', short: 'Asistencia', icon: ClipboardCheck, group: 'teaching' },
    { view: 'teacher-grades', label: 'Notas', short: 'Notas', icon: NotebookPen, group: 'teaching' },
    { view: 'teacher-reports', label: 'Reportes', short: 'Reportes', icon: FileText, group: 'teaching' },
    { view: 'contents', label: 'Contenidos', short: 'Contenidos', icon: BookOpen, group: 'teaching' },
  ] : []
  const followUpItems: NavItem[] = isTeacher ? [
    { view: 'journal', label: 'Diario reflexivo', short: 'Diario', icon: NotebookPen, group: 'followup' },
    { view: 'anecdotal', label: 'Anecdótico', short: 'Anec.', icon: FileText, group: 'followup' },
    { view: 'conduct', label: 'Convivencia', short: 'Convive.', icon: ClipboardList, group: 'followup' },
    { view: 'tasks', label: 'Tareas personales', short: 'Tareas', icon: ListTodo, group: 'followup' },
  ] : []

  const allAdminItems: NavItem[] = [
    { view: 'admin-years', label: 'Años lectivos', short: 'Años', icon: CalendarDays, group: 'admin' },
    { view: 'admin-calendar', label: 'Calendario de períodos', short: 'Calendario', icon: CalendarRange, group: 'admin' },
    { view: 'admin-sections', label: 'Secciones', short: 'Secciones', icon: Layers, group: 'admin' },
    { view: 'admin-subjects', label: 'Materias', short: 'Materias', icon: BookOpen, group: 'admin' },
    { view: 'admin-students', label: 'Estudiantes', short: 'Estudiantes', icon: UserRound, group: 'admin' },
    { view: 'admin-enrollments', label: 'Matrículas', short: 'Matrículas', icon: UserPlus, group: 'admin' },
    { view: 'admin-assignments', label: 'Asignaciones', short: 'Asignaciones', icon: ClipboardList, group: 'admin' },
    { view: 'admin-teachers', label: 'Docentes', short: 'Docentes', icon: Users, group: 'admin' },
    { view: 'admin-audit', label: 'Auditoría de eliminaciones', short: 'Auditoría', icon: History, group: 'admin' },
    { view: 'admin-reports', label: 'Reportes institucionales', short: 'Reportes', icon: FileText, group: 'admin' },
    { view: 'admin-report-templates', label: 'Configuración institucional', short: 'Configuración', icon: Settings, group: 'admin' },
    ...(isCoordination && !isTeacher ? [{ view: 'conduct' as View, label: 'Convivencia', short: 'Convive.', icon: ClipboardList, group: 'admin' as NavGroup }] : []),
  ]
  const adminItems = isCoordination
    ? (isDirector ? allAdminItems : allAdminItems.filter(item => item.view !== 'admin-report-templates'))
    : isRegistrar
      ? allAdminItems.filter(item => ['admin-students', 'admin-enrollments', 'admin-reports'].includes(item.view))
      : []
  const hasAdmin = adminItems.length > 0
  const allItems: NavItem[] = [
    { view: 'dashboard', label: 'Inicio', short: 'Inicio', icon: LayoutDashboard },
    ...teachingItems,
    ...followUpItems,
    ...adminItems,
  ]
  const find = (candidate: View) => allItems.find(item => item.view === candidate)
  const dashboardItem = find('dashboard') as NavItem

  useEffect(() => {
    if (!menuOpen) return
    const dialog = menuDialog.current
    if (!dialog) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    return () => {
      if (dialog.open && typeof dialog.close === 'function') dialog.close()
      menuButton.current?.focus()
    }
  }, [menuOpen])

  function toggleCollapsed() {
    setCollapsed(value => {
      const next = !value
      try { localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0') } catch { /* almacenamiento no disponible */ }
      return next
    })
  }

  const allowedViews = allItems.map(item => item.view).join('|')
  useEffect(() => {
    const apply = () => {
      const candidate = viewFromHash(window.location.hash)
      const allowed = allowedViews.split('|')
      if (allowed.includes(candidate)) {
        setView(candidate as View)
        return
      }
      // Un enlace que el rol no puede abrir vuelve a Inicio sin mostrar error.
      if (window.location.hash) window.history.replaceState(null, '', hashForView('dashboard'))
      setView('dashboard')
    }
    apply()
    window.addEventListener('hashchange', apply)
    window.addEventListener('popstate', apply)
    return () => {
      window.removeEventListener('hashchange', apply)
      window.removeEventListener('popstate', apply)
    }
  }, [allowedViews])

  function canLeave() {
    return !['tasks', 'contents', 'journal', 'anecdotal', 'conduct'].includes(view) || !dirty
      || window.confirm('Hay cambios sin guardar. ¿Quieres descartarlos?')
  }

  function navigate(next: View) {
    setMenuOpen(false)
    if (next === view) return
    if (!canLeave()) return
    if (window.location.hash !== hashForView(next)) window.history.pushState(null, '', hashForView(next))
    setView(next)
    if (next !== 'groups') setAttendanceTarget(null)
    if (next !== 'teacher-grades') setGradesTarget(null)
  }

  function navButton(item: NavItem) {
    const Icon = item.icon
    return <button
      key={item.view}
      type="button"
      className={`sidebar-item${view === item.view ? ' is-active' : ''}`}
      aria-current={view === item.view ? 'page' : undefined}
      aria-label={item.label}
      title={item.label}
      onClick={() => navigate(item.view)}
    >
      <Icon aria-hidden="true" size={20} />
      <span className="sidebar-label">{item.label}</span>
    </button>
  }

  function openAttendance(assignment: number, date: string, shift: string) {
    if (!canLeave()) return
    setAttendanceTarget({ assignment, date, shift })
    if (window.location.hash !== hashForView('teacher-attendance')) window.history.pushState(null, '', hashForView('teacher-attendance'))
    setView('teacher-attendance')
  }

  function openGrades(assignment: number, period: number) {
    if (!canLeave()) return
    setGradesTarget({ assignment, period })
    if (window.location.hash !== hashForView('teacher-grades')) window.history.pushState(null, '', hashForView('teacher-grades'))
    setView('teacher-grades')
  }

  function drawerItem(item: NavItem) {
    const Icon = item.icon
    return <button
      key={item.view}
      type="button"
      className={`mobile-drawer-item${view === item.view ? ' is-active' : ''}`}
      aria-current={view === item.view ? 'page' : undefined}
      onClick={() => navigate(item.view)}
    >
      <Icon aria-hidden="true" size={20} />
      <span>{item.label}</span>
    </button>
  }

  async function handleLogout() {
    if (!canLeave()) return
    setLeaving(true)
    try {
      await onLogout()
    } finally {
      setLeaving(false)
    }
  }

  if (!isTeacher && !hasAdmin) {
    return <NoAccess onLogout={handleLogout} leaving={leaving} />
  }

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <div className={`app-shell${collapsed ? ' is-collapsed' : ''}`}>
        <aside className="app-sidebar" aria-label="Panel de módulos">
          <div className="sidebar-brand">
            <img className="brand-logo" src="/brand/brand/logo-horizontal-light.svg" alt="TeacherApp" height={30} />
            <button
              type="button"
              className="sidebar-collapse"
              onClick={toggleCollapsed}
              aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
              aria-expanded={!collapsed}
            >
              {collapsed ? <PanelLeftOpen aria-hidden="true" size={18} /> : <PanelLeftClose aria-hidden="true" size={18} />}
            </button>
          </div>
          <nav className="sidebar-nav" aria-label="Módulos">
            {navButton(find('dashboard') as NavItem)}
            {teachingItems.length > 0 && <div className="sidebar-section">
              <p className="sidebar-section-title">Docencia</p>
              {teachingItems.map(navButton)}
            </div>}
            {followUpItems.length > 0 && <div className="sidebar-section">
              <p className="sidebar-section-title">Seguimiento</p>
              {followUpItems.map(navButton)}
            </div>}
            {adminItems.length > 0 && <div className="sidebar-section">
              <p className="sidebar-section-title">Administración académica</p>
              {adminItems.map(navButton)}
            </div>}
          </nav>
          <div className="sidebar-footer">
            <details className="sidebar-account">
              <summary className="sidebar-profile">
                <span className="sidebar-avatar" aria-hidden="true">{initialsOf(user.full_name)}</span>
                <span className="sidebar-profile-text sidebar-label">
                  <strong>{user.full_name}</strong>
                  <span>{user.roles.map(role => ROLE_LABELS[role]).join(' · ')}</span>
                </span>
                <ChevronDown aria-hidden="true" size={18} className="sidebar-profile-chevron" />
              </summary>
              <div className="sidebar-account-menu">
                {isTeacher && <button type="button" className="sidebar-account-item" onClick={() => navigate('teacher-profile')}>
                  <UserRound aria-hidden="true" size={18} /><span>Mi perfil</span>
                </button>}
                <button type="button" className="sidebar-account-item" onClick={() => void handleLogout()} disabled={leaving}>
                  <LogOut aria-hidden="true" size={18} /><span>{leaving ? 'Saliendo…' : 'Cerrar sesión'}</span>
                </button>
              </div>
            </details>
          </div>
        </aside>

        <div className="app-frame">
          <header className="app-topbar">
            <div className="brand">
              <img className="brand-symbol brand-symbol-image" src="/brand/brand/symbol.svg" alt="" width={26} height={26} />
              <div>
                <span className="brand-name">TeacherApp</span>
                <span className="brand-caption">{user.full_name}</span>
              </div>
            </div>
            <Button
              ref={menuButton}
              variant="outline"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menú"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
            >
              <MenuIcon aria-hidden="true" /><span>Menú</span>
            </Button>
          </header>

          <main id="contenido" className="app-main" tabIndex={-1}>
            <Suspense fallback={<ViewLoading />}>
            {view === 'dashboard' ? (
              <DashboardHome
                onOpenAttendance={openAttendance}
                onOpenGrades={openGrades}
                onNavigate={navigate}
                userName={user.full_name}
                isTeacher={isTeacher}
                hasCoordination={isCoordination || isRegistrar}
              />
            ) : view === 'contents' ? (
              <ContentPlanner key={user.id} userId={user.id} onDirtyChange={setDirty} />
            ) : view === 'tasks' ? (
              <KanbanBoard key={user.id} onDirtyChange={setDirty} />
            ) : view === 'teacher-profile' && isTeacher ? (
              <TeacherProfilePage key={user.id} userId={user.id} onDirtyChange={setDirty} />
            ) : view === 'journal' && isTeacher ? (
              <JournalPage key={user.id} userId={user.id} mode="reflection" onDirtyChange={setDirty} />
            ) : view === 'anecdotal' && isTeacher ? (
              <JournalPage key={user.id} userId={user.id} mode="anecdotal" onDirtyChange={setDirty} />
            ) : view === 'conduct' && (isTeacher || isCoordination) ? (
              <ConductPage key={user.id} userId={user.id} canManageAll={isCoordination} onDirtyChange={setDirty} />
            ) : view === 'groups' ? (
              <TeacherHome
                key={view}
                userId={user.id}
                mode="groups"
                onOpenAttendance={assignment => openAttendance(assignment, todayIso(), currentShift())}
              />
            ) : view === 'teacher-attendance' ? (
              <TeacherHome
                key={view}
                userId={user.id}
                mode="attendance"
                initialAssignmentId={attendanceTarget?.assignment}
                initialDate={attendanceTarget?.date}
                initialShift={attendanceTarget?.shift}
              />
            ) : view === 'teacher-grades' ? (
              <TeacherHome
                key={view}
                userId={user.id}
                mode="grades"
                initialAssignmentId={gradesTarget?.assignment}
                initialPeriodId={gradesTarget?.period}
              />
            ) : view === 'teacher-reports' ? (
              <ReportCenter userId={user.id} />
            ) : view === 'admin-years' ? (
              <AcademicYearsPage permissions={user.permissions} />
            ) : view === 'admin-calendar' ? (
              <AcademicPeriodsPage permissions={user.permissions} />
            ) : view === 'admin-sections' ? (
              <SectionsPage permissions={user.permissions} canManageOrder={isDirector} />
            ) : view === 'admin-subjects' ? (
              <SubjectsPage permissions={user.permissions} />
            ) : view === 'admin-students' ? (
              <StudentsPage permissions={user.permissions} />
            ) : view === 'admin-enrollments' ? (
              <EnrollmentsPage permissions={user.permissions} />
            ) : view === 'admin-assignments' ? (
              <AssignmentsPage permissions={user.permissions} />
            ) : view === 'admin-teachers' ? (
              <TeachersPage permissions={user.permissions} />
            ) : view === 'admin-report-templates' ? (
              <ReportSettingsPage />
            ) : view === 'admin-reports' ? (
              <OfficeReportCenter />
            ) : (
              <AuditPage />
            )}
            </Suspense>
          </main>

          <footer className="site-footer">
            <span>TeacherApp <span aria-hidden="true">/</span> Gestión docente</span>
            <span>Bachillerato · El Salvador</span>
          </footer>
        </div>
      </div>

      {menuOpen && <dialog
        ref={menuDialog}
        className="mobile-drawer"
        aria-labelledby="mobile-drawer-title"
        onCancel={event => { event.preventDefault(); setMenuOpen(false) }}
        onClose={() => setMenuOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) setMenuOpen(false) }}
      >
        <div className="mobile-drawer-inner">
          <header className="mobile-drawer-head">
            <div>
              <p className="section-kicker">TeacherApp 2.0</p>
              <h2 id="mobile-drawer-title">Módulos</h2>
            </div>
            <Button variant="ghost" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú"><X aria-hidden="true" /></Button>
          </header>
          <nav className="mobile-drawer-nav" aria-label="Módulos móvil">
            {drawerItem(dashboardItem)}
            {teachingItems.length > 0 && <section className="mobile-drawer-section">
              <h3>Docencia</h3>
              {teachingItems.map(drawerItem)}
            </section>}
            {followUpItems.length > 0 && <section className="mobile-drawer-section">
              <h3>Seguimiento</h3>
              {followUpItems.map(drawerItem)}
            </section>}
            {adminItems.length > 0 && <section className="mobile-drawer-section">
              <h3>Administración académica</h3>
              {adminItems.map(drawerItem)}
            </section>}
          </nav>
          <footer className="mobile-drawer-footer">
            {isTeacher
              ? <button type="button" className="sidebar-profile mobile-drawer-profile" aria-label="Mi perfil" onClick={() => navigate('teacher-profile')}>
                  <span className="sidebar-avatar" aria-hidden="true">{initialsOf(user.full_name)}</span>
                  <span className="sidebar-profile-text">
                    <strong>{user.full_name}</strong>
                    <span>{user.roles.map(role => ROLE_LABELS[role]).join(' · ')}</span>
                  </span>
                  <ChevronRight aria-hidden="true" size={18} />
                </button>
              : <div className="sidebar-profile mobile-drawer-profile">
                  <span className="sidebar-avatar" aria-hidden="true">{initialsOf(user.full_name)}</span>
                  <span className="sidebar-profile-text">
                    <strong>{user.full_name}</strong>
                    <span>{user.roles.map(role => ROLE_LABELS[role]).join(' · ')}</span>
                  </span>
                </div>}
            <Button variant="outline" onClick={handleLogout} disabled={leaving} aria-label="Cerrar sesión">
              <LogOut aria-hidden="true" /><span>{leaving ? 'Saliendo…' : 'Cerrar sesión'}</span>
            </Button>
          </footer>
        </div>
      </dialog>}
    </>
  )
}

function ViewLoading() {
  return <div className="loading-panel" role="status">
    <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={24} />
    <p>Cargando vista…</p>
  </div>
}

function NoAccess({ onLogout, leaving }: { onLogout: () => void; leaving: boolean }) {
  return (
    <section className="content-section" aria-labelledby="no-access-heading">
      <div className="empty-panel">
        <ShieldAlert aria-hidden="true" size={30} />
        <h2 id="no-access-heading">Tu cuenta no tiene un rol académico</h2>
        <p>Solicita a coordinación que asigne tu rol. Por seguridad, no puedes crear permisos por tu cuenta.</p>
        <Button variant="outline" onClick={onLogout} disabled={leaving}>
          <LogOut aria-hidden="true" />{leaving ? 'Saliendo…' : 'Cerrar sesión'}
        </Button>
      </div>
    </section>
  )
}
