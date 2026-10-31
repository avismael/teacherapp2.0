# Contrato E6 — tablero personal

Implementado en `backend/core/kanban.py`, con sesión y CSRF de [E1](api-e1.md). Base `/api/`, JSON, barra final. Cada cuenta con rol académico tiene su propio tablero. Ni coordinación puede acceder al de otro propietario.

## Recurso `kanban-tasks/`

- `GET` → `{version, tasks: [{id,title,description,status,position,archived,created_at,updated_at}]}`. Devuelve activas y archivadas, sin paginación. Un tablero inexistente devuelve versión 0 y lista vacía sin crear registros.
- `GET <id>/` → detalle propio; ajeno o inexistente devuelve 404.
- `POST` con `{version,title,description?,status?,archived?}` → 201 con tablero completo actualizado. Por defecto `pending`, sin archivar; se agrega al final de la columna.
- `PATCH <id>/` con `{version,title?,description?,status?,archived?}` → 200 con tablero actualizado. Cambiar columna, archivar o restaurar conserva contenido y agrega al final del grupo destino.
- `PATCH <id>/` con `{version,direction:"up"|"down"}` → ordena dentro de la columna activa o archivada; no se combina con edición de campos.
- Sin DELETE: archivo reversible mediante `archived`. El servidor deriva propietario de la sesión; campos de propietario enviados no conceden autoridad.

Campos: título obligatorio no vacío (máximo 160), descripción opcional (máximo 10 000). Estados aprobados `pending` (Pendiente), `in_progress` (En curso), `done` (Hecho). `position` es de solo lectura y lo administra el servidor.

## Orden, conflictos y recuperación

Todas las escrituras exigen la versión actual del **tablero**, incrementándola por operación aceptada. Se bloquea la fila del propietario durante la transacción, incluso en dos primeras creaciones simultáneas. El orden persiste por columna/archivo y se compacta tras mover tareas.

Versión obsoleta: 409 `{code:"kanban_conflict",detail:"…",current_version:N}`; no aplica cambios ni duplica tareas al repetir un POST con la versión anterior. El cliente debe recargar y revisar el resultado antes de reenviar. No hay rebase ni sobrescritura silenciosa.

El frontend espera confirmación antes de mover la tarjeta; un fallo conserva el estado confirmado y el borrador local mientras la pantalla permanezca abierta. No es almacenamiento offline. Tras conflicto se bloquean escrituras hasta recargar; el borrador del formulario se conserva para revisión. Hay aviso antes de abandonar un formulario modificado.

## Integración

«Mi tablero» está en la navegación institucional. Crear/editar usa guardado explícito; mover usa selector, ordenar usa Subir/Bajar y archivar/restaurar usa botones. El foco se conserva en la tarjeta tras movimiento o vuelve al formulario si deja de estar visible. No requiere arrastrar.

Las tareas no modifican notas, asistencia ni cierres de E5. No se añadieron relaciones académicas opcionales en este incremento.
