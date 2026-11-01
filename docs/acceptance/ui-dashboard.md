# Aceptación técnica — Navegación y dashboard

**Fecha:** 2026-10-31. **Ejecutor:** coordinador. **Entorno:** Compose dev `teacherapp`, PostgreSQL, Django/DRF, React/Vite y Chromium Playwright (escritorio y viewport iPhone 15) sobre `http://localhost:5173`. Datos sintéticos. Rama original `feat/ui-dashboard`; integrada en `main` con `c9fe5eb`; aceptación de uso pendiente. Contrato: [API dashboard](../api-dashboard.md).

## Navegación

> **Nota posterior (2026-10-31):** la administración se separó en vistas independientes y la barra móvil usa accesos rápidos + **Más**. La evidencia siguiente corresponde a la navegación anterior; la vigente está en [navegacion-admin](navegacion-admin.md).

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
## Resumen M/F del docente y tabla por sección

- **Docente:** el dashboard mostró tarjetas MVP-style Presentes 1 (M0/F1), Ausentes 1 (M1/F0), Pendientes 1 (M0/F0/N/E1), con `Total: 3 estudiantes en 2 secciones` y detalle por sección con total (`Total 2 · Presentes 1 (M0/F1) · ...`).
- **Coordinación:** la tabla por sección incluyó columnas Total, Presentes, Ausentes, Permisos, Escapes y Pendientes con M/F, Estado por sección y una fila **Total general** (5 estudiantes; 1/1/0/0/3). El contenedor permite desplazamiento horizontal solo dentro de la tabla en móvil.
- El resumen institucional copiable se mantiene con M/F y `No especificado`.

## Género y reporte diario M/F

- **Captura:** secretaría creó/actualizó estudiantes con género obligatorio M/F. Se corrigió un estudiante heredado de «No especificado» a Masculino mediante el editor de la lista.
- **Asistencia:** el panel mostró `Presentes 1 (M 0 · F 1)` y `Ausentes 1 (M 1 · F 0)`; el resumen copiado incluyó esos desgloses.
- **Institucional:** el dashboard de coordinación mostró la tabla por estado con Total/M/F/No especificado y `Pendientes 3 (M 1 · F 1 · No especificado 1)`. **Copiar resumen institucional** generó fecha, turno, totales M/F por estado y detalle por sección.
- Los estudiantes sin género aparecen como **No especificado**; no se reparten entre M/F.
- El desglose usa el género actual del estudiante (una corrección actualiza las vistas diarias).

## Verificación reproducida

```sh
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py test core
# 187 pruebas PASS (dashboard, género, roster y totales M/F)
uv run --locked --project backend ruff check backend
uv run --locked --project backend ruff format --check backend
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py check
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py makemigrations --check --dry-run
npm --prefix frontend test -- --run
# 62 pruebas PASS (dashboard, estadísticas/copiar, resumen institucional y tabla por sección)
npm --prefix frontend run check
npm --prefix frontend run build
python scripts/check-docs.py
```

Pruebas nuevas: `backend/core/test_dashboard.py`, `frontend/src/components/dashboard-home.test.tsx` y el caso de copiar en `teacher-home.test.tsx`.

## Límites

- La prueba táctil en teléfono físico y la aceptación de uso del centro siguen pendientes; el viewport automatizado no equivale a un dispositivo real.
- Sin acreditación de HTTPS/Dokploy ni CI remota en esta entrega.
- El dashboard no sustituye los reportes oficiales de E5 ni publica totales académicos.
