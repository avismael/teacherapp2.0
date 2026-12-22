# Evidencia — Rediseño de Inicio (dashboard docente)

Especificación: `odd/tasks/rediseno-inicio.md` (fuente `/home/avifernando/Pictures/diplomas/TeacherApp_2.0_Rediseno_Inicio.md`). Datos de prueba: base demo local con el docente de Inicio (22 estudiantes en 3 secciones: 1° A, 1° Demo móvil, 2° A); el 21/12/2026, sin jornadas registradas. Capturas tomadas con Chromium y sesión de prueba del docente.

## Capturas

- [Escritorio 1366×768](rediseno-inicio/escritorio-1366.png): título, filtros y primera acción de asistencia visibles sin desplazarse; dos columnas.
- [Tableta 768×1024](rediseno-inicio/tableta-768.png): navegación contraída en **Menú** y bloques apilados.
- [Móvil 390×844](rediseno-inicio/movil-390.png) y [menú lateral](rediseno-inicio/movil-menu-390.png).

## Comprobaciones en navegador real

| Prueba | Resultado |
| --- | --- |
| Asistencia inicial | 22 estudiantes · 0 de 3 secciones registradas · Pendientes 22 (ninguno cuenta como ausente) |
| Franja | Estudiantes 22 · 0 de 3 · Notas por ingresar 18 «en 7 registros» |
| Orden de secciones | Pendientes primero (1° A, 1° Demo móvil, 2° A por nombre entre iguales) |
| Contenidos | Tema actual «Operadores lógicos y relacionales», «2 de 3 contenidos»; sección 0 de 3 → «Sin iniciar» |
| Calificaciones | Pendientes (7) y Completos (3); Ciencias Naturales · Trimestre 1 «17 de 24 registradas · Faltan 7»; Ver todos muestra las 7 filas; Mostrar menos vuelve a 5; Ingresar notas abre la libreta de Matemática/Ciencias del período |
| Flujo asistencia | Cambiar a turno Tarde → Tomar asistencia abre la jornada → volver a Inicio conserva turno Tarde y la fecha |
| Flujo notas | Ingresar notas abre la libreta de la asignación y período; volver a Inicio funciona |
| Sin desbordamiento horizontal | 390, 768, 1366 y 1440 px: `scrollWidth <= innerWidth` |
| Menú móvil | Escape cierra el diálogo y devuelve el foco a «Abrir menú»; perfil y Cerrar sesión visibles; ruta activa marcada |
| Orden móvil | Resumen → Asistencia → Calificaciones → Contenidos |
| Táctil | Todos los controles interactivos miden al menos 44×44 px |

## Cómo se interpretaron los contadores de notas

- **Registradas (`captured`)**: filas de `Grade` con valor no nulo para evaluaciones del período y matrículas activas. Un `0.00` válido cuenta como registrada; una celda pendiente (sin fila) no cuenta.
- **Total (`total`)**: evaluaciones del período × matrículas activas de la sección. Los períodos sin evaluaciones o con `total = 0` se excluyen (0/0 nunca se clasifica como completo).
- **Faltantes (`missing`)**: `total − captured`, acotado a 0. La franja superior suma estas faltantes individuales de todos los registros pendientes; las pestañas cuentan registros (sección + asignatura + período).
- **Pendientes / Completos**: clasificación por `missing > 0` o `missing = 0`; solo períodos abiertos (los cerrados no aparecen como trabajo pendiente). Un registro completo puede pertenecer a un período abierto.
- La fracción que muestra cada fila es «registradas de total» (`17 de 24 registradas`) y a su lado «Faltan N» cuando hay pendientes.

## Verificación automática

- Backend: `python manage.py test` — **297/297** pruebas PostgreSQL, Ruff/formato/migraciones y `makemigrations --check` en verde.
- Frontend: `npx tsc --noEmit`, `npx vitest run` — **160/160** pruebas (incluida la suite nueva de Inicio y App con menú lateral), `npm run build` OK (513.51 kB, aviso de tamaño preexistente).
- Documentación: `python3 scripts/check-docs.py`.

## Limitaciones

- La fecha usa el control nativo `input[type=date]`, que muestra el formato local del navegador (en español, 21/12/2026).
- «Ingresar notas» abre la libreta con asignación y período preseleccionados; si no hay ruta de notas disponible se usa «Abrir grupo».
- El rediseño aplica al Inicio del docente; el panorama de coordinación conserva su diseño previo.
