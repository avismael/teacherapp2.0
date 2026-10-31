import { ArrowDown, ArrowUpRight, BookOpen, Check, ClipboardList, GraduationCap, Layers3, ShieldCheck, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { HealthPanel } from '@/components/health-panel'

const milestones = [
  { icon: Users, title: 'Organización de grupos', text: 'El siguiente paso será definir secciones, asignaturas y la relación con tus estudiantes.' },
  { icon: ClipboardList, title: 'Seguimiento académico', text: 'Más adelante, se incorporarán herramientas para acompañar la evaluación y la asistencia.' },
  { icon: BookOpen, title: 'Planificación docente', text: 'Un futuro espacio para organizar el trabajo de clase y consultar información en un solo lugar.' },
]

export default function App() {
  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <header className="site-header">
        <div className="page-width header-inner">
          <div className="brand"><span className="brand-symbol"><GraduationCap aria-hidden="true" size={26} /></span><div><span className="brand-name">TeacherApp</span><span className="brand-caption">Espacio institucional docente</span></div></div>
          <div className="header-context"><span>Bachillerato · El Salvador</span><Badge variant="development">En desarrollo</Badge></div>
        </div>
      </header>

      <main id="contenido" className="page-width" tabIndex={-1}>
        <div className="page-context"><span>Bienvenida</span><span>Etapa inicial / E0</span></div>
        <div className="welcome-layout">
          <section className="welcome" aria-labelledby="welcome-heading">
            <Badge variant="development"><span className="badge-dot" />Una base para lo que viene</Badge>
            <h1 id="welcome-heading">Tu espacio docente,<br className="desktop-break" /> paso a paso.</h1>
            <p className="welcome-description">Estamos construyendo un lugar para acompañar tu labor docente en bachillerato. Hoy puedes conocer el recorrido y comprobar la conexión con el servicio institucional.</p>
            <Button asChild><a href="#primeros-pasos">Conocer los primeros pasos<ArrowDown aria-hidden="true" /></a></Button>
            <div className="development-note"><ShieldCheck aria-hidden="true" size={21} /><p><strong>Una etapa de preparación.</strong> Los módulos académicos aún no están habilitados. Aquí no se registran estudiantes, notas ni asistencia.</p></div>
          </section>
          <HealthPanel />
        </div>

        <section id="primeros-pasos" className="steps-section" aria-labelledby="steps-heading" tabIndex={-1}>
          <div className="section-intro"><div><p className="section-kicker">Para comenzar</p><h2 id="steps-heading">Conoce tu nuevo espacio</h2></div><p>Un recorrido breve por esta primera entrega.</p></div>
          <ol className="steps-list">
            <li><span className="step-number">1</span><div><h3>Revisa la conexión</h3><p>Consulta el estado del servicio en este panel. Si no responde, puedes volver a comprobarlo.</p><Badge variant="success"><Check aria-hidden="true" size={12} />Disponible en esta etapa</Badge></div></li>
            <li><span className="step-number">2</span><div><h3>Identifica el acceso institucional</h3><p>La administración del backend tiene un acceso separado y requiere las credenciales correspondientes.</p><a className="text-link" href="/admin/">Ir a la administración<ArrowUpRight aria-hidden="true" size={16} /></a></div></li>
            <li><span className="step-number">3</span><div><h3>Conoce los próximos hitos</h3><p>Explora las áreas previstas a continuación. Su disponibilidad se incorporará en futuras entregas.</p><Badge>Próximamente</Badge></div></li>
          </ol>
        </section>

        <section className="roadmap-section" aria-labelledby="roadmap-heading">
          <div className="section-intro"><div><p className="section-kicker">El camino por delante</p><h2 id="roadmap-heading">Pensado para tu día a día</h2></div><span className="roadmap-caption"><Layers3 aria-hidden="true" size={17} />Hitos previstos, aún no disponibles</span></div>
          <div className="milestone-grid">{milestones.map(({ icon: Icon, title, text }) => <article className="milestone" key={title}><div className="milestone-top"><Icon aria-hidden="true" size={23} /><Badge>Próximamente</Badge></div><h3>{title}</h3><p>{text}</p></article>)}</div>
        </section>
      </main>
      <footer className="page-width site-footer"><span>TeacherApp <span aria-hidden="true">/</span> Construyendo contigo.</span><span>Para docentes de bachillerato en El Salvador</span></footer>
    </>
  )
}
