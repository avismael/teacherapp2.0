# Operación

Procedimientos objetivo; ningún respaldo, restauración o monitoreo se declara probado. Responsable operativo y suplente deben asignarse antes del piloto.

## Rutina mínima

- Revisar disponibilidad web/API, salud de PostgreSQL, disco/volúmenes y errores de aplicación tras despliegues y durante jornadas de uso.
- Registrar versión desplegada, migraciones, incidentes y cambios de configuración sin secretos.
- Mantener auditoría de operaciones académicas separada de logs técnicos; restringir su consulta.
- Acordar ventana de mantenimiento, contacto de soporte y objetivos de recuperación (RPO/RTO); todavía pendientes.

## Respaldo y restauración

Definir frecuencia y retención aprobadas, cifrar y restringir acceso, mantener copia fuera del host/volumen principal. Incluir PostgreSQL y archivos necesarios; inventariar configuración sin adjuntar secretos en tickets.

Ensayo: crear respaldo → restaurar en base aislada → comprobar esquema, cantidades y muestra de relaciones/resultados → probar acceso con cuentas de prueba → registrar duración y evidencia. Un archivo de respaldo existente no acredita recuperación. E0 define mecanismo; E8 exige ensayo completo antes de adopción.

## Incidentes

1. Registrar hora, alcance, versión y síntoma sin datos personales innecesarios.
2. Comprobar red/proxy, servicios, base y recursos; preservar evidencia.
3. Si hay riesgo de escrituras inconsistentes, pausar la operación afectada y avisar a docentes.
4. Recuperar según causa; conciliar cambios antes de reabrir. No borrar volúmenes ni restaurar sobre producción sin plan y responsable.
5. Comunicar recuperación y documentar causa y acción preventiva.

## Acceso y datos

Revisar cuentas activas y asignaciones al cambiar año o personal. Aprobar política de retención y exportación con el centro; en particular para registros anecdóticos. Rotar credenciales ante exposición. Las pruebas y tickets utilizan datos sintéticos o anonimizados.

## Diario y anecdótico

Las entradas son privadas del autor; no se concede lectura a coordinación ni administración técnica. Los PDF identificados son para expediente y los seudonimizados para análisis; la identidad oculta no garantiza anonimato del texto libre. No hay purga automática ni borrado físico: solo archivo reversible. El plazo formal de conservación, responsable y procedimiento de eliminación siguen pendientes; no habilitar datos reales hasta aprobarlos. Archivar no elimina la historia de la entrada.

## Convivencia escolar

La tarjeta 001 se incorpora al expediente físico y el consolidado 002 se genera desde los eventos registrados por los docentes de la sección. El 002 identifica al orientador del grupo, no a todos los docentes; si falta orientador, no se imprime. Las correcciones y anulaciones conservan auditoría y nunca borran el evento original. Retención y firma digital siguen pendientes de aprobación institucional.

## Cierres de período

Un período cerrado bloquea notas, recuperación, rúbricas y CSV en el servidor; la reapertura exige motivo y queda auditada con autor y fecha (`ClosureAudit`). Ante una corrección posterior al cierre, reabrir con motivo, corregir y volver a cerrar; no intentar rutas alternativas. Registrar en el incidente el período, el motivo y quién autorizó la reapertura cuando exceda el uso docente habitual.

**Bloqueo inicial resuelto:** acceso Docker habilitado y comprobado; desarrollo y producción local de E0 ensayados con persistencia. El estado operativo y los límites de despliegue real permanecen en `context/STATE.md`.
