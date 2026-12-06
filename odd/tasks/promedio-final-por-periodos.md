# Promedio final por períodos evaluados

Objetivo: eliminar el total de períodos fijo que definía Dirección y calcular la nota final de la materia con los períodos que el docente creó, promediando solo los que ya tienen total.
Rama: `feat/promedio-final-por-periodos`. Runner: Compose dev (PostgreSQL, Vitest, TypeScript). Entrega: PR a `main`; el merge lo aprueba el usuario.

## Specs

- S1: «quitaremos esa definicion finja por direccion lo dejaremos en base a los periodos que el docente defina y en base a la cantidad de periodos evaluados suma por nota promodio de los periodos dividido entre la cantidad de periodos»
- S2: «Promediar solo los ya evaluados» — un período sin total queda fuera del numerador **y** del denominador.
- S3: si ningún período tiene total, la nota final queda pendiente (`None`). La regla aprobada «pendiente no es cero» se mantiene.
- S4: se elimina `GradingRule.total_periods` (campo, API y control de interfaz). Migración nueva que lo quita; no se edita la `0019` ya aplicada.
- Invariantes que no cambian: total de período = Σ(nota × peso)/100 solo con pesos que suman 100 y todas las notas cargadas; recuperación topada a 6.00; redondeo solo en la final, 2 decimales, mitad hacia arriba; aprobado = final ≥ 6.00 (informativo).

## Tasks

- [x] T1 · S1–S4 · inline · cálculo, migración `0020`, API, interfaz y pruebas
- [x] T2 · S1–S4 · inline · documentación (reglas, contrato E3, guía) y ADR 0005

## Log

- L1: usuario aportó el contexto salvadoreño: básica con 3 trimestres y bachillerato con 4 períodos; un centro puede tener ambos. Se descartó la configuración fija por Dirección.
- L2: pregunta de frontera respondida: se promedia solo los períodos ya evaluados; los faltantes no bloquean la final. S3 cubre el caso de cero períodos evaluados.
- L3: el subagente escritor falló sin dejar cambios; se implementó inline. Suite backend completa 280/280 en PostgreSQL (se adaptaron dos pruebas de E5 que exigían la final pendiente), frontend 122/122 en ejecución serial, `ruff check`/`format`, `makemigrations --check` y `check-docs` (71 documentos) en verde. La corrida paralela de Vitest deja dos timeouts intermitentes en `App.test.tsx`, ajenos a este cambio.
