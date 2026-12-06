# Convivencia escolar — Instrumentos 001 y 002

**Estado:** implementada y verificada técnicamente en `feat/convivencia`; autorización de uso del propietario pendiente de registro ([ADR 0006](../decisions/0006-aceptacion-por-autorizacion.md)), retención y firma digital pendientes. **Dependencias:** E1, secciones, matrícula y configuración institucional.

## Alcance

- **Instrumento 001:** tarjeta individual con deméritos A–D, redenciones A–C, reconocimientos A–B, fecha, quién registra, responsable de redención, constancia del estudiante y firmas.
- **Instrumento 002:** consolidado por sección y año, con filas mensuales, matrícula por sexo, deméritos por sexo/causal, redenciones por sexo/opción, reconocimientos y totales. En “Nombre del docente” imprime solo al orientador del grupo.
- Todos los docentes registran eventos de sus secciones. Dirección/Subdirección ven todo, corrigen y anulan con motivo; Registro académico no accede.
- Corrección y anulación son auditables; no hay borrado físico. Los 15 deméritos generan alerta de revisión, no no-promoción automática.
- PDFs 001/002 bajo demanda; datos de centro desde configuración institucional.

## Verificación

- 253 pruebas backend PostgreSQL (8 de convivencia) y 111 frontend; TypeScript/build (480.87 kB), Ruff y migración `0017_convivencia`.
- Navegador real: docente registra evento, descarga PDF 001 y consulta/descarga 002 con orientador.
- Pendiente: aceptación de uso, retención, firma digital y prueba física.
