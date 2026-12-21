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
- T5: Reportes — apartado de módulos en consolidado y boleta. **Implementado tras fusionar `refactor/plantillas-profesionales` (commit merge `dbd6c52` + migración de fusión `0024`).** El apartado de módulos se renderiza en el PDF consolidado, Markdown, Excel (hoja «Módulos») y CSV. ✔
- T6: Pruebas y documentación — ADR 0009, guía, STATE, suites. Backend 297 OK (pre-merge); frontend 157/158; TypeScript OK. Se re-verifica tras el merge + T5. ✔

## Log

- L1 (2026-12-21): el usuario planteó el dilema «si direccion crea los periodos de evaluacion o el docente» y eligió «Dirección define el calendario».
- L2 (2026-12-21): el usuario aclaró que las materias básicas se rigen por calendario global y las modulares por nota final por módulo; módulo = estructura de período con actividades evaluadas; varias notas que se promedian; apartado en el mismo informe.
- L3 (2026-12-21): implementado T1–T4 y T6; T5 (apartado de módulos en reportes) queda pendiente de coordinación con la rama de reportes. Límite de slice superado (~400 líneas): el corte queda en el commit `2f54dc3`; la entrega se hará en PR separado por rama.
- L4 (2026-12-21): PR #26 abierto desde `feat/calendario-periodos` contra `main`. Evaluación RDD del rango commiteado: riesgo medio, `reviewDue=false` (bajo presupuesto); verificación propia: 297 backend, 157/158 frontend, TypeScript/Ruff/migraciones PASS.
- L5 (2026-12-21): el usuario revisó y reportó dos cosas: (1) una asignatura modular no mostraba reportes (T5 pendiente) y (2) seguían los rastros del diseñador de plantillas en docente y dirección. Ambas se debían a que `refactor/plantillas-profesionales` (retiro de plantillas + reportes profesionales) no estaba integrado. Se fusionó esa rama en `feat/calendario-periodos` (merge `dbd6c52`, conflicto resuelto en `App.tsx`, migración de fusión `0024_merge`) y se implementó T5: apartado de módulos en PDF/Markdown/Excel/CSV.

- L6 (2026-12-21): el usuario pidió reordenar el reporte de un estudiante como en su referencia: tarjeta con nombre y NIE, tabla con una fila por asignatura (con «Grupo: …»), períodos como columnas y **FINAL** resaltado en verde, y tarjetas inferiores de **Resultado de ciclo** y **Materias aprobadas (x / y)**. Se implementó en PDF (`export_student_pdf`), Markdown/Excel/CSV y vista previa; aplica al informe individual consolidado de sección (administración). Se actualizaron dos pruebas de regresión PDF obsoletas (tinta fija del diseño y desambiguación de materias duplicadas).

- L7 (2026-12-21): el usuario pidió que los archivos descargados se nombren por lo que representan: en informes individuales `NIE-Nombre` (con la materia cuando el informe es por asignatura) y en informes de sección el nombre de la sección, precedidos por el tipo de reporte. Implementado en `report_download_name` + `Content-Disposition` RFC 5987 (fallback ASCII y `filename*` UTF-8), en el PDF/CSV de sección y en `api.download` del frontend para respetar el nombre del servidor.

- L8 (2026-12-21): el usuario confirmó que el informe general de sección muestra los promedios finales (PF) por asignatura. Se explicitó el PF en el encabezado de promedios y en la nota al pie, se marcó con `*` cada asignatura con períodos pendientes (leyenda) y las asignaturas sin períodos muestran «Sin datos» en lugar de 0.00 (también en la vista previa).

- L9 (2026-12-21): el usuario pidió un reporte más: el informe por asignatura (una materia en una sección). Se implementó `export_assignment_pdf` con la línea institucional: matriz estudiantes x períodos, PF, Estado, leyenda de pendientes y bajo mínimo, resumen del grupo (promedio PF, aprobados, reprobados, pendientes) y soporte de materias modulares (módulos como columnas, sin PF).

- L10 (2026-12-21): el usuario pidió reemplazar el turno «Nocturno» por «Ambos» en las secciones (la institución trabaja matutino y vespertino). `Section.SHIFT_CHOICES` pasa a morning/afternoon/both; migración 0025 convierte secciones existentes en `night` a `both`; el formulario de secciones ofrece Matutino, Vespertino y Ambos.

- L11 (2026-12-21): Dirección puede ver las materias de una sección: `/api/assignments/` acepta filtros `section` y `academic_year`; `SectionRoster` muestra el bloque «Materias de la sección» (materia, régimen y docente) y la lista de secciones indica el número de materias por sección. Pruebas nuevas de filtro en test_e1.

- L12 (2026-12-21): en el navegador la sección mostraba «No pudimos cargar la información»: `listPath` añadía `?page_size=100` aunque la ruta ya tuviera query, generando `assignments/?section=1?page_size=100`. Se corrigió `listPath` para añadir `&page_size=100` cuando ya hay `?`. Suite backend 294/294 OK.
