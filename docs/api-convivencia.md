# Contrato — Convivencia escolar (Instrumentos 001 y 002)

Módulo separado de E7. Instrumento 001: tarjeta individual del estudiante. Instrumento 002: consolidado mensual/anual por sección, agregando eventos de todos los docentes. Solo Dirección/Subdirección pueden corregir o anular cualquier evento; el docente puede registrar y corregir sus propios eventos en sus secciones. Registro académico no accede.

## Modelo y permisos

`Section`: agrega `shift` (`morning`/`afternoon`/`night`) y `lead_teacher` (usuario docente activo, nullable; orientador del grupo). El 002 imprime solo `lead_teacher`; si falta, bloquear PDF con 400.

`ConductEvent`: student, section, academic_year derivado, event_date, event_type (`demerit`/`redemption`/`recognition`), code (demérito A–D, redención A–C, reconocimiento A–B), description opcional, recorded_by (sesión), redemption_responsible opcional, student_acknowledged, status (`active`/`voided`), void_reason, voided_by, voided_at, replaces opcional, created_at. Sin DELETE. Section/student deben tener matrícula activa al crear. Corrección crea un evento nuevo `replaces` y anula el anterior en una transacción; no borra historia.

Acceso:
- Docente: secciones con asignación propia; ve y crea eventos de sus secciones. Puede anular/corregir sus propios eventos.
- Dirección/Subdirección: todo el centro; anulan/corrigen cualquiera.
- Registro académico: 403; anónimo: 401. IDs ajenos: 404.
- El 002 lo ve el docente de la sección y coordinación.

## API

`GET /api/conduct-events/?section=&student=&event_type=&academic_year=&month=&status=active&page=&page_size=`
`POST /api/conduct-events/` body: `student, section, event_date, event_type, code, description?, redemption_responsible?, student_acknowledged?, replaces?`
`GET /api/conduct-events/:id/`
`POST /api/conduct-events/:id/void/` body `{reason}`; reason obligatorio.
`POST /api/conduct-events/:id/correct/` body igual a POST + `reason`; crea reemplazo y anula anterior.
`GET /api/conduct/students/:student_id/card/?academic_year=&section=` → JSON `{student, section, academic_year, events, totals, lead_teacher_name, warning}`.
`GET /api/conduct/students/:student_id/card/export/?academic_year=&section=` → PDF 001.
`GET /api/conduct/sections/:section_id/monthly/?academic_year=` → JSON con `section, academic_year, lead_teacher_name, shift, months[1..11], totals, warning`.
`GET /api/conduct/sections/:section_id/monthly/export/?academic_year=` → PDF 002.

Event response: `id, student, student_name, student_nie, student_gender, section, section_name, section_shift, academic_year, event_date, event_type, code, code_label, description, recorded_by, recorded_by_name, redemption_responsible, redemption_responsible_name, student_acknowledged, status, void_reason, voided_by_name, voided_at, replaces, created_at`.

Monthly row: `{month, enrollment:{female,male,total}, demerits:{female,male,total, by_code:{A,B,C,D}}, redemptions:{female,male,total, by_code:{A,B,C}}, recognitions:{female,male,total}}`. Totals sum rows. Active events only; voided excluded. Matrícula uses current active enrollment (document limitation). 15+ demerits adds warning; no automatic no-promotion.

## PDFs

001: official header (center name, code, department, municipality, district), student identity, NIE, sex, grade/section, shift, table of active events (date, D/R/RC code, description, recorder, redemption responsible, student acknowledgment), totals and signature lines. 002: header, section, year, lead teacher, month rows January–November with required counts, totals, signature line. Center metadata from `ReportSettings` fields `center_code`, `department`, `municipality`, `district`; blank fields print as blank line. Use private `Cache-Control: no-store`, Vary Cookie, fixed filenames. PDFs generated on demand.
