# Contrato E2 — asistencia

Contrato implementado sobre la sesión/CSRF y convenciones de [API E1](api-e1.md). Base `/api/`, barra final obligatoria, cookies same-origin y `X-CSRFToken` en POST/PATCH. Campos JSON en inglés; interfaz y errores comprensibles en español.

## Recurso y representación

`attendance-sessions/` representa una jornada única por **sección + fecha + turno**. Se crea desde una `assignment`, pero el servidor deriva la sección; dos asignaciones de la misma sección consultan la misma jornada.

Respuesta de jornada:

```json
{
  "id": 1,
  "assignment": 2,
  "assignment_subject": "Matemática",
  "section": 3,
  "section_name": "1° A (2026)",
  "date": "2026-10-30",
  "shift": "morning",
  "shift_label": "Mañana",
  "version": 2,
  "entries": [{
    "enrollment": 4,
    "student": 5,
    "student_name": "Estudiante sintético",
    "student_nie": "900000000",
    "enrollment_status": "active",
    "status": "permission",
    "status_label": "Permiso"
  }],
  "created_by": 6,
  "created_by_name": "Docente",
  "updated_by_name": "Docente",
  "created_at": "...",
  "updated_at": "...",
  "audit_trail": [{
    "id": 7,
    "action": "corrected",
    "action_label": "Corrección",
    "version": 2,
    "actor": 6,
    "actor_name": "Docente",
    "changes": {},
    "created_at": "..."
  }]
}
```

Estados admitidos: `present`, `absent`, `permission`, `escape`. Un estudiante pendiente se devuelve como `status: null`; no existe una fila `AttendanceEntry` para pendiente.

## Operaciones

- `GET attendance-sessions/` → lista paginada. Filtros: `assignment`, `section`, `date`, `shift`, además de paginación. El filtro `assignment` se resuelve a su sección.
- `GET attendance-sessions/<id>/` → detalle, entradas activas y detalles históricos retirados, más auditoría.
- `POST attendance-sessions/` con `{assignment,date,shift,entries:[{enrollment,status|null}]}`. Crea con versión 1 y 201. Repetir exactamente la misma jornada/contenido devuelve la existente con 200, sin nueva auditoría; contenido distinto para la misma clave devuelve 409.
- `PATCH attendance-sessions/<id>/` con `{version,entries:[{enrollment,status|null}]}`. Es una corrección del roster activo completo: omitir una matrícula activa o enviar `null` la deja Pendiente. Si hay cambios, incrementa versión, registra diferencias/actor/fecha y devuelve 200.
- No existe `DELETE`; responde 405.

No repetir matrículas en `entries`. En POST se permite lista vacía. PATCH exige `entries` y `version >= 1`; una corrección sin cambios devuelve 400.

## Validaciones y conflictos

- `date` debe estar entre `AcademicYear.start_date` y `end_date`, y no ser futura. Si falta cualquier límite del año, el servidor rechaza abrir la jornada.
- Toda matrícula enviada debe estar activa y pertenecer a la sección derivada. Estado/turno fuera de catálogo devuelve 400.
- El POST toma bloqueo transaccional de sección para hacer efectiva la unicidad. Un POST con contenido distinto o un PATCH con versión obsoleta responde:

```json
{"detail": "...", "code": "attendance_conflict", "current_version": 3}
```

El cliente debe recargar antes de editar otra vez; no debe reenviar a ciegas ni presentar «Guardado».

## Permisos y ámbito

- Docente: lista/detalle solo de secciones que tiene asignadas; crea desde una asignación propia y corrige todo el historial visible de sus secciones.
- Dirección/subdirección: consultan y corrigen; no crean la jornada inicial.
- Registro académico: consulta; POST/PATCH devuelve 403.
- Recurso fuera del ámbito docente devuelve 404 para no revelar existencia. Sesión anónima/CSRF siguen el contrato E1.

La auditoría y la respuesta contienen nombres para uso autorizado de la interfaz; no se deben copiar expedientes o payloads completos a logs/evidencias. Este contrato no define efectos sobre notas ni aceptación de uso docente.

## Estadísticas y copiar

La jornada permite calcular en vivo los conteos por estado. Cada entrada incluye `student_gender` (`male`/`female`/`unspecified`); el roster también. Con esos datos la interfaz muestra total y M/F por estado y genera textos para copiar (resumen completo, lista por estado y formato WhatsApp). Los textos avisan cuando incluyen cambios sin guardar. El desglose usa el género actual del estudiante; corregirlo actualiza las vistas históricas.
