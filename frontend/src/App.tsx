import { useState } from 'react'
import { GraduationCap, LoaderCircle, LogOut, ShieldAlert } from 'lucide-react'
import { AdminHome } from '@/components/admin-home'
import { LoginPage } from '@/components/login-page'
import { TeacherHome } from '@/components/teacher-home'
import { KanbanBoard } from '@/components/kanban-board'
import { ContentPlanner } from '@/components/content-planner'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'
import type { Role, SessionUser } from '@/types'

const ROLE_LABELS: Record<Role, string> = {
  director: 'Dirección',
  subdirector: 'Subdirección',
  secretary: 'Secretaría',
  teacher: 'Docente',
}

type View = 'groups' | 'admin' | 'tasks' | 'contents'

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
  const [view, setView] = useState<View>(isTeacher ? 'groups' : 'admin')
  const [leaving, setLeaving] = useState(false)
  const [kanbanDirty, setKanbanDirty] = useState(false)

  function canLeave() {
    return !['tasks', 'contents'].includes(view) || !kanbanDirty || window.confirm('Hay cambios sin guardar. ¿Quieres descartarlos?')
  }

  function navigate(next: View) {
    if (next === view || canLeave()) setView(next)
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

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <header className="app-header">
        <div className="page-width app-header-inner">
          <div className="brand">
            <span className="brand-symbol"><GraduationCap aria-hidden="true" size={26} /></span>
            <div>
              <span className="brand-name">TeacherApp</span>
              <span className="brand-caption">Espacio institucional docente</span>
            </div>
          </div>
          <div className="user-menu">
            <div className="user-identity">
              <strong>{user.full_name}</strong>
              <span>{user.roles.map(role => ROLE_LABELS[role]).join(' · ')}</span>
            </div>
            <Button variant="outline" onClick={handleLogout} disabled={leaving}>
              <LogOut aria-hidden="true" />{leaving ? 'Saliendo…' : 'Cerrar sesión'}
            </Button>
          </div>
        </div>
      </header>

      {(isTeacher || hasAdmin) && (
        <nav className="app-nav page-width" aria-label="Secciones principales">
          {isTeacher && <button
            type="button"
            className={`nav-button${view === 'groups' ? ' is-active' : ''}`}
            aria-current={view === 'groups' ? 'page' : undefined}
            onClick={() => navigate('groups')}
          >
            Mis grupos
          </button>}
          {hasAdmin && <button
            type="button"
            className={`nav-button${view === 'admin' ? ' is-active' : ''}`}
            aria-current={view === 'admin' ? 'page' : undefined}
            onClick={() => navigate('admin')}
          >
            Administración
          </button>}
          <button type="button" className={`nav-button${view === 'contents' ? ' is-active' : ''}`} aria-current={view === 'contents' ? 'page' : undefined} onClick={() => navigate('contents')}>Contenidos</button>
          <button type="button" className={`nav-button${view === 'tasks' ? ' is-active' : ''}`} aria-current={view === 'tasks' ? 'page' : undefined} onClick={() => navigate('tasks')}>Tareas personales</button>
        </nav>
      )}

      <main id="contenido" className="page-width app-main" tabIndex={-1}>
        {!isTeacher && !hasAdmin ? (
          <NoAccess onLogout={handleLogout} leaving={leaving} />
        ) : view === 'contents' ? (
          <ContentPlanner key={user.id} userId={user.id} onDirtyChange={setKanbanDirty} />
        ) : view === 'tasks' ? (
          <KanbanBoard key={user.id} onDirtyChange={setKanbanDirty} />
        ) : view === 'groups' ? (
          <TeacherHome userId={user.id} />
        ) : (
          <AdminHome permissions={user.permissions} />
        )}
      </main>

      <footer className="page-width site-footer">
        <span>TeacherApp <span aria-hidden="true">/</span> E6 · Desarrollo de contenidos</span>
        <span>Bachillerato · El Salvador</span>
      </footer>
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
