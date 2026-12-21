# Eliminar el módulo de plantillas y dejar reportes profesionales fijos

Objetivo: retirar el editor de plantillas de reportes y reemplazarlo por plantillas profesionales definidas por el producto.
Rama: `refactor/plantillas-profesionales`. Runner: Compose dev. Entrega: PR a `main`; el merge lo aprueba el usuario.

## Specs

- S1: «crea una rama eliminaremos el modulo de plantillas, y diseñaras las plantillas de reportes bien profesionales, ya que el editor de plantillas ya no lo usaremos».
- S2: el editor de plantillas desaparece de la interfaz; ningún rol lo ve ni lo usa.
- S3: desaparece el modelo y la API de plantillas (`ReportTemplate`, endpoints `report-templates/` y sus permisos), con migración nueva que los retira; no se edita una migración ya aplicada.
- S4: los reportes se generan con **plantillas profesionales fijas** por tipo de reporte (notas de sección, notas individuales, asistencia de sección, asistencia individual), con encabezado institucional, tablas legibles, paginación y firmas.
- S5: los datos configurables del centro que sigan siendo útiles (identidad, marca, orientación) se conservan; lo que solo existía para el editor (bloques, orden, estilos por plantilla) se retira.
- S7: **diseño a replicar tal cual** (decisión del usuario, L9): encabezado (PDF de otro sistema, `INSE_Calificaciones_1A_2026.pdf`): encabezado con logotipo a la izquierda, nombre de la institución y leyenda de apartado en azul, y a la derecha «AÑO LECTIVO» + año; línea divisoria con acento tricolor; título grande en serif; subtítulo con sección, número de estudiantes y fecha de emisión. Tabla con cabecera azul oscuro y filas alternas: NIE, estudiante y una columna por materia, más «Estado». Las notas bajo el mínimo se resaltan en ámbar con un punto y una leyenda «Por debajo del mínimo» junto a «Nota mínima de aprobación: 6.00». Debajo, «Promedios por asignatura» como barras horizontales por materia con marca en 6.00, columna «Promedio» y «Con 6.00 o más» por materia. Notas al pie del cuadro cuando un promedio incluye 0.00. Cierre con línea de «Firma y sello» y pie con institución y «Página N de M».
- S6: el PDF académico y las exportaciones (PDF, Markdown, Excel) siguen funcionando con el layout nuevo y mantienen contratos de contenido.

## Tasks

- [x] T1 · inventario de todo lo que depende del editor (modelo, endpoints, vistas, componentes, estilos, pruebas, seed, docs)
- [x] T2 · backend · `0d410bc`: migración `0022` elimina ReportTemplate y los campos de bloques; REPORT_KINDS a constante; seed_demo limpio; pruebas de plantillas retiradas
- [x] T3 · frontend · `f8e57fc`: fuera diseñador, editor de documentos, selector de diseño y configuración de bloques; queda identidad, formato y logo
- [ ] T4 · diseño profesional de las plantillas por tipo de reporte (referencia: PDF `INSE_Calificaciones_1A_2026.pdf`, ver S7)
- [ ] T5 · pruebas backend y frontend, documentación y ADR
- [ ] T6 · mover la configuración institucional al menú principal como apartado propio de la app

## Log

- L1: «crea una rama eliminaremos el modulo de plantillas, y diseñaras las plantillas de reportes bien profesionales, ya que el editor de plantillas ya no lo usaremos».
- L2: inventario inicial: backend `report_views.py`, `models.py`, `urls.py`, `seed_demo.py`, `test_reports.py`; frontend `report-designer.tsx`, `document-template-editor.tsx`, `document-template-model.ts`, `document-report-preview.tsx`, `report-settings-page.tsx`, `report-settings-modal.tsx`; docs con referencias en `reportes.md`, `document-template-editor.md`, `EP5`, `demo.md`, `permisos.md`, `STATE.md`.

- L3: el usuario decidió que «la configuracion la pondremos en el menu principal ya que es parte de la app»; se agrega T6 y la configuración deja de vivir dentro de Reportes.
- L4: inventario T1 cerrado:
  - `ReportSettings` (models.py:946-963): institution_name, center_code, department, municipality, district, allowed_blocks, required_blocks, allowed_orientations, accent_color, logo. **Se conservan** los de identidad y formato; **se retiran** `allowed_blocks` y `required_blocks`, que solo existían para el editor.
  - `ReportTemplate` (models.py:977-983): owner, name, kind, is_institutional, config. **Se retira completo**, con migración nueva.
  - Endpoint: `router.register("report-templates", ...)` en `backend/core/urls.py:43`.
  - Frontend con referencias: `office-report-center.tsx`, `document-template-editor.tsx`, `report-center.tsx`, `report-settings-page.tsx`, `App.tsx` (ruta y menú), más cuatro archivos de prueba.

- L5: mapa de T2 para implementar sin volver a descubrir:
  - `backend/core/report_views.py` (599 líneas): `selected_template` (:77), `accessible_templates` (:102), `ReportTemplateSerializer` (:379), validadores `validate_allowed_blocks` (:307) y `validate_required_blocks` (:312), y el payload de settings con `allowed_blocks`/`required_blocks` (:286-287).
  - `REPORT_KINDS` (:45) sale de `ReportTemplate.KIND_CHOICES`: al retirar el modelo hay que mover esa lista a constante propia.
  - `normalize_template_config` viene de un módulo de plantillas de documento: revisar su import y el camino de exportación con `document` (bloques) para retirarlo entero.
  - `backend/core/reporting.py` (1277 líneas) genera PDF/Markdown/Excel: el layout profesional fijo (T4) se implementa aquí.
  - Migración nueva: `DeleteModel` de `ReportTemplate` + `RemoveField` de `allowed_blocks` y `required_blocks`; la `0013` no se toca.
  - `seed_demo.py` crea 4 plantillas institucionales: quitar ese bloque.
  - Frontend: `office-report-center.tsx`, `document-template-editor.tsx`, `report-center.tsx`, `report-settings-page.tsx`, `App.tsx` y cuatro archivos de prueba.
- L6: la sesión alcanzó el límite de contexto antes de iniciar T2; se documenta el mapa y se corta acá para no dejar el backend a medio refactorizar.

- L7: verificación tras T2 y T3: **287/287** backend PostgreSQL (incluye retiro de `test_report_documents.py`), **151/151** frontend en serie, TypeScript exit 0, build exit 0. La corrida paralela de suites sobre la misma base de pruebas se rechaza: no lanzar dos a la vez.

- L8: el usuario aportó `/home/avifernando/Pictures/diplomas/INSE_Calificaciones_1A_2026.pdf` como referencia del resultado profesional esperado; se transcribe a S7. Se replica la forma tal cual la referencia; el contenido sigue siendo el propio del sistema (PF, pendientes en 0.00, estados).

- L9: el usuario pidió «lo quiero tal cual» sobre la referencia INSE: la plantilla de notas de sección debe reproducir ese diseño —encabezado con logotipo y año lectivo, línea tricolor, título serif, tabla con cabecera azul oscuro y filas alternas, notas bajo el mínimo en ámbar con punto y leyenda, bloque de promedios por asignatura en barras con marca en 6.00, firma y sello, pie con institución y paginación— y no una interpretación libre. El contenido propio (PF, pendientes en 0.00, estados) se mantiene.
- L10: T4 se implementa en sesión nueva: requiere construir el layout en reportlab y verificarlo renderizando el PDF a imagen y comparándolo con la referencia; la presente sesión agotó su contexto.
