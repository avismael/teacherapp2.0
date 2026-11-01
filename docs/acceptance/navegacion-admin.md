# Evidencia — navegación administrativa separada

- Fecha: 2026-10-31.
- Ejecutor: agente coordinador OpenCode.
- Rama original: `feat/navegacion-admin`, desde `feat/permisos-matricula`; integrada en `main` con `c9fe5eb`.
- Entorno: Docker Compose dev, PostgreSQL, React/Vite y Chromium automatizado en `http://localhost:5173`.
- Resultado: **verificación técnica aprobada**; integrada en `main` con `c9fe5eb`; aceptación de uso pendiente.

## Navegación

**Escritorio.** El panel lateral muestra Inicio y el grupo **Administración académica** con vistas independientes: Años lectivos, Secciones, Materias, Estudiantes, Matrículas, Asignaciones, Docentes y Auditoría de eliminaciones. Cada botón conserva `aria-current="page"` al abrir su vista. El grupo Docencia aparece solo para cuentas docentes.

**Registro académico.** Solo ve **Estudiantes** y **Matrículas**; no aparecen catálogos, asignaciones, docentes ni auditoría.

**Docente.** No ve opciones administrativas. El dashboard ya no incluye **Abrir administración**.

**Móvil (390×844).**
- Dirección/Subdirección: Inicio · Estudiantes · Matrículas · Asignaciones · **Más**. **Más** abre una hoja nativa accesible con Años lectivos, Secciones, Materias, Docentes y Auditoría; Escape la cierra y el foco vuelve al disparador. El botón **Más** queda activo (`aria-current="page"`) cuando la vista actual está en la hoja.
- Registro académico: Inicio · Estudiantes · Matrículas, sin **Más**.
- Docente: Inicio · Grupos · Contenidos · Tareas, sin **Más**.
- Multirrol docente + administración: Inicio · Grupos · Contenidos · Estudiantes · **Más**; Tareas y las demás opciones administrativas quedan en la hoja.

## Comprobaciones

| Criterio | Resultado |
|---|---|
| Ocho vistas administrativas independientes, sin pestañas | PASS |
| Estados activos en panel y barra inferior | PASS |
| Visibilidad por rol y permisos de escritura existentes | PASS |
| Cuatro accesos rápidos + Más en coordinación; sin destinos ocultos en otros roles | PASS |
| Hoja Más con foco, Escape, cierre y sin overflow | PASS |
| Panel lateral desplazable en pantallas bajas | PASS (overflow-y auto a 1280×600) |
| Dashboard sin enlace administrativo | PASS |
| Suite y build | 75 pruebas frontend; TypeScript/build PASS; 205 pruebas backend previas sin cambios de API |

## Ejecución

```bash
npm --prefix frontend run check
npm --prefix frontend test
npm --prefix frontend run build
python scripts/check-docs.py
graphify update .
```

No se modificaron modelos, API ni migraciones. La ampliación funcional de Registro académico queda pendiente de definición con el centro.
