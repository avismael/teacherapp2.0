# Evidencia — Rediseño de Asistencia

Rediseño de **Asistencia** (docente) según la referencia visual: encabezado con fecha y turno, resumen (Estudiantes / Secciones registradas / Sin registrar), «Secciones de hoy» con búsqueda, pestañas Todas/Pendientes/Registradas, tabla por sección con selector de asignatura, estado y **Tomar asistencia**, y **Ver historial de asistencia**.

## Capturas

- [Escritorio 1366×768](asistencia/escritorio-1366.png)
- [Móvil 390×844](asistencia/movil-390.png)
- [Historial de asistencia](asistencia/historial.png)

## Comprobaciones en navegador (datos demo)

| Prueba | Resultado |
| --- | --- |
| Resumen | 22 Estudiantes · 0 de 3 Secciones registradas · 22 Sin registrar |
| Pestañas | Todas (3) · Pendientes (3) · Registradas (0) |
| Tabla | 3 secciones con selector de asignatura, «N asignaturas», estado «Sin registrar» y **Tomar asistencia** |
| Búsqueda | Filtra por nombre de sección |
| Historial | Abre el diálogo con las jornadas registradas |
| Sin errores | Sin errores de consola ni desbordamiento horizontal en 1366 y 390 |

## Verificación automática

- Frontend: `npx tsc --noEmit`, `npx vitest run` — **161/161**, `npm run build` OK.
- Backend sin cambios; se reutilizan `attendance-sessions/` (filtros date/shift) y `assignments/<id>/roster/`.
