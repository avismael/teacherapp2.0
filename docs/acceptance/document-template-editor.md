# Evidencia — editor de plantillas de documento

- Fecha: 2026-12-04.
- Entorno: Docker Compose dev, PostgreSQL, React/Vite, Chromium automatizado y API por LAN.
- Resultado: **verificación técnica aprobada**; cambio local sin commit ni push; aceptación de uso pendiente.

## Flujo comprobado

- **Plantillas de reportes** muestra un resumen compacto y un botón de **Configuración** con icono; la configuración institucional se edita en un modal organizado por identidad, marca y estructura, con vista previa WYSIWYG que se actualiza mientras se escribe. El control histórico de cantidad de períodos fue retirado posteriormente por el [ADR 0005](../decisions/0005-promedio-final-por-periodos.md).
- **Nueva plantilla institucional** abre una hoja editable con barra de formato: deshacer, rehacer, negrita, cursiva, subrayado, alineación izquierda/centro/derecha y estilos de párrafo (título, subtítulo, pequeño y normal).
- El editor incluye una **vista previa** con datos de ejemplo debajo de la hoja; se actualiza al escribir y puede ocultarse desde **Ocultar vista previa**.
- **Insertar datos** coloca en el cursor campos de institución, sección, año lectivo, materia, fecha de emisión, estudiante, NIE, nota mínima, porcentaje de asistencia, tablas de calificaciones/asistencia, logotipo, firma, pie, línea, espacio y salto de página.
- Los campos visibles dependen del tipo de reporte y de los bloques permitidos por Dirección; los datos de estudiante aparecen solo en reportes individuales.
- Escribir sobre la hoja, aplicar negrita y guardar conserva el texto y el formato. Chromium verificó el orden guardado.
- Al reabrir una plantilla demo de bloques, el editor nuevo muestra sus campos en el mismo orden y conserva el texto libre anterior. Los ajustes finos de tamaño/espaciado del diseñador anterior se normalizan al guardar.
- La **vista previa** y el **PDF** resuelven el documento con los datos reales en el orden guardado; el PDF incluye encabezados, páginas numeradas y firma cuando se insertan. Markdown conserva orden, títulos, tablas y marcas básicas. Excel y CSV siguen siendo exportaciones de datos.
- Chromium en 1280×1000 y 390×844: sin desbordamiento horizontal; el editor y los campos son accesibles desde **Más** en móvil.
- No se observaron errores de consola.

## Backend

- Nuevo esquema aditivo `config.document` versión 1. Se valida el tipo de nodo, los campos disponibles por reporte, las marcas permitidas, los bloques institucionales obligatorios, el tamaño y la profundidad; no se aceptan HTML ni rutas arbitrarias.
- Las plantillas antiguas con `config.blocks` siguen normalizándose y renderizándose con su diseño anterior.
- Endpoint de vista previa devuelve `document` resuelto; PDF y Markdown usan el mismo orden. El editor guarda mediante los endpoints existentes de plantillas.

## Verificación

- **19 pruebas de reportes** sobre PostgreSQL PASS (12 previas + 4 de documento y 3 de regresión PDF), más **6 pruebas frontend** del modelo de documento.
- **122 pruebas frontend PASS** en la ejecución completa; TypeScript y build PASS.
- **280 pruebas backend PostgreSQL PASS** en la suite completa; Ruff/format, Django check, migraciones, TypeScript/build y documentación PASS.
- Prueba real por LAN: se guardó una plantilla temporal con encabezado, tabla y firma, se previsualizó y se generaron PDF y Markdown; luego se eliminó la plantilla temporal.

No se acredita prueba táctil física ni aceptación de uso del centro.
