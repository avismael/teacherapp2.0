# Roadmap

Cada entrega debe poder demostrarse y usarse antes de iniciar su aceptación. Las dependencias son funcionales; no impiden preparar diseño/documentación posterior. No hay fechas ni avances acreditados salvo el estado indicado.

| Entrega | Estado | Depende de | Valor usable | Ficha / aceptación |
|---|---|---|---|---|
| E0 Arranque | Lista para prueba docente; técnica verificada | — | Abrir inicio, conocer estado y ejecutar entorno reproducible. | [Tareas](tasks/E0.md) · [Guion](acceptance/E0.md) |
| E1 Acceso/matrícula/asignaciones | Implementada/verificada técnicamente; uso del centro pendiente | E0 | Preparar centro y consultar ámbito docente. | [Tareas](tasks/E1.md) · [Guion](acceptance/E1.md) |
| E2 Asistencia | Implementada/verificada técnicamente; uso docente pendiente | E1 | Registrar jornada, reabrir y corregir con auditoría/conflicto explícito. | [Tareas](tasks/E2.md) · [Evidencia](acceptance/E2.md) |
| E3 Notas | Implementada/verificada técnicamente; uso docente pendiente | E1; integrar E2 | Capturar notas con reglas aprobadas. | [Tareas](tasks/E3.md) · [Evidencia](acceptance/E3.md) |
| E4 Rúbricas/recuperación/CSV | Implementada/verificada técnicamente; uso docente pendiente | E3 | Evaluar con detalle e importar con control. | [Tareas](tasks/E4.md) · [Evidencia](acceptance/E4.md) |
| E5 Reportes/cierres | Implementada/verificada técnicamente; uso docente pendiente | E2–E4 | Revisar resultados y cerrar período. | [Tareas](tasks/E5.md) · [Evidencia](acceptance/E5.md) |
| E6 Desarrollo de contenidos | Integrada en `main` (`c9fe5eb`); aceptación de uso pendiente | E1; E5 integrado | Programa único por materia/grado/año (secciones automáticas), Unidad/Tema/Subtema, avance independiente, mapa/tablero/comparativo e historial. | [Tareas](tasks/E6.md) · [Evidencia](acceptance/E6.md) |
| E7 Anecdótico/diario | Integrada en `main` (`5dacfe0`); retención y uso pendientes | E1; E6 integrado | Anecdótico y diario reflexivo en apartados separados, privados del autor; historial y PDF identificado/seudonimizado por entrada. | [Tareas](tasks/E7.md) · [Evidencia](acceptance/E7.md) |
| Convivencia escolar (001/002) | Verificada técnicamente en `feat/convivencia`; uso pendiente | E1, matrícula y configuración del centro | Deméritos/redenciones/reconocimientos, tarjeta individual y consolidado por sección. | [Ficha](tasks/convivencia.md) · [Evidencia](acceptance/convivencia.md) |
| E8 Piloto/migración | Pendiente | E0–E7 aceptadas | Adoptar con datos conciliados y soporte. | [Tareas](tasks/E8.md) · [Guion](acceptance/E8.md) |

Incrementos transversales integrados en `main` con el merge `10352c2`: matrícula ágil (búsqueda por NIE/nombre y traslado) y formularios UI (combobox y modales). Evidencias: [matrícula](acceptance/matricula-agil.md) y [formularios](acceptance/formularios-ui.md).

## Puerta de salida común

Flujo principal operable, persistencia comprobada, permisos y fallos verificados, documentación/guía docente actualizada y aceptación con evidencia. Las reglas no confirmadas bloquean la capacidad afectada; un formulario con valores inventados no completa la entrega. El coordinador actualiza el estado real y los bloqueos en `context/STATE.md`.
