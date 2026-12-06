# Convivencia escolar — Instrumentos 001 y 002

Objetivo: módulo separado de E7 para registrar deméritos, redenciones y reconocimientos, imprimir la tarjeta individual 001 y generar el consolidado mensual 002 por sección.
Rama: `feat/convivencia`. Runner: Django test/PostgreSQL + Vitest.
Estrategia de entrega: commits por unidad; sin push.
Estado: implementado y verificado técnicamente en `feat/convivencia`; aceptación de uso y políticas de retención/firma pendientes.

## Specs

- S1: Todos los docentes activos registran eventos en estudiantes de sus secciones; Dirección/Subdirección pueden consultar todo el centro y corregir/anular con motivo; Registro académico no accede.
- S2: Sección tiene orientador/responsable (`lead_teacher`) y turno (`shift`) para los formatos oficiales.
- S3: Evento estructurado con tipo demérito/redención/reconocimiento, código A-D/A-C/A-B, fecha, sección, estudiante, quién lo registra, responsable de redención, constancia del estudiante, descripción opcional y anulación auditada. No hay borrado físico.
- S4: 001 imprime tarjeta individual del estudiante con eventos, categorías, totales, quién registró y líneas de firma. Solo eventos activos.
- S5: 002 imprime consolidado por sección y año, con filas mensuales, matrícula por sexo, deméritos por sexo/causal, redenciones por sexo/opción, reconocimientos por sexo y totales. Solo orientador en “Nombre del docente”; si falta, se advierte/bloquea.
- S6: Los 15 deméritos generan alerta de revisión de Dirección; no no-promoción automática.
- S7: Configuración institucional incluye código de centro, departamento, municipio y distrito para los PDF; valores opcionales con aviso si faltan.
- S8: UI separada **Convivencia** para docente y coordinación, con tarjeta individual, consolidado mensual y PDFs; móvil y teclado.
- S9: La agregación 002 se deriva de eventos; no se captura dos veces.

## Tasks

- ✅ T1: Modelo/migración Section lead/shift, ConductEvent, ReportSettings center metadata; pruebas.
- ✅ T2: API/serializers/permissions/PDF 001 y 002; pruebas.
- ✅ T3: Admin de secciones (orientador/turno), configuración de centro.
- ✅ T4: UI Convivencia docente/coordinación, formulario, anulación, PDFs.
- ✅ T5: Pruebas, navegador, documentación, grafo, Engram.

## Log

L1: El usuario aportó los instrumentos 001 y 002 y precisó: módulo separado de E7, todos los docentes registran, Dirección/Subdirección supervisan y corrigen, 002 por sección agregando a todos los docentes, en “Nombre del docente” solo el orientador del grupo, y en 001 el nombre de quien registra.
L2: 2026-11-04 — Implementado en `feat/convivencia`; 253 pruebas backend PostgreSQL, 111 frontend, build 480.87 kB; PDFs 001/002 y navegador real. Retención, firma digital y aceptación de uso pendientes.
- L3: 2026-12-04 — `can_access_section` comparaba el id de la sección contra el `pk` de asignaciones, así que un docente podía abrir una sección ajena cuando su id coincidía con el de una asignación propia. Corregido a `section_id` con regresión en `core.test_convivencia`; commit `ff04d67`.
