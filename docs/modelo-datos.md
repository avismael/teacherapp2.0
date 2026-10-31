# Modelo de datos

## Implementado en E1 y E2

Nombres físicos en `backend/core/models.py`; migraciones `core/migrations/0001_initial.py` y `0002_attendancesession_attendanceentry_attendanceaudit_and_more.py`. PostgreSQL es la base de despliegue; SQLite solo se admite de forma explícita en desarrollo/pruebas. `core.0002` está aplicada en desarrollo.

| Entidad | Campos y restricciones implementadas |
|---|---|
| `AcademicYear` | `name` único, `start_date` y `end_date` opcionales; `clean()` rechaza fechas invertidas; `created_at`. Para abrir asistencia ambos límites son obligatorios. |
| `Subject` | `name` único; `created_at`. |
| `Section` | `academic_year` (`PROTECT`), `grade`, `name`; único por año/grado/nombre; `created_at`. |
| `Student` | `nie` textual único (conserva ceros), `first_name`, `last_name`, `full_name`; `created_at`. |
| `Enrollment` | `student`, `section`, `academic_year` derivado de la sección y no editable, `status` (`active`/`withdrawn`), `created_at`. Único estudiante/sección; una sola matrícula activa por estudiante/año; estado validado por `CheckConstraint`. |
| `Assignment` | `teacher`, `subject`, `section`, `academic_year` derivado, `created_at`; único docente/materia/sección. Solo usuarios activos con rol `teacher` pueden recibir asignaciones. |
| `AttendanceSession` | `assignment` (`PROTECT`), `section` derivada de la asignación (`PROTECT`), `date`, `shift` (`morning`/`afternoon`), `version >= 1`, `created_by` (`PROTECT`), timestamps. Única por sección/fecha/turno. |
| `AttendanceEntry` | `session`, `enrollment` (`PROTECT`), `status` (`present`/`absent`/`permission`/`escape`), timestamps. Única por jornada/matrícula. Un pendiente se representa sin fila y se serializa como `status: null`. |
| `AttendanceAudit` | `session`, acción `created`/`corrected`, versión positiva, actor (`PROTECT`), cambios JSON y fecha. Única por jornada/versión. |
| Roles | Grupos Django `director`, `subdirector`, `secretary`, `teacher`; sin permisos académicos automáticos para superusuario. |

Reglas de integridad:

- Claves foráneas con `PROTECT`: no se borra historia académica al eliminar un año, sección, materia, usuario o matrícula relacionados.
- El año de matrícula y asignación siempre procede de la sección; el cliente no puede imponerlo.
- El traslado se representa retirando la matrícula anterior (`status=withdrawn`) y creando una nueva; la anterior se conserva. La API admite el cambio de estado por PATCH; la interfaz de traslado todavía no está expuesta.
- Los docentes solo consultan sus asignaciones, matrículas activas y asistencia de secciones asignadas. Los listados se filtran en backend.
- El NIE es el identificador funcional del estudiante; no se convierte a entero ni se reutiliza.
- La jornada se comparte entre asignaciones de la misma sección: su clave es sección/fecha/turno, aunque se abra desde una asignación.
- La corrección usa bloqueo transaccional y versión optimista. Solo modifica el roster activo completo; omitir una matrícula activa la devuelve a Pendiente. Los detalles de matrículas retiradas permanecen consultables y no se reescriben.
- No hay ruta de eliminación de asistencia. Las cascadas `AttendanceSession` → detalle/auditoría son una regla de integridad interna, no una operación expuesta por API.

Índices E2: las tres restricciones únicas crean índices para sección/fecha/turno, jornada/matrícula y jornada/versión; las claves foráneas conservan sus índices de Django. No se añadió un índice secundario especulativo: las consultas reales se filtran por sección/asignación, fecha y turno y deben medirse antes de incorporar otro.

## Entidades previstas para entregas posteriores

Los nombres son conceptuales y no están implementados.

| Entidad | Relaciones y restricciones previstas |
|---|---|
| Centro | Único inicialmente; configuración institucional sin asumir multitenencia. |
| Período | Períodos evaluativos pertenecen al año; calendario y reglas pendientes. |
| Evaluación / nota | Evaluación pertenece a asignación/período; una nota por evaluación y matrícula, nullable para pendiente; decimal y autor. |
| Regla académica | Versión, vigencia y configuración validada; referenciada por resultados. |
| Rúbrica / criterio / nivel / valoración | Definición versionada; conservar versión utilizada al evaluar. |
| Recuperación | Referencia al resultado original, intento y resultado; no sobrescribir origen. |
| Cierre | Ámbito, versión/fecha, autor y estado; eventos de reapertura con motivo. |
| Tablero / tarea | Propietario, estado y orden; vínculos académicos opcionales y autorizados. |
| Anecdótico / entrada de diario | Autor, ámbito, fecha, contenido y visibilidad restringida. |
| Importación / auditoría | Fuente, resumen, incidencias, ejecutor y cambios relevantes; sin duplicar expedientes en logs. |

## Integridad e historial

Claves foráneas y restricciones de base de datos respaldan la validación de API. No borrar en cascada historia académica por eliminar un usuario, una matrícula o una evaluación utilizada; definir archivo/inactivación por dominio. En E2 la API no ofrece DELETE y las relaciones históricas relevantes usan `PROTECT`; esto no establece borrado lógico universal para otros módulos.

Registrar creación/actualización y autor en operaciones relevantes. Separar datos personales de agregados públicos. Las bajas, retención y anonimización deben acordarse antes del piloto. Los índices futuros se derivarán de consultas reales por año, sección, asignación, matrícula y fecha.
