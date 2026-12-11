# Tarea de integración para Gentle Shell

1. Inspecciona el árbol real del repositorio TeacherApp 2.0 y localiza el frontend, su directorio público y el sistema de temas. No presupongas rutas.
2. Copia `brand/`, `web/`, `pwa/` e `icons/` a `<frontend>/public/brand/`, manteniendo los subdirectorios.
3. Incorpora `tokens/brand.css` sin sobrescribir los tokens existentes. Conserva la navegación, los nombres de módulos y la accesibilidad.
4. Adapta `integration/BrandIcon.tsx` al mecanismo real de tema; reemplaza solo los iconos que correspondan a módulos existentes. No inventes rutas.
5. Revisa `integration/head.example.html` y combina `manifest.example.webmanifest` con cualquier manifest existente. Ajusta BASE_URL si se despliega en subruta. No reemplaces service workers ni cachés sin inspección.
6. Ejecuta los comandos existentes de lint, tests y build. Comprueba favicon, PWA instalable si ya tiene service worker, logo claro/oscuro, contraste y render a 16/24/32 px.
7. Informa archivos modificados, resultados y cambios pendientes. No hagas commit ni push automáticamente.
