import { useState } from 'react'
import {
  BookOpen, GraduationCap, LayoutDashboard, ListTodo, LoaderCircle, LogOut,
  PanelLeftClose, PanelLeftOpen, ShieldAlert, ShieldCheck, Users,
  type LucideIcon,
} from 'lucide-react'
import { AdminHome } from '@/components/admin-home'
import { ContentPlanner } from '@/components/content-planner'
import { DashboardHome } from '@/components/dashboard-home'
import { KanbanBoard } from '@/components/kanban-board'
import { LoginPage } from '@/components/login-page'
import { TeacherHome } from '@/components/teacher-home'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'
import type { Role, SessionUser } from '@/types'

const ROLE_LABELS: Record<Role, string> = {
  director: 'Dirección',
  subdirector: 'Subdirección',
  secretary: 'Registro académico',
  teacher: 'Docente',
}

type View = 'dashboard' | 'groups' | 'admin' | 'contents' | 'tasks'

type NavItem = {
  view: View
  label: string
  short: string
  icon: LucideIcon
}

const SIDEBAR_KEY = 'teacherapp.sidebar.collapsed'

export default function App() {
  const { status } = useAuth()
  if (status === 'loading') return <Splash />
  if (status === 'anonymous') return <LoginPage />
  return <AuthenticatedApp />
}

function Splash() {
  return (
    <main className="splash" role="status">
      <span className="brand-symbol"><GraduationCap aria-hidden="true" size={28} /></span>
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

function Workspace({ user, onLogout }: { user: SessionUser; onLogout: () => Promise<void> }) {
  const isTeacher = user.roles.includes('teacher')
  const hasAdmin = Object.values(user.permissions).some(Boolean)
  const [view, setView] = useState<View>('dashboard')
  const [leaving, setLeaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [attendanceTarget, setAttendanceTarget] = useState<{
    assignment: number; date: string; shift: string
  } | null>(null)
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(SIDEBAR_KEY) === '1' } catch { return false }
  })

  const items: NavItem[] = [
    { view: 'dashboard', label: 'Inicio', short: 'Inicio', icon: LayoutDashboard },
    ...(isTeacher ? [
      { view: 'groups' as View, label: 'Mis grupos', short: 'Grupos', icon: Users },
      { view: 'contents' as View, label: 'Contenidos', short: 'Contenidos', icon: BookOpen },
      { view: 'tasks' as View, label: 'Tareas personales', short: 'Tareas', icon: ListTodo },
    ] : []),
    ...(hasAdmin ? [
      { view: 'admin' as View, label: 'Administración', short: 'Admin', icon: ShieldCheck },
    ] : []),
  ]

  function toggleCollapsed() {
    setCollapsed(value => {
      const next = !value
      try { localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0') } catch { /* almacenamiento no disponible */ }
      return next
    })
  }

  function canLeave() {
    return !['tasks', 'contents'].includes(view) || !dirty
      || window.confirm('Hay cambios sin guardar. ¿Quieres descartarlos?')
  }

  function navigate(next: View) {
    if (next === view) return
    if (!canLeave()) return
    setView(next)
    if (next !== 'groups') setAttendanceTarget(null)
  }

  function openAttendance(assignment: number, date: string, shift: string) {
    if (!canLeave()) return
    setAttendanceTarget({ assignment, date, shift })
    setView('groups')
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
            <span className="brand-symbol"><GraduationCap aria-hidden="true" size={24} /></span>
            <div className="sidebar-brand-text">
              <span className="brand-name">TeacherApp</span>
              <span className="brand-caption">Espacio institucional</span>
            </div>
          </div>
          <nav className="sidebar-nav" aria-label="Módulos">
            {items.map(item => {
              const Icon = item.icon
              return <button
                key={item.view}
                type="button"
                className={`sidebar-item${view === item.view ? ' is-active' : ''}`}
                aria-current={view === item.view ? 'page' : undefined}
                title={item.label}
                onClick={() => navigate(item.view)}
              >
                <Icon aria-hidden="true" size={20} />
                <span className="sidebar-label">{item.label}</span>
              </button>
            })}
          </nav>
          <div className="sidebar-footer">
            <div className="sidebar-user">
              <strong>{user.full_name}</strong>
              <span>{user.roles.map(role => ROLE_LABELS[role]).join(' · ')}</span>
            </div>
            <Button variant="outline" className="sidebar-logout" onClick={handleLogout} disabled={leaving} aria-label="Cerrar sesión">
              <LogOut aria-hidden="true" /><span className="sidebar-label">{leaving ? 'Saliendo…' : 'Cerrar sesión'}</span>
            </Button>
            <button
              type="button"
              className="sidebar-toggle"
              onClick={toggleCollapsed}
              aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
              aria-expanded={!collapsed}
            >
              {collapsed ? <PanelLeftOpen aria-hidden="true" size={20} /> : <PanelLeftClose aria-hidden="true" size={20} />}
              <span className="sidebar-label">{collapsed ? 'Expandir' : 'Contraer'}</span>
            </button>
          </div>
        </aside>

        <div className="app-frame">
          <header className="app-topbar">
            <div className="brand">
              <span className="brand-symbol"><GraduationCap aria-hidden="true" size={22} /></span>
              <div>
                <span className="brand-name">TeacherApp</span>
                <span className="brand-caption">{user.full_name}</span>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout} disabled={leaving} aria-label="Cerrar sesión">
              <LogOut aria-hidden="true" />
            </Button>
          </header>

          <main id="contenido" className="app-main" tabIndex={-1}>
            {view === 'dashboard' ? (
              <DashboardHome onOpenAttendance={openAttendance} onNavigate={navigate} />
            ) : view === 'contents' ? (
              <ContentPlanner key={user.id} userId={user.id} onDirtyChange={setDirty} />
            ) : view === 'tasks' ? (
              <KanbanBoard key={user.id} onDirtyChange={setDirty} />
            ) : view === 'groups' ? (
              <TeacherHome
                userId={user.id}
                initialAssignmentId={attendanceTarget?.assignment}
                initialDate={attendanceTarget?.date}
                initialShift={attendanceTarget?.shift}
              />
            ) : (
              <AdminHome permissions={user.permissions} />
            )}
          </main>

          <footer className="site-footer">
            <span>TeacherApp <span aria-hidden="true">/</span> Gestión docente</span>
            <span>Bachillerato · El Salvador</span>
          </footer>
        </div>
      </div>

      <nav className="app-bottom-nav" aria-label="Módulos móvil">
        {items.slice(0, 5).map(item => {
          const Icon = item.icon
          return <button
            key={item.view}
            type="button"
            className={`bottom-nav-item${view === item.view ? ' is-active' : ''}`}
            aria-current={view === item.view ? 'page' : undefined}
            onClick={() => navigate(item.view)}
          >
            <Icon aria-hidden="true" size={22} />
            <span>{item.short}</span>
          </button>
        })}
      </nav>
    </>
  )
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
