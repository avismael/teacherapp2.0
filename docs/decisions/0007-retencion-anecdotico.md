# ADR 0007 — Retención y borrado del anecdótico: solo el autor, sin vencimiento

Estado: **aprobada por el usuario el 2026-12-06**. Cierra la política de retención que E7 mantenía pendiente.

## Contexto

E7 guarda el anecdótico y el diario reflexivo con un modelo *append-only*: cada edición agrega una revisión inmutable, las claves foráneas usan `PROTECT` y no existe ni borrado ni purga. Esa forma protege la trazabilidad, pero deja el contenido sensible de un estudiante almacenado para siempre y sin ninguna vía de supresión, ni siquiera para quien lo escribió.

Antes de habilitar datos de estudiantes reales hacía falta decidir plazo, alcance del borrado y responsable. El usuario decidió el 2026-12-06:

1. **Sin vencimiento automático:** se conserva indefinidamente hasta que el autor decida borrar.
2. **Borrado total:** desaparece la entrada completa con todo su historial de revisiones.
3. **Solo el autor:** nadie más puede borrar; si pierde el acceso, la entrada permanece.

## Decisión

- **Plazo:** no hay plazo de vencimiento ni archivo automático. Ninguna tarea programada destruye contenido por antigüedad.
- **Quién borra:** únicamente el **autor** de la entrada, sobre sus propias entradas de diario y anecdótico, dentro del ámbito en el que las creó.
- **Qué se destruye:** la entrada y **todas sus revisiones**. El borrado es físico y definitivo: no queda el contenido, ni el texto libre, ni una constancia de que existió.
- **Quién no puede borrar:** dirección, subdirección, coordinación, registro académico y cualquier administrador de la aplicación. Tampoco el soporte técnico ni el propietario del producto. Si el autor egresa o pierde acceso, sus entradas quedan **archivadas y sin posibilidad de borrado**; el archivo sigue siendo reversible por el autor mientras conserve acceso.
- **Cómo se ejecuta:** petición `DELETE` explícita sobre una entrada propia, atómica, con confirmación previa en la interfaz. No existe borrado masivo ni por rango de fechas.

## Invariantes

- El borrado **no** es reversible y no admite restauración: no hay papelera.
- Una entrada ajena responde 404, no 403, para no revelar existencia.
- El borrado de un anecdótico **no** afecta notas, asistencia, matrícula ni convivencia; son datos independientes.
- El historial append-only se conserva para **ediciones**. La única operación que lo destruye es el borrado de la entrada por su autor.
- Las exportaciones ya generadas (PDF identificado o seudonimizado) están fuera del sistema y no se pueden recuperar desde él.
- No se implementa purga programada. Agregarla en el futuro requiere una decisión nueva que reemplace este ADR.

## Consecuencias

- El sistema cumple la supresión a pedido del autor, que antes era imposible.
- **Riesgo asumido y aprobado:** sin plazo máximo, un dato sensible puede persistir indefinidamente si el autor nunca actúa. La protección de datos deja de depender de un vencimiento técnico y pasa a depender del criterio del autor.
- **Riesgo asumido y aprobado:** al no quedar constancia, no hay auditoría de qué se borró ni cuándo. Si se cuestiona la desaparición de una anotación, el sistema no puede responder más que "fue su autor o nadie".
- El modelo debe permitir el borrado físico de una entrada con sus revisiones, lo que exige resolver el orden de las relaciones `PROTECT` dentro de una transacción.
- La interfaz necesita una acción de borrado visible solo para el autor, con confirmación explícita que advierta que no se puede deshacer.
- E7 deja de estar bloqueada por retención. Sigue requiriendo autorización registrada del propietario para usar datos reales, según el [ADR 0006](0006-aceptacion-por-autorizacion.md).
