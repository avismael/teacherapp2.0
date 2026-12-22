# Evidencia — Rediseño de Notas (selector de asignatura y sección)

Rediseño de la vista **Notas** del docente según la referencia visual: encabezado con **Año lectivo**, búsqueda por sección o asignatura, filtro por grado, vista de lista/cuadrícula, tarjetas agrupadas por asignatura y grado con cabecera desplegable, filas de sección con **Abrir notas** y pie «N secciones en M asignaturas».

## Capturas

- [Escritorio 1366×768](notas/escritorio-1366.png)
- [Móvil 390×844](notas/movil-390.png)

## Comprobaciones en navegador (datos demo)

| Prueba | Resultado |
| --- | --- |
| Agrupación | 4 grupos (Ciencias Naturales 1°, Matemática 1°, Matemática 2°, Mod 3.5 1°) y 6 filas de sección |
| Pie | «6 secciones en 3 asignaturas» (cuenta asignaturas distintas) |
| Desplegable | Colapsar Ciencias Naturales reduce las filas visibles de 6 a 4; volver a pulsar las restaura |
| Vista de cuadrícula | Añade la clase `is-grid` y alterna `aria-pressed` |
| Sin errores | Sin errores de consola ni desbordamiento horizontal en 1366 y 390 |

## Verificación automática

- Frontend: `npx tsc --noEmit`, `npx vitest run` — **161/161** (los flujos de Notas que abren la libreta con «Abrir notas» siguen pasando), `npm run build`.
- Backend sin cambios en esta entrega.


## Registro de notas (vista interna)

Rediseño fiel a la referencia: cabecera **Registro de notas** con «Materia · Sección · Año · N estudiantes» y botones **Reporte de la asignación** / **Consolidado de la sección**; barra superior con los **períodos como píldoras** siempre visibles, estado **Abierto/Cerrado** y **Cerrar período**; **pestañas reales** (Calificaciones · Evaluaciones (N) · Recuperación · Resultados) que muestran solo el panel activo; en Calificaciones: búsqueda de estudiante, **Ponderación 100%**, botón **+ Nueva evaluación**, tabla con columna **Subtotal**, aviso de pendientes, chip **Cambios guardados** y barra «X de Y notas registradas» con **Guardar notas**; se conservan alertas, recuperación, cierre/reapertura y auditoría.

- [Escritorio 1366](notas/registro-1366.png), [móvil 390](notas/registro-390.png).

Verificado en navegador: pestañas con conteo de evaluaciones, «17 de 24 notas registradas», sin errores ni desbordamiento. Pruebas frontend: suite completa en verde.

Iconos según la referencia: pestañas con iconos (tabla, lista de verificación, ciclo, barras), ambos botones de reporte con documento, aviso con icono de información, chip **Cambios guardados** con check y avatares con iniciales coloreados por estudiante en la tabla.
