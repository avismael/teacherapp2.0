# Evidencia — matrícula ágil

- Fecha: 2026-11-01.
- Rama original: `feat/matricula-agil`, desde `main`; integrada en `main` con `10352c2`.
- Entorno: Docker Compose dev, PostgreSQL, React/Vite y Chromium automatizado.
- Resultado: **verificación técnica aprobada**; integrada en `main`; aceptación de uso pendiente.

## Flujo comprobado

- **Matrícula rápida** con búsqueda por NIE, nombres o apellidos en servidor; no se carga la nómina completa en un `<select>`.
- El NIE exacto selecciona al estudiante.
- Se muestra la matrícula activa del año actual.
- Se elige la sección destino con búsqueda.
- El traslado se confirma como una operación atómica y conserva la matrícula retirada.
- La lista de matrículas usa filtros y paginación del servidor.
- Chromium: `secretaria` buscó `910000001`, seleccionó `1° B` y trasladó a Ana Martínez; luego se restauraron los datos demo con `seed_demo --reset`.
- La vista de matrícula no desborda en 390 px y la búsqueda por nombre funciona en ese viewport.

## Backend

- Filtros de matrículas por `student`, `section`, `academic_year` y `status`.
- `POST enrollments/<id>/transfer/`:
  - Solo matrícula activa y mismo año.
  - Retira el origen y crea/reactiva el destino en una transacción.
  - Si existe una matrícula retirada en destino, la reactiva.
  - Rechaza la misma sección, otro año y destino activo.
  - Mantiene permisos de Registro académico, Dirección y Subdirección; docente 403.

## Verificación

- **221 pruebas backend PostgreSQL** en la integración final, incluida una prueba de búsqueda con 320 estudiantes.
- **90 pruebas frontend** en la integración final.
- Bundle principal final: **479.84 kB**; las páginas administrativas, incluidas Matrículas, quedaron en chunks separados.
- TypeScript, build, Ruff, Django check/migraciones y documentación.
- Búsqueda y paginación se validan en servidor; no se descarga completa la nómina de estudiantes.

No se acredita prueba táctil física ni aceptación de uso del centro.
