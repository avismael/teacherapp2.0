# Promedio final por períodos evaluados

Objetivo: calcular un único PF (Promedio Final) con todos los períodos creados por el docente; cada período pendiente se muestra y cuenta como 0.00.
Rama: `feat/preliminar-visible`. Runner: Compose dev (PostgreSQL, Vitest, TypeScript). Entrega: PR #11 a `main`; el merge lo aprueba el usuario.

## Specs

- S1: «quitaremos esa definicion finja por direccion lo dejaremos en base a los periodos que el docente defina y en base a la cantidad de periodos evaluados suma por nota promodio de los periodos dividido entre la cantidad de periodos»
- S2: «dejaremos el pendiente como 0» — PF = suma de todos los totales de período, sustituyendo cada pendiente por 0.00, dividida entre todos los períodos creados.
- S3: si existen períodos pero todos están pendientes, PF es 0.00; si el docente todavía no creó ningún período, PF queda pendiente (`None`).
- S4: se elimina `GradingRule.total_periods` (campo, API y control de interfaz). Migración nueva que lo quita; no se edita la `0019` ya aplicada.
- S5: «a esa columna que le colocar como Fina ponle PF que equivale a promedio final» — la interfaz y las exportaciones llaman **PF** al único promedio; se elimina la presentación separada de final parcial y promedio preliminar.
- S6: «Mostrar «0.00»» — la celda de un período pendiente muestra 0.00, no «Pendiente»; la columna Pendientes conserva el nombre del período faltante para distinguirlo de una nota cero real.
- Invariantes que no cambian: total de período = Σ(nota × peso)/100 solo con pesos que suman 100 y todas las notas cargadas; recuperación topada a 6.00; redondeo solo en la final, 2 decimales, mitad hacia arriba; aprobado = final ≥ 6.00 (informativo).

## Tasks

- [x] T1 · S1–S4 · inline · cálculo, migración `0020`, API, interfaz y pruebas
- [x] T2 · S1–S4 · inline · documentación (reglas, contrato E3, guía) y ADR 0005
- [x] T3 · S2–S3 · inline · reemplazar final parcial/preliminar por PF único y fijar el estado desde PF · `6a02c1b`
- [x] T4 · S5–S6 · inline · mostrar PF y 0.00 en interfaz/exportaciones, actualizar pruebas y documentación · `6a02c1b`

## Log

- L1: usuario aportó el contexto salvadoreño: básica con 3 trimestres y bachillerato con 4 períodos; un centro puede tener ambos. Se descartó la configuración fija por Dirección.
- L2: pregunta de frontera respondida: se promedia solo los períodos ya evaluados; los faltantes no bloquean la final. S3 cubre el caso de cero períodos evaluados.
- L3: el subagente escritor falló sin dejar cambios; se implementó inline. Suite backend completa 280/280 en PostgreSQL (se adaptaron dos pruebas de E5 que exigían la final pendiente), frontend 122/122 en ejecución serial, `ruff check`/`format`, `makemigrations --check` y `check-docs` (71 documentos) en verde. La corrida paralela de Vitest deja dos timeouts intermitentes en `App.test.tsx`, ajenos a este cambio.
- L4: usuario pidió ver el promedio aunque sea reprobado. Se comprobó que un 0.00 real ya cuenta y baja la final; la diferencia sólo aparece con períodos pendientes. Decisión: final oficial sin cambios y promedio preliminar visible que cuenta los pendientes como 0.00.
- L5: verificación final: 282/282 backend PostgreSQL, 122/122 frontend serial, TypeScript, build 481.37 kB, Ruff, migraciones y 71 documentos. En vivo con datos demo, todos los períodos evaluados → `preliminary: null`.
- L6: «dejaremos el pendiente como 0 y a esa columna que le colocar como Fina ponle PF que equivale a promedio final».
- L7: ante la pregunta «¿Cómo querés mostrar un período pendiente en su propia columna?», el usuario eligió «Mostrar «0.00»».
- L8: RED observado: las pruebas esperaban PF/0.00 pero el backend todavía exportaba `final` y la interfaz todavía encabezaba `Final`. GREEN focal: 20 pruebas backend de cálculo/resultados/reportes y 29 frontend.
- L9: la primera suite completa se inició antes de los últimos ajustes y falló con dos expectativas antiguas del consolidado. El caso reveló una distinción válida: una materia con un período creado y pendiente tiene PF 0.00; otra con un único período evaluado en 7.00 conserva PF 7.00. Se añadió `pending_assignments` para que la columna Pendientes siga identificando la materia incompleta aunque el PF sea numérico. GREEN focal posterior: 27 backend y 32 frontend.
- L10: verificación final sobre el árbol vigente: 282/282 backend PostgreSQL, 124/124 frontend serial, TypeScript, build 481.09 kB, Ruff, Django check, migraciones, 71 documentos y Graphify PASS.
- L11: T3–T4 quedaron en `6a02c1b`. El commit tiene 212 líneas añadidas fuera de `graphify-out/`; el volumen restante es la regeneración completa esperada del grafo. La revisión nativa adicional quedó no disponible porque la sincronización de sus componentes falló al inicializar la integración MCP; el usuario eligió continuar sin reportar el defecto.
