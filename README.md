# TeacherApp 2.0

Gestión docente para bachillerato en El Salvador. Se parte de un solo centro educativo y de docentes que hoy mantienen copias distintas del MVP. La nueva aplicación debe ofrecer una base compartida, permisos claros y entregas utilizables desde el arranque.

**Estado:** `main` integra el código en `10352c2` (2026-11-01), con E0–E6, matrícula ágil y formularios UI. E7 (anecdótico y diario reflexivo en apartados separados, con PDF privado por entrada) está integrada en `main` con `5dacfe0`; Convivencia escolar 001/002 está verificada en `feat/convivencia`. Faltan retención formal y aceptación de uso. La documentación de `main` se actualizó después. Verificación de `main`: 221 pruebas backend PostgreSQL y 90 frontend; en `feat/e7-diario`, 245 backend y 109 frontend. TypeScript/build y documentación aprobados. E8 pendiente. La aceptación de uso del centro, Dokploy/HTTPS real, CI remota y prueba en dispositivo físico siguen pendientes. Ver [estado vigente](docs/context/STATE.md), [evidencia de matrícula](docs/acceptance/matricula-agil.md), [evidencia de formularios](docs/acceptance/formularios-ui.md) y [guía docente](docs/guia-docente.md).

## Stack y arranque

React, TypeScript, Vite, Tailwind y shadcn/ui; Django REST Framework y PostgreSQL; dependencias backend con uv y despliegue con Docker Compose/Dokploy.

Con Docker disponible, preparar `.env` desde `.env.example` y ejecutar:

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

Abrir **http://localhost:5173**. Cambios de código tienen recarga automática; dependencias requieren reconstrucción. Producción:

```sh
docker compose --env-file .env -f compose.yaml -f compose.prod.yaml up -d --build
```

**Docker habilitado y arranque comprobado.** Desarrollo disponible en http://localhost:5173; los tres servicios tienen comprobación de salud. No ejecutar al mismo tiempo la vista previa sin Docker: comparte el puerto 5173.

### Acceso y usuarios demo

Con el stack dev activo, crear datos sintéticos y usuarios demo (requiere `DEBUG=true` y `DEMO_PASSWORD`; no hay contraseña fija en el repositorio):

```sh
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py seed_demo
```

Los usuarios demo y sus recorridos están en [docs/demo.md](docs/demo.md): `direccion`, `subdireccion`, `secretaria`, `docente.a`, `docente.b` e `inactivo`. La contraseña demo por defecto es `demo2026` (fija temporal, solo desarrollo; `DEMO_PASSWORD` la sobrescribe). Para abrir desde un teléfono en la misma red, ajustar `DEV_BIND_IP=0.0.0.0`, `VITE_ALLOWED_HOSTS`, `ALLOWED_HOSTS` y `CSRF_TRUSTED_ORIGINS` con la IP LAN del host y visitar `http://<IP>:5173`. Es acceso solo de desarrollo; no acredita TLS ni Dokploy. Si la IP cambia, actualizar la configuración y recrear los servicios.

### Vista previa opcional sin Docker

Requiere Node 24+ y Python 3.14/uv. No usa datos del MVP:

```sh
npm --prefix frontend ci
uv sync --locked --project backend
python scripts/dev-local.py
```

Abrir **http://localhost:5173**. Esta vista previa usa SQLite explícito en `.local/e0.sqlite3`; no acredita PostgreSQL ni producción. `Ctrl+C` detiene ambos servidores. Permite probar E1, pero no crea usuarios demo automáticamente: ejecute `seed_demo` con las mismas variables o cree las cuentas por el admin. No hay credenciales predeterminadas.

## Navegación

- [Índice y fuentes de verdad](docs/INDEX.md)
- [Producto](docs/producto.md), [requisitos](docs/requisitos.md) y [roadmap](docs/roadmap.md)
- [Desarrollo y verificaciones](docs/desarrollo.md)
- [Grafo y continuidad del contexto](docs/graph.md)
- [Tareas E0–E8](docs/tasks/README.md) y [guía docente](docs/guia-docente.md)
- [Despliegue](docs/despliegue.md), [operación](docs/operacion.md) y [migración](docs/migracion.md)

El MVP `../teacherApp` es únicamente referencia de lectura. No modificarlo ni asumir que sus copias comparten esquema, datos o reglas. Las reglas de calificación siguen sin confirmarse.
