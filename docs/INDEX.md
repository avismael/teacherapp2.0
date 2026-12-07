# Índice documental

## Fuentes y estado

1. `context/STATE.md`: estado operativo y evidencia, administrados por el coordinador; si no existe, pedir su actualización.
2. [Tareas](tasks/README.md): alcance, dependencias, responsables por rol y criterios por entrega.
3. Evidencia: [E0](acceptance/E0.md) y E1–E6 integradas en `main` y verificadas técnicamente; E7 integrada en `main` con `5dacfe0`; Convivencia escolar verificada en `feat/convivencia`; navegación, dashboard, CRUD, matrícula ágil y formularios UI integrados. La integración de código es `main@10352c2`; la documentación se actualizó después (commits `c0ff0db`, `ddcb9ec` y `cd1bab4`). La aceptación de uso del centro y la política de retención de E7 siguen pendientes. Guion E8: comprobaciones propuestas.
4. Decisiones: [stack](decisions/0001-stack.md), [permisos/matrícula E1](decisions/0002-e1-acceso-matricula.md), [jerarquía/matrícula](decisions/0003-permisos-matricula.md) , [aceptación por autorización del propietario](decisions/0006-aceptacion-por-autorizacion.md), que reemplaza al histórico [ADR 0004](decisions/0004-aceptacion-de-uso.md), y [PF por períodos](decisions/0005-promedio-final-por-periodos.md), y [retención del anecdótico](decisions/0007-retencion-anecdotico.md); la [gestión física institucional](decisions/0008-gestion-fisica-institucional.md) fija dónde vive esa constancia.
5. Contratos: [API E1](api-e1.md), [API E2](api-e2.md), [API E3](api-e3.md), [API E4](api-e4.md), [API E5](api-e5.md), [API E6](api-e6.md), [API E7](api-e7.md), [Convivencia](api-convivencia.md), [dashboard](api-dashboard.md) y [reportes](api-reportes.md).
6. Incremento [CRUD seguro](api-crud.md): [ficha](tasks/CRUD.md) y [evidencia técnica](acceptance/crud.md); integrado en `main` con `c9fe5eb`; aceptación de uso pendiente.
7. [Rediseño de avisos](acceptance/ui-alerts.md): componente de alertas accesible y adaptable; verificado e integrado en `main` con `c9fe5eb`.
8. [Jerarquía y matrícula](acceptance/permisos-matricula.md): dirección, subdirección y registro académico con permiso completo; verificado e integrado en `main` con `c9fe5eb`.
9. [Navegación administrativa](acceptance/navegacion-admin.md): vistas separadas y barra móvil con accesos rápidos + Más; verificado e integrado en `main` con `c9fe5eb`.
10. [Navegación docente](acceptance/docente-navegacion.md): grupos, asistencia, notas y reportes en apartados propios; verificado e integrado en `main` con `c9fe5eb`.
11. [Reportes académicos](acceptance/reportes.md): notas/asistencia, justificantes, exportaciones y diseñador; verificado e integrado en `main` con `c9fe5eb`.
12. [Matrícula ágil](acceptance/matricula-agil.md): búsqueda por NIE, traslado atómico y listado paginado; integrada en `main` con `10352c2`.
13. [Formularios buscables y modales](acceptance/formularios-ui.md): combobox accesible, modales administrativos y búsqueda de matrícula en reportes; integrada en `main` con `10352c2`.
14. [Anecdótico y diario](acceptance/E7.md): registro privado del autor con apartados separados de anecdótico y diario reflexivo, historial y PDF identificado/seudonimizado; integrada en `main` con `5dacfe0`.
15. [Convivencia escolar](acceptance/convivencia.md): instrumentos 001/002, orientador de sección, eventos auditables y PDFs; verificada técnicamente en `feat/convivencia`.
16. [Editor de plantillas de documento](acceptance/document-template-editor.md): hoja editable con formato, campos insertables, persistencia y PDF/Markdown; cambio local verificado técnicamente.
17. [Acta de aceptación de uso](acceptance/acta-aceptacion-uso.md): documento **retirado** por el [ADR 0006](decisions/0006-aceptacion-por-autorizacion.md); se conserva como historial y no debe firmarse. La habilitación vigente es la autorización del propietario registrada.

`graph.md` y `context/**` se mantienen fuera de esta documentación por sus responsables. Ante contradicciones, registrar la discrepancia y confirmar con el coordinador; no dar por implementado un requisito solo porque está escrito.

## Producto y uso

- [Producto](producto.md), [requisitos](requisitos.md), [paridad con MVP](paridad-mvp.md).
- [Reglas académicas](reglas-academicas.md), [permisos](permisos.md), [guía docente](guia-docente.md).
- [Cuentas demo](demo.md) para probar la aplicación en desarrollo.
- [Flujos UX](ux/flujos.md), [sistema de diseño](ux/sistema-diseno.md).

## Construcción y operación

- [Arquitectura](arquitectura.md), [modelo de datos](modelo-datos.md).
- [Desarrollo](desarrollo.md), [despliegue](despliegue.md), [operación](operacion.md).
- [Migración](migracion.md), [roadmap](roadmap.md).

## Convenciones

E0 está **verificada técnicamente**, E1–E6 **integradas/verificadas** y E7 **verificada en rama, pendiente de merge y retención**; E8 **pendiente**. La aceptación de uso del centro y la prueba en dispositivos físicos siguen abiertas. Los IDs `E<n>-<nn>` identifican subtareas y `AC-E<n>-<nn>` criterios verificables. Los enlaces requisito → tarea → criterio → evidencia delimitan cobertura; una referencia no acredita por sí sola cumplimiento. Toda verificación necesita fecha, ejecutor, entorno, resultado y evidencia sin datos personales.
