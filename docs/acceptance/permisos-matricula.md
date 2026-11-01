# Evidencia — jerarquía y matrícula

- Fecha: 2026-10-31.
- Ejecutor: agente coordinador OpenCode.
- Rama original: `feat/permisos-matricula`, desde `feat/crud`; integrada en `main` con `c9fe5eb`.
- Entorno: Docker Compose dev, PostgreSQL, Django, React/Vite y Chromium automatizado en `http://localhost:5173`.
- Decisión: [ADR 0003](../decisions/0003-permisos-matricula.md).
- Resultado: **verificación técnica aprobada**; integrada en `main` con `c9fe5eb`; aceptación de uso pendiente.

## Comprobaciones

| Criterio | Resultado |
|---|---|
| Dirección, Subdirección y Registro académico reciben `manage_enrollments=true`; docente `false` | PASS (API de sesión y pruebas) |
| Dirección crea y edita estudiante, matricula, rechaza duplicado activo, retira, reactiva y elimina matrícula/estudiante vacíos | PASS (PostgreSQL y Chromium) |
| Subdirección crea estudiante y matrícula, y elimina ambos registros vacíos | PASS (PostgreSQL y Chromium) |
| Docente conserva lectura de su ámbito y recibe 403 al escribir estudiantes/matrículas | PASS |
| Estudiante con matrícula no se elimina; devuelve `409 cannot_delete`; tras retirar dependencias se elimina | PASS |
| Borrados aceptados registran actor; la auditoría conserva entidad/ID | PASS |
| Etiqueta visible `Registro académico`; grupo `secretary` y usuario demo `secretaria` intactos | PASS (App y Chromium) |
| Sin migración de esquema | PASS (`makemigrations --check`) |
| Suite completa y build | 205 pruebas backend PostgreSQL y 72 frontend; Ruff/format, Django check, TS/build PASS |
| Responsive de administración | PASS a 390 px sin scroll horizontal; edición/cancelación accesible |

## Ejecución

```bash
uv run --locked --project backend ruff check backend
uv run --locked --project backend ruff format --check backend
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py test
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py check
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py makemigrations --check --dry-run
# Desde frontend/
npm run check
npm test
npm run build
# Desde raíz
python scripts/check-docs.py
graphify update .
```

Pruebas nuevas: tres casos en `backend/core/test_e1.py` (permisos de sesión, CRUD de Dirección/Subdirección con auditoría y bloqueo, y docente sin escritura) y dos casos frontend (acciones de estudiante con `manage_enrollments`, etiqueta de rol).

## Chromium

- `direccion`: creó `Dirección Prueba` con NIE `930000001`, la matriculó en `1° A (2026)`, retiró y reactivó la matrícula, eliminó matrícula y estudiante. La auditoría mostró al actor `Dirección Demo`.
- `subdireccion`: creó `Subdirección Prueba` con NIE `930000002`, la matriculó en `1° B (2026)` y eliminó matrícula/estudiante.
- `secretaria`: la barra lateral mostró **Registro académico** y el formulario de estudiantes/matrículas siguió disponible.
- Se verificó escritorio y viewport 390×844; sin overflow horizontal. Los registros temporales se eliminaron mediante la interfaz; permanecen las entradas de auditoría esperadas.

No se acredita prueba táctil en teléfono físico ni aceptación de uso del centro. No hay cuentas ni portal de estudiantes; «inscribir» es matrícula académica.
