# Contrato E6 — desarrollo de contenidos y tareas conservadas

## Planificación curricular (adaptación aprobada)

Implementación en `backend/core/curriculum.py`. Sesión/CSRF de [E1](api-e1.md), base `/api/`, barra final. Existe **un programa por docente, materia, grado y año** (`unique_owner_content_plan_context`). Todas sus secciones comparten contenidos y orden; cada una conserva su propio avance. No se vincula ninguna sección a mano: el contexto se deriva de las asignaciones propias. No se modifica asistencia, notas ni cierres de E5.

### `content-plans/`

- `GET` → lista sin paginación de programas propios: `id,title,subject,subject_name,academic_year,academic_year_name,grade,sections[],node_count`.
- `POST {assignment}` → abre o crea el programa del contexto de esa asignación propia. Devuelve `201` si lo crea y `200` si ya existía; **nunca duplica** el programa del mismo contexto. `title` opcional (por defecto, nombre de la materia).
- `GET <id>/` → detalle coherente: contexto, `version` (inicial 1), `assignments` (todas las secciones propias actuales del contexto), `nodes`, `progress`, `summaries`, `board_orders`.
- `PATCH <id>/ {version,title?}` → 200; renombra el programa. Ya no acepta secciones.
- Al crear una nueva asignación propia del mismo contexto, sus secciones aparecen automáticamente en el programa y comienzan en Pendiente. Si una asignación cambia de titular o contexto, deja de conceder acceso sin borrar el avance histórico.
- Programa ajeno → 404, incluso para coordinación. Sin DELETE.

La respuesta de lista incluye `sections` para que la interfaz muestre el programa agrupando por contexto y no obligue a crear uno por sección.

### Jerarquía y orden

- `POST <id>/nodes/ {version,kind,title,parent?,description?}`: `kind` es `unit`, `topic` o `subtopic`. Unidad sin padre; tema bajo unidad; subtema bajo tema de la misma planificación. Devuelve detalle actualizado (200).
- `PATCH <id>/nodes/<node_id>/ {version,title?,description?,archived?}` edita o archiva/restaura. Padre y nivel no son editables. Archivar un padre oculta descendientes de las vistas activas sin borrar datos ni cambiar su archivo individual.
- `PATCH <id>/nodes/<node_id>/ {version,direction:"up"|"down"}` ordena entre hermanos. No se combina con edición. El orden curricular permanece independiente del estado del desarrollo.
- `DELETE <id>/nodes/<node_id>/ {version}` elimina solo nodo sin hijos ni progreso en ninguna sección (200 con plan actualizado); dependencias 409 `cannot_delete`. Compacta hermanos y elimina solo su orden visual interno. Ver [CRUD](api-crud.md).
- Título obligatorio (160 caracteres), descripción opcional (10 000). Una jerarquía activa no admite hijos bajo un padre archivado.
- **Protección de historial:** un tema que ya tiene seguimiento no puede convertirse silenciosamente en padre de nuevos subtemas. Se rechaza y se propone conservarlo y ampliar con otro tema.

Cada nodo devuelve `id,parent,kind,title,description,position,archived,effective_archived,trackable`. `effective_archived` incluye archivo heredado del padre; `trackable` es verdadero en subtemas o temas que nunca tuvieron hijos. Unidades y temas con hijos no se marcan manualmente.

### Seguimiento por sección/asignación

`POST <id>/follow-up/ {version,node,assignment,status?,note?,next_step?}` → 200 con detalle.

- Solo temas sin subtemas o subtemas **activos** y asignaciones propias vinculadas/contextualmente válidas. Un cambio de titular o contexto de la asignación revoca el acceso a su avance, conservando las filas históricas.
- Estados: `pending` (Pendiente), `in_progress` (En desarrollo), `completed` (Finalizado = contenido desarrollado; no demuestra dominio evaluado).
- Inicio automático en el primer avance; fecha de finalización al marcar Finalizado. Retomar limpia la fecha final actual, conserva inicio e historial. Marcar Finalizado directamente también registra inicio.
- Una anotación o próximo paso puede guardarse sin cambiar el estado. Sin cambio ni texto se rechaza. Textos: máximo 10 000 caracteres.
- Cada operación crea `ContentFollowUp` con actor, fecha, estado anterior/nuevo, nota y próximo paso. No hay ruta que sobrescriba o elimine ese historial.

`progress` contiene `node,assignment,status,started_on,finished_on,next_step,history`. Ausencia de progreso persistido significa Pendiente, sin fechas inventadas. `history` contiene `id,from_status,to_status,note,next_step,created_at,actor_name`.

### Arrastre de tablero (tipo Trello)

`POST <id>/move/ {version,node,assignment,status,position?}` → 200 con detalle. `position` es el índice destino dentro de la columna; si se omite, la tarjeta va al final.

- Mueve entre columnas (cambia estado, con historial `Movimiento en el tablero.`) o reordena dentro de la columna. Solo tarjetas seguibles activas.
- El **orden de tablero** es independiente del orden curricular: se guarda en `ContentBoardOrder(node,assignment,position)` y no modifica `ContentNode.position`. El Mapa ordenado conserva la secuencia del programa.
- Las columnas se ordenan por posición de tablero; las tarjetas sin posición explícita caen al orden curricular. Un arrastre renormaliza las posiciones de las columnas afectadas.
- Cambiar de columna actualiza inicio/finalización igual que `follow-up/`; reordenar en Pendiente no crea fila de progreso.
- El detalle incluye `board_orders:[{node,assignment,position}]`.
- Versión obsoleta → 409 `content_conflict`. En la interfaz el movimiento se muestra provisionalmente mientras guarda; si falla, la tarjeta vuelve a su último estado confirmado. Ningún arrastre se presenta como guardado antes de la respuesta del servidor.

