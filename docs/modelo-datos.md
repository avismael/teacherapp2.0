# Modelo de datos propuesto

Los nombres son conceptuales; las migraciones definirán los nombres físicos. No se declara un esquema implementado.

| Entidad | Relaciones y restricciones previstas |
|---|---|
| Centro | Único inicialmente; configuración institucional sin asumir multitenencia. |
| Usuario / perfil docente / rol | Identidad autenticada, estado activo y concesiones explícitas. |
| Año lectivo / período | Fechas, estado y versión de configuración; períodos pertenecen al año. |
| Sección / materia | Sección asociada al año; catálogo de materias. |
| Estudiante / matrícula | Matrícula estudiante-sección-año; historial de estado; criterio de identificador aprobado antes de importar. |
| Asignación docente | Docente-materia-sección-año; impedir duplicados equivalentes. |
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
