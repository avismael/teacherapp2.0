# Reglas académicas

Las reglas de asistencia E2 siguientes fueron aprobadas expresamente por el usuario para este producto. Las demás reglas académicas continúan pendientes: no asumir valores por tratarse de bachillerato en El Salvador. Una decisión de producto no equivale por sí sola a validación normativa del centro.

## Asistencia E2 aprobada

- Estados registrados: **Presente**, **Ausente**, **Permiso** y **Escape**. **Pendiente** significa ausencia de detalle y no es un quinto estado ni equivale a Ausente.
- Existe una sola jornada por **sección + fecha + turno** (`morning`/mañana o `afternoon`/tarde). Se abre desde una asignación, pero la asignatura no duplica la jornada de la sección.
- La fecha debe estar dentro de los límites de inicio/fin del año lectivo y no puede ser futura. Sin ambos límites no se abre asistencia.
- Un docente puede crear desde una asignación propia y corregir todo el historial de las secciones que tiene asignadas. Dirección/subdirección pueden corregir; secretaría solo consulta.
- Cada corrección exige la versión vigente, incrementa la versión y registra actor, fecha y cambios. Una versión obsoleta produce conflicto explícito y no sobrescribe.
- El POST inicial es idempotente si clave y contenido coinciden. Contenido distinto para la misma jornada produce conflicto.
- No hay eliminación física de jornadas. Una matrícula retirada conserva su detalle histórico; solo las matrículas activas forman el roster corregible actual.
- No se ha aprobado efecto alguno de estos estados sobre calificaciones, promoción o reportes.

## Decisiones pendientes

| Decisión pendiente | Preguntas mínimas | Bloquea |
|---|---|---|
| Calendario de períodos | Períodos, fechas y qué puede editarse fuera de ellos. E2 solo usa límites del año. | E3/E5 |
| Escala y aprobación | Mínimo, máximo, precisión y umbral; tratamiento de nota ausente. | E3 |
| Ponderación | Pesos por actividad/tipo/período; suma exigida y actividades excluidas. | E3 |
| Redondeo | Método, decimales y etapa de aplicación; ejemplos límite. | E3/E5 |
| Recuperación | Elegibilidad, intentos y si reemplaza, limita o combina resultados. | E4 |
| Rúbricas | Criterios, niveles, pesos y conversión a nota. | E4 |
| Efecto académico de asistencia | Si algún estado afecta notas, promoción o reportes; justificaciones adicionales. | E5 |
| Matrícula | Traslados, retiros, reingresos y tratamiento del historial fuera de E1/E2. | E8 |
| Cierre | Quién cierra/reabre, motivos y consecuencias sobre reportes. | E5 |

## Invariantes propuestos

- Nota ausente no equivale a cero; presentar estado pendiente sin inventar un resultado.
- Guardar valores originales y versión de la regla; cambios posteriores no recalculan historia silenciosamente.
- Calcular con aritmética decimal y probar casos de frontera una vez aprobadas las fórmulas.
- Cerrar impide modificaciones académicas del ámbito cerrado salvo reapertura autorizada y auditada.

Estos invariantes generales deben ratificarse con el centro. Hasta aprobar una regla, el flujo afectado muestra configuración pendiente y no publica totales oficiales. Las cifras de pruebas serán datos sintéticos, claramente identificados como tales. Las reglas aprobadas de E2 habilitan el registro técnico de asistencia, pero su aceptación de uso docente sigue pendiente.
