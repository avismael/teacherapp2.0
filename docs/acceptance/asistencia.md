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


## Tomar asistencia (vista interna)

Rediseño de la libreta de asistencia según la referencia: **← Volver a asistencia**, título **Tomar asistencia** con «Materia · Sección · N estudiantes activos» y píldora **Registro nuevo/abierto**, filtros de fecha y turno, cinco tarjetas de resumen (Pendientes, Presentes, Ausentes, Permisos, Escapes) con desglose M/F y **Copiar lista**, **Copiar resumen**, **Copiar para WhatsApp**, aviso «Pendiente no equivale a ausente», «Lista de estudiantes» con búsqueda y filtro por estado, filas con avatar de iniciales, NIE y cinco opciones de estado (radios accesibles), barra «N de M registrados» con **Guardar asistencia**.

- [Escritorio 1366](asistencia/tomar-1366.png), [con un estado marcado](asistencia/tomar-1366-marcado.png), [móvil 390](asistencia/tomar-390.png).

Verificación en navegador: 5 tarjetas de resumen y 6 filas; al marcar Presente → «1 de 6 registrados · 5 estudiantes quedarán pendientes.»; sin errores de consola ni desbordamiento en 1366 y 390. Pruebas frontend: suite completa en verde.
