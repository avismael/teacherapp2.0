# Desarrollo

## Contrato de herramientas

Objetivo: Node/npm para `frontend/`; Python/uv para `backend/`; PostgreSQL y Docker Compose v2. Las versiones exactas deben fijarse en E0 en manifiestos e imágenes; no se han verificado aquí. Backend usa `backend/pyproject.toml` y `backend/uv.lock`; frontend debe incluir lockfile para `npm ci`.

El usuario prepara `.env` desde `.env.example`, completa secretos locales y no lo versiona. No reutilizar credenciales ni datos reales del MVP. Leer `context/STATE.md` y la [ficha correspondiente](tasks/README.md) antes de cambiar código.

## Comandos planificados, aún no acreditados

Ejecutar desde la raíz cuando existan manifiestos, dependencias y variables requeridas:

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
uv sync --project backend --locked
uv run --project backend python backend/manage.py check
uv run --project backend python backend/manage.py test
npm --prefix frontend ci
npm --prefix frontend run check
npm --prefix frontend run build
npm --prefix frontend run test
```

Los comandos locales de Django necesitan configuración y acceso a PostgreSQL desde el host; no suponer que el nombre DNS de Compose funciona fuera de sus contenedores. E0 debe documentar la configuración efectiva y crear los scripts `check`, `build` y `test` antes de exigirlos.

## Recarga y persistencia

El modo dev debe montar código y recargar React y Django sin reconstruir por cada edición. Cambios de dependencias o imágenes pueden requerir reconstrucción. Comprobar que datos persistidos sobreviven al reinicio. No eliminar volúmenes para resolver un error sin identificar y respaldar los datos.

## Bloqueo y evidencia

Se reporta **falta de permisos de acceso al daemon Docker**. Mantener este bloqueo hasta confirmación del coordinador; no afirmar que Compose arrancó. Registrar mensaje exacto y entorno sin secretos; el administrador del host debe resolver el acceso conforme a su configuración. No cambiar permisos del socket a acceso mundial.

Por verificación registrar: comando, fecha, ejecutor, versión/entorno, salida resumida y resultado (aprobado/fallido/bloqueado/no ejecutado). Un check estático no acredita una prueba de navegador. Usar datos sintéticos y pruebas de API para permisos, cálculos, importación y cierres; contrastar flujos con los guiones de aceptación.
