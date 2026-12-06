# ADR 0005 — Promedio final por períodos evaluados

Estado: **aprobada por el usuario el 2026-12-04**. Sustituye la configuración fija de períodos que introdujo la regla de calificación anterior.

## Contexto

El sistema salvadoreño no tiene una cantidad única de períodos evaluativos: la **educación básica** (primer ciclo 1°–3°, segundo 4°–6° y tercer ciclo 7°–9°) trabaja con **tres trimestres**, mientras el **bachillerato** trabaja con **cuatro períodos**. Un mismo centro suele tener ambos niveles, así que una cantidad institucional fija deja mal calculado a uno de los dos: con 4 configurado, toda la básica queda pendiente; con 3, todo el bachillerato.

La configuración anterior vivía en un único `GradingRule.total_periods` del centro y exigía que la cantidad de períodos cargados coincidiera exactamente con ese número.

## Decisión

- **No hay cantidad de períodos configurada por la institución.** Se elimina `total_periods` del modelo, de la API y de la interfaz.
- El denominador de la nota final de la materia son **los períodos que el docente crea** en cada asignación.
- `final = Σ(totales de período con valor) / cantidad de períodos con valor`. Los períodos **sin total** se excluyen del numerador y del denominador: **no bloquean la nota final**.
- Si **ningún** período tiene total, la final queda **pendiente** (`null`).
- El **veredicto visible** (Aprobado / No aprobado / Reprobado) se calcula con el **peor caso** mientras quede algún período pendiente: manda el promedio que cuenta los pendientes como `0.00`. Así nadie figura como aprobado cuando todavía puede reprobar. Con todos los períodos evaluados el veredicto sale de la final oficial.
- Cuando hay períodos pendientes se expone además un **promedio preliminar**: suma los totales existentes, cuenta los períodos pendientes como `0.00` y divide entre **todos** los períodos. Es informativo, se muestra junto a la final con la etiqueta «con pendientes en 0.00» y no reemplaza la final oficial. Aparece siempre que quede al menos un período pendiente, aunque la final ya exista; con todos los períodos evaluados desaparece.

## Invariantes

- **Pendiente no es cero en la final oficial**: un período pendiente se sigue mostrando como «Pendiente» y la final oficial nunca lo cuenta como 0. El único lugar donde cuenta como 0 es el promedio preliminar, visible y etiquetado como tal.
- No cambian: total de período `Σ(nota × peso)/100` con pesos que suman exactamente 100 y todas las notas cargadas; recuperación elegible bajo 6.00 y topada en 6.00; redondeo **solo** en la final, 2 decimales, mitad hacia arriba; aprobado = final ≥ 6.00 (informativo).
- Conviven básica y bachillerato en el mismo centro **sin configuración**: cada materia cuenta sus propios períodos.
- Un docente que crea un período de más cambia el denominador de su propia materia; eso es visible en su cálculo y no afecta a otras materias.

## Consecuencias

- Migración `core.0020_remove_grading_rule_total_periods` elimina el campo. La `0019`, ya aplicada, se conserva intacta en el historial.
- Se retira el endpoint `grading-rule/` y el control «Total de períodos» de la configuración de reportes.
- Las notas finales **se recalculan con la regla nueva** en toda consulta: no hay recálculo histórico silencioso ni versionado nuevo, porque la final siempre fue derivada y no almacenada.
- Los cierres de período (E5) no cambian: siguen bloqueando la edición de notas y rúbricas del período cerrado.
- El veredicto por peor caso atraviesa interfaz, CSV y Markdown: una fila con períodos pendientes puede decir «Reprobado» aunque su nota parcial esté sobre 6.00, y la columna de pendientes explica por qué.
- El promedio preliminar es una ayuda de seguimiento: permite ver que un alumno va reprobando aunque falten períodos por cerrar.
- Riesgo asumido y aprobado: un alumno con menos períodos evaluados obtiene final antes que con la regla anterior. Para que un período cuente, sus notas deben estar completas y sus pesos sumar 100.
