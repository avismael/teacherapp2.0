# Evidencia — Rediseño de Mis grupos

Rediseño de **Mis grupos** (docente) según la referencia visual del usuario: resumen con Secciones / Estudiantes / Asignaciones, año lectivo, búsqueda, filtro por grado, vista de cuadrícula o lista, tarjetas por sección con sus asignaturas (incluidas modulares) y **Tomar asistencia** por sección.

## Capturas

- [Escritorio 1366×768](mis-grupos/escritorio-1366.png)
- [Vista de lista](mis-grupos/escritorio-lista.png)
- [Móvil 390×844](mis-grupos/movil-390.png)

## Comprobaciones en navegador (datos demo: docente con 3 secciones)

| Prueba | Resultado |
| --- | --- |
| Resumen | 3 Secciones · 22 Estudiantes · 6 Asignaciones |
| Tarjetas | 3 secciones: 1° A (Ciencias Naturales, Matemática), 1° Demo móvil (Ciencias Naturales, Matemática, Mod 3.5 · Documentos En ingles), 2° A (Matemática) |
| Búsqueda «Ciencias» | 2 tarjetas (secciones con esa asignatura) |
| Vista de lista | Alterna aria-pressed y clase `is-list` |
| Sin errores | Sin errores de consola ni desbordamiento horizontal en 1366 y 390 |
| Asignatura | Abre la nómina de la sección (RosterView) |
| Tomar asistencia | Abre la asistencia de la sección con fecha y turno activos |

## Pruebas automáticas

- Frontend: `npx tsc --noEmit`, `npx vitest run` — **161/161** (nueva prueba de Mis grupos: agrupación, resumen, búsqueda, vista y cambio de año), `npm run build`.
- Backend sin cambios en esta entrega (asignaciones y nóminas existentes).
