# Requisitos

Objetivos sujetos a aceptación docente; E0 tiene verificación técnica completada, E1–E6 están integradas en `main` y E7 está integrada en `main` y pendiente de retención/uso. La aceptación de uso del centro sigue pendiente; E8 no implementada. La integración de código de `main` es `10352c2` (2026-11-01).

| ID | Entrega | Capacidad y resultado esperado |
|---|---|---|
| R00 | E0 | Inicio navegable en español, estado del servicio y recuperación ante error; desarrollo reproducible. |
| R01 | E1 | Acceso y cierre de sesión; alta de año, secciones, estudiantes, matrícula, materias y asignaciones; docente ve solo su ámbito. |
| R02 | E2 | Registrar, corregir y consultar asistencia por sección, fecha, turno y matrícula, sin duplicados ni sobrescritura concurrente. Implementación técnica verificada; aceptación docente pendiente. |
| R03 | E3 | Registrar evaluaciones y notas con configuración aprobada; mostrar cálculo explicable y estado de guardado. Implementación técnica verificada; aceptación académica pendiente. |
| R04 | E4 | Rúbricas, recuperación y CSV con previsualización y errores por fila; preservar notas anteriores. Implementación técnica verificada; aceptación académica pendiente. |
| R05 | E5 | Reportes consistentes, cierre y reapertura autorizados y auditados. Implementación técnica verificada; aceptación de coordinación pendiente. |
| R06 | E6 | Un programa por materia/grado/año con secciones automáticas; jerarquía y orden curricular, avance independiente, historial y mapa/tablero/comparativo. Tareas previas preservadas. Adaptación verificada e integrada en `main`; aprobación de uso pendiente. |
| R07 | E7 | Registro anecdótico y diario con visibilidad restringida al autor, edición trazable, PDF identificado/seudonimizado por entrada. Implementación técnica verificada; retención y uso pendientes. |
| R09 | Convivencia | Instrumentos 001/002, eventos auditables, orientador por sección y consolidado por todos los docentes. Implementación técnica verificada; uso pendiente. |
| R08 | E8 | Piloto acompañado, importación conciliada, respaldo/restauración y decisión de adopción. |

## Requisitos transversales

- RT01: API valida permisos y pertenencia en listas, detalle, escritura, importación y exportación; ocultar botones no es control de acceso.
- RT02: integridad transaccional; evitar doble envío y duplicados; errores comprensibles sin revelar información interna.
- RT03: interfaz adaptable a móvil y escritorio, teclado, foco visible, etiquetas y contraste objetivo WCAG AA.
- RT04: secretos fuera del repositorio, HTTPS en producción, logs sin contraseñas ni expedientes completos.
- RT05: registros relevantes de cambios con autor y fecha; respaldos restaurables y migraciones controladas.
- RT06: datos persistentes tras reiniciar servicios; recarga automática en desarrollo; compilación de producción reproducible con lockfiles.
- RT07: listas vacías, carga, fallo, reintento y confirmación de guardado en cada flujo. No prometer trabajo offline.

Las escalas, pesos, redondeos, aprobaciones y efectos de recuperación dependen de [validación académica](reglas-academicas.md).
