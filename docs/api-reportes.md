# Contrato — reportes académicos y diseñador

Extiende [E1](api-e1.md), [E2](api-e2.md), [E5](api-e5.md) y [CRUD](api-crud.md). Base `/api/`, sesión/CSRF existentes. Implementación: `core/report_views.py`, `core/reporting.py`.

## Tipos y ámbito

`kind` admite `notes_section`, `notes_individual`, `attendance_section` y `attendance_individual`.

| Tipo | Docente | Registro académico / Subdirección / Dirección |
|---|---|---|
| Notas de una asignación o individual de una materia | Solo sus asignaciones | Todo |
| Consolidado de todas las materias de una sección | No disponible | Sí |
| Asistencia de sección o individual | Solo secciones con asignación propia | Todo |
| Plantillas personales | Propias, desde opciones institucionales | — |
| Plantillas institucionales y configuración | — | Solo Dirección |

Un estudiante debe pertenecer a la sección. Un recurso ajeno devuelve 404; una operación de ámbito no permitido devuelve 403.

## `GET reports/`

Parámetros:

- `kind` obligatorio.
- Notas: `assignment` o `section`; `student` para individual.
- Asistencia: `section`; `student` para individual; `date_from`, `date_to` (`AAAA-MM-DD`), `shift` (`morning`/`afternoon`), `include_withdrawn=true|false`.
- `template` opcional: plantilla accesible del mismo tipo.

Respuesta:

```json
{
  "report": {"kind": "attendance_section", "section": {}, "summary": {}, "students": []},
  "config": {"title": "", "orientation": "portrait", "blocks": ["header", "summary", "roster"], "accent_color": "#176b63"},
  "template": null,
  "templates": []
}
```

### Asistencia

Cada estudiante devuelve `counts` (`present`, `absent`, `permission`, `escape`, `pending`), `validated_permissions`, `pending_permissions`, `attendance_percentage`, `preliminary` y, en el reporte individual, `details` por fecha/turno.

Fórmula aprobada: `Presente / (Presente + Ausente + Escape) × 100`. Permisos se excluyen del denominador; Escape cuenta como jornada no completada. Si el denominador es cero, `attendance_percentage` es `null`. La presencia de permisos sin validar o jornadas pendientes marca `preliminary=true`.

## `GET reports/export/`

Mismos parámetros más `export_format=pdf|md|xlsx|csv`. Los formatos PDF, Markdown y Excel usan el mismo reporte y la plantilla seleccionada. `Content-Disposition` descarga el archivo.

## Justificantes

`GET attendance-justifications/?session=X` lista justificantes del ámbito. Respuesta: `id, session, enrollment, student_name, student_nie, status, status_label, note, file_name, uploaded_by_name, validated_by_name, created_at, updated_at`.

- `POST attendance-justifications/` multipart `{session, enrollment, file, note?}`. Solo si existe una entrada de asistencia con estado `permission`. Crea estado `uploaded`.
- `PATCH attendance-justifications/<id>/` `{note?, status?}`; `status` admite `uploaded` o `validated`. Validar registra al usuario.
- `GET attendance-justifications/<id>/file/` descarga el archivo dentro del ámbito.

Un permiso sin justificante es **provisional**. Un justificante cargado queda pendiente de validación. Solo el validado se considera justificado para la estadística.

## `report-settings/`

`GET` autenticado devuelve `{settings, blocks, logo_url}`. `PATCH` solo Dirección (JSON o multipart para el logotipo). Campos: `institution_name`, `allowed_blocks`, `required_blocks`, `allowed_orientations`, `accent_color`, `logo` y `remove_logo`. `GET report-settings/logo/` sirve la imagen institucional autenticada.

Bloques: `header`, `logo`, `summary`, `roster`, `details`, `text`, `spacer`, `divider`, `page_break`, `signatures`, `footer`. Dirección define los permitidos, obligatorios y las orientaciones disponibles. El logotipo se guarda en `MEDIA_ROOT` privado.

## `report-templates/`

- `GET ?kind=...` devuelve plantillas institucionales y, para docentes, sus plantillas personales.
- `POST {name, kind, is_institutional, config}`. Docentes crean personales; Dirección puede crear institucionales.
- `PATCH`/`DELETE` solo propietario de la personal o Dirección para la institucional.
- `version` incrementa al guardar; `config` se normaliza contra las opciones institucionales.

Configuración: `title`, `subtitle`, `orientation`, `blocks` (objetos con `id`, `type` y propiedades), `show_gender`, `show_justifications`; `institution_name` y `accent_color` provienen de Dirección.

Cada bloque usa `type`: `header`, `logo`, `summary`, `roster`, `details`, `text`, `spacer`, `divider`, `page_break`, `signatures` o `footer`. Los bloques estructurales son únicos; `text`, `spacer`, `divider` y `page_break` se repiten. `text` admite `content`, `align` y `size`; `spacer` admite `height`; `divider` admite `style`. Las plantillas antiguas con listas de textos se normalizan automáticamente.

## Exportaciones

- **PDF:** encabezado institucional, contexto, tablas paginadas, firmas y pie según bloques. Orientación vertical/horizontal.
- **Markdown:** títulos, contexto, resumen y tablas.
- **Excel (`xlsx`):** hojas Resumen y Datos, encabezados estilizados, filtros, panel congelado y NIE como texto.
- **CSV:** la columna `estado` usa el veredicto por peor caso: con períodos pendientes refleja el promedio que los cuenta como `0.00`, no la nota parcial. Las columnas del contrato anterior se conservan.

Los justificantes se reportan por estado; las imágenes no se incrustan en los reportes generales por defecto.

## Plantillas de documento

Las plantillas nuevas guardan `config.document: {version: 1, content: [...]}`. El editor permite escribir directamente en una hoja, aplicar estilos de párrafo (título, subtítulo, pequeño), negrita, cursiva, subrayado y alineación, e insertar campos en el cursor. Los campos que aparecen dependen del tipo de reporte y las opciones institucionales. Las plantillas de bloques guardadas antes de este cambio se siguen editando y exportando con su formato original.

El documento guarda párrafos con texto o identificadores de campo, y elementos de datos como tablas. No admite HTML ni rutas arbitrarias. `GET /api/reports/` devuelve `document` con los campos ya resueltos para una plantilla de documento; el PDF usa el mismo orden. Markdown conserva el orden y el formato básico; Excel y CSV conservan el formato tabular para análisis de datos. Solo docentes y Dirección crean plantillas personales; Dirección publica las institucionales.
