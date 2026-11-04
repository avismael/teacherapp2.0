# Evidencia — Convivencia escolar 001/002

- Fecha: 2026-11-04.
- Rama: `feat/convivencia`; commits `6ccb40b` y documentación posterior. Sin merge ni push.
- Entorno: Docker Compose dev, PostgreSQL 17, React/Vite, Playwright/Firefox; datos sintéticos.
- Resultado: **verificación técnica aprobada**; aceptación de uso y políticas de retención/firma pendientes.

## Comprobado

- Docente registra un evento en una sección asignada; se guarda el actor de sesión.
- Docente ve eventos de su sección; un docente ajeno no accede; Dirección/Subdirección ven todo.
- Códigos dependientes del tipo (A–D/A–C/A–B) y matrícula activa se validan en servidor.
- Anulación y corrección conservan historial; no existe DELETE.
- El 002 agrega eventos de todos los docentes por sección y usa solo el orientador en el encabezado.
- Sin orientador, el PDF 002 se bloquea; el JSON conserva una advertencia.
- PDFs 001/002 generados bajo demanda con `Cache-Control: private, no-store`.
- Navegador real: docente registró un demérito, descargó 001 y consultó/descargó 002.

## Verificación técnica

- **253 pruebas backend PostgreSQL**, incluidas 8 de convivencia.
- **111 pruebas frontend** en 15 archivos.
- TypeScript/build **480.87 kB**, Ruff y migración `0017_convivencia`.
- Datos sintéticos; no se usó información real.

## Pendientes

- Aceptación de uso del centro y prueba física/lector de pantalla.
- Retención formal y responsable institucional.
- Firma digital no implementada; el PDF imprime líneas de firma.
- Validación específica en Chromium si se requiere.
