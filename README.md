# TeacherApp 2.0

Gestión docente para bachillerato en El Salvador. Se parte de un solo centro educativo y de docentes que hoy mantienen copias distintas del MVP. La nueva aplicación debe ofrecer una base compartida, permisos claros y entregas utilizables desde el arranque.

**Estado:** E0 en desarrollo; E1–E8 pendientes. Esta documentación define el objetivo y sus verificaciones; no acredita funcionalidades implementadas ni comandos ejecutados.

## Stack y arranque previsto

React, TypeScript, Vite, Tailwind y shadcn/ui; Django REST Framework y PostgreSQL; dependencias backend con uv y despliegue con Docker Compose/Dokploy.

El usuario crea `.env` a partir de `.env.example` y completa los valores. Cuando estén implementados los manifiestos:

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

Desarrollo con recarga automática en frontend y backend. Producción prevista:

```sh
docker compose --env-file .env -f compose.yaml -f compose.prod.yaml up -d --build
```

**Bloqueo actual reportado:** permisos para acceder al daemon Docker. No se considera resuelto hasta que el coordinador actualice `docs/context/STATE.md`; el arranque no está verificado aquí.

## Navegación

- [Índice y fuentes de verdad](docs/INDEX.md)
- [Producto](docs/producto.md), [requisitos](docs/requisitos.md) y [roadmap](docs/roadmap.md)
- [Desarrollo y verificaciones previstas](docs/desarrollo.md)
- [Tareas E0–E8](docs/tasks/README.md) y [guía docente](docs/guia-docente.md)
- [Despliegue](docs/despliegue.md), [operación](docs/operacion.md) y [migración](docs/migracion.md)

El MVP `../teacherApp` es únicamente referencia de lectura. No modificarlo ni asumir que sus copias comparten esquema, datos o reglas. Las reglas de calificación siguen sin confirmarse.
