# Registro de incrementos

## 2026-11-04 — Convivencia escolar 001/002

- Instrumento 001: tarjeta individual de deméritos, redenciones y reconocimientos, con PDF para expediente.
- Instrumento 002: consolidado por sección sumando eventos de todos los docentes; imprime solo al orientador del grupo.
- Docentes registran; Dirección/Subdirección supervisan, corrigen y anulan con auditoría.
- 253 pruebas backend PostgreSQL y 111 frontend PASS; build 480.87 kB.
- Sin merge ni push; aceptación, retención y firma digital pendientes.

## 2026-11-03 — Diario y anecdótico privado E7

- Registro de diario y anecdótico exclusivo del autor, con historial append-only y archivo reversible.
- Anecdótico y diario reflexivo en apartados separados; PDF identificado para expediente y seudonimizado para análisis.
- Validación de la versión revisada antes de generar cada PDF.
- 245 pruebas backend PostgreSQL y 109 frontend PASS; build 480.41 kB.
- Integrada en `main` con merge `5dacfe0`; sin push. Retención formal y aceptación de uso pendientes.

## 2026-11-01 — Integración final de ramas en main

- Merge `10352c2` integra `feat/matricula-agil` (`69fd26c`) y `feat/ui-busqueda-modales` (`4234c3b`).
- Verificación en `main`: 221 pruebas backend PostgreSQL, 90 frontend, TypeScript/build (479.84 kB), Ruff y documentación.
- Commits documentales `c0ff0db` (estado, changelog y grafo), `ddcb9ec` (hashes documentales) y `cd1bab4` (estado vigente). Árbol limpio; sin push al remoto.

## 2026-11-01 — Formularios buscables y modales

- Combobox reutilizable con búsqueda local/remota, NIE exacto, teclado, ARIA y estados de carga/vacío.
- Formularios administrativos de alta/edición en modal nativo; foco, Escape, descarte y móvil a pantalla completa.
- Reportes docentes e institucionales buscan matrícula por NIE/nombre en servidor, sin el límite de 100 registros.
- Traslado de matrícula en modal con búsqueda de sección; matrícula rápida permanece visible.
- 90 pruebas frontend y 221 backend PASS; evidencia en `acceptance/formularios-ui.md`.

## 2026-11-01 — Matrícula ágil

- Matrícula rápida con búsqueda remota por NIE/nombre y selección de sección.
- Traslado atómico dentro del mismo año con conservación de historial.
- Listado paginado con filtros por año, sección y estado.
- Prueba de búsqueda con 320 estudiantes; 220 pruebas backend y 81 frontend al cerrar la rama; bundle principal 479.78 kB.

## 2026-11-01 — Reinicio de datos demo

- `seed_demo --reset` añade reinicio destructivo solo en DEBUG.
- Semilla ampliada a 3 secciones, 13 estudiantes, notas, asistencia, justificante, contenidos, tareas, logotipo y plantillas de reportes.
- Verificado en Chromium.

## 2026-11-01 — Integración histórica a main

- Merge `c9fe5eb` integra E6, navegación/dashboard, CRUD, permisos de matrícula, navegación administrativa/docente, nómina de grupo y reportes/diseñador visual.
- Verificación en `main`: 215 pruebas backend PostgreSQL, 79 frontend, TypeScript/build y documentación.
- Sin push al remoto.

## 2026-10-31 — Diseñador visual, logotipo y carga diferida

- Editor visual de plantillas con arrastre, bloques gráficos y propiedades.
- Logotipo institucional privado, incluido en PDF/Excel y referenciado en Markdown.
- Carga diferida de reportes: bundle principal 496.31 kB.
- 215 pruebas backend y 79 frontend PASS.

## 2026-10-31 — Reportes académicos y diseñador

- Centro de reportes docente/oficina con notas y asistencia, de sección e individuales.
- Justificantes de permiso con imagen, estado provisional/pendiente/validado y validación docente.
- Porcentaje de asistencia aprobado y resultados preliminares cuando falta justificación.
- Exportaciones PDF, Markdown y Excel; plantillas institucionales de Dirección y personales docentes.
- 213 pruebas backend y 79 frontend PASS; sin cambios de esquema pendientes.

## 2026-10-31 — Navegación docente por módulos

- Mis grupos muestra solo tarjetas; Asistencia, Notas y Reportes tienen apartados propios con selector de grupo.
- Menú docente con Mis grupos, Asistencia, Notas, Reportes, Contenidos y Tareas personales.
- Barra móvil docente con Inicio, Grupos, Asistencia, Notas y Más.
- Dashboard conserva la entrada directa a Asistencia.
- Las tarjetas de Mis grupos abren la nómina de la sección con total y conteo por género.
- 77 pruebas frontend y build PASS; sin cambios de API ni migraciones.

