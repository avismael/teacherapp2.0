# Evidencia — reportes académicos, justificantes y diseñador

Actualización 2026-12-04: el diseñador visual de bloques fue reemplazado por el [editor de plantillas de documento](document-template-editor.md); las plantillas antiguas se conservan y se convierten al abrirlas.

- Fecha: 2026-10-31.
- Rama original: `feat/reportes-academicos`, desde `feat/roster-grupo`; integrada en `main` con `c9fe5eb`.
- Entorno: Docker Compose dev, PostgreSQL, Django/DRF, React/Vite, Chromium automatizado.
- Resultado: **verificación técnica aprobada**; integrado en `main` con `c9fe5eb`; aceptación de uso pendiente.

## Reportes

- Cuatro opciones por tarjeta: notas de sección, notas individuales, asistencia de sección y asistencia individual.
- Configuración previa de estudiante, fechas, turno, retirados y diseño.
- Vista previa y descargas PDF, Markdown y Excel.
- Docente limitado a sus asignaciones; consolidado institucional por sección para Registro académico, Subdirección y Dirección.
- Asistencia con porcentaje aprobado y marca **preliminar** cuando hay permisos sin validar o jornadas pendientes.

## Justificantes

- Permiso provisional sin archivo; carga de imagen; estado pendiente de validación; validación por el docente.
- Descarga protegida del archivo. El backend prueba carga, validación, ámbito y descarga.
- Chromium: se marcó un permiso, se guardó la jornada, se adjuntó una imagen y se validó el justificante.

## Diseñador visual

- Docentes crean plantillas personales con bloques arrastrables y duración de versión.
- Dirección configura institución, logotipo, color, bloques permitidos/obligatorios y orientaciones, y publica plantillas institucionales.
- El editor permite nombre, título, orientación, texto libre, espacios, separadores, saltos, género y estado de justificaciones.
- Chromium: se subió un logotipo, se creó una plantilla visual con texto, se arrastró un elemento al lienzo y se guardó correctamente.
- El bundle principal se redujo a **496.31 kB**; reportes, oficina y diseñador quedaron en chunks separados.

## Exportaciones comprobadas

- PDF real, una página, `file` lo reconoce como PDF 1.4.
- Markdown UTF-8 con encabezado, filtros, resumen y tabla.
- Excel 2007+ con hojas Resumen/Datos, encabezados estilizados y NIE como texto.
- Las descargas se generaron desde Chromium para una sección de 2 estudiantes: total 2, 3 jornadas, 20.00% global y resultado preliminar por permisos pendientes.

## Comandos y resultados

```bash
uv run --locked --project backend ruff check backend
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py check
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py makemigrations --check
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py test
npm --prefix frontend run check
npm --prefix frontend test
npm --prefix frontend run build
python scripts/check-docs.py
```

- **215 pruebas backend PostgreSQL** PASS, incluidas 10 de reportes/justificantes/plantillas.
- **79 pruebas frontend** PASS.
- Ruff/format, Django check/migraciones, TypeScript/build y documentos PASS.
- Chromium: centro de reportes docente, oficina, vista previa, tres formatos, diseñador y flujo de justificante sin errores de consola; viewport móvil de reportes sin desbordamiento.

No se acredita aceptación de uso del centro, prueba táctil física, TLS/Dokploy ni exportación de imágenes dentro de reportes generales.
