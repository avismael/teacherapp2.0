# Estado vigente — TeacherApp 2.0

- Proyecto nuevo; MVP `../teacherApp` consultado solo como referencia y no modificado.
- Autorización vigente del usuario: inicializar Git y hacer commits por incremento después de verificaciones; no se autorizó push.
- E0 en desarrollo. E1–E8 pendientes. No hay gestión académica ni acceso institucional implementados todavía.
- Documentación base y tareas E0–E8 creadas; frontend React y API Django iniciales implementados.
- Responsables de esta sesión: coordinador (infraestructura, contexto e integración), agente documentación, agente backend, agente frontend, agente grafo. Sus alcances finalizan al entregar; cambios posteriores los integra el coordinador.
- Bloqueo confirmado: `docker version` falla con permiso denegado al conectar `/var/run/docker.sock`. Compose CLI disponible; no declarar contenedores, PostgreSQL, persistencia ni despliegue como probados hasta resolverlo.
- Verificaciones coordinador: frontend TypeScript/build y 7 pruebas; backend check/Ruff y 7 pruebas sin PostgreSQL. Compose dev/prod válido. HTTP y Chromium: conexión real, error simulado, reintento, móvil y ambas recargas locales comprobados. Evidencia: `docs/acceptance/E0.md`.
- Vista previa E0 disponible en `http://localhost:5173` mediante `scripts/dev-local.py`; SQLite explícito en `.local/e0.sqlite3` solo para metadatos técnicos/tablas internas. No acredita PostgreSQL ni módulos académicos.
- Dockerfiles dev/prod, migración única, Nginx y CI implementados; construcción de imágenes/ejecución Nginx/Dokploy no probados. Revisados y corregidos Host/CSRF, trust proxy, healthcheck y DNS del backend.
- Graphify: integración local y agentes creados; reiniciar OpenCode para descubrirlos. Grafo generado y verificado: 61 fuentes, 247 nodos, 558 aristas, semántica host parcial y hashes coincidentes. Evidencia en `graphify-out/verification.json`; snapshot versionable permite reproducir. No se usan APIs nuevas ni credenciales de otro proveedor.
- Commits registrados: `6d666d3` (plan documental) y `c5ef187` (base E0 verificada localmente con bloqueo Docker explícito). La integración y el grafo comprobado se registran como incremento separado; consultar `git log` para su identificador. Sin remoto ni push.
- Perfiles de agentes: `.opencode/agents/{backend,frontend,infra,qa,graph}.md`; reiniciar OpenCode para cargarlos. Las tareas E0–E8 y sus guiones están en `docs/tasks/` y `docs/acceptance/`.
- Siguiente bloqueo operativo: acceso autorizado a Docker para terminar E0 con PostgreSQL, persistencia y producción. Después E1 conforme a dependencias; no asumir E0 aceptada por el docente.

## Decisiones pendientes

Reglas académicas (escala, períodos, ponderaciones, redondeo, recuperación y cierres), unidad de asistencia, permisos detallados y procedencia temporal de cada copia a migrar. Ver `../reglas-academicas.md` y `../roadmap.md`.