## 2026-10-31 — Navegación administrativa separada

- Panel lateral con grupo **Administración académica** y una vista independiente para Años lectivos, Secciones, Materias, Estudiantes, Matrículas, Asignaciones, Docentes y Auditoría.
- Registro académico ve solo Estudiantes y Matrículas; docentes no ven administración.
- Barra móvil con cuatro accesos rápidos + **Más**; hoja accesible con el resto de destinos.
- Dashboard sin enlace administrativo; cada vista carga solo sus datos.
- 75 pruebas frontend y build PASS; sin cambios de API ni migraciones.

## 2026-10-31 — Jerarquía institucional y matrícula

- ADR 0003: Dirección → Subdirección → Registro académico → Docentes.
- Dirección y Subdirección reciben CRUD completo de estudiantes y matrículas; Registro académico conserva el mismo alcance y docentes solo consultan.
- Etiqueta visible `Secretaría` → `Registro académico`; se mantienen el grupo `secretary` y el usuario demo `secretaria`.
- Sin migración; se actualizan permisos de sesión, textos, pruebas, contratos, guía y evidencia.

## Inicio del proyecto

- Plan documental, tareas y aceptación E0–E8 creados.
- Repositorio Git inicializado en `main`.
- Se construye E0 y se verifica antes de registrar su commit; pruebas de Docker bloqueadas por permisos del daemon.

## E0 — Base técnica parcial verificada

- Django/DRF con liveness, readiness y metadatos técnicos públicos; datos académicos aún no implementados.
- React/TypeScript/Tailwind y componentes shadcn locales con consulta real de API y reintento.
- Dockerfiles, Compose dev/prod, Nginx y CI preparados; validación de manifiestos aprobada, ejecución Docker bloqueada.
- 7 pruebas backend y 7 frontend aprobadas; checks y build correctos.
- Vista previa local con SQLite explícito: HTTP real y navegador Chromium con recuperación de error, responsive y hot reload React/Django demostrados.
- Guiones, instrucciones operativas y matriz de tareas actualizados. E0 continúa en desarrollo por las verificaciones Docker pendientes.
- Integración Graphify y perfiles de agentes locales creados; grafo final se genera sobre este estado documental.

## 2026-10-30 — E1 acceso, matrícula y asignaciones

- Contrato `docs/api-e1.md` y ADR 0002 con roles confirmados: dirección/subdirección gestionan asignaciones y docentes; secretaría gestiona estudiantes y matrículas; docentes solo consultan su ámbito.
- Backend con sesión Django/CSRF same-origin, grupos de rol, API paginada, permisos por objeto, aislamiento docente, validaciones de integridad y semilla demo condicionada a DEBUG.
- Frontend con acceso, cierre y expiración de sesión, panel administrativo por pestañas y vista «Tus grupos»/nómina para docentes; estados vacíos y errores amigables.
- Verificación: 19 pruebas backend, 12 frontend, Ruff, TypeScript y build aprobados; recorrido Playwright móvil por LAN con creación de año/sección/materia, estudiante/matrícula, asignación, duplicado rechazado y nómina visible para el docente correcto.
- Acceso LAN de desarrollo habilitado en `0.0.0.0:5173` con hosts/CSRF ajustados; la prueba en el teléfono real y la aceptación de uso del centro siguen pendientes.
- Documentación, guía docente, permisos, modelo de datos y estado actualizados. Sin TLS/Dokploy real ni CI remota.

## 2026-10-30 — E0 verificada en Docker

- Acceso al daemon confirmado; bloqueo inicial resuelto.
- Dev con PostgreSQL real, persistencia tras recreación, tests/checks/build y HMR/recarga Django probados.
- Producción aislada con Gunicorn/Nginx, migración única y 157 estáticos; medios/estáticos/DB persistentes y recuperación tras caída DB comprobados.
- Corregidos redirects de rutas sin barra para conservar esquema/puerto; sonda frontend dev añadida para espera de arranque fiable.
- Resolución DNS con cambio real de IP backend y sin reiniciar Nginx aprobada.
- Smoke de producción reutilizable añadido a CI; no se acredita ejecución remota ni TLS/Dokploy.
- E0 lista para prueba docente; E1–E8 pendientes. Desarrollo Docker queda activo, producción de ensayo detenida sin eliminar volúmenes.
