# Índice documental

## Fuentes y estado

1. `context/STATE.md`: estado operativo y evidencia, administrados por el coordinador; si no existe, pedir su actualización.
2. [Tareas](tasks/README.md): alcance, dependencias, responsables por rol y criterios por entrega.
3. Evidencia: [E0](acceptance/E0.md) verificada técnicamente; [E1](acceptance/E1.md), [E2](acceptance/E2.md) y [E3](acceptance/E3.md) implementadas/verificadas técnicamente, con aceptación de uso pendiente. Guiones E4–E8: comprobaciones propuestas.
4. Decisiones: [stack](decisions/0001-stack.md) y [permisos/matrícula E1](decisions/0002-e1-acceso-matricula.md).
5. Contratos: [API E1](api-e1.md) para sesión/organización, [API E2](api-e2.md) para jornadas y corrección versionada, y [API E3](api-e3.md) para períodos, evaluaciones, notas y resultados.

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

E0 está **verificada técnicamente** y E1/E2/E3 **implementadas/verificadas técnicamente**; E4–E8 **pendientes**. La aceptación de uso del centro y la prueba en dispositivos físicos siguen abiertas. Los IDs `E<n>-<nn>` identifican subtareas y `AC-E<n>-<nn>` criterios verificables. Los enlaces requisito → tarea → criterio → evidencia delimitan cobertura; una referencia no acredita por sí sola cumplimiento. Toda verificación necesita fecha, ejecutor, entorno, resultado y evidencia sin datos personales.
