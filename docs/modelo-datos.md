# Modelo de datos

## Implementado en E1

Nombres físicos en `backend/core/models.py`; migración `core/migrations/0001_initial.py`. PostgreSQL es la base de despliegue; SQLite solo se admite de forma explícita en desarrollo/pruebas.

| Entidad | Campos y restricciones implementadas |
|---|---|
| `AcademicYear` | `name` único, `start_date` y `end_date` opcionales; `clean()` rechaza fechas invertidas; `created_at`. |
| `Subject` | `name` único; `created_at`. |
| `Section` | `academic_year` (`PROTECT`), `grade`, `name`; único por año/grado/nombre; `created_at`. |
| `Student` | `nie` textual único (conserva ceros), `first_name`, `last_name`, `full_name`; `created_at`. |
| `Enrollment` | `student`, `section`, `academic_year` derivado de la sección y no editable, `status` (`active`/`withdrawn`), `created_at`. Único estudiante/sección; una sola matrícula activa por estudiante/año; estado validado por `CheckConstraint`. |
| `Assignment` | `teacher` (usuario), `subject`, `section`, `academic_year` derivado, `created_at`; único docente/materia/sección. Solo usuarios activos con rol `teacher` pueden recibir asignaciones. |
| Roles | Grupos Django `director`, `subdirector`, `secretary`, `teacher`; sin permisos académicos automáticos para superusuario. |

Reglas de integridad:

- Claves foráneas con `PROTECT`: no se borra historia académica al eliminar un año, sección, materia o usuario relacionado.
- El año de matrícula y asignación siempre procede de la sección; el cliente no puede imponerlo.
- El traslado se representa retirando la matrícula anterior (`status=withdrawn`) y creando una nueva; la anterior se conserva. La API admite el cambio de estado por PATCH; la interfaz de traslado todavía no está expuesta y queda como pendiente de uso.
- Los docentes solo consultan sus asignaciones y las matrículas activas de sus secciones. Los listados se filtran en el backend.
- El NIE es el identificador funcional del estudiante; no se convierte a entero ni se reutiliza.

## Entidades previstas para entregas posteriores

Los nombres son conceptuales y no están implementados.

| Entidad | Relaciones y restricciones previstas |
|---|---|
| Centro | Único inicialmente; configuración institucional sin asumir multitenencia. |
| Año lectivo / período | Períodos evaluativos pertenecen al año; calendario y reglas pendientes. |
| Asistencia | Matrícula, fecha, ámbito aprobado y estado; unicidad por clave de registro acordada. |
| Evaluación / nota | Evaluación pertenece a asignación/período; una nota por evaluación y matrícula, nullable para pendiente; decimal y autor. |
| Regla académica | Versión, vigencia y configuración validada; referenciada por resultados. |
| Rúbrica / criterio / nivel / valoración | Definición versionada; conservar versión utilizada al evaluar. |
| Recuperación | Referencia al resultado original, intento y resultado; no sobrescribir origen. |
| Cierre | Ámbito, versión/fecha, autor y estado; eventos de reapertura con motivo. |
| Tablero / tarea | Propietario, estado y orden; vínculos académicos opcionales y autorizados. |
| Anecdótico / entrada de diario | Autor, ámbito, fecha, contenido y visibilidad restringida. |
| Importación / auditoría | Fuente, resumen, incidencias, ejecutor y cambios relevantes; sin duplicar expedientes en logs. |

## Integridad e historial

Claves foráneas y restricciones de base de datos respaldan la validación de API. No borrar en cascada historia académica por eliminar un usuario, una matrícula o una evaluación utilizada; definir archivo/inactivación por dominio. No asumir borrado lógico universal.

Registrar creación/actualización y autor en operaciones relevantes. Separar datos personales de agregados públicos. Las bajas, retención y anonimización deben acordarse antes del piloto. Los índices se derivarán de consultas reales por año, sección, asignación, matrícula y fecha.
