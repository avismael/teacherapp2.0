# TeacherApp API — E0

Backend Django + DRF, Python 3.14 y PostgreSQL. Django 6.0 soporta Python 3.14
oficialmente; `uv.lock` fija las versiones resueltas. Sin modelos de negocio ni
datos de estudiantes.

## Contrato para el coordinador

Todos los endpoints devuelven JSON y permiten acceso anónimo en E0. No evalúan
sesiones ni consultan usuarios. GET es el método de negocio disponible; DRF
también atiende OPTIONS. POST devuelve 405.

| Ruta | HTTP | Respuesta |
| --- | --- | --- |
| `/api/health/` | 200 | `{"status":"ok","service":"teacherapp-api","version":"0.1.0"}` |
| `/api/ready/` | 200 | `{"status":"ok","service":"teacherapp-api","version":"0.1.0","database":"ok"}` |
| `/api/ready/` | 503 | `{"status":"unavailable","service":"teacherapp-api","version":"0.1.0","database":"unavailable"}` |
| `/api/overview/` | 200 | `{"name":"teacherapp-api","stage":"E0","version":"0.1.0","demo":true}` |

Health no accede a la BD. Ready abre un cursor, ejecuta `SELECT 1` y verifica
el resultado; cualquier error produce el mismo 503 sin exponer la excepción.
Overview contiene exclusivamente metadatos técnicos de demostración.

## Entorno

- `DEBUG`: `false` por defecto; acepta `true`, `1`, `yes`.
- `SECRET_KEY`: obligatoria con DEBUG=false; usar un secreto propio en despliegue.
- `ALLOWED_HOSTS`: hosts separados por comas, sin esquema; vacío por defecto.
- `CSRF_TRUSTED_ORIGINS`: orígenes con esquema separados por comas.
- `DATABASE_URL`: `postgresql://usuario:clave@host:5432/teacherapp?sslmode=require`.
  Credenciales con caracteres especiales deben estar codificadas como URL.
  Los parámetros de consulta se pasan a psycopg; timeout de conexión inicial 5 s.
- Sin `DATABASE_URL`, se usan `POSTGRES_DB=teacherapp`,
  `POSTGRES_USER=teacherapp`, `POSTGRES_PASSWORD=` vacío,
  `POSTGRES_HOST=localhost` y `POSTGRES_PORT=5432`.
- SQLite requiere tanto URL explícita como DEBUG=true:
  `sqlite:///:memory:` o `sqlite:////ruta/absoluta/local.sqlite3`.
  Nunca hay fallback automático a SQLite; se rechaza en producción.
- `STATIC_ROOT`: `/app/staticfiles` por defecto. Ejecutar `collectstatic` al desplegar.
- `MEDIA_ROOT`: `backend/private-media` por defecto. Es privado y no hay rutas
  para servirlo; no publicarlo en el servidor frontal.
- Zona horaria `America/El_Salvador`, `USE_TZ=True`.

El admin está en `/admin/`, con autenticación, sesiones y middleware CSRF de
Django. Sus tablas requieren las migraciones incorporadas de Django. Las
cookies de sesión y CSRF son seguras cuando DEBUG=false. Las futuras vistas
DRF requieren autenticación por defecto; las tres vistas E0 la exceptúan.

## Instalación y verificación local sin PostgreSQL

Desde `backend/`:

```sh
uv sync --locked --python python3.14
DEBUG=true SECRET_KEY=dev-only-e0 DATABASE_URL=sqlite:///:memory: uv run --locked python manage.py check
DEBUG=true SECRET_KEY=dev-only-e0 DATABASE_URL=sqlite:///:memory: uv run --locked python manage.py test
uv run --locked ruff check .
uv run --locked ruff format --check .
```

Las pruebas usan `SimpleTestCase`: no crean BD ni acceden a datos reales.
Readiness usa mocks para éxito, conexión fallida, SQL fallido y resultado inesperado.
Integración con PostgreSQL y migraciones comprobadas en Docker E0, junto con persistencia y readiness real; evidencia en `../docs/acceptance/E0.md`. Esta suite de 7 tests sigue siendo aislada y no sustituye esas comprobaciones de integración.

## Ejecución con PostgreSQL configurado

Tras exportar las variables reales de entorno, preparar explícitamente la BD:

```sh
uv run --locked python manage.py migrate
uv run --locked python manage.py createsuperuser
uv run --locked python manage.py collectstatic --noinput
uv run --locked gunicorn config.wsgi:application --bind 0.0.0.0:8000
```

La configuración de Docker y del proxy corresponde al coordinador.
