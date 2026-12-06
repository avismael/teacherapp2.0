# Modelo de datos

## Implementado en E1–E7

Nombres físicos en `backend/core/models.py`; migraciones `core/migrations/0001_initial.py` a `0017_convivencia.py`, aplicadas en desarrollo. PostgreSQL es la base de despliegue; SQLite solo se admite de forma explícita en desarrollo/pruebas.

| Entidad | Campos y restricciones implementadas |
|---|---|
| `AcademicYear` | `name` único, `start_date` y `end_date` opcionales; `clean()` rechaza fechas invertidas; `created_at`. Para abrir asistencia ambos límites son obligatorios. |
| `Subject` | `name` único; `created_at`. |
| `Section` | `academic_year` (`PROTECT`), `grade`, `name`, `shift` (`morning`/`afternoon`/`night`), `lead_teacher` opcional (orientador del grupo); único por año/grado/nombre; `created_at`. |
| `Student` | `nie` textual único (conserva ceros), `first_name`, `last_name`, `gender` (`male`/`female`/`unspecified`), `full_name`; `created_at`. Las altas exigen M/F; `unspecified` queda solo para datos heredados. |
| `Enrollment` | `student`, `section`, `academic_year` derivado de la sección y no editable, `status` (`active`/`withdrawn`), `created_at`. Único estudiante/sección; una sola matrícula activa por estudiante/año; estado validado por `CheckConstraint`. |
| `Assignment` | `teacher`, `subject`, `section`, `academic_year` derivado, `created_at`; único docente/materia/sección. Solo usuarios activos con rol `teacher` pueden recibir asignaciones. |
| `AttendanceSession` | `assignment` (`PROTECT`), `section` derivada de la asignación (`PROTECT`), `date`, `shift` (`morning`/`afternoon`), `version >= 1`, `created_by` (`PROTECT`), timestamps. Única por sección/fecha/turno. |
| `AttendanceEntry` | `session`, `enrollment` (`PROTECT`), `status` (`present`/`absent`/`permission`/`escape`), timestamps. Única por jornada/matrícula. Un pendiente se representa sin fila y se serializa como `status: null`. |
| `AttendanceAudit` | `session`, acción `created`/`corrected`, versión positiva, actor (`PROTECT`), cambios JSON y fecha. Única por jornada/versión. |
| `GradingRule` | Regla de calificación versionada (singleton): `version`, `scale_min`/`scale_max`, `decimal_places`, `passing_grade`, `weighting_scheme`, `rounding_scheme`. E3 siembra la versión 1. |
| `Period` | `assignment` (`PROTECT`), `name`, fechas opcionales, `version >= 1` (optimista para notas), `closed`, `closed_at`, `closed_by` (cierre). Único por asignación/nombre. |
| `Evaluation` | `period` (`CASCADE`), `name`, `weight` Decimal 2 cifras con `0 < weight <= 100`. Única por período/nombre. |
| `Grade` | `evaluation` (`CASCADE`), `enrollment` (`PROTECT`), `value` Decimal 2 cifras (0–10) o `null` = pendiente. Única por evaluación/matrícula. |
| `Rubric` | OneToOne a `Evaluation`, `version` positiva. Representa la definición vigente de la rúbrica. |
| `RubricCriterion` | `rubric` (`CASCADE`), `name`, `weight` Decimal 2 cifras con `0 < weight <= 100`. |
| `RubricLevel` | `criterion` (`CASCADE`), `name`, `description`, `points` Decimal 2 cifras (0–10). |
| `RubricEvaluation` | `evaluation`, `enrollment`, `rubric_version`, `snapshot` JSON (criterios/niveles utilizados), `score`. Única por evaluación/matrícula; conserva la versión histórica. |
| `Recovery` | `period`, `enrollment`, `value` Decimal 2 cifras (0–6, topado al guardar). Única por período/matrícula. |
| `ClosureAudit` | `period`, acción `closed`/`reopened`, actor, `reason` (motivo de reapertura) y fecha. Historial de cierre/reapertura. |
| `KanbanBoard` | Propietario OneToOne y versión optimista (comienza en 0). Todas las operaciones se restringen al propietario, incluida coordinación. |
| `KanbanTask` | Tablero, título (160), descripción, estado validado (`pending`/`in_progress`/`done`), posición, archivo reversible y timestamps. Orden persistente por columna/archivo. |
| `ContentPlan` | Propietario, materia, año, grado, título y versión (inicial 1). **Único por propietario/materia/año/grado**; las secciones se derivan de sus asignaciones, no de vínculos manuales. `0009` unifica programas duplicados previos. |
| `ContentNode` | Plan, padre opcional (`PROTECT`), nivel validado Unidad/Tema/Subtema, título, descripción, posición entre hermanos y archivo. Identidad/padre/nivel estables tras creación por API. |
| `ContentProgress` | Nodo + asignación únicos (`PROTECT`); estado Pendiente/En desarrollo/Finalizado, inicio, finalización y próximo paso. Una fila por contenido seguido/sección. |
| `ContentFollowUp` | Historial append-only por API: progreso, actor, estado anterior/nuevo, nota, próximo paso y fecha. No se sobrescribe al cambiar el estado ni archivar. |
| `JournalEntry` | Autor, tipo diario/anecdótico, asignación, año derivado, estudiante opcional, nodo E6 opcional, fecha, contenido, medida, seguimiento, archivo y versión. Anecdótico exige matrícula activa; diario no lleva estudiante. |
| `JournalEntryRevision` | Snapshot append-only por entrada/versión: actor, acción creación/edición/archivo/restauración, fecha y campos editables. Sin update/delete por API. |
| `ConductEvent` | Evento de convivencia por estudiante/sección: fecha, tipo demérito/redención/reconocimiento, código, descripción, quién registra, responsable de redención, constancia del estudiante, estado activo/anulado y reemplazo. Sin borrado físico. |
| `ContentBoardOrder` | Orden visual del tablero por nodo + asignación (único). Independiente de `ContentNode.position`; sin fila se usa el orden curricular como respaldo. |
| `AttendanceJustification` | Jornada + matrícula únicas; archivo privado, nota, estado pendiente/cargado/validado, autor de carga y validación. |
| `ReportSettings` | Configuración institucional: institución, código de centro, departamento, municipio, distrito, logotipo privado, bloques permitidos/obligatorios, orientaciones y color. Solo Dirección la modifica. |
| `ReportTemplate` | Plantilla de reporte por propietario/tipo/nombre; configuración JSON, versión e indicador institucional. |
| `DeletionAudit` | Entidad/ID/etiqueta, actor (`PROTECT`), fecha y referencias mínimas JSON; sobrevive al objeto borrado, consulta solo coordinación. Excluye tareas/nodos privados. |
| Roles | Grupos Django `director`, `subdirector`, `secretary`, `teacher`; sin permisos académicos automáticos para superusuario. |

