# Desarrollo

## Contrato de herramientas

Node 24 en Docker; Python 3.14 y uv 0.12.24; PostgreSQL 17; Nginx 1.28. Backend fija dependencias en `backend/uv.lock`; frontend en `frontend/package-lock.json`. Docker verificado: Node 24.22.2, Python 3.14.10, Compose 5.5.1 y Engine 29.7.2. También se ensayó ejecución nativa con Node 26.8.1 y Python 3.14.7. Las etiquetas de imágenes no fijan un digest; builds dev y prod comprobados.

El usuario prepara `.env` desde `.env.example`, completa secretos locales y no lo versiona. No reutilizar credenciales ni datos reales del MVP. Leer `context/STATE.md` y la [ficha correspondiente](tasks/README.md) antes de cambiar código.

## Comandos efectivos

Desde la raíz, después de preparar `.env` para Docker:

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
docker compose -f compose.yaml -f compose.dev.yaml ps
uv sync --project backend --locked
uv run --locked --project backend ruff check backend
uv run --locked --project backend ruff format --check backend
npm --prefix frontend ci
npm --prefix frontend run check
npm --prefix frontend run build
npm --prefix frontend run test
```

`check` frontend ejecuta TypeScript, no ESLint. `ruff format` excluye `backend/core/migrations/*.py` porque las genera Django con su propio estilo; el lint sí las revisa, con `E501` ignorado. Las pruebas frontend usan Vitest y respuestas HTTP simuladas (122 pruebas). Las 280 pruebas backend incluyen las 7 de E0 con `SimpleTestCase` y las de E1–E7 con base de pruebas; no sustituyen la integración PostgreSQL. La integración de código de `main` es `10352c2`; E7 está integrada en `main` con `5dacfe0`; Convivencia escolar está verificada en `feat/convivencia`, que suma además el orden de nómina por sección, la importación de matrícula y el editor de plantillas de documento: 280 pruebas backend y 122 frontend. La documentación de `main` se actualizó después en `c0ff0db`, `ddcb9ec` y `cd1bab4`.

Las pruebas backend con PostgreSQL real cubren E1–E6 y las regresiones de matrícula; la UI se revisó con Playwright/Firefox en escritorio y móvil. Persistencia y HTTP se comprobaron mediante Compose. Checks en servicios ya iniciados:

```sh
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py check
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py test core
docker compose -f compose.yaml -f compose.dev.yaml exec -T frontend npm test
docker compose -f compose.yaml -f compose.dev.yaml exec -T frontend npm run check
docker compose -f compose.yaml -f compose.dev.yaml exec -T frontend npm run build
```

Para esperar el arranque de los tres servicios: agregar `-d --wait --wait-timeout 180` a `up --build`. Frontend dev tiene una sonda HTTP de Vite. Un puerto 5173 ocupado requiere detener la vista previa nativa antes; si un inicio fallido dejó un frontend sin binding, recrear solo ese servicio con `up -d --no-deps --force-recreate frontend`.

### Datos demo y acceso LAN (solo desarrollo)

Con el stack dev levantado y migrado:

```sh
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py seed_demo
```

La semilla exige `DEBUG=true`, es no destructiva por defecto y usa la contraseña demo por defecto `demo2026` (fija temporal, solo desarrollo); `--password` o `DEMO_PASSWORD` la sobrescriben. `seed_demo --reset` vacía la base de desarrollo antes de recrear los datos. Crea los usuarios `direccion`, `subdireccion`, `secretaria` (etiqueta visible Registro académico), `docente.a`, `docente.b` e `inactivo`, con roles y datos sintéticos para probar los recorridos. No ejecutarla en producción.

Para abrir desde un teléfono en la misma red:

1. Obtener la IP LAN del host (por ejemplo `ip -4 addr show | grep inet`).
2. Ajustar `DEV_BIND_IP=0.0.0.0`, `VITE_ALLOWED_HOSTS`, `ALLOWED_HOSTS` y `CSRF_TRUSTED_ORIGINS` en `.env`/`compose.dev.yaml` para incluir esa IP y el puerto 5173.
3. Recrear `backend` y `frontend` y abrir `http://<IP>:5173` en el móvil.
4. Si la IP cambia, repetir el ajuste. No publicar el puerto 8000 ni PostgreSQL en producción; este acceso es solo de desarrollo y no acredita TLS ni Dokploy.

Comprobaciones backend sin escribir en una base real (E0):

```sh
DEBUG=true SECRET_KEY=local-verification-only DATABASE_URL=sqlite:///:memory: uv run --locked --project backend python backend/manage.py check
DEBUG=true SECRET_KEY=local-verification-only DATABASE_URL=sqlite:///:memory: uv run --locked --project backend python backend/manage.py test core
python scripts/check-docs.py
docker compose -f compose.yaml -f compose.dev.yaml config --quiet
docker compose --env-file .env.example -f compose.yaml -f compose.prod.yaml config --quiet
```

Estos comandos pasaron en esta sesión. `config --quiet` no contacta al daemon ni construye imágenes. El archivo de ejemplo contiene valores ficticios de desarrollo, no credenciales de producción.

## Archivos nuevos en `public/`

Vite indexa `public/` al arrancar. Si agregás un archivo ahí —un logo, un icono—, el servidor de desarrollo sigue devolviendo `index.html` para esa ruta hasta reiniciarlo:

```bash
docker compose -f compose.yaml -f compose.dev.yaml restart frontend
```

Síntoma típico: la imagen se ve rota y `curl -I` responde `200 text/html` en lugar de `image/svg+xml`. En la compilación de producción no ocurre: los archivos se copian a `dist/`.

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

## Acceso Docker y evidencia

**Bloqueo de permisos resuelto y comprobado:** el usuario pertenece al grupo docker y `docker ps`/Compose funcionan en esta sesión. Si otra sesión conserva grupos anteriores, reiniciarla desde una terminal con el grupo activo. No cambiar el socket a acceso mundial.

Por verificación registrar: comando, fecha, ejecutor, versión/entorno, salida resumida y resultado (aprobado/fallido/bloqueado/no ejecutado). Un check estático no acredita una prueba de navegador. Usar datos sintéticos y pruebas de API para permisos, cálculos, importación y cierres; contrastar flujos con los guiones de aceptación.
