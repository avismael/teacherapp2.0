# Evidencia — rediseño de avisos

- Fecha: 2026-10-31.
- Ejecutor: agente coordinador OpenCode.
- Entorno: rama `feat/crud` (integrada en `main` con `c9fe5eb`), frontend Vite en `http://localhost:5173`, Chromium automatizado.
- Alcance: componente `ui/alert` y migración de los avisos de éxito, error, advertencia e información de administración, docentes, contenidos, tareas, acceso y diálogos.

## Comprobaciones

| Criterio | Resultado |
|---|---|
| Cuatro variantes visuales coherentes con icono, borde y fondo por tono | PASS |
| `role="alert"` para error/advertencia y `role="status"` para éxito/información; `aria-atomic="true"` | PASS (pruebas de componente) |
| Acción dentro del aviso (por ejemplo, reintentar/recargar) sin perder anuncio ni foco | PASS |
| Listas de bloqueos y mensajes largos con ajuste de línea y sin desbordamiento | PASS |
| Escritorio, tableta y móvil; acción a ancho completo en pantallas estrechas | PASS a 1440, 1000, 390 y 320 px |
| Confirmaciones de eliminación conservan Cancelar/Escape y muestran motivos del servidor | PASS |

## Ejecución

```bash
# Desde frontend/
npm run check
npm test
npm run build
# Desde raíz
python scripts/check-docs.py
```

- 9 archivos de prueba frontend y **70 pruebas PASS** (incluye 3 nuevas del componente de aviso).
- TypeScript y build de producción PASS.
- Chromium: alerta de error con acción en 320 px ocupa el ancho disponible, el botón mide el ancho interior y no genera scroll horizontal; diálogo de eliminación en 1000 px muestra icono, mensaje y lista con viñetas.
- HMR actualizó los estilos durante la comprobación; no se modificaron datos académicos.

No sustituye la prueba táctil en teléfono físico ni la aceptación visual del centro.