Reglas de integridad:

- E6 curricular: jerarquía y compatibilidad docente/materia/grado/año validadas en servidor. Solo hojas activas de tipo tema/subtema reciben progreso manual; padres resumen hojas activas. El archivo de antecesor no borra el archivo individual de descendientes ni el historial. Versión de plan y bloqueo del propietario serializan escrituras; no se convierten temas con seguimiento en padres.

- Claves foráneas con `PROTECT`: no se borra historia académica al eliminar un año, sección, materia, usuario o matrícula relacionados.
- El año de matrícula y asignación siempre procede de la sección; el cliente no puede imponerlo.
- El traslado se representa retirando la matrícula anterior (`status=withdrawn`) y creando una nueva; la anterior se conserva. La interfaz ofrece Retirar/Reactivar y alta de matrícula. Con historial, no se permite mover su identidad por PATCH.
- Los docentes solo consultan sus asignaciones, matrículas activas y asistencia de secciones asignadas. Los listados se filtran en backend.
- El NIE es el identificador funcional del estudiante; no se convierte a entero ni se reutiliza.
- La jornada se comparte entre asignaciones de la misma sección: su clave es sección/fecha/turno, aunque se abra desde una asignación.
- La corrección usa bloqueo transaccional y versión optimista. Solo modifica el roster activo completo; omitir una matrícula activa la devuelve a Pendiente. Los detalles de matrículas retiradas permanecen consultables y no se reescriben.
- No hay ruta de eliminación de asistencia. Las cascadas `AttendanceSession` → detalle/auditoría son una regla de integridad interna, no una operación expuesta por API.

