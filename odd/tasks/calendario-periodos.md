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

- T1: Modelo `Subject.kind` (regular|modular), `AcademicPeriod` y `Period.academic_period`, con migración de datos sin pérdida. Commit.
- T2: Backend — `AcademicPeriodViewSet` (Dirección) con auto-propagación a asignaciones regulares; `PeriodViewSet` restringido a módulos; serializadores. Commit.
- T3: Backend — `build_assignment_report` distingue regular (PF) de modular (nota final por módulo). Commit.
- T4: Frontend — pantalla de calendario institucional (Dirección) y manejo de módulos en el docente. Commit.
- T5: Reportes — apartado de módulos en consolidado y boleta (se coordina con la rama de reportes). Commit.
- T6: Pruebas y documentación — ADR 0009, guía, suites completas. Commit.

## Log

- L1 (2026-12-21): el usuario planteó el dilema «si direccion crea los periodos de evaluacion o el docente» y eligió «Dirección define el calendario».
- L2 (2026-12-21): el usuario aclaró que las materias básicas se rigen por calendario global y las modulares por nota final por módulo; módulo = estructura de período con actividades evaluadas; varias notas que se promedian; apartado en el mismo informe.
