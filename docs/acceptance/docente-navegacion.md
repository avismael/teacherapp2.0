# Evidencia — navegación docente por módulos

- Fecha: 2026-10-31.
- Ejecutor: agente coordinador OpenCode.
- Rama original: `feat/navegacion-admin`; integrada en `main` con `c9fe5eb`.
- Entorno: Docker Compose dev, PostgreSQL, React/Vite y Chromium automatizado en `http://localhost:5173`.
- Resultado: **verificación técnica aprobada**; integrada en `main` con `c9fe5eb`; aceptación de uso pendiente.

## Navegación y vistas

**Docencia (panel lateral).** Mis grupos, Asistencia, Notas, Reportes, Contenidos y Tareas personales. Cada opción abre una vista independiente con estado activo.

**Mis grupos.** Muestra únicamente las tarjetas de materia, sección y año. No incluye botones de asistencia, notas ni reportes. Al pulsar una tarjeta se abre la **nómina de la sección** con total de estudiantes, conteo Femenino/Masculino/No especificado y el listado con NIE y género; **Volver a mis grupos** regresa a las tarjetas.

**Asistencia.** Presenta los grupos con la acción **Registrar asistencia**; al elegir uno abre la jornada y el botón **Volver a asistencia** regresa al selector. El dashboard conserva la entrada directa **Tomar asistencia/Revisar** con fecha y turno.

**Notas.** Presenta los grupos con **Abrir notas**; al elegir uno abre períodos, evaluaciones, calificaciones y resultados. **Volver a notas** regresa al selector. Dentro de notas se conservan los accesos al reporte de la asignación y al consolidado de sección.

**Reportes.** Presenta los grupos con **Ver reporte**; al elegir uno abre el reporte de la asignación. **Volver a reportes** regresa al selector.

**Móvil (390×844).** Barra inferior: Inicio · Grupos · Asistencia · Notas · **Más**. **Más** contiene Reportes, Contenidos y Tareas personales; sin overflow y con el botón activo cuando la vista actual está en la hoja.

## Comprobaciones

| Criterio | Resultado |
|---|---|
| Mis grupos sin acciones de módulos | PASS |
| Tarjeta abre nómina con total y conteo por género | PASS |
| Asistencia, Notas y Reportes eligen grupo y abren su vista | PASS |
| Botones de regreso a cada módulo | PASS |
| Entrada directa desde dashboard a Asistencia | PASS (Revisar/Tomar asistencia con fecha y turno) |
| Menú docente con seis destinos y barra móvil 4 + Más | PASS |
| Hoja Más con Reportes/Contenidos/Tareas, sin overflow y con estado activo | PASS |
| Suite y build | 77 pruebas frontend; TypeScript/build PASS; 205 pruebas backend previas sin cambios de API |

## Ejecución

```bash
npm --prefix frontend run check
npm --prefix frontend test
npm --prefix frontend run build
python scripts/check-docs.py
graphify update .
```

No se modificaron modelos, API ni migraciones. La asistencia no cambia sus reglas de guardado ni las notas su cálculo; solo cambia el acceso a las vistas.
