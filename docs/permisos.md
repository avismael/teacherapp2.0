# Permisos

Este documento distingue lo implementado en E1–E7 de lo que sigue propuesto. La decisión E1 está en [ADR 0002](decisions/0002-e1-acceso-matricula.md), refinada para matrícula en [ADR 0003](decisions/0003-permisos-matricula.md), y las reglas aprobadas de asistencia, notas, rúbricas/recuperación y cierres en [reglas académicas](reglas-academicas.md).

## Roles E1 (implementados)

Los roles son grupos estables de Django: `director`, `subdirector`, `secretary` y `teacher`. Un superusuario o una cuenta de administración técnica no recibe permisos académicos por ese hecho; necesita uno de esos grupos.

| Acción E1 | Docente (`teacher`) | Registro académico (`secretary`) | Dirección/Subdirección (`director`, `subdirector`) |
|---|---|---|---|
| Iniciar/cerrar sesión y consultar sesión | Sí | Sí | Sí |
| Consultar catálogos (años, secciones, materias) | Sí | Sí | Sí |
| Crear años, secciones y materias | No | No | Sí |
| Consultar estudiantes y matrículas | Solo su ámbito | Sí | Sí |
| Crear estudiantes y matrículas | No | Sí | Sí |
| Consultar docentes y asignaciones | Solo sus asignaciones | Sí | Sí |
| Crear asignaciones | No | No | Sí |
| Crear docentes y activar/desactivar | No | No | Sí |

Reglas aplicadas:

- Denegar por defecto. No equiparar superusuario de emergencia con rol académico.
- El docente solo ve sus asignaciones y las matrículas activas de las secciones asignadas. Los intentos directos a recursos ajenos devuelven 404 para no revelar su existencia.
- Registro académico no puede escribir asignaciones ni docentes. Dirección/subdirección y Registro académico gestionan estudiantes y matrículas; docentes no.
- La sesión anónima devuelve 401; una cuenta autenticada sin permiso devuelve 403.
- Los listados se filtran en el servidor. No se confía en filtros del navegador.
- Un docente solo es asignable si está activo y tiene el rol `teacher`.
- En la interfaz, Registro académico solo ve **Estudiantes** y **Matrículas**; el backend conserva la lectura de catálogos/asignaciones necesaria para validar la matrícula. Las demás funciones de ese módulo se definirán después con el centro.
- Una matrícula activa por estudiante y año; se conserva el historial de matrículas trasladadas o inactivas.
- El NIE identifica al estudiante y no se comparte entre registros. Dirección/subdirección y Registro académico registran el género (M/F obligatorio) y pueden corregir el de estudiantes existentes.

## Permisos E2 implementados

| Acción E2 | Docente | Registro académico | Dirección/Subdirección |
|---|---|---|---|
| Consultar jornadas | Solo secciones asignadas | Sí | Sí |
| Crear jornada | Sí, desde asignación propia | No | No |
| Corregir jornada | Todo el historial de secciones asignadas | No | Sí |
| Eliminar jornada | No | No | No |

El scoping se aplica en servidor. Un docente ajeno recibe 404 en detalle/corrección; una matrícula enviada debe estar activa y pertenecer a la sección. Registro académico tiene lectura sin escritura. Coordinación puede corregir, pero no abrir la jornada inicial. Un usuario con varios roles conserva la suma explícita de sus roles, no privilegios por ser superusuario.

## Permisos E3 implementados

| Acción E3 | Docente | Registro académico | Dirección/Subdirección |
|---|---|---|---|
| Consultar períodos, evaluaciones, notas y resultados | Solo sus asignaciones | Sí | Sí |
| Crear/editar períodos y evaluaciones | Solo sus asignaciones | No | Sí |
| Registrar/corregir notas | Solo sus asignaciones | No | Sí |
| Eliminar períodos/evaluaciones vacíos en período abierto | Solo sus asignaciones | No | Sí |
| Eliminar notas individuales por DELETE | No | No | No |

Reglas aplicadas:

- El docente gestiona períodos, evaluaciones y notas únicamente de sus asignaciones; un recurso ajeno devuelve 404 para no revelar su existencia.
- Registro académico solo consulta; las escrituras devuelven 403.
- La corrección de notas exige la versión vigente del período (optimista); una versión obsoleta produce conflicto `grading_conflict` sin sobrescribir.
- Las notas pendientes se representan sin valor y no equivalen a cero. El total de un período solo se informa cuando todas sus evaluaciones tienen nota y sus pesos suman 100%.
- El [incremento CRUD](api-crud.md) permite borrar períodos/evaluaciones vacíos; dependencias o historial bloquean el borrado. Las notas se corrigen con guardado versionado, sin DELETE individual.

## Permisos E4 implementados

| Acción E4 | Docente | Registro académico | Dirección/Subdirección |
|---|---|---|---|
| Consultar rúbricas, valoraciones y recuperación | Solo sus asignaciones | Sí | Sí |
| Crear/editar rúbrica y valorar | Solo sus asignaciones | No | Sí |
| Registrar recuperación | Solo sus asignaciones | No | Sí |
| Exportar/importar CSV (notas y rúbricas) | Solo sus asignaciones | No | Sí |

Reglas aplicadas:

- El docente gestiona rúbricas, recuperación y CSV únicamente de sus asignaciones; un recurso ajeno devuelve 404.
- Registro académico solo consulta; escrituras y exportaciones CSV devuelven 403.
- La rúbrica es versionada: editar su definición incrementa la versión y no recalcula valoraciones previas.
- La recuperación exige subtotal < 6.0; intentos no elegibles devuelven 400. La nota original se conserva.

