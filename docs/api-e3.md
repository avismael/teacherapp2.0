# Contrato E3 — notas

Contrato implementado sobre la sesión/CSRF y convenciones de [API E1](api-e1.md) y [E2](api-e2.md). Base `/api/`, barra final obligatoria, cookies same-origin y `X-CSRFToken` en escrituras. Campos JSON en inglés; interfaz y errores en español. Reglas aprobadas en [reglas-academicas.md](reglas-academicas.md#notas-e3-aprobada).

## Regla de cálculo (versión 1)

- Escala 0.00–10.00, 2 decimales, aprobación 6.00.
- Nota de evaluación pendiente = `value: null`; no se almacena un cero falso. Al calcular el PF, un período cuyo total sigue pendiente aporta `0.00`.
- Períodos por materia (asignación); evaluaciones con `weight` (porcentaje).
- Nota del período = `Σ(nota × weight) / 100` solo si **todas** las evaluaciones tienen nota; si falta alguna, el período queda pendiente (`null`).
- **PF (Promedio Final)** = suma de los totales de período, sustituyendo cada período pendiente por `0.00`, dividida entre la cantidad total de períodos creados. Si existen períodos pero todos están pendientes, PF es `0.00`; si todavía no existe ningún período, PF es `null`. No existe configuración institucional de cantidad de períodos ni un promedio preliminar separado. `passed` sale directamente de PF. Redondeo solo aquí, a 2 decimales, mitad hacia arriba.
- Un período publica totales solo cuando sus pesos suman exactamente 100; en otro caso se muestra como configuración incompleta y no calcula.

El cálculo vive en un módulo Python puro con `Decimal`/`ROUND_HALF_UP` y se prueba con ejemplos de frontera. La regla se expone como `rule_version` y proviene del modelo `GradingRule` (singleton versionado, sembrado en migración).

## Recursos

### `periods/`

| Operación | Cuerpo | Resultado |
|---|---|---|
| `GET ?assignment=X` | — | lista paginada; cada período incluye `id, assignment, name, start_date, end_date, version, weight_total, complete, created_at, updated_at` |
| `POST` | `{assignment, name, start_date?, end_date?}` | 201 con el período creado |
| `GET /<id>/` | — | detalle |
| `PATCH /<id>/` | `name?, start_date?, end_date?` | 200 |

`weight_total` = suma de pesos de sus evaluaciones; `complete` = `weight_total == 100.00`. [CRUD](api-crud.md) añade DELETE de período abierto sin registros ni cierres (204; dependencias 409).

### `evaluations/`

| Operación | Cuerpo | Resultado |
|---|---|---|
| `GET ?period=X` | — | lista paginada con `id, period, name, weight, created_at, updated_at` |
| `POST` | `{period, name, weight}` | 201 |
| `PATCH /<id>/` | `name?, weight?` | 200 |

`weight` es Decimal 2 cifras, `0 < weight <= 100`. Crear/editar no puede dejar la suma del período por encima de 100 (error de campo `weight`). [CRUD](api-crud.md) añade DELETE de evaluación sin notas/valoraciones en período abierto, e impide trasladarla de período.

### `grades/`

| Operación | Cuerpo | Resultado |
|---|---|---|
| `GET ?period=X` | — | lista paginada de notas: `id, evaluation, enrollment, value, student_name, student_nie, created_at, updated_at` |
| `POST bulk/` | `{period, version, grades:[{enrollment, evaluation, value|null}]}` | 200 con la hoja actualizada y el `version` nuevo |

`grades` es un **delta**: solo se aplican las celdas enviadas; `value: null` borra la nota y devuelve la celda a pendiente. Las celdas no mencionadas no cambian. `version` es el de `Period`; si no coincide con el vigente, `409 attendance_conflict`-style (`code: "grading_conflict"`, `current_version`). Se valida que la matrícula sea activa y de la sección de la asignación, y que la evaluación pertenezca al período. Nota fuera de escala (0–10) o con más de 2 decimales se rechaza.

### Resultados

`GET assignments/<id>/results/` → resumen por estudiante:

```json
{
  "rule_version": 1,
  "periods": [
    {"id": 1, "name": "Trimestre 1", "complete": true},
    {"id": 2, "name": "Trimestre 2", "complete": true}
  ],
  "students": [{
    "enrollment": 4,
    "student_name": "Estudiante sintético",
    "student_nie": "900000000",
    "period_totals": {"1": 8.25, "2": null},
    "final": 4.13,
    "passed": false
  }]
}
```

`period_totals` mapea `period_id → total o null (pendiente/incompleto)`. El cliente muestra cada total `null` como `0.00`, pero conserva el `null` para identificar el período faltante. `final` contiene el PF; solo es `null` cuando la asignación todavía no tiene períodos. `passed` se informa siempre que exista PF.

## Permisos y ámbito

- Docente: gestiona períodos, evaluaciones y notas solo de sus asignaciones; consulta sus resultados.
- Dirección/subdirección: gestionan y consultan todo.
- Registro académico: solo consulta.
- Recurso fuera del ámbito docente devuelve 404 para no revelar existencia; anónimo/CSRF siguen E1.

Los totales y la regla son información autorizada de interfaz; no copiar payloads completos a logs/evidencias. E3 no define publicación oficial ni cierres (E5).

## Regla de calificación

No hay endpoint de configuración de la regla ni cantidad de períodos institucional. El denominador del PF sale de todos los períodos que el docente crea en cada asignación; los pendientes aportan 0.00. Ver [ADR 0005](decisions/0005-promedio-final-por-periodos.md).
