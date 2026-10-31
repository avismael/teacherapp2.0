# Estado vigente — TeacherApp 2.0

- Proyecto nuevo; MVP `../teacherApp` consultado solo como referencia y no modificado.
- Autorización vigente del usuario: inicializar Git y hacer commits por incremento después de verificaciones; no se autorizó push.
- E0 verificada técnicamente con Docker; lista para prueba docente. E1–E8 pendientes. No hay gestión académica ni acceso institucional implementados todavía.
- Documentación base y tareas E0–E8 creadas; frontend React y API Django iniciales implementados.
- Responsables de esta sesión: coordinador (infraestructura, contexto e integración), agente documentación, agente backend, agente frontend, agente grafo. Sus alcances finalizan al entregar; cambios posteriores los integra el coordinador.
- Permisos Docker resueltos y comprobados: Engine 29.7.2, Compose 5.5.1. No hay bloqueo del daemon.
- Verificaciones Docker: frontend TypeScript/build y 7 pruebas; backend check/Ruff y 7 pruebas; PostgreSQL real y persistencia tras recrear contenedores. Chromium: conexión real, error/reintento, móvil/teclado y HMR/recarga Django en contenedores. Evidencia: `docs/acceptance/E0.md`.
- Desarrollo activo en `http://localhost:5173` con proyecto Compose `teacherapp`, sus tres servicios saludables. La vista previa nativa fue detenida para liberar el puerto; `scripts/dev-local.py` sigue siendo opcional, no ejecutarlo simultáneamente.
- Producción aislada `teacherapp-e0-prod` comprobada: Gunicorn no root, Nginx, migración/estáticos, persistencia DB/medios/estáticos, caída/recuperación DB, CSRF y DNS ante IP distinta. Proyecto detenido, volúmenes conservados. Redirects relativos corregidos; smoke reproducible integrado en CI.
- No se acredita TLS ni despliegue Dokploy real ni ejecución remota de CI. Las cookies/CSRF se ensayaron con esquema HTTPS simulado; no se creó sesión autenticada ni usuarios.
- Graphify actualizado y verificado: 62 fuentes, 263 nodos y 607 aristas; semántica host parcial con 22 conceptos/98 relaciones. Hashes 62/62 y snapshot coincidentes. Ver `graphify-out/verification.json` e `INTEGRATION_STATUS.md`; consultar fuentes antes de citar. Sin APIs nuevas ni credenciales de otro proveedor.
- Historial: `6d666d3` plan, `c5ef187` base E0 local y `075b1d0` integración Graphify. Cierre técnico Docker, correcciones y nueva evidencia se registran en el siguiente incremento; consultar `git log` para su identificador. Sin remoto ni push.
- Perfiles de agentes: `.opencode/agents/{backend,frontend,infra,qa,graph}.md`; reiniciar OpenCode para cargarlos. Las tareas E0–E8 y sus guiones están en `docs/tasks/` y `docs/acceptance/`.
- Siguiente entrega: E1 conforme a tareas y decisiones de permisos/matrícula. E0 técnica verificada no implica aceptación de uso del docente.

## Decisiones pendientes

Reglas académicas (escala, períodos, ponderaciones, redondeo, recuperación y cierres), unidad de asistencia, permisos detallados y procedencia temporal de cada copia a migrar. Ver `../reglas-academicas.md` y `../roadmap.md`.
