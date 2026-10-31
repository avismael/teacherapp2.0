# Registro de incrementos

## Inicio del proyecto

- Plan documental, tareas y aceptación E0–E8 creados.
- Repositorio Git inicializado en `main`.
- Se construye E0 y se verifica antes de registrar su commit; pruebas de Docker bloqueadas por permisos del daemon.

## E0 — Base técnica parcial verificada

- Django/DRF con liveness, readiness y metadatos técnicos públicos; datos académicos aún no implementados.
- React/TypeScript/Tailwind y componentes shadcn locales con consulta real de API y reintento.
- Dockerfiles, Compose dev/prod, Nginx y CI preparados; validación de manifiestos aprobada, ejecución Docker bloqueada.
- 7 pruebas backend y 7 frontend aprobadas; checks y build correctos.
- Vista previa local con SQLite explícito: HTTP real y navegador Chromium con recuperación de error, responsive y hot reload React/Django demostrados.
- Guiones, instrucciones operativas y matriz de tareas actualizados. E0 continúa en desarrollo por las verificaciones Docker pendientes.
- Integración Graphify y perfiles de agentes locales creados; grafo final se genera sobre este estado documental.

## 2026-10-30 — E0 verificada en Docker

- Acceso al daemon confirmado; bloqueo inicial resuelto.
- Dev con PostgreSQL real, persistencia tras recreación, tests/checks/build y HMR/recarga Django probados.
- Producción aislada con Gunicorn/Nginx, migración única y 157 estáticos; medios/estáticos/DB persistentes y recuperación tras caída DB comprobados.
- Corregidos redirects de rutas sin barra para conservar esquema/puerto; sonda frontend dev añadida para espera de arranque fiable.
- Resolución DNS con cambio real de IP backend y sin reiniciar Nginx aprobada.
- Smoke de producción reutilizable añadido a CI; no se acredita ejecución remota ni TLS/Dokploy.
- E0 lista para prueba docente; E1–E8 pendientes. Desarrollo Docker queda activo, producción de ensayo detenida sin eliminar volúmenes.
