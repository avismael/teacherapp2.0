# CRUD — edición y eliminación segura

## Alcance aprobado

- Dependencias: E1–E6 y navegación/dashboard. Rama `feat/crud`, desde `feat/ui-dashboard`.
- Responsable de integración: coordinador; implementación backend/frontend, documentación y grafo integradas en este incremento, sin agentes concurrentes.
- Archivos: `backend/core/{api,serializers,models,deletion,kanban,curriculum,urls}.py`, migración `0012`, pruebas CRUD; componentes administrativos y operativos, API cliente y estilos; documentación de contrato/evidencia y grafo.
- Edición de catálogos, estudiantes, matrículas, asignaciones, cuentas docentes, períodos y evaluaciones. Contraseña opcional al editar docente.
- Borrado de registros vacíos; matrícula con historial se retira, docente con registros se desactiva, contenido seguido se archiva. Asistencia no se elimina.
- Confirmación de toda eliminación y auditoría mínima consultable por coordinación; tareas/contenidos privados no se exponen en esa auditoría.

## Criterios

| ID | Criterio | Evidencia |
|---|---|---|
| AC-CRUD-01 | Edición precargada, PATCH, cancelar y errores conservando formulario | Pruebas frontend y Chromium |
| AC-CRUD-02 | DELETE vacío confirmado; dependencias devuelven 409 con motivos sin cascada histórica | Pruebas backend y Chromium |
| AC-CRUD-03 | Permisos y ámbito, incluido docente+registro académico; cierres bloquean borrados académicos | Pruebas PostgreSQL |
| AC-CRUD-04 | Auditoría transaccional solo de borrados aceptados; consulta exclusiva de coordinación | Pruebas backend/frontend y Chromium |
| AC-CRUD-05 | Tareas/nodos borrables con versión; hijos/progreso bloquean nodos; archivo se conserva | Pruebas PostgreSQL y Chromium |
| AC-CRUD-06 | Suite completa, TypeScript/build, migraciones, documentación y grafo vigentes | [Evidencia](../acceptance/crud.md) |

Estado: verificado técnicamente e integrado en `main` con `c9fe5eb`; autorización de uso del propietario pendiente de registro ([ADR 0006](../decisions/0006-aceptacion-por-autorizacion.md)).
