# Evidencia — CRUD seguro

- Fecha: 2026-10-31.
- Ejecutor: agente coordinador OpenCode.
- Entorno: rama original `feat/crud`, Docker Compose dev, PostgreSQL, React/TypeScript y Chromium automatizado en `http://localhost:5173`.
- Resultado: **verificación técnica aprobada**; integrada en `main` con `c9fe5eb`; aceptación de uso pendiente.

## Comprobaciones

| Criterio | Ejecución y resultado |
|---|---|
| AC-CRUD-01 | Frontend: edición docente precargada y contraseña omitida, paginación adicional, permisos de registro académico. Chromium: materia y período/evaluación creados y editados desde formularios. PASS |
| AC-CRUD-02 | PostgreSQL: dependencias de año/sección/materia/usuario/estudiante, matrícula con notas, evaluación valorada, rúbrica valorada, período con cierre. Chromium: año con secciones y período con evaluaciones rechazados con motivos; eliminación de materia, evaluación y período vacíos. PASS |
| AC-CRUD-03 | PostgreSQL: período cerrado rechaza DELETE de período/evaluación/rúbrica/recuperación; ámbito ajeno, rol de Registro académico y multirrol rechazados; contexto de período/evaluación/recuperación protegido. PASS |
| AC-CRUD-04 | PostgreSQL: solo eliminaciones aceptadas generan auditoría; recuperación conserva nota original; auditoría solo coordinación y sin escritura. Chromium: auditoría de materia eliminada visible. PASS |
| AC-CRUD-05 | PostgreSQL: tarea ajena 404, versión obsoleta 409, compactación; nodo con hijos/progreso bloqueado y metadatos de orden limpiados solo al borrar vacío. Chromium: tarea temporal y unidad vacía eliminadas; sin auditoría compartida de privados. PASS |
| AC-CRUD-06 | 202 pruebas backend PostgreSQL, 67 frontend; Ruff/format, Django check y migraciones, TypeScript/build y enlaces documentales. Grafo actualizado como parte del cierre. PASS |

## Comandos

```bash
uv run --locked --project backend ruff check backend
uv run --locked --project backend ruff format --check backend
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py migrate
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py test
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py check
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py makemigrations --check --dry-run
# Desde frontend/
npm run check
npm test
npm run build
# Desde raíz
python scripts/check-docs.py
graphify update .
```

Migración `core.0012_deletionaudit` aplicada en dev. Pruebas nuevas: `backend/core/test_crud.py` (15) y `frontend/src/components/crud.test.tsx` (5). Se precisó el selector de período en la prueba existente al añadir botones de edición/eliminación con el mismo nombre contextual.

## Navegador

Chromium local mediante `npx playwright cli --browser=chromium`, sesión aislada `crud`. Viewports escritorio 1440×1000 y móvil 390×844. Confirmación inicia en Cancelar, cancelar no borra, Escape cierra y las dependencias permanecen visibles. Administración, notas y diálogo caben sin overflow horizontal. El período/evaluación se verificaron en sección sintética sin alumnos. Registros temporales creados para el recorrido fueron eliminados por sus acciones UI; quedaron las entradas de auditoría académica esperadas.

Los dos errores HTTP de consola corresponden a los 409 esperados del año/período bloqueados. La primera apertura de Chromium requirió especificar `--browser=chromium` porque Chrome no está instalado. Los primeros intentos de automatización se ajustaron por selectores ambiguos y por esperar la recarga posterior a crear evaluación.

No se acredita carrera concurrente específica de eliminación frente a cada alta relacionada; la suite conserva las pruebas de concurrencia previas y comprueba los contratos de versión/dependencias. Esto es navegador automatizado, no prueba táctil física ni despliegue Dokploy HTTPS.
