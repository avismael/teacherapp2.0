# Arquitectura objetivo

Decisión de stack: [ADR 0001](decisions/0001-stack.md). Esta es una arquitectura propuesta, no un inventario de servicios ya operativos.

```text
Navegador → frontend React/Vite → API Django/DRF → PostgreSQL
                 ↑                     ↑
            proxy/HTTPS           migraciones y tareas
                  Docker Compose / Dokploy
```

## Componentes y contratos

- `frontend/`: TypeScript, React, Vite, Tailwind y shadcn/ui; vistas por dominio, cliente API central y estados explícitos de red.
- `backend/`: Django/DRF; permisos, validación, cálculos y transacciones en servidor. Dependencias en `backend/pyproject.toml` y `backend/uv.lock`.
- PostgreSQL: fuente de verdad compartida; restricciones de unicidad e integridad además de validaciones de API.
- API prevista bajo `/api/`; contrato, paginación y formato de errores deben concretarse en E1. Fechas civiles como fecha y eventos como timestamp con zona; validar zona local del centro.
- Autenticación prevista con sesión Django y CSRF para navegador en mismo origen; E1 concreta expiración y flujo. No guardar secretos de sesión en almacenamiento JavaScript.

## Entornos

`compose.yaml` define base; `compose.dev.yaml` añade montajes/recarga; `compose.prod.yaml` define imágenes y ejecución de producción sin servidor de desarrollo. Secretos desde entorno, volumen persistente para PostgreSQL y almacenamiento de archivos solo si hay una necesidad aprobada.

Mantener la lógica académica independiente de componentes visuales y del formato CSV. Toda operación sobre un recurso verifica el ámbito docente, incluso cuando el identificador existe. Migraciones de datos, importaciones y cierres deben ser repetibles o rechazar repetición de forma explícita.

## Decisiones por concretar

E0: nombres de servicios, puertos y healthchecks reales. E1: contrato de API, roles y sesión. E3: versión de reglas. E5: formato de reportes y cierre. No introducir colas, microservicios ni multitenencia sin una necesidad y una nueva decisión.
