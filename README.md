# TeacherApp 2.0

Gestión docente para bachillerato en El Salvador. Se parte de un solo centro educativo y de docentes que hoy mantienen copias distintas del MVP. La nueva aplicación debe ofrecer una base compartida, permisos claros y entregas utilizables desde el arranque.

**Estado:** E0 verificada técnicamente con Docker, PostgreSQL, hot reload y producción local; lista para prueba docente. E1–E8 pendientes. Dokploy/HTTPS real y CI remota aún no probados. Ver [evidencia E0](docs/acceptance/E0.md).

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

### Vista previa E0 opcional sin Docker

Requiere Node 24+ y Python 3.14/uv. No usa datos del MVP:

```sh
npm --prefix frontend ci
uv sync --locked --project backend
python scripts/dev-local.py
```

Abrir **http://localhost:5173**. Esta vista previa usa SQLite explícito en `.local/e0.sqlite3`, solo para E0; no acredita PostgreSQL ni producción. `Ctrl+C` detiene ambos servidores. Permite comprobar conexión API, fallo/reintento y recarga; aún no hay módulos académicos. El administrador existe, pero no hay credenciales predeterminadas.

## Navegación

- [Índice y fuentes de verdad](docs/INDEX.md)
- [Producto](docs/producto.md), [requisitos](docs/requisitos.md) y [roadmap](docs/roadmap.md)
- [Desarrollo y verificaciones](docs/desarrollo.md)
- [Grafo y continuidad del contexto](docs/graph.md)
- [Tareas E0–E8](docs/tasks/README.md) y [guía docente](docs/guia-docente.md)
- [Despliegue](docs/despliegue.md), [operación](docs/operacion.md) y [migración](docs/migracion.md)

El MVP `../teacherApp` es únicamente referencia de lectura. No modificarlo ni asumir que sus copias comparten esquema, datos o reglas. Las reglas de calificación siguen sin confirmarse.
