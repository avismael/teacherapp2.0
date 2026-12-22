# Evidencia — Rediseño de Diario reflexivo

Rediseño de **Diario reflexivo** (y por modo, **Anecdótico**) según la referencia: cabecera con botón **Nueva reflexión**, banner de privacidad con **Más información** desplegable, tarjeta **Mis reflexiones** con contador y **Actualizar**, filtros en cuatro columnas (Asignación, Año lectivo, Estado, Fechas), estado vacío ilustrado con **Limpiar filtros** y listado de entradas con sus acciones y paginación.

## Capturas

- [Escritorio con estado vacío 1366×768](diario/escritorio-vacio-1366.png)
- [Escritorio con entradas](diario/escritorio-entradas-1366.png)
- [Móvil 390×844](diario/movil-390.png)

## Comprobaciones en navegador

- Sin desbordamiento horizontal en 1366 y 390 (corregido el ancho del rango de fechas).
- Estado vacío visible con ilustración y **Limpiar filtros**; listado con entradas y acciones.
- Banner de privacidad con **Más información** desplegable.
- Sin errores de consola.

## Verificación automática

- Frontend: `tsc`, `vitest run` (17 pruebas de Diario/Anecdótico + suite), `npm run build`.
- Backend sin cambios.


## Modal Nueva reflexión / Anecdótico

Rediseño del editor según la referencia: cabecera con ilustración, título, candado «Solo tú puedes ver esta entrada.» y cierre; fila **Asignación** + **Fecha de la entrada** con icono de calendario; **Contenido relacionado (opcional)**; sección **Mi reflexión** con **Preguntas guía** desplegables (sugerencias en caja azul) y contador de palabras en el área de texto; pie con estado **Sin cambios pendientes** y botones **Cancelar** / **Guardar entrada** con icono. Se conservan validaciones, grupos de error accesibles, conflicto de versión y campos de anecdótico.

- [Escritorio 1366×768](diario/modal-1366.png), [móvil 390×844](diario/modal-390.png).
- Verificado en navegador: diálogo sin desbordamiento, contador «10 palabras» al escribir, sin errores de consola; pruebas de Diario 17/17.

Ajustes finales: etiqueta **Asignatura y sección** con opciones sin año duplicado, placeholder **Buscar un contenido de esta asignatura** y estado breve **Sin cambios pendientes / Cambios sin guardar** en el pie.
