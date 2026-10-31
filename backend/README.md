# TeacherApp API — E0/E1

Backend Django + DRF, Python 3.14 y PostgreSQL. Django 6.0 soporta Python 3.14
oficialmente; `uv.lock` fija las versiones resueltas.

E0 aporta salud y readiness. E1 aporta sesión/CSRF, catálogos, estudiantes,
matrículas, asignaciones, docentes y consulta de nómina. No hay notas,
asistencia, períodos ni cierres; esas reglas siguen pendientes.

## Salud (pública)

| Ruta | HTTP | Respuesta |
| --- | --- | --- |
| `/api/health/` | 200 | `{"status":"ok","service":"teacherapp-api","version":"0.1.0"}` |
| `/api/ready/` | 200 | `{"status":"ok","service":"teacherapp-api","version":"0.1.0","database":"ok"}` |
| `/api/ready/` | 503 | `{"status":"unavailable","service":"teacherapp-api","version":"0.1.0","database":"unavailable"}` |
| `/api/overview/` | 200 | `{"name":"teacherapp-api","stage":"E0","version":"0.1.0","demo":true}` |

Health no accede a la BD. Ready abre un cursor, ejecuta `SELECT 1` y verifica
el resultado; cualquier error produce el mismo 503 sin exponer la excepción.

## Sesión E1

- `GET /api/auth/csrf/` → `{csrfToken}` y cookie CSRF.
- `GET /api/auth/session/` → `{authenticated, user, csrfToken}`.
- `POST /api/auth/login/` JSON `{username,password}` → envelope de sesión.
  Credenciales inválidas o usuario inactivo: 401 genérico.
- `POST /api/auth/logout/` → envelope anónimo.

Las escrituras exigen cookie de sesión y `X-CSRFToken`. La API distingue
`not_authenticated` (401/403 de sesión) y `csrf_failed` (403) de un permiso
insuficiente. El contrato completo está en [`../docs/api-e1.md`](../docs/api-e1.md).

## Recursos E1

`academic-years/`, `sections/`, `subjects/`, `students/`, `enrollments/`,
`assignments/` y `teachers/` son viewsets paginados (25 por defecto, 100 máximo).
Admiten GET, POST y PATCH; no DELETE ni PUT. `assignments/<id>/roster/` devuelve
las matrículas activas de la sección.

Roles: grupos `director`, `subdirector`, `secretary`, `teacher`. Dirección y
subdirección gestionan catálogos, docentes y asignaciones; secretaría gestiona
catálogos, estudiantes y matrículas; docentes solo consultan su ámbito. Un
superusuario no obtiene permisos académicos automáticamente.

Integridad: NIE textual único; una matrícula activa por estudiante/año; sección
única por año/grado/nombre; asignación única docente/materia/sección; año
derivado de la sección; solo docentes activos asignables.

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
- `DEMO_PASSWORD`: contraseña usada por `seed_demo` cuando `DEBUG=true`.
- Zona horaria `America/El_Salvador`, `USE_TZ=True`.

El admin está en `/admin/`, con autenticación, sesiones y middleware CSRF de
Django. Las cookies de sesión y CSRF son seguras cuando DEBUG=false. DRF exige
autenticación por defecto; solo salud, CSRF y sesión permiten acceso anónimo.

## Instalación y verificación local

Desde `backend/`:

```sh
uv sync --locked --python python3.14
DEBUG=true SECRET_KEY=dev-only-e0 DATABASE_URL=sqlite:///:memory: uv run --locked python manage.py check
DEBUG=true SECRET_KEY=dev-only-e0 DATABASE_URL=sqlite:///:memory: uv run --locked python manage.py test core
uv run --locked ruff check .
uv run --locked ruff format --check .
```

Con base persistente hay que ejecutar `migrate` antes de las pruebas o del
servidor. La suite actual tiene 19 pruebas: salud E0 y sesión, permisos,
integridad y aislamiento E1. Usa base de pruebas; no sustituye la integración
PostgreSQL comprobada en Docker.

## Datos demo

Solo con `DEBUG=true` y una contraseña entregada por el entorno:

```sh
DEBUG=true SECRET_KEY=local-only DEMO_PASSWORD='...' DATABASE_URL=sqlite:////ruta/local.sqlite3 \
  uv run --locked python manage.py seed_demo
```

La semilla es no destructiva, crea datos sintéticos y usuarios de los cuatro
roles. No versionar contraseñas ni reutilizarla en producción.

## Ejecución con PostgreSQL configurado

Tras exportar las variables reales de entorno, preparar explícitamente la BD:

```sh
uv run --locked python manage.py migrate
uv run --locked python manage.py createsuperuser
uv run --locked python manage.py collectstatic --noinput
uv run --locked gunicorn config.wsgi:application --bind 0.0.0.0:8000
```

La configuración de Docker y del proxy corresponde al coordinador.
