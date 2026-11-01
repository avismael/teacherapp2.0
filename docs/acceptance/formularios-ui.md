# Evidencia — formularios buscables y modales

- Fecha: 2026-11-01.
- Rama original: `feat/ui-busqueda-modales`, desde `feat/matricula-agil`; integrada en `main` con `10352c2`.
- Entorno: Docker Compose dev, PostgreSQL, React/Vite y Playwright con Firefox headless.
- Resultado: **verificación técnica aprobada**; integrada en `main`; aceptación de uso pendiente.

## Alcance implementado

### Combobox reutilizable

- Componente `SearchCombobox` con búsqueda local y remota, debounce, estados de carga/error/vacío y limpieza de selección.
- Navegación con flechas, Inicio, Fin, Enter, Escape y Tab.
- Etiquetas, `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant` y `role="listbox"`.
- Filtrado local insensible a mayúsculas y tildes.
- Auto-selección por NIE exacto en estudiantes.
- Resultados limitados y con scroll; no se renderiza la nómina completa.

### Formularios administrativos en modal

- `FormDialog` sobre `<dialog>` nativo, con foco inicial, retorno al disparador, Escape y cierre bloqueado mientras guarda.
- Crear y editar comparten modal; los datos de edición se precargan.
- Confirmación inline al descartar cambios sin guardar.
- Éxito visible en la lista mediante `role="status"`; los errores permanecen en el modal.
- Móvil: modal a pantalla completa, sin desbordamiento horizontal.
- `ResourcePanel` aplica el patrón a años, secciones, materias, estudiantes, asignaciones y docentes.
- Matrícula rápida permanece visible por ser el flujo operativo principal.

### Listas grandes

- Reportes docentes e institucionales buscan la matrícula por NIE o nombre en servidor:
  - `enrollments/?page_size=20&section=<id>&status=active&search=<texto>`.
- Se elimina la dependencia del roster de 100 registros y de la carga de matrículas de la primera página.
- Asignaciones usa combobox para docente y sección; los catálogos pequeños conservan select nativo.
- Los filtros del listado de matrículas mantienen select nativo por incluir la opción «Todas».
- El traslado de matrícula se confirma desde un modal con búsqueda de sección.

## Backend

No se modificó el contrato de API. Los endpoints existentes ya filtraban por búsqueda y sección. Se añadió una prueba de regresión con 320 matrículas para comprobar:

- búsqueda exacta por NIE en servidor;
- paginación independiente del volumen;
- alcance docente: no devuelve matrículas de secciones ajenas.

## Verificación

- **90 pruebas frontend** en 13 archivos.
- **221 pruebas backend PostgreSQL**.
- TypeScript y build de producción.
- Bundle principal: **479.84 kB**; combobox, modales y páginas administrativas en chunks separados.
- `ruff check backend` sin errores.
- Playwright/Firefox:
  - Docentes: formulario oculto al cargar; **Nuevo docente** abre modal; foco en Usuario; Escape cierra sin cambios; modal a 390 px ocupa el ancho completo.
  - Reportes institucionales: búsqueda `Ana`, resultado `Ana Martínez · NIE 910000001`, selección visible y botón **Cambiar**; sin solapamiento con fechas ni turno.
  - Escritorio 1280×720 y móvil 390×844 sin desbordamiento horizontal.

## Limitaciones y pendientes

- No se acreditó prueba táctil física ni aceptación de uso del centro.
- La verificación visual automatizada de esta entrega se ejecutó con Firefox headless; Chromium no estaba disponible en el entorno. Las pruebas unitarias y de integración no dependen del navegador.
- Los migrations históricos `0013` y `0014` no están formateados con Ruff; no se modificaron en esta entrega.
- TLS, Dokploy y CI remota siguen pendientes.
