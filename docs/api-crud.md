# Contrato CRUD seguro

Extiende [E1](api-e1.md), [E3](api-e3.md), [E4](api-e4.md) y [E6](api-e6.md). Sesión, CSRF y permisos existentes. Base `/api/`, barra final. [Ficha](tasks/CRUD.md) y [evidencia](acceptance/crud.md).

## Edición

- `PATCH <recurso>/<id>/` en años, secciones, materias, estudiantes, matrículas, asignaciones y docentes. Mismos campos/roles de E1. Contraseña omitida al editar conserva la actual; nunca se devuelve.
- La sección con matrículas/asignaciones no cambia de año ni grado. Una matrícula con historial no cambia de estudiante/sección: retirar y crear otra. Una asignación con registros no cambia de contexto.
- Períodos: nombre/fechas; asignación inmutable y `version` de solo lectura. Evaluaciones: nombre/peso, suma ≤100 y nombre único por período; no se trasladan entre períodos.
- Rúbrica conserva PUT versionado. Recuperación conserva PATCH de valor, sin trasladar período/matrícula.
- Lectura institucional no concede escritura institucional a un docente+registro académico: para escribir necesita ser titular o coordinación.

## Eliminación

| Ruta DELETE | Condición | Éxito |
|---|---|---|
| `academic-years/<id>/`, `sections/<id>/`, `subjects/<id>/` | Sin referencias | 204 |
| `students/<id>/`, `enrollments/<id>/` | Sin matrículas/historial, respectivamente; dirección/subdirección/registro académico | 204 |
| `assignments/<id>/`, `teachers/<id>/` | Sin referencias; cuentas técnicas protegidas | 204 |
| `periods/<id>/` | Abierto, sin evaluaciones, recuperaciones ni historial de cierre | 204 |
| `evaluations/<id>/` | Período abierto; sin notas ni valoraciones; puede incluir definición de rúbrica no valorada | 204 |
| `rubrics/<id>/` | Período abierto; sin valoraciones de esa evaluación | 204 |
| `recoveries/<id>/` | Período abierto; conserva notas originales y recalcula resultados sin recuperación | 204 |
| `kanban-tasks/<id>/` con `{version}` | Propietario y versión vigente | 200 con tablero actualizado |
| `content-plans/<id>/nodes/<node_id>/` con `{version}` | Propietario, versión vigente, sin hijos ni progreso en ninguna sección | 200 con plan actualizado |

No se expone DELETE de programas completos, jornadas de asistencia, notas individuales, valoraciones o historial. Quitar una nota sigue el guardado versionado de notas pendientes.

Dependencias: `409 {code:"cannot_delete", detail:"…", blockers:["Matrículas", …]}`. La transacción no deja una auditoría de éxito si falla el borrado. Cierre académico: `409 period_closed`. Ámbito ajeno: 404; rol sin permiso: 403; sin sesión: 401. Versiones de tablero/plan obsoletas conservan su contrato de conflicto.

El borrado de evaluación incrementa la versión del período para invalidar una cuadrícula con columnas antiguas. Eliminar recuperación o rúbrica sin valorar no altera las notas originales ni esa versión. Tareas y nodos compactan su orden e incrementan la versión del tablero/plan; el nodo puede limpiar su metadato interno `ContentBoardOrder`, nunca seguimiento.

## Auditoría

`GET deletion-audit/` y `GET deletion-audit/<id>/`, solo dirección/subdirección. Lista paginada de `{id,entity,object_id,label,actor_name,created_at,snapshot}` ordenada por fecha descendente. No admite escrituras.

`DeletionAudit` conserva entidad/ID/etiqueta, actor protegido, fecha y referencias de contexto mínimas (incluye valor eliminado de recuperación). No copia contraseñas ni descripciones privadas. Tareas y nodos privados no entran en el registro compartido. No es una copia completa restaurable del objeto borrado.

## Interfaz

**Editar** precarga el formulario; **Guardar cambios** envía PATCH y **Cancelar edición** descarta el formulario. La contraseña de docente solo se envía si se escribe una nueva. Administración recorre todas las páginas para mostrar registros y opciones.

**Eliminar** abre un diálogo nativo con foco inicial en **Cancelar**, confirmación explícita y Escape. Ante rechazo/red permanece abierto con explicación y permite reintentar; el listado solo cambia tras éxito del servidor. Matrículas ofrecen **Retirar/Reactivar** y docentes **Desactivar/Activar**. Los controles académicos respetan el cierre. Períodos/evaluaciones se configuran también en secciones aún sin estudiantes.
