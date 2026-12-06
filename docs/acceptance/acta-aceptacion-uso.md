# Acta de aceptación de uso

> **Documento retirado.** El [ADR 0006](../decisions/0006-aceptacion-por-autorizacion.md) eliminó el requisito de acta firmada. Este documento se conserva solo como material histórico: no debe completarse, firmarse ni usarse como evidencia de aceptación. La habilitación vigente es la autorización del propietario registrada en Engram y en `docs/context/STATE.md`.

Estado: **retirada**. Los criterios históricos están en el [ADR 0004](../decisions/0004-aceptacion-de-uso.md) y el reemplazo vigente en el [ADR 0006](../decisions/0006-aceptacion-por-autorizacion.md).

## Datos del acta

- Centro:
- Fecha y lugar:
- Personas participantes y cargo:
- Quien otorga la aceptación: Dirección del centro
- Commit demostrado:
- Entorno de la demostración: Compose dev con `seed_demo` (datos sintéticos)
- Resultado global: aceptada / aceptada con observaciones / aplazada

## Anexo por módulo

Cada fila se completa durante el recorrido guiado. Un módulo con observaciones sigue aceptado, pero cada observación necesita responsable y plazo.

| Módulo | Guion demostrado | Resultado | Observaciones (responsable/plazo) |
| --- | --- | --- | --- |
| E1 Acceso, matrícula y asignaciones | [E1](E1.md) | | |
| E2 Asistencia | [E2](E2.md) | | |
| E3 Notas y cálculo | [E3](E3.md) | | |
| E4 Rúbricas, recuperación y CSV | [E4](E4.md) | | |
| E5 Cierres y reportes | [E5](E5.md) | | |
| E6 Contenidos y tareas | [E6](E6.md) | | |
| E7 Anecdótico y diario reflexivo | [E7](E7.md) | | |
| Convivencia escolar (instrumentos 001 y 002) | [Convivencia](convivencia.md) | | |
| Administración: navegación, permisos y avisos | [Permisos](permisos-matricula.md), [navegación](navegacion-admin.md), [avisos](ui-alerts.md) | | |
| Reportes, plantillas y exportaciones | [Reportes](reportes.md), [editor de plantillas](document-template-editor.md) | | |
| Nómina, orden por sección e importación de matrícula | [API E1](../api-e1.md) | | |

## Declaración

Quien firma acepta el uso de los módulos marcados en el entorno demostrado y confirma que, hasta que exista un despliegue productivo verificado, la aplicación se usa solo con datos sintéticos. Quedan fuera de esta aceptación el despliegue productivo, la política de retención del anecdótico y las reglas académicas pendientes listadas en el [estado vigente](../context/STATE.md).
