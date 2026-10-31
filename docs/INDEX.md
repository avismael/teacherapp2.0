# Índice documental

## Fuentes y estado

1. `context/STATE.md`: estado operativo y evidencia, administrados por el coordinador; si no existe, pedir su actualización.
2. [Tareas](tasks/README.md): alcance, dependencias, responsables por rol y criterios por entrega.
3. Evidencia: [E0](acceptance/E0.md) verificada técnicamente; [E1](acceptance/E1.md) implementada/verificada técnicamente, con prueba de uso del centro pendiente. Guiones E2–E8: comprobaciones propuestas.
4. Decisiones: [stack](decisions/0001-stack.md) y [permisos/matrícula E1](decisions/0002-e1-acceso-matricula.md).
5. [Contrato API E1](api-e1.md): sesión, recursos, permisos, errores e integridad implementados.

`graph.md` y `context/**` se mantienen fuera de esta documentación por sus responsables. Ante contradicciones, registrar la discrepancia y confirmar con el coordinador; no dar por implementado un requisito solo porque está escrito.

## Producto y uso

- [Producto](producto.md), [requisitos](requisitos.md), [paridad con MVP](paridad-mvp.md).
- [Reglas académicas](reglas-academicas.md), [permisos](permisos.md), [guía docente](guia-docente.md).
- [Flujos UX](ux/flujos.md), [sistema de diseño](ux/sistema-diseno.md).

## Construcción y operación

- [Arquitectura](arquitectura.md), [modelo de datos](modelo-datos.md).
- [Desarrollo](desarrollo.md), [despliegue](despliegue.md), [operación](operacion.md).
- [Migración](migracion.md), [roadmap](roadmap.md).

## Convenciones

E0 está **verificada técnicamente** y E1 **implementada/verificada técnicamente**; E2–E8 **pendientes**. La aceptación de uso del centro y la prueba en dispositivos reales siguen abiertas. Los IDs `E<n>-<nn>` identifican subtareas y `AC-E<n>-<nn>` criterios verificables. Los responsables de las fichas son roles por asignar, no personas que hayan aceptado trabajo. Toda verificación necesita fecha, ejecutor, entorno, resultado y evidencia sin datos personales.
