# ADR 0004 — Aceptación de uso del centro

Estado: **reemplazada el 2026-12-06 por el [ADR 0006](0006-aceptacion-por-autorizacion.md)**. El usuario decidió que no habrá actas: la habilitación de uso y de datos reales pasa a una autorización del propietario registrada. Se conserva este documento como historial de la decisión anterior; su requisito de acta firmada ya no está vigente.

## Contexto

E1–E7 y Convivencia escolar están implementadas y verificadas técnicamente, con evidencia de pruebas y recorridos en navegador. Ese trabajo no equivale a aceptación de uso: la aceptación es un acto del centro que autoriza usar la aplicación con datos reales. Sin ella, E8 (piloto y migración) no puede empezar porque su criterio de entrada exige E0–E7 aceptadas. Hasta ahora cada ficha de módulo registraba el mismo bloqueo sin definir quién acepta, con qué alcance, con qué evidencia ni qué datos se permiten mientras tanto.

## Decisión

1. **Quién acepta:** la **Dirección del centro**. La aceptación se formaliza con un acta firmada; el equipo técnico aporta la demostración y la evidencia documentada, no la aceptación.
2. **Alcance:** **una sola aceptación que cubre E1–E7 y Convivencia escolar**, emitida como acta única con un anexo por módulo. E0 no forma parte del acta (es infraestructura técnica ya verificada). E8 queda fuera y depende de esta aceptación.
3. **Evidencia mínima:** **recorrido guiado con datos demo** por módulo, usando `seed_demo`, siguiendo los guiones de [evidencias de aceptación](../acceptance/) ya documentados. El acta registra fecha, participantes, commit demostrado y resultado por módulo.
4. **Datos reales:** **ninguno antes de la aceptación**. Hasta el acta firmada la aplicación se usa solo con datos sintéticos de `seed_demo`; no se cargan estudiantes, notas, asistencia ni datos de convivencia reales en desarrollo.

## Invariantes

- La aceptación **no** autoriza despliegue productivo: Dokploy, TLS y operación real se acreditan aparte, en E8-03, con su propia evidencia.
- Un módulo puede aceptarse **con observaciones**; cada observación se registra con responsable y plazo, y no bloquea el resto del acta.
- La aceptación **no** resuelve las decisiones académicas pendientes (reapertura masiva y consecuencias histórico-legales, efecto de la asistencia sobre las notas, calendario de períodos) ni la **política de retención del anecdótico** de E7. Esas decisiones siguen abiertas y son independientes del acta.
- La aceptación se refiere a una **versión concreta**: el acta cita el commit demostrado. Cambios posteriores que alteren flujos aceptados requieren anexo nuevo.
- Sin acta no se habilitan datos reales, ni siquiera en un piloto: E8-04 corre después de la aceptación, no antes.

## Consecuencias

- Se desbloquea E8 (piloto y migración) con datos autorizados, según [su ficha](../tasks/E8.md).
- Las fichas de E1–E7 y Convivencia pueden cambiar su bloqueo por «pendiente de acta» en lugar de «aceptación pendiente sin criterios».
- La plantilla del acta con el anexo por módulo vive en [acta de aceptación de uso](../acceptance/acta-aceptacion-uso.md); se completa y firma fuera del repositorio y se registra aquí.
- No hay cambios de código ni migraciones: esta decisión solo define el criterio de aceptación.
