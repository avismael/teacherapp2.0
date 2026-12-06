# Contrato E7 — anecdótico y diario reflexivo privados

Contrato de implementación en `feat/e7-diario`. El usuario aprobó acceso exclusivo del autor, impresión identificada para expediente y una versión con identidad oculta para análisis. No se concede lectura a coordinación ni al superusuario técnico.

## Política y límites

- Solo una cuenta activa con rol docente puede operar sus propias entradas; autor fijado por la sesión.
- Lista, detalle, historial, archivo, restauración y PDF restringidos al autor. Un ID ajeno devuelve 404; sin rol docente 403; anónimo 401.
- No hay purga automática ni plazo de vencimiento: la conservación es indefinida hasta el borrado del autor ([ADR 0007](decisions/0007-retencion-anecdotico.md)). `DELETE` sobre una entrada propia destruye la entrada y todas sus revisiones, sin restauración ni constancia. Nadie más puede borrar, ni siquiera dirección o soporte. Archivar sigue siendo reversible.
- La versión `pseudonymized` oculta identificadores estructurados, no anonimiza texto libre. Debe advertirse que el autor revise nombres, detalles y contexto antes de compartir. Nunca prometer anonimización irreversible.
- PDF generado bajo demanda, sin archivo público, nombres personales en filename ni caché compartida. Sin contenido en logs ni auditoría administrativa general.

## Entidades

`JournalEntry`: id, owner (interno), entry_type (`diary`/`anecdotal`), assignment, academic_year (derivado), student (Student ID, nullable), content_node (nullable), entry_date (ISO), content (1–10000), measure (0–10000), follow_up (0–10000), archived, version (inicial 1), created_at, updated_at. Relaciones PROTECT.

- Anecdótico exige estudiante con matrícula activa en la sección al crear; diario no lleva estudiante.
- Asignación actualmente propia al crear; contenido E6 opcional de un plan propio con materia/año/grado compatibles.
- Asignación, tipo, estudiante y contenido relacionado son inmutables tras crear. El autor conserva su historia aunque cambie el titular de la asignación.
- Cada mutación real genera una revisión append-only con versión única, actor, acción, fecha y snapshot de campos editables. No se expone escritura de revisiones.

## API

Base: `/api/journal-entries/`.

| Método/ruta | Entrada | Salida |
|---|---|---|
| GET base | `page`, `page_size`, `entry_type`, `assignment`, `student`, `academic_year`, `archived=true/false`, `date_from`, `date_to` | Paginated<JournalEntry> |
| POST base | entry_type, assignment, student?, content_node?, entry_date, content, measure?, follow_up? | JournalEntry, 201 |
| GET `:id/` | — | JournalEntry |
| PATCH `:id/` | version obligatoria; content?, entry_date?, measure?, follow_up? | JournalEntry |
| POST `:id/archive/` | version | JournalEntry |
| POST `:id/restore/` | version | JournalEntry |
| GET `:id/history/` | — | JournalRevision[] |
| GET `:id/export/` | `version` obligatoria revisada; identity=identified/pseudonymized (por defecto pseudonymized) | PDF |

Filtros inválidos: 400, no traceback. Un ID malformado en mutaciones devuelve 404, no 500. Filtros siempre después de limitar por autor. Sin búsqueda global por contenido.

La descarga de una entrada exige la `version` exacta revisada; si cambió, devuelve 409 `journal_conflict` y no genera PDF. El cliente debe refrescar y revisar de nuevo; nunca reintentar automáticamente con la versión más reciente.

Conflicto de edición: 409 `{code: "journal_conflict", detail, current_version}`. Versión y escritura bajo transacción/bloqueo para no perder cambios; cliente conserva borrador. Campos de contexto/autor enviados por PATCH o autor enviado en POST se rechazan, no se aceptan silenciosamente.

## Tipos de respuesta comunes

JournalEntry incluye los campos anteriores (sin owner), más `subject_name`, `section_name`, `academic_year_name`, `student_name` (string vacío si no aplica), `student_nie` (string vacío si no aplica), `content_node_title` (string vacío si no aplica), `visibility: "author_only"`.

JournalRevision: `{id, version, action, actor_name, created_at, entry_date, content, measure, follow_up, archived}`.

## UX acordada

Dos apartados docentes separados, accesibles desde Docencia/Más y con carga diferida: **Anecdótico** (estudiante obligatorio, medida/seguimiento y PDF identificado/seudonimizado para expediente) y **Diario reflexivo** (sin estudiante, reflexión y vínculo opcional a contenido E6, PDF privado). Crear/editar en `FormDialog`; alcance y estudiante buscables con `SearchCombobox`. Historial solo lectura, archivo/restauración reversibles. No se persisten borradores sensibles en localStorage. Fallos mantienen el borrador en memoria sin falso éxito.
