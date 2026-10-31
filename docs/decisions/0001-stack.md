# ADR 0001 — Stack y estructura inicial

**Estado:** aceptada como dirección técnica; implementación y verificación pendientes de E0.
**Fecha:** 2026-10-30.

## Contexto

TeacherApp 2.0 reemplaza progresivamente copias docentes diferentes, con un centro inicial y entregas utilizables. Se necesita una interfaz moderna, integridad académica centralizada y operación reproducible en desarrollo y producción.

## Decisión

- Monorepo con `frontend/` en React + TypeScript + Vite + Tailwind + shadcn/ui.
- `backend/` con Django + Django REST Framework; PostgreSQL como base de datos compartida.
- Backend administrado por uv con `pyproject.toml` y `uv.lock` en `backend/`; frontend con npm y lockfile.
- Docker Compose base más variantes dev/prod. Recarga automática en dev; imágenes y servidor adecuados a producción en prod.
- Dokploy como destino de despliegue; secretos mediante entorno y persistencia mediante volúmenes y respaldos.
- MVP anterior solo como referencia de lectura; sin modificación ni acoplamiento de ejecución.

## Consecuencias

Separar contrato API y UI; controlar permisos y cálculos en backend. Mantener dos cadenas de dependencias y comprobar ambas. La recarga de desarrollo no sustituye compilación de producción ni pruebas. Compose/Dokploy requieren validar red, proxy, secretos y persistencia en el host real.

Las versiones exactas, nombres de servicios y automatización de migraciones se fijan en E0. Roles, reglas académicas y formato de importación se resuelven en sus entregas. Cambios de stack o ampliaciones como multitenencia requieren otra decisión con contexto y consecuencias.
