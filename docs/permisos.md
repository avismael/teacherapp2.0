# Permisos

Este documento distingue lo **implementado en E1** de lo que sigue **propuesto** para entregas posteriores. La decisión vigente de E1 está en [ADR 0002](decisions/0002-e1-acceso-matricula.md).

## Roles E1 (implementados)

Los roles son grupos estables de Django: `director`, `subdirector`, `secretary` y `teacher`. Un superusuario o una cuenta de administración técnica no recibe permisos académicos por ese hecho; necesita uno de esos grupos.

| Acción E1 | Docente (`teacher`) | Secretaría (`secretary`) | Dirección/Subdirección (`director`, `subdirector`) |
|---|---|---|---|
| Iniciar/cerrar sesión y consultar sesión | Sí | Sí | Sí |
| Consultar catálogos (años, secciones, materias) | Sí | Sí | Sí |
| Crear años, secciones y materias | No | No | Sí |
| Consultar estudiantes y matrículas | Solo su ámbito | Sí | Sí |
| Crear estudiantes y matrículas | No | Sí | No |
| Consultar docentes y asignaciones | Solo sus asignaciones | Sí | Sí |
| Crear asignaciones | No | No | Sí |
| Crear docentes y activar/desactivar | No | No | Sí |

Reglas aplicadas:

- Denegar por defecto. No equiparar superusuario de emergencia con rol académico.
- El docente solo ve sus asignaciones y las matrículas activas de las secciones asignadas. Los intentos directos a recursos ajenos devuelven 404 para no revelar su existencia.
- Secretaría no puede escribir asignaciones ni docentes; dirección/subdirección no pueden escribir estudiantes ni matrículas.
- La sesión anónima devuelve 401; una cuenta autenticada sin permiso devuelve 403.
- Los listados se filtran en el servidor. No se confía en filtros del navegador.
- Un docente solo es asignable si está activo y tiene el rol `teacher`.
- Una matrícula activa por estudiante y año; se conserva el historial de matrículas trasladadas o inactivas.
- El NIE identifica al estudiante y no se comparte entre registros.

## Permisos propuestos para E2–E8

Pendientes de confirmación con el centro. No deben implementarse como si estuvieran aprobados.

| Acción futura | Docente | Coordinación/dirección | Administración técnica |
|---|---|---|---|
| Asistencia y notas | Leer/escribir asignados abiertos | Consultar; edición excepcional por definir | No por defecto |
| Rúbricas y recuperación | Asignados según política | Supervisar/configurar según concesión | No por defecto |
| Reportes | Propio ámbito | Ámbito autorizado del centro | No por defecto |
| Cerrar/reabrir | Solicitar; concesión por confirmar | Concesión explícita y motivo | No por defecto |
| Kanban | Propio | Propio | Propio si usa la aplicación |
| Anecdótico/diario | Propio y visibilidad aprobada | Solo concesión explícita | No por defecto |
| Respaldar/restaurar | No | Solicitar | Sí, procedimiento controlado |

El cierre académico añadirá una restricción adicional; una concesión ordinaria no permitirá saltárselo. El registro anecdótico requiere aprobar visibilidad y retención antes de almacenar información real. La auditoría deberá registrar quién cambió qué y cuándo sin exponer contenido sensible a roles no autorizados.
