# Aceptación técnica — Navegación y dashboard

**Fecha:** 2026-10-31. **Ejecutor:** coordinador. **Entorno:** Compose dev `teacherapp`, PostgreSQL, Django/DRF, React/Vite y Chromium Playwright (escritorio y viewport iPhone 15) sobre `http://localhost:5173`. Datos sintéticos. Rama `feat/ui-dashboard`; pendiente de aprobación del entregable. Contrato: [API dashboard](../api-dashboard.md).

## Navegación

**Escritorio.** Se muestra el panel lateral con Inicio, Mis grupos, Contenidos, Tareas personales y, según permisos, Administración. El botón **Contraer menú** redujo el panel a 76 px, guardó `teacherapp.sidebar.collapsed=1` y tras recargar mantuvo el estado. La barra inferior permaneció oculta.

**Móvil (390×844).** El panel lateral se oculta, aparece el encabezado compacto y la **barra inferior** con icono y etiqueta: Inicio, Grupos, Contenidos, Tareas. Coordinación muestra Inicio y Admin. Sin desbordamiento horizontal y con área táctil de 52 px por destino.

La vista inicial después del acceso es **Inicio** para todos los roles. `aria-current`, foco visible y el enlace «Saltar al contenido» se conservan.

## Dashboard

- **Docente:** sección *Asistencia de hoy* con `0 de 3 secciones registradas` para la fecha consultada, conteos por estado, insignias *Sin registrar/Incompleta/Completa/Sin estudiantes* y acción para abrir la jornada. *Contenidos en desarrollo* mostró `1/2` y el tema en curso. *Notas pendientes* mostró períodos abiertos con `capturadas/total`.
- **Enlace directo:** **Tomar asistencia** abrió la sección 1° A con fecha `2026-10-31` y turno `afternoon`, los mismos de la tarjeta.
- **Coordinación:** totales (5 estudiantes activos, 4 secciones, 3 docentes, 5 asignaciones), asistencia por sección, una alerta de sección sin registro y períodos con 42 notas pendientes en el entorno de prueba.
- Cambiar fecha o turno vuelve a consultar `GET /api/dashboard/?date=…&shift=…`. Estados de carga, error con reintento y sin datos están cubiertos.

## Asistencia: estadísticas y copiar

- El panel mostró en vivo Pendientes 2 → al marcar Ana Presente y Luis Ausente, Presentes 1 y Ausentes 1.
- **Copiar resumen** produjo materia, sección, fecha, turno, total, conteos y listas por estado.
- **Copiar para WhatsApp** produjo un mensaje corto `*Asistencia …*` con conteos y ausentes.
- **Copiar lista por estado** (tarjetas) copió solo los estudiantes de ese estado.
- Con cambios sin guardar, los tres textos incluyeron `(borrador con cambios sin guardar)`. La confirmación se anunció con `aria-live`.
- No se muestra desglose M/F porque el modelo no registra género (decisión aprobada).

## Verificación reproducida

```sh
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py test core
# 184 pruebas PASS (7 de dashboard)
uv run --locked --project backend ruff check backend
uv run --locked --project backend ruff format --check backend
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py check
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py makemigrations --check --dry-run
npm --prefix frontend test -- --run
# 61 pruebas PASS (4 dashboard, 1 estadísticas/copiar)
npm --prefix frontend run check
npm --prefix frontend run build
python scripts/check-docs.py
```

Pruebas nuevas: `backend/core/test_dashboard.py`, `frontend/src/components/dashboard-home.test.tsx` y el caso de copiar en `teacher-home.test.tsx`.

## Límites

- Sin desglose por género.
- La prueba táctil en teléfono físico y la aceptación de uso del centro siguen pendientes; el viewport automatizado no equivale a un dispositivo real.
- Sin acreditación de HTTPS/Dokploy ni CI remota en esta entrega.
- El dashboard no sustituye los reportes oficiales de E5 ni publica totales académicos.
