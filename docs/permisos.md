# Permisos propuestos

Matriz funcional pendiente de ratificación en E1. «Asignado» exige asignación vigente y pertenencia del recurso al mismo ámbito. No hay acceso anónimo a datos académicos.

| Acción | Docente | Coordinación/dirección | Administración técnica |
|---|---|---|---|
| Consultar inicio y estado básico | Sí | Sí | Sí |
| Gestionar usuarios y asignaciones | No | Sí, según concesión | Solo aprovisionamiento autorizado |
| Matrícula y catálogos | Consultar asignados | Gestionar | No por defecto |
| Asistencia y notas | Leer/escribir asignados abiertos | Consultar; edición excepcional por definir | No por defecto |
| Rúbricas y recuperación | Asignados según política | Supervisar/configurar según concesión | No por defecto |
| Reportes | Propio ámbito | Ámbito autorizado del centro | No por defecto |
| Cerrar/reabrir | Solicitar; concesión por confirmar | Concesión explícita y motivo | No por defecto |
| Kanban | Propio | Propio | Propio si usa la aplicación |
| Anecdótico/diario | Propio y visibilidad aprobada | Solo concesión explícita | No por defecto |
| Respaldar/restaurar | No | Solicitar | Sí, procedimiento controlado |

## Aplicación

- Denegar por defecto. No equiparar usuario técnico, superusuario de emergencia y rol académico.
- Filtrar listados y comprobar permisos por objeto y por campo en altas/cambios.
- Validar pertenencia de IDs relacionados: no aceptar una matrícula ajena en una evaluación propia.
- Importaciones y exportaciones aplican el mismo alcance. No confiar en filtros enviados por el navegador.
- Probar dos docentes con ámbitos distintos, sesión expirada, usuario inactivo e intento directo contra API.
- Cierre académico añade una restricción a los permisos; la concesión ordinaria no permite saltárselo.

El registro anecdótico requiere aprobar visibilidad y retención antes de almacenar información real. Auditoría debe registrar quién cambió qué y cuándo sin exponer contenido sensible a roles no autorizados.
