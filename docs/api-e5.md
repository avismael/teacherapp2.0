# Contrato E5 — reportes y cierres

El centro de reportes ampliado (cuatro tipos, exportaciones PDF/Markdown/Excel, justificantes y diseñador) está en [API reportes](api-reportes.md).

Contrato implementado sobre la sesión/CSRF y convenciones de [API E1](api-e1.md)–[E4](api-e4.md). Base `/api/`, barra final obligatoria, cookies same-origin y `X-CSRFToken` en escrituras. Campos JSON en inglés; interfaz y errores en español. Reglas aprobadas en [reglas-academicas.md](reglas-academicas.md#reportes-y-cierres-e5-aprobada).

## Cierre (por período de una materia)

- El cierre opera sobre un `Period` (asignación + período). Añade `closed`, `closed_at` y `closed_by` al período, más una auditoría `ClosureAudit` (`action` = `closed`/`reopened`, `actor`, `reason`, `created_at`).

### `POST periods/<id>/close/`

Valida que el período esté **completo**: al menos una evaluación, pesos que suman exactamente 100 y ninguna nota pendiente en las matrículas activas. Si falta algo, `400` con `code: "closure_incomplete"` y detalle (evaluaciones pendientes / notas pendientes). Si es válido, marca `closed=true`, registra auditoría y devuelve el período.

### `POST periods/<id>/reopen/`

Cuerpo `{reason}`. `reason` obligatorio (si vacío, `400` con `code: "reopen_reason_required"`). Marca `closed=false`, registra auditoría (`reopened`, motivo) y devuelve el período. Docente titular de la asignación o coordinación.

### `GET periods/<id>/`

Incluye `closed`, `closed_at`, `closed_by_name` y `closure_audit:[{action, actor_name, reason, created_at}]`. `GET periods/?assignment=X` incluye los mismos campos.

## Bloqueo de escritura en períodos cerrados

Toda escritura que afecte un período cerrado devuelve `409` con `code: "period_closed"`:

- `grades/bulk/` (captura/corrección de notas).
- `recoveries/` POST/PATCH.
- `rubrics/` POST/PUT y `rubric-evaluations/` POST.
- `evaluations/` POST/PATCH del período.
- `periods/<id>/` PATCH.
- `evaluations/<id>/import-grades/` e `import-rubric/`.

La lectura (GET/reportes) sigue permitida. Crear un período nuevo en el mismo año/asignación no está bloqueado por el cierre de otro período.

## Reportes (solo notas; la asistencia no se incluye)

### `GET assignments/<id>/report/`

```json
{
  "assignment": {"id": 2, "subject_name": "Matemática", "section_name": "1° A (2026)", "academic_year_name": "2026"},
  "rule_version": 1,
  "periods": [{"id": 1, "name": "Trimestre 1", "closed": true, "complete": true}],
  "students": [{
    "enrollment": 4,
    "student_name": "Estudiante sintético",
    "student_nie": "900000000",
    "periods": [{"period_id": 1, "raw": 4.60, "recovery": 6.00, "total": 6.00, "pending": false}],
    "final": 6.00,
    "passed": true
  }]
}
```

`raw` = subtotal sin recuperación; `total` = con recuperación aplicada (o `null` si pendiente); `pending` identifica el período incompleto. La API conserva ese `null`, mientras la interfaz y las exportaciones lo presentan como 0.00 para el PF.

`GET assignments/<id>/report/export/` descarga CSV (`NIE,estudiante,<periodos>,PF,estado`), con mitigación de fórmulas. Cada período pendiente se exporta como `0.00`; PF y estado aplican la regla del [ADR 0005](decisions/0005-promedio-final-por-periodos.md).

### `GET sections/<id>/report/`

```json
{
  "section": {"id": 3, "name": "1° A", "academic_year_name": "2026"},
  "assignments": [{"id": 2, "subject_name": "Matemática"}],
  "students": [{
    "enrollment": 4, "student_name": "...", "student_nie": "...",
    "finals": {"2": 6.00}, "pending_assignments": [], "pending": false
  }]
}
```

`pending_assignments` contiene los IDs de las materias que todavía tienen algún período pendiente, aunque su PF ya sea numérico. `GET sections/<id>/report/export/` descarga la matriz en CSV con mitigación de fórmulas; el estado se calcula con los PF.

## Permisos y ámbito

- Docente: cierra/reabre los períodos de sus asignaciones y consulta sus reportes.
- Dirección/subdirección: cierran/reabren y consultan todo.
- Registro académico: solo consulta (escrituras → 403).
- Recurso ajeno → 404. Anónimo/CSRF siguen E1.

E5 no define reapertura masiva ni consecuencias histórico-legales fuera del docente; queda como decisión pendiente.
