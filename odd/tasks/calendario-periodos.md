# Calendario institucional y materias modulares

Implementa la separación entre materias regulares (regidas por el calendario institucional de períodos) y materias modulares (módulos con nota final propia), según el ADR 0009.

## Specs

- S1: «si direccion crea los periodos de evaluacion o el docente» — la Dirección define el calendario global de períodos; el docente no crea períodos en materias regulares.
- S2: «hay asignatura que son modulares y no van dentro del mismo reporte ya que cada modulo tiene su nombre y se cumple en un periodo diferente de tiempo, esta no se mide por periodos».
- S3: «el modulo biene a ser como la estructura de un periodo que dentro tiene actividades evaluadas y al final me da un promedio» (ej. «Mod.3.6 - Documentacion tecnica en ingles»).
- S4: «las materias basicas se rigen por la calendarizacion global por periodos» — PF = promedio de períodos (pendientes 0.00), sin cambios de fórmula.
- S5: los módulos se registran con «varias notas que se promedian» y se muestran «apartado en el mismo informe».
- S6: «hay docentes que trabajan de ambas maneras» — un docente puede tener asignaciones regulares y modulares.

## Tasks

- T1: Modelo `Subject.kind` (regular|modular), `AcademicPeriod` y `Period.academic_period`, con migración de datos sin pérdida. Commit `d9c8fde`. ✔
- T2: Backend — `AcademicPeriodViewSet` (Dirección) con auto-propagación a asignaciones regulares; `PeriodViewSet` restringido a módulos; serializadores. Commit `106e3ae`. ✔
- T3: Backend — `build_assignment_report` distingue regular (PF) de modular (nota final por módulo); `build_section_report` separa matriz regular de apartado modular. Commit `2f54dc3`. ✔
- T4: Frontend — pantalla de calendario institucional (Dirección) y manejo de módulos en el docente. Commit `0a9cb2a`. ✔
- T5: Reportes — apartado de módulos en consolidado y boleta. **Pendiente: se coordina con la rama `refactor/plantillas-profesionales` (aún sin fusionar), que es la dueña del renderizado de reportes.** El dato ya se expone en `build_section_report` (`modular_assignments` + `students[].modules`); el CSV/PDF actual excluye los módulos de la matriz regular sin renderizarlos todavía.
- T6: Pruebas y documentación — ADR 0009, guía, STATE, suites. Backend 297 OK; frontend 157/158 (1 fallo intermitente preexistente que pasa aislado); TypeScript OK. ✔

## Log

- L1 (2026-12-21): el usuario planteó el dilema «si direccion crea los periodos de evaluacion o el docente» y eligió «Dirección define el calendario».
- L2 (2026-12-21): el usuario aclaró que las materias básicas se rigen por calendario global y las modulares por nota final por módulo; módulo = estructura de período con actividades evaluadas; varias notas que se promedian; apartado en el mismo informe.
- L3 (2026-12-21): implementado T1–T4 y T6; T5 (apartado de módulos en reportes) queda pendiente de coordinación con la rama de reportes. Límite de slice superado (~400 líneas): el corte queda en el commit `2f54dc3`; la entrega se hará en PR separado por rama.
- L4 (2026-12-21): PR #26 abierto desde `feat/calendario-periodos` contra `main`. Evaluación RDD del rango commiteado: riesgo medio, `reviewDue=false` (bajo presupuesto); verificación propia: 297 backend, 157/158 frontend, TypeScript/Ruff/migraciones PASS.
