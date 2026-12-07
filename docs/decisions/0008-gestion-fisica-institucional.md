# ADR 0008 — Autorización de uso y retención se gestionan en papel en el centro

Estado: **aprobada por el usuario el 2026-12-06**. Complementa al [ADR 0006](0006-aceptacion-por-autorizacion.md) y al [ADR 0007](0007-retencion-anecdotico.md) en cuanto a **dónde vive la constancia**.

## Contexto

El ADR 0006 reemplazó el acta firmada por una autorización del propietario registrada en Engram y en `docs/context/STATE.md`. El ADR 0007 fijó la política de retención del anecdótico con borrado total por parte del autor.

El usuario aclaró el 2026-12-06 que **ambas cosas —la autorización de uso con datos reales y las políticas de retención— se manejan de forma física en la institución**, fuera de la aplicación. Es decir: la constancia existe, pero no en el repositorio ni en el sistema.

## Decisión

- **Autorización de uso:** se documenta y conserva en papel en el centro. La aplicación **no** la registra ni la exige como condición técnica. Su vigencia es un asunto institucional.
- **Políticas de retención:** también se definen y conservan en papel. La aplicación no implementa plazos automáticos, purgas programadas ni bloqueos derivados de una política. El único mecanismo técnico de destrucción sigue siendo el **borrado manual del autor** que fija el ADR 0007.
- **Sin rastro en el repositorio:** ni `STATE.md` ni la documentación mantienen un registro de autorizaciones o plazos. Se documenta el criterio, no las constancias.

## Invariantes

- No se agregan campos, tablas, endpoints ni tareas programadas para modelar autorizaciones o plazos de retención.
- El borrado del autor sigue siendo exclusivo y definitivo, con todo el historial, según el ADR 0007.
- Las obligaciones de protección de datos personales siguen siendo responsabilidad de quien opera la aplicación; este ADR no las traslada ni las extingue.
- Esta decisión no cambia reglas académicas, permisos ni cálculos.

## Consecuencias

- La aplicación no puede demostrar por sí misma qué autorización estaba vigente ni cuándo vencía: esa prueba está en papel.
- El sistema no va a rechazar operaciones por falta de autorización o por plazo cumplido. Si más adelante se quisiera ese control, requiere una decisión nueva.
- Menos superficie técnica: no hay módulo de cumplimiento ni de retención que mantener.