Reglas de cálculo E3:

- La nota pendiente se representa sin fila `Grade` (`value: null` en serialización) y no equivale a cero; escribir `0.00` sí es una nota real.
- La suma de pesos de las evaluaciones de un período no puede superar 100%; un período publica totales solo cuando sus pesos suman exactamente 100 y todas sus evaluaciones tienen nota.
- El cálculo usa aritmética decimal (`Decimal`/`ROUND_HALF_UP`) y redondea únicamente el PF a 2 decimales; los subtotales conservan precisión completa. PF promedia todos los períodos creados y cada total pendiente aporta 0.00. La regla se identifica por `GradingRule.version`.
- [CRUD](api-crud.md) permite DELETE solo de períodos/evaluaciones vacíos y abiertos; las cascadas `Period` → `Evaluation` → `Grade` no autorizan perder historia. La corrección de notas se hace por `grades/bulk/` con la versión optimista del período, sin DELETE individual.

Reglas E4:

- La rúbrica se valora con criterios ponderados: `nota = Σ(nivel.points × criterio.weight) / 100`. Cada `RubricEvaluation` guarda una instantánea (`rubric_version` + criterios/niveles utilizados), de modo que editar la rúbrica no recalcula valoraciones ya emitidas.
- La recuperación es elegible solo con subtotal menor que 6.0; se topa a 6.0 y reemplaza al subtotal únicamente si es mayor. La nota original (las filas `Grade`) no se modifica.
- El CSV (notas y rúbricas) es atómico: cualquier error impide aplicar el lote; la exportación neutraliza contenido interpretable como fórmula.

Reglas E5:

- El cierre es por período de materia; `Period.closed` bloquea escrituras de notas, recuperación, rúbricas, evaluaciones y CSV; la lectura sigue permitida. `ClosureAudit` conserva cada cierre/reapertura con autor, fecha y motivo.
- Cerrar exige evaluación, pesos 100 y sin notas pendientes; reabrir exige motivo. Un período cerrado no se modifica sin esa trazabilidad.
- Los reportes solo incluyen notas (no asistencia) y muestran pendientes explícitos, sin inventar totales.

Índices E2: las tres restricciones únicas crean índices para sección/fecha/turno, jornada/matrícula y jornada/versión; las claves foráneas conservan sus índices de Django. No se añadió un índice secundario especulativo: las consultas reales se filtran por sección/asignación, fecha y turno y deben medirse antes de incorporar otro. En E3 las unicidades de período/matrícula, evaluación/nombre y nota/evaluación/matrícula crean sus índices; se filtra por asignación y período.

## Entidades previstas para entregas posteriores

Los nombres son conceptuales y no están implementados.

| Entidad | Relaciones y restricciones previstas |
|---|---|
| Centro | Único inicialmente; configuración institucional sin asumir multitenencia. |
| Importación / auditoría | Fuente, resumen, incidencias, ejecutor y cambios relevantes; sin duplicar expedientes en logs. |

## Integridad e historial

Claves foráneas y restricciones de base de datos respaldan la validación de API. No borrar en cascada historia académica por eliminar un usuario, una matrícula o una evaluación utilizada; usar retiro/desactivación/archivo según dominio. Asistencia no ofrece DELETE. El borrado seguro de [CRUD](api-crud.md) inspecciona dependencias y registra auditoría transaccional, incluso cuando la relación interna es CASCADE; esto no establece borrado lógico universal.

Registrar creación/actualización y autor en operaciones relevantes. Separar datos personales de agregados públicos. Las bajas, retención y anonimización deben acordarse antes del piloto. Los índices futuros se derivarán de consultas reales por año, sección, asignación, matrícula y fecha.