## Permisos E5 implementados

| Acción E5 | Docente | Registro académico | Dirección/Subdirección |
|---|---|---|---|
| Consultar reportes | Solo sus asignaciones | Sí | Sí |
| Cerrar período | Sí, sus asignaciones (si completo) | No | Sí |
| Reabrir período con motivo | Sí, sus asignaciones | No | Sí |
| Editar dentro de un período cerrado | No | No | No |

Reglas aplicadas:

- El **docente** cierra y reabre los períodos de sus asignaciones; reabrir exige motivo y queda auditado. Coordinación también.
- Un período cerrado bloquea notas, recuperación, rúbricas, evaluaciones y CSV (`409 period_closed`); la lectura y exportación siguen permitidas.
- Registro académico solo consulta reportes.
- El cierre solo procede con evaluación, pesos 100 y sin notas pendientes.

## Reportes y justificantes implementados

- **Docente:** genera reportes de sus asignaciones y carga/valida justificantes de sus secciones. No accede al consolidado de todas las materias de una sección.
- **Registro académico y Subdirección:** generan reportes institucionales, incluido el consolidado por sección, y consultan/gestionan justificantes. No modifican la configuración de plantillas.
- **Dirección:** además de generar reportes, es la única que configura opciones institucionales y publica plantillas institucionales.
- Las plantillas personales docentes son privadas. Las plantillas institucionales son legibles por los roles autorizados.
- Un justificante requiere una entrada de permiso; su archivo se sirve solo dentro del ámbito autorizado. Validar registra al usuario.

## Permisos E6 implementados

Cada cuenta con rol académico solo consulta y modifica **su tablero**. No hay excepción de lectura para dirección/subdirección sobre tareas ajenas. El propietario procede de la sesión; listas, detalle y escrituras se filtran en servidor. Tarea ajena devuelve 404; sin rol 403 y anónimo 401. Archivo reversible y DELETE propio confirmado/versionado. No se conceden privilegios académicos mediante tareas.

**Adaptación curricular:** las planificaciones también son privadas por propietario, incluida coordinación. Se comparten definiciones solo entre sus asignaciones propias con materia, grado y año compatibles. El seguimiento exige una asignación vinculada y actualmente propia/contextualmente válida; cambiar el titular revoca el acceso sin borrar su historia. No se puede insertar un nodo de otro plan ni registrar avance en una unidad/padre o contenido archivado. `content_conflict` rechaza versiones obsoletas. El progreso curricular no escribe notas, asistencia ni cierres.

## Incremento CRUD seguro

El [CRUD seguro](api-crud.md) mantiene roles de E1 para editar/eliminar: catálogos/cuentas/asignaciones por coordinación; estudiantes/matrículas por dirección, subdirección y registro académico. Períodos, evaluaciones, rúbricas y recuperaciones siguen ámbito docente/coordinación y bloqueo por cierre. Un docente+registro académico no escribe en asignaciones ajenas por tener lectura institucional. La auditoría de eliminaciones es solo de coordinación; excluye tareas y nodos privados.

La jerarquía institucional aprobada es **Dirección → Subdirección → Registro académico → Docentes**. Dirección y Subdirección pueden realizar el mismo CRUD de estudiantes y matrículas que Registro académico; esto no les concede escritura sobre tareas/contenidos privados ni elimina los bloqueos por historial. La etiqueta visible es **Registro académico**; el grupo interno sigue siendo `secretary` y el usuario demo `secretaria`.

## Permisos E7 implementados

| Acción E7 | Docente | Registro académico | Dirección/Subdirección |
|---|---|---|---|
| Crear, listar, leer, editar y archivar diario/anecdótico | Solo sus propias entradas | No | No |
| Consultar historial | Solo sus propias entradas | No | No |
| Descargar PDF identificado o seudonimizado | Solo sus propias entradas | No | No |

Reglas aplicadas:

- El autor se fija desde la sesión; no se acepta `owner` del cliente.
- Lista, detalle, historial, archivo, restauración y PDF se filtran primero por propietario. Un ID ajeno devuelve 404; una cuenta sin rol docente devuelve 403.
- Dirección, Subdirección, Registro académico y superusuario técnico no reciben acceso a entradas ajenas, aunque tengan permisos administrativos en otros módulos.
- El anecdótico usa versión identificada para expediente o seudonimizada para análisis; el diario reflexivo no lleva estudiante. Ocultar identidad estructurada no anonimiza texto libre; el autor debe revisarlo antes de compartir.
- No hay DELETE, exportación masiva ni búsqueda global por contenido. Archivar es reversible y conserva historia.
- Retención formal, responsable y aceptación de uso siguen pendientes; no almacenar datos reales todavía.

## Convivencia escolar implementada

- **Docente:** registra, consulta y corrige sus propios eventos en sus secciones asignadas; imprime 001 de sus estudiantes y consulta 002 de sus secciones.
- **Dirección/Subdirección:** consultan todo el centro, corrigen o anulan cualquier evento con motivo y supervisan los consolidados.
- **Registro académico:** sin acceso.
- El 002 imprime únicamente al orientador del grupo (`Section.lead_teacher`); si falta, no se imprime.
- Toda anulación/corrección conserva autor, fecha y motivo; no hay DELETE.
- Los 15 deméritos generan alerta para revisión de Dirección, no no-promoción automática.

## Permisos propuestos para E8

| Acción futura | Docente | Coordinación/dirección | Administración técnica |
|---|---|---|---|
| Respaldar/restaurar | No | Solicitar | Sí, procedimiento controlado |
