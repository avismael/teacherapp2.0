# Identidad visual — TeacherApp 2.0 (Brand Kit v1.0)

## Dónde vive

| Ruta | Contenido | Se sirve al navegador |
| --- | --- | --- |
| `design/brand/` | Kit completo tal como se recibió: logotipos, iconos, tokens, splash, manual PDF y ejemplos de integración | No |
| `frontend/public/brand/brand/` | Símbolo y logotipos en SVG y PNG | Sí |
| `frontend/public/brand/web/` | `favicon.svg`, `favicon.ico`, PNG 16/32/48 y `apple-touch-icon.png` | Sí |
| `frontend/public/brand/pwa/` | Iconos 192 y 512, variantes `any` y `maskable` | Sí |
| `frontend/public/brand/icons/` | 16 iconos de módulo, tema light/dark, SVG 24 × 24 | Sí |

El kit se conserva íntegro en `design/brand/` porque incluye el manual (`docs/manual-identidad.pdf`) y los tokens en JSON, que no se publican pero explican las decisiones.

## Paleta

Los tokens del kit entran como variables `--brand-*` en `frontend/src/index.css` y la paleta existente se apoya en ellos:

| Token de marca | Valor | Uso en la app |
| --- | --- | --- |
| `--brand-primary` | `#0B3D91` | `--primary`, acciones principales |
| `--brand-accent` | `#14B8A6` | `--ring`, foco visible |
| `--brand-ink` | `#09274F` | `--foreground` y color de texto base |

`--brand-secondary`, `--brand-mint` y `--brand-surface` quedan disponibles para componentes nuevos.

## Aplicado

- **Favicon**: SVG e ICO del kit, más `apple-touch-icon`.
- **PWA**: el manifiesto apunta a los iconos del kit (`/brand/pwa/…`), con `theme_color #0B3D91` y fondo blanco.
- **Cabecera lateral**: el símbolo del kit reemplaza al icono genérico.

## Pendiente

- Logotipo horizontal en la pantalla de acceso y en los PDF académicos.
- Revisar los 16 iconos de módulo: los nombres del kit son propuestas de diseño, no coinciden uno a uno con los módulos del repositorio. Adoptarlos requiere mapear cada icono a un módulo real y verificar contraste en tema claro.

## Criterio de uso

El propio kit lo advierte y la app lo respeta: **un icono nunca es el único indicador de una acción o de un estado**. Todo icono conserva texto visible o nombre accesible.
