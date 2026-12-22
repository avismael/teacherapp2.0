# Evidencia — Rediseño del centro de reportes (docente)

Rediseño de **Reportes académicos** según la referencia: encabezado con año lectivo, panel **Configurar reporte** y panel **Vista previa** con zoom.

## Capturas

- [Escritorio 1366×768](reportes/escritorio-1366.png)
- [Móvil 390×844](reportes/movil-390.png)

## Qué incluye

- **Configurar reporte**: Asignatura (selector con icono), Sección (la asignación del docente), **Tipo de reporte** (Notas / Asistencia con tarjetas y check), **Alcance** (Sección / Individual), «N estudiantes incluidos» (conteo real de la nómina), búsqueda de estudiante para individual, filtros de fecha/turno/retirados para asistencia, **Formato de descarga** (PDF / Excel / Markdown en tarjetas) y botón **Descargar PDF/Excel/Markdown**.
- **Vista previa**: se genera automáticamente al elegir asignatura, tipo, alcance y estudiante; cabecera con icono de ojo, zoom − / 100% / + / restablecer, documento sobre fondo azulado con scroll propio.

## Verificación

- Navegador: vista previa automática de notas de sección y de asistencia de sección sin errores 400; sin desbordamiento horizontal en 1366 y 390.
- Frontend: `tsc`, suite completa **161/161**, build OK.

## Diferencias con la referencia

- No hay selector de Período porque el backend de reportes no filtra por período (el informe de sección ya trae todos los períodos como columnas).
- La vista previa muestra la previsualización HTML real del informe (con la tabla de notas de la sección), no un documento simplificado.
