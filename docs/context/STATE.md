# Estado vigente — TeacherApp 2.0

- Proyecto nuevo; MVP `../teacherApp` consultado solo como referencia y no modificado.
- Autorización vigente del usuario: commits por incremento después de verificar; no se autorizó push.
- E0 verificada técnicamente con Docker. E1 implementada y verificada técnicamente el 2026-10-30: sesión/CSRF, catálogos, estudiantes, matrículas, asignaciones, docentes, nómina docente, permisos y aislamiento. E2–E8 pendientes.
- Documentación base y tareas E0–E8 creadas. Contrato E1 en `docs/api-e1.md` y decisión de permisos/matrícula en `docs/decisions/0002-e1-acceso-matricula.md`.
- Responsables de esta sesión: coordinador (infraestructura, contexto e integración), agentes backend, frontend, documentación y grafo. Sus alcances finalizan al entregar; cambios posteriores los integra el coordinador.
- Permisos Docker resueltos: Engine 29.7.2, Compose 5.5.1. Sin bloqueo del daemon.
- Verificación E0: frontend TypeScript/build y 7 pruebas; backend check/Ruff y 7 pruebas; PostgreSQL real y persistencia tras recrear contenedores; Chromium con conexión, error/reintento, móvil/teclado y HMR/recarga Django. Evidencia: `docs/acceptance/E0.md`.
- Verificación E1: 19 pruebas backend y 12 frontend; Ruff, TypeScript, build y migración aprobados. Recorrido Playwright con viewport iPhone 15 por LAN `http://192.168.1.6:5173`: dirección creó año 2027, sección `1° C` y materia; secretaría registró estudiante/NIE y matrícula; duplicado rechazado con mensaje amigable; dirección creó asignación; `docente.a` vio solo sus dos grupos y la nómina de `Ciencias Naturales · 1° C (2027)` con `María López`. Persistencia confirmada tras recarga. Evidencia: `docs/acceptance/E1.md`.
- Acceso LAN habilitado solo en dev: Vite escucha en `0.0.0.0:5173`; `ALLOWED_HOSTS` y `CSRF_TRUSTED_ORIGINS` incluyen `192.168.1.6:5173`. Si cambia la IP, actualizar `.env`/`compose.dev.yaml` y recrear servicios. La prueba física en el móvil del usuario sigue pendiente.
- Desarrollo activo con proyecto Compose `teacherapp` en `http://localhost:5173` y LAN `http://192.168.1.6:5173`. Producción de ensayo detenida sin eliminar volúmenes.
- Producción aislada E0 comprobada: Gunicorn no root, Nginx, migración/estáticos, persistencia DB/medios/estáticos, caída/recuperación DB, CSRF y DNS. No se acreditó E1 en producción ni TLS/Dokploy real; CI remota sin ejecutar.
- Graphify debe regenerarse sobre este estado documental antes de citar nodos/aristas; verificar hashes. Historial previo: `6d666d3` plan, `c5ef187` base E0 local, `075b1d0` integración Graphify y `f310761` cierre Docker E0. El commit de E1 se registra al cerrar este incremento; consultar `git log`. Sin remoto ni push.
- Perfiles de agentes: `.opencode/agents/{backend,frontend,infra,qa,graph}.md`.
- Siguiente entrega: E2/E3 solo después de confirmar reglas académicas y calendario. La aceptación de uso de E1 por dirección, secretaría y docentes del centro no está firmada.

## Decisiones pendientes

Reglas académicas (escala, períodos, ponderaciones, redondeo, recuperación y cierres), unidad de asistencia, visibilidad del anecdótico/retención, flujo de traslado de matrícula en interfaz y procedencia temporal de cada copia a migrar. Ver `../reglas-academicas.md` y `../roadmap.md`.
