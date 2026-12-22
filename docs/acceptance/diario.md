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