El tablero usa `@dnd-kit` con ratón, táctil y teclado. Cada tarjeta tiene un asa «Arrastrar …»; con teclado se enfoca el asa, se pulsa Espacio, se mueve con flechas y se suelta con Espacio. Se conserva el selector de estado y los botones como alternativa accesible (WCAG 2.2), por lo que arrastrar nunca es la única vía.

### Resumen de padres y vistas

`summaries` contiene `node,assignment,status,completed,total`. El servidor resume las hojas activas: todas finalizadas → Finalizado; alguna iniciada/finalizada → En desarrollo; ninguna iniciada → Pendiente. Sin hojas activas: Pendiente, 0/0. Archivar/restaurar modifica el conjunto visible, no borra los progresos previos.

La interfaz **Contenidos** ofrece Mapa ordenado, Tablero por sección y Comparativo. Las tres usan el mismo árbol y los resúmenes autoritativos del servidor. «Organizar contenidos y secciones» concentra las operaciones de configuración; fechas, última anotación y próximo paso están visibles en mapa y tarjetas. Seleccionar otra sección no copia estados ni notas.

### Conflictos

Todas las escrituras posteriores al alta requieren la `version` de la planificación y la incrementan. Versión obsoleta → 409 `content_conflict` sin cambios. Transacción y bloqueo del propietario serializan también escrituras de secciones diferentes de la misma planificación. GET de detalle toma el mismo bloqueo para un snapshot coherente.

El cliente espera confirmación antes de mostrar un movimiento guardado. Error de red conserva estado confirmado/borrador; 409 bloquea escrituras hasta recargar y revisar. La recarga conserva los borradores locales mientras la pantalla permanezca abierta. No se promete trabajo offline.

## Tareas personales previas (conservadas)

Implementado en `backend/core/kanban.py`, con sesión y CSRF de [E1](api-e1.md). Base `/api/`, JSON, barra final. Cada cuenta con rol académico tiene su propio tablero. Ni coordinación puede acceder al de otro propietario.

## Recurso `kanban-tasks/`

- `GET` → `{version, tasks: [{id,title,description,status,position,archived,created_at,updated_at}]}`. Devuelve activas y archivadas, sin paginación. Un tablero inexistente devuelve versión 0 y lista vacía sin crear registros.
- `GET <id>/` → detalle propio; ajeno o inexistente devuelve 404.
- `POST` con `{version,title,description?,status?,archived?}` → 201 con tablero completo actualizado. Por defecto `pending`, sin archivar; se agrega al final de la columna.
- `PATCH <id>/` con `{version,title?,description?,status?,archived?}` → 200 con tablero actualizado. Cambiar columna, archivar o restaurar conserva contenido y agrega al final del grupo destino.
- `PATCH <id>/` con `{version,direction:"up"|"down"}` → ordena un paso dentro de la columna activa o archivada; no se combina con edición de campos.
- `PATCH <id>/` con `{version,status?,position?}` → **arrastre tipo Trello**: cambia de columna y/o inserta en el índice `position` (se ajusta al rango). Reordena y compacta las posiciones de origen y destino. `position` no se combina con `direction`.
- `DELETE <id>/ {version}` → 200 con tablero actualizado, compacta posiciones e incrementa versión. Requiere confirmación UI; se conserva archivo reversible como alternativa. El servidor deriva propietario de la sesión; campos de propietario enviados no conceden autoridad.

Campos: título obligatorio no vacío (máximo 160), descripción opcional (máximo 10 000). Estados aprobados `pending` (Pendiente), `in_progress` (En curso), `done` (Hecho). `position` lo calcula el servidor al crear y ordenar; el cliente solo lo envía como índice destino al arrastrar.

## Orden, conflictos y recuperación

Todas las escrituras exigen la versión actual del **tablero**, incrementándola por operación aceptada. Se bloquea la fila del propietario durante la transacción, incluso en dos primeras creaciones simultáneas. El orden persiste por columna/archivo y se compacta tras mover tareas.

El tablero usa `@dnd-kit` con ratón, táctil y teclado. Cada tarjeta tiene un asa «Arrastrar …». Se mantienen el selector de estado y los botones Subir/Bajar como alternativa accesible; arrastrar no es la única vía. En la vista de archivadas el arrastre se desactiva, pero se puede restaurar con el botón. Un fallo de red revierte la tarjeta a su último estado confirmado; un conflicto 409 bloquea escrituras hasta recargar.

Versión obsoleta: 409 `{code:"kanban_conflict",detail:"…",current_version:N}`; no aplica cambios ni duplica tareas al repetir un POST con la versión anterior. El cliente debe recargar y revisar el resultado antes de reenviar. No hay rebase ni sobrescritura silenciosa.

El frontend espera confirmación antes de mover la tarjeta; un fallo conserva el estado confirmado y el borrador local mientras la pantalla permanezca abierta. No es almacenamiento offline. Tras conflicto se bloquean escrituras hasta recargar; el borrador del formulario se conserva para revisión. Hay aviso antes de abandonar un formulario modificado.

## Integración

«Tareas personales» conserva el antiguo tablero y sus datos. Crear/editar usa guardado explícito; mover usa selector, ordenar usa Subir/Bajar y archivar/restaurar usa botones. No requiere arrastrar.

Las tareas no se migran automáticamente a contenidos: no tienen contexto de materia/sección. Los modelos de planificación son adicionales; la migración `0007` no modifica `KanbanTask`.
