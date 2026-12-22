# Rediseño de Diario reflexivo (UI)

Aplica la referencia visual entregada por el usuario al Diario reflexivo y al Anecdótico.

## Specs

- S1: «Registra lo que funcionó en clase y qué cambiarías la próxima vez.» junto al título **Diario reflexivo** y botón **+ Nueva reflexión**.
- S2: Banner «Solo tú puedes ver tus entradas · Tu diario, tus registros anecdóticos y su historial son privados.» con **Más información** desplegable (conserva el texto de privacidad).
- S3: Tarjeta **Mis reflexiones** con contador, **Actualizar**, filtros Asignación / Año lectivo / Estado / Fechas.
- S4: Estado vacío «No hay reflexiones con estos filtros» con ilustración y **Limpiar filtros**.
- S5: Conserva por completo la funcionalidad previa (crear/editar, historial, archivar/restaurar, exportar PDF, borrar con confirmación, paginación).

## Tasks

- T1: Rediseño de la vista y CSS, pruebas actualizadas, evidencia y capturas. Commit en `feat/rediseno-diario`. ✔

## Log

- L1 (2026-12-22): el usuario envió la imagen de referencia de **Diario reflexivo**; rediseño implementado y verificado.


- L2 (2026-12-22): rediseño del modal de Nueva/Editar reflexión y anecdótico con `header` personalizado en `FormDialog`, preguntas guía desplegables, contador de palabras, fecha con icono y pie con estado + acciones. Evidencias y capturas actualizadas.
