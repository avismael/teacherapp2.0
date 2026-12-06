# Reglas académicas

Las reglas de asistencia E2, notas E3, rúbricas/recuperación/CSV E4 y reportes/cierres E5 siguientes fueron aprobadas expresamente por el usuario para este producto. Las demás reglas académicas continúan pendientes: no asumir valores por tratarse de bachillerato en El Salvador. Una decisión de producto no equivale por sí sola a validación normativa del centro.

## Asistencia E2 aprobada

- Estados registrados: **Presente**, **Ausente**, **Permiso** y **Escape**. **Pendiente** significa ausencia de detalle y no es un quinto estado ni equivale a Ausente.
- Existe una sola jornada por **sección + fecha + turno** (`morning`/mañana o `afternoon`/tarde). Se abre desde una asignación, pero la asignatura no duplica la jornada de la sección.
- La fecha debe estar dentro de los límites de inicio/fin del año lectivo y no puede ser futura. Sin ambos límites no se abre asistencia.
- Un docente puede crear desde una asignación propia y corregir todo el historial de las secciones que tiene asignadas. Dirección/subdirección pueden corregir; registro académico solo consulta.
- Cada corrección exige la versión vigente, incrementa la versión y registra actor, fecha y cambios. Una versión obsoleta produce conflicto explícito y no sobrescribe.
- El POST inicial es idempotente si clave y contenido coinciden. Contenido distinto para la misma jornada produce conflicto.
- No hay eliminación física de jornadas. Una matrícula retirada conserva su detalle histórico; solo las matrículas activas forman el roster corregible actual.

## Reportes y justificantes de asistencia (aprobado)

- **Asistencia %** = `Presente / (Presente + Ausente + Escape) × 100`, calculada por sección/fecha/turno sin duplicar la jornada entre materias.
- Los permisos se excluyen del denominador. Un permiso puede ser **provisional** (sin documento), **pendiente de validación** (documento cargado) o **justificado** (validado). Los provisionales/pendientes marcan el resultado como preliminar.
- El docente puede cargar y validar justificantes de estudiantes de sus secciones. Dirección/Subdirección y Registro académico también pueden hacerlo en su ámbito.
- **Escape** significa que asistió y se retiró antes de terminar la jornada, o que no asistió al turno que le correspondía sin justificación. Se informa separado de Ausente.
- Los reportes usan por defecto estudiantes activos y permiten incluir retirados con historial. Las notas mantienen las reglas E3/E4/E5; la asistencia no modifica calificaciones.
- No se ha aprobado efecto alguno de estos estados sobre calificaciones, promoción o reportes.

## Notas E3 aprobada

- Escala **0.00 a 10.00**, con **2 decimales**; nota mínima de aprobación **6.00**.
- La nota de una evaluación ausente/pendiente se almacena sin valor (`null`); no se escribe un cero falso. Al calcular y presentar el PF, un período cuyo total sigue pendiente aporta **0.00**.
- Períodos evaluativos **por materia** (una asignación), con nombre y fechas opcionales.
- Cada período contiene evaluaciones con **peso (ponderación)** en porcentaje. La suma no puede superar 100%; un período solo publica totales cuando sus pesos suman exactamente 100%.
- Nota del período = suma de `nota × peso / 100`, y solo se calcula si **todas** las evaluaciones del período tienen nota; si falta alguna, el período queda pendiente. El **PF (Promedio Final)** es la suma de los totales de período, sustituyendo cada pendiente por 0.00, dividida entre todos los períodos creados. Si existen períodos pero todos están pendientes, PF = 0.00; sin períodos creados, PF queda pendiente. No hay un número de períodos fijado por la institución.
- Redondeo **solo al PF**, a 2 decimales, **mitad hacia arriba**; los subtotales intermedios se conservan con precisión completa.
- Aprobado = PF `>= 6.00` (informativo en E3; no es publicación oficial).
- La regla se identifica por **versión** (`GradingRule` v1); cambios posteriores no recalculan historia silenciosamente (a completar con cierres en E5).

## Rúbricas, recuperación y CSV E4 aprobada

- Rúbrica por evaluación con **criterios ponderados**: cada criterio tiene un peso porcentual y niveles con puntaje 0–10 (2 decimales). Los pesos de los criterios suman 100%. La nota de la rúbrica es `Σ(nivel elegido × peso criterio) / 100`, redondeada a 2 decimales (mitad hacia arriba).
- La rúbrica es **versionada**: editar su definición incrementa la versión y no recalcula las valoraciones ya emitidas; cada valoración conserva la versión y el detalle utilizados.
- **Recuperación**: elegible solo si el subtotal del período es menor que 6.0; el valor se topa a 6.0 y reemplaza al subtotal únicamente si es mayor. Intentos ilimitados; conserva el último resultado. La nota original no se borra.
- **CSV**: importa/exporta notas y rúbricas con política **atómica** (todo o nada). Esquema explícito, UTF-8 y separador coma; los identificadores fuera de ámbito y las filas repetidas o inválidas se rechazan sin cambios. La exportación neutraliza contenido interpretable como fórmula.

## Reportes y cierres E5 aprobada

- El **cierre** es por **período de una materia** (asignación + período). Bloquea toda escritura de notas, recuperación, rúbricas y CSV de ese período; la asistencia (por sección y fecha) queda en su propio módulo y no se bloquea aquí.
- No se puede cerrar un período incompleto: exige al menos una evaluación, pesos que sumen exactamente 100% y ninguna nota pendiente en las matrículas activas. Un cierre incompleto se rechaza.
- **El docente** puede cerrar y reabrir los períodos de **sus** asignaciones; dirección/subdirección también. Reabrir exige un **motivo** y queda auditado (autor, fecha y motivo). No se modifica un período cerrado sin esa trazabilidad.
- **Reportes**: por asignación + período (estudiantes, total de período con recuperación, PF, aprobado y pendientes) y consolidado por sección (matriz estudiantes × materias), con exportación CSV y vista imprimible. Un período pendiente se presenta como 0.00 y la columna Pendientes identifica cuál falta.
- La **asistencia** no aparece en los reportes de notas ni afecta la nota en E5.

## Decisiones pendientes

| Decisión pendiente | Preguntas mínimas | Bloquea |
|---|---|---|
| Calendario de períodos | Fechas de los períodos y qué puede editarse fuera de ellos. La estructura por materia ya está aprobada. | E5/E8 |
| Efecto académico de asistencia | Si algún estado afecta notas, promoción o reportes. En E2/E5 se aprobó que no afecta. | E5/piloto |
| Matrícula | Traslados, retiros, reingresos y tratamiento del historial fuera de E1/E2. | E8 |
| Cierre | Reapertura masiva o por coordinación más allá del docente, y consecuencias histórico-legales. | E5/piloto |

## Invariantes propuestos

- La ausencia de una nota de evaluación se conserva como `null`; el PF aplica 0.00 al período pendiente sin alterar el dato fuente.
- Guardar valores originales y versión de la regla; cambios posteriores no recalculan historia silenciosamente.
- Calcular con aritmética decimal y probar casos de frontera una vez aprobadas las fórmulas.
- Cerrar impide modificaciones académicas del ámbito cerrado salvo reapertura autorizada y auditada.

Estos invariantes generales deben ratificarse con el centro. Hasta aprobar una regla, el flujo afectado muestra configuración pendiente y no publica totales oficiales. Las cifras de pruebas serán datos sintéticos, claramente identificados como tales. Las reglas aprobadas de E2 habilitan el registro técnico de asistencia, pero su aceptación de uso docente sigue pendiente.
