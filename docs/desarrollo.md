# Desarrollo

## Contrato de herramientas

Node 24 en Docker; Python 3.14 y uv 0.12.24; PostgreSQL 17; Nginx 1.28. Backend fija dependencias en `backend/uv.lock`; frontend en `frontend/package-lock.json`. Entorno local verificado: Node 26.8.1/npm 11.19.0, Python 3.14.7 y Compose 5.5.1. Las etiquetas de imágenes no fijan un digest y su construcción local sigue bloqueada.

El usuario prepara `.env` desde `.env.example`, completa secretos locales y no lo versiona. No reutilizar credenciales ni datos reales del MVP. Leer `context/STATE.md` y la [ficha correspondiente](tasks/README.md) antes de cambiar código.

## Comandos efectivos

Desde la raíz, después de preparar `.env` para Docker:

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
uv sync --project backend --locked
uv run --locked --project backend ruff check backend
uv run --locked --project backend ruff format --check backend
npm --prefix frontend ci
npm --prefix frontend run check
npm --prefix frontend run build
npm --prefix frontend run test
```

`check` frontend ejecuta TypeScript, no ESLint. Las pruebas frontend usan Vitest y respuestas HTTP simuladas. Las 7 pruebas backend usan SimpleTestCase y simulan conexión para readiness; no acreditan integración PostgreSQL.

Comprobaciones backend sin escribir en una base real (E0):

```sh
DEBUG=true SECRET_KEY=local-verification-only DATABASE_URL=sqlite:///:memory: uv run --locked --project backend python backend/manage.py check
DEBUG=true SECRET_KEY=local-verification-only DATABASE_URL=sqlite:///:memory: uv run --locked --project backend python backend/manage.py test core
python scripts/check-docs.py
docker compose -f compose.yaml -f compose.dev.yaml config --quiet
docker compose --env-file .env.example -f compose.yaml -f compose.prod.yaml config --quiet
```

Estos comandos pasaron en esta sesión. `config --quiet` no contacta al daemon ni construye imágenes. El archivo de ejemplo contiene valores ficticios de desarrollo, no credenciales de producción.

## Vista previa E0 sin Docker

Tras `npm --prefix frontend ci` y `uv sync --locked --project backend`:

```sh
python scripts/dev-local.py
```

El lanzador configura SQLite explícito en `.local/e0.sqlite3`, migra tablas internas de Django y ejecuta backend en `127.0.0.1:8000` y Vite en `127.0.0.1:5173`. Es solo una ayuda de prueba E0; la arquitectura sigue siendo PostgreSQL. `Ctrl+C` detiene los procesos hijos. No usar para datos reales ni producción. Puertos ocupados requieren detener la instancia previa.

Vite redirige `/api`, `/admin` y `/static` al backend; en Compose usa `API_PROXY_TARGET=http://backend:8000`. El admin requiere una cuenta creada expresamente; no se provisiona superusuario por defecto. Para trabajar contra PostgreSQL fuera de Docker hay que configurar un host accesible; `db` es DNS interno de Compose.

## Recarga y persistencia

El modo dev debe montar código y recargar React y Django sin reconstruir por cada edición. Cambios de dependencias o imágenes pueden requerir reconstrucción. Comprobar que datos persistidos sobreviven al reinicio. No eliminar volúmenes para resolver un error sin identificar y respaldar los datos.

Compose monta `backend/` completo y fuentes/configuración de frontend por separado. Las dependencias frontend permanecen en la imagen; no se reutiliza un volumen node_modules obsoleto tras cambiar el lockfile. Dependencias nuevas: reconstruir el servicio correspondiente.

## Integración continua

`.github/workflows/checks.yml` prepara checks frontend/backend, migraciones y readiness contra PostgreSQL, y un job de construcción/arranque de producción con smoke HTTP. Solo se ejecutará cuando el repositorio se publique en GitHub; no hay ejecución remota acreditada en esta sesión.

## Bloqueo y evidencia

Se reporta **falta de permisos de acceso al daemon Docker**. Mantener este bloqueo hasta confirmación del coordinador; no afirmar que Compose arrancó. Registrar mensaje exacto y entorno sin secretos; el administrador del host debe resolver el acceso conforme a su configuración. No cambiar permisos del socket a acceso mundial.

Por verificación registrar: comando, fecha, ejecutor, versión/entorno, salida resumida y resultado (aprobado/fallido/bloqueado/no ejecutado). Un check estático no acredita una prueba de navegador. Usar datos sintéticos y pruebas de API para permisos, cálculos, importación y cierres; contrastar flujos con los guiones de aceptación.
