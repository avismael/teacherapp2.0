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

La paleta completa se deriva del kit; ninguna variable conserva el azul-verdoso anterior:

| Variable | Valor | Origen |
| --- | --- | --- |
| `--primary` | `#0B3D91` | `--brand-primary` |
| `--secondary` | `#1976D2` | `--brand-secondary` |
| `--ring` | `#14B8A6` | `--brand-accent` |
| `--background` | `#E6F4FF` | `--brand-surface` |
| `--foreground` | `#09274F` | `--brand-ink` |
| `--card` | `#FFFFFF` | `--brand-white` |
| `--muted` / `--border` | `#D9EAFB` / `#C3DCF2` | derivados de la superficie |
| `--muted-foreground` | `#3D5A7A` | tinta atenuada sobre la superficie |
| `--success` / `--success-soft` | `#0F766E` / `#D6F5EE` | familia del acento |
| `--info` / `--info-soft` | `#1976D2` / `#DFEEFF` | secundario de marca |
| `--gold` / `--warning-soft` | `#A16207` / `#FDF6E7` | avisos; el kit no define color de advertencia |

Los hexadecimales sueltos que quedaban en la hoja de estilos y en el documento imprimible se reemplazaron por estas variables: el azul `#18354a` y el verde `#176b63` anteriores ya no aparecen.

## Aplicado

- **Favicon**: SVG e ICO del kit, más `apple-touch-icon`.
- **PWA**: el manifiesto apunta a los iconos del kit (`/brand/pwa/…`), con `theme_color #0B3D91` y fondo blanco.
- **Cabecera lateral**: logotipo horizontal del kit (texto vectorizado). Al plegar la barra pasa al símbolo, así no queda un hueco.
- **Barra superior y pantalla de carga**: símbolo del kit en lugar del icono genérico de graduación.
- **Pantalla de acceso**: logotipo horizontal del kit con el texto institucional debajo.

## Pendiente

- Logotipo horizontal en la pantalla de acceso y en los PDF académicos.
- Revisar los 16 iconos de módulo: los nombres del kit son propuestas de diseño, no coinciden uno a uno con los módulos del repositorio. Adoptarlos requiere mapear cada icono a un módulo real y verificar contraste en tema claro.

## Criterio de uso

El propio kit lo advierte y la app lo respeta: **un icono nunca es el único indicador de una acción o de un estado**. Todo icono conserva texto visible o nombre accesible.
