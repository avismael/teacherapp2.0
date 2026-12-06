# ADR 0005 — PF con períodos pendientes en 0.00

Estado: **aprobada por el usuario el 2026-12-05**. Sustituye tanto la configuración fija de períodos como la decisión transitoria de separar una final parcial y un promedio preliminar.

## Contexto

El sistema salvadoreño no tiene una cantidad única de períodos evaluativos: la **educación básica** (primer ciclo 1°–3°, segundo 4°–6° y tercer ciclo 7°–9°) trabaja con **tres trimestres**, mientras el **bachillerato** trabaja con **cuatro períodos**. Un mismo centro suele tener ambos niveles, así que una cantidad institucional fija deja mal calculado a uno de los dos.

La primera adaptación eliminó `GradingRule.total_periods` y mostró dos resultados cuando faltaban períodos: una final calculada solo con los períodos evaluados y una proyección que contaba los pendientes como 0.00. En la tabla esa combinación resultó confusa: podía mostrar una nota parcial alta junto a un estado de aprobación que todavía no era real.

## Decisión

- **No hay cantidad de períodos configurada por la institución.** Se elimina `total_periods` del modelo, de la API y de la interfaz.
- El denominador del **PF (Promedio Final)** son todos los períodos que el docente crea en cada asignación.
- `PF = Σ(totales de período, sustituyendo cada pendiente por 0.00) / cantidad total de períodos creados`.
- Si existen períodos pero todos están pendientes, el PF es `0.00` y el estado es **No aprobado/Reprobado**.
- Si el docente todavía no creó ningún período, el PF queda pendiente (`null`) porque no existe denominador.
- Hay un único resultado y un único veredicto: `passed = PF >= 6.00`. Se eliminan la final parcial, el promedio preliminar y `state_passed`.
- En la tabla y las exportaciones la columna se llama **PF**. Un total de período pendiente se muestra como **0.00**; la columna **Pendientes** conserva el nombre del período faltante para distinguirlo de una nota real de cero.

## Invariantes

- Una **nota de evaluación** ausente sigue almacenándose como `null`; no se escribe un cero falso en la base de datos. El 0.00 se aplica al total pendiente al calcular y presentar el PF.
- No cambian: total de período `Σ(nota × peso)/100` con pesos que suman exactamente 100 y todas las notas cargadas; recuperación elegible bajo 6.00 y topada en 6.00; redondeo **solo** en el PF, 2 decimales, mitad hacia arriba; aprobado = PF ≥ 6.00 (informativo).
- Conviven básica y bachillerato en el mismo centro **sin configuración**: cada materia cuenta sus propios períodos.
- Un docente que crea un período de más cambia el denominador de su propia materia; eso es visible en el PF y no afecta a otras materias.

## Consecuencias

- Migración `core.0020_remove_grading_rule_total_periods` elimina el campo. La `0019`, ya aplicada, se conserva intacta en el historial.
- Se retira el endpoint `grading-rule/` y el control «Total de períodos» de la configuración de reportes.
- Los PF se recalculan con la regla nueva en toda consulta: no hay migración de datos porque el resultado es derivado y no se almacena.
- Resultados, reporte por asignación, consolidado por sección, CSV, Markdown, Excel y PDF usan el mismo PF.
- Los cierres de período (E5) no cambian: siguen bloqueando la edición de notas y rúbricas del período cerrado.
- Riesgo asumido y aprobado: un estudiante puede figurar temporalmente con PF 0.00 o reprobado mientras tenga períodos sin completar. La columna Pendientes explica qué falta.
