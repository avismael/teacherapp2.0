# TeacherApp 2.0 — Brand Kit v1.0

Identidad basada en la propuesta A (azul y turquesa). Los SVG son reconstrucciones vectoriales editables y simplificadas, no una conversión exacta de los píxeles del boceto. El original se conserva en `reference/`.

## Contenido
- `brand/`: icono principal, variantes claro/oscuro, símbolo y logotipos con texto convertido a trazados.
- `web/`: favicon SVG/ICO/PNG y Apple touch icon.
- `pwa/`: iconos de 192 y 512 px, con variantes `any` y `maskable`.
- `icons/`: 16 módulos con SVG de 24 × 24, temas light/dark y variante mono experimental; PNG de 128 px. Los nombres son propuestas de diseño, no un inventario confirmado del repositorio.
- `tokens/`: paleta CSS y JSON.
- `splash/`: pantalla de bienvenida SVG y PNG.
- `docs/`: manual PDF.
- `integration/`: ejemplos de manifest, HTML, React y tarea para Gentle Shell.
- `preview.png`: catálogo de los recursos vectoriales.

## Instalación sugerida (Vite/React)
Copia `brand/`, `web/`, `pwa/` e `icons/` a `public/brand/` del frontend conservando la estructura. Adapta el manifest y el head existentes con los ejemplos; importa los tokens de forma no destructiva. Usa `BrandIcon.tsx` como punto de partida y vincula su prop `theme` al tema real de la app. Para una publicación bajo subruta, ajusta las URLs absolutas del manifest y HTML. No sustituye un service worker ni garantiza instalabilidad PWA por sí solo.

Verifica que los módulos existan, prueba los estados de tema y accesibilidad, ejecuta las pruebas y build del proyecto. No se ha modificado ni probado el repositorio en este paquete.

## Notas de diseño
Se conservó el concepto profesor/pizarra/libro/check y la paleta seleccionada. El favicon usa una versión reducida (libro + check). La variante mono es auxiliar; las variantes de tema son preferentes. Para la interfaz, no se deben usar iconos como único indicador de una acción o un estado.
