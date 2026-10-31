# Estado vigente — TeacherApp 2.0

- Proyecto nuevo; MVP `../teacherApp` consultado solo como referencia y no modificado.
- Autorización vigente del usuario: inicializar Git y hacer commits por incremento después de verificaciones; no se autorizó push.
- E0 en desarrollo. E1–E8 pendientes. No hay gestión académica ni acceso institucional implementados todavía.
- Documentación base y tareas E0–E8 creadas; frontend React y API Django iniciales implementados.
- Responsables de esta sesión: coordinador (infraestructura, contexto e integración), agente documentación, agente backend, agente frontend, agente grafo. Sus alcances finalizan al entregar; cambios posteriores los integra el coordinador.
- Bloqueo confirmado: `docker version` falla con permiso denegado al conectar `/var/run/docker.sock`. Compose CLI disponible; no declarar contenedores, PostgreSQL, persistencia ni despliegue como probados hasta resolverlo.
- Verificaciones aisladas reportadas: frontend TypeScript/build y 7 pruebas; backend check/Ruff y 7 pruebas sin PostgreSQL. Pendiente revisión integrada y evidencia consolidada.
- Graphify: integración local creada; reiniciar OpenCode para descubrir `/graphify`. Generación definitiva pendiente.
- Siguiente: validar Compose, probar comunicación HTTP y navegador sin Docker con configuración local explícita; registrar límites; actualizar grafo y commits.

## Decisiones pendientes

Reglas académicas (escala, períodos, ponderaciones, redondeo, recuperación y cierres), unidad de asistencia, permisos detallados y procedencia temporal de cada copia a migrar. Ver `../reglas-academicas.md` y `../roadmap.md`.
