# Contrato E4 — rúbricas, recuperación y CSV

Contrato implementado sobre la sesión/CSRF y convenciones de [API E1](api-e1.md), [E2](api-e2.md) y [E3](api-e3.md). Base `/api/`, barra final obligatoria, cookies same-origin y `X-CSRFToken` en escrituras. Campos JSON en inglés; interfaz y errores en español. Reglas aprobadas en [reglas-academicas.md](reglas-academicas.md#rubricas-recuperacion-y-csv-e4-aprobada).

## Cálculo (extiende E3)

- Rúbrica: `nota = Σ(nivel.points × criterio.weight) / 100`, redondeada a 2 decimales (mitad hacia arriba). `criterio.weight` en %, suma 100; `nivel.points` 0–10 con 2 decimales.
- Recuperación: si el subtotal del período es menor que 6.0 y existe recuperación, el período final es `max(subtotal, min(recuperación, 6.0))`. La nota original se conserva; la recuperación se topa a 6.0 al guardar.
- Las funciones puras viven en `backend/core/grading.py` y se prueban con ejemplos de frontera.

## Rúbricas

Una rúbrica pertenece a una `Evaluation` (de E3). Es versionada: editar la definición reemplaza criterios/niveles e incrementa `version`.

### `rubrics/`

| Operación | Cuerpo | Resultado |
|---|---|---|
| `GET ?evaluation=X` | — | rúbrica con `id, evaluation, version, criteria:[{id, name, weight, levels:[{id, name, description, points}]}]`; vacío si no existe |
| `POST` | `{evaluation, criteria:[{name, weight, levels:[{name, description?, points}]}]}` | 201, versión 1 |
| `PUT /<id>/` | igual que POST (reemplaza) | 200, versión incrementada |

Validación: pesos de criterios suman 100.00; `0 < weight <= 100`; `0 <= points <= 10` con ≤2 decimales; al menos un criterio y cada criterio con al menos un nivel. `name` único por rúbrica. [CRUD](api-crud.md) añade DELETE de rúbrica sin valoraciones, con período abierto.

### `rubric-evaluations/`

| Operación | Cuerpo | Resultado |
|---|---|---|
| `GET ?evaluation=X` | — | lista por matrícula: `{enrollment, student_name, student_nie, rubric_version, score, selections}` |
| `POST` | `{evaluation, enrollment, selections:[{criterion, level}]}` | 200; recalcula `score`, guarda instantánea (`rubric_version`, criterios/niveles utilizados) y actualiza la `Grade` de la evaluación |

`selections` debe elegir exactamente un nivel por criterio de la rúbrica vigente. El `score` se calcula con el detalle vigente; la instantánea conserva versión y valores para no recalcular historia. Re-evaluar sobrescribe la valoración de esa matrícula. Sin selección de rúbrica, no se emite nota.

## Recuperación

### `recoveries/`

| Operación | Cuerpo | Resultado |
|---|---|---|
| `GET ?period=X` | — | lista `{id, period, enrollment, value, student_name, student_nie, updated_at}` |
| `POST` | `{period, enrollment, value}` | 200/201; tope a 6.0, único por período/matrícula |
| `PATCH /<id>/` | `{value}` | 200; nuevo intento (ilimitado) conserva el último valor |
| `DELETE /<id>/` | — | 204 en período abierto; elimina recuperación, conserva la nota original y registra auditoría; no cambia período/matrícula |

Elegibilidad: el período debe estar completo (pesos 100) y su subtotal ser menor que 6.0 para esa matrícula; si no, 400 con código `recovery_not_eligible`. `value` 0–10 con 2 decimales, topado a 6.0. Los resultados (`assignments/<id>/results/`) aplican la recuperación al período antes del promedio final.

## CSV (atómico, UTF-8, coma)

### Notas (por evaluación)

`POST evaluations/<id>/export-grades/` descarga:

```csv
NIE,nota
900000001,8.50
900000002,
```

`POST evaluations/<id>/import-grades/` recibe ese esquema (multipart `file`). `nota` vacía = pendiente; 0–10 con ≤2 decimales. **Atómico**: cualquier fila inválida, NIE duplicado o NIE fuera de las matrículas activas de la sección → 400 con errores por fila y sin cambios.

### Rúbrica (por evaluación)

`POST evaluations/<id>/export-rubric/` descarga:

```csv
criterio,peso,nivel,puntos,descripcion
Presentación,30,Excelente,10,...
```

`POST evaluations/<id>/import-rubric/` recibe ese esquema; reemplaza la rúbrica e incrementa versión. Atómico; pesos por criterio deben sumar 100.

Mitigación de fórmulas en exportación: toda celda que empiece por `=`, `+`, `-`, `@`, tabulador o retorno se prefija con `'`.

## Permisos y ámbito

- Docente: gestiona rúbricas, recuperación y CSV solo de sus asignaciones; consulta sus resultados.
- Dirección/subdirección: gestionan y consultan todo.
- Registro académico: solo consulta.
- Recurso ajeno devuelve 404; anónimo/CSRF siguen E1. Los errores de importación no revelan datos ajenos.

E4 no define publicación oficial ni cierres (E5).
