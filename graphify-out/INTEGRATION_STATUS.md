# Graphify — publicación definitiva del corpus congelado, 2026-10-30

**GENERADO Y VERIFICADO:** 247 nodos, 558 aristas, 16 comunidades. Fuentes: 61 (40 documentos, 21 archivos de código). Graphifyy 0.9.82, Python uv local. Corpus intacto; STATE excluido y sin modificar.

## Comandos ejecutados

Desde la raíz del proyecto:

```bash
python3 scripts/graphify.py prepare
python3 scripts/graphify.py build
/home/avifernando/.local/share/uv/tools/graphifyy/bin/python graphify-out/build-semantic.py
python3 scripts/graphify.py build --semantic graphify-out/host-semantic.snapshot.json
/home/avifernando/.local/share/uv/tools/graphifyy/bin/python graphify-out/verify.py
git check-ignore graphify-out/host-semantic.json graphify-out/host-semantic.snapshot.json
```

`host-semantic.json` está ignorado; **host-semantic.snapshot.json no lo está**, listo para versionar por el coordinador. No es necesario cambiar `.gitignore` raíz. Se añadió `graphify-out/.gitignore` para excluir la caché AST descartable `cache/` sin excluir las salidas publicadas.

Para reproducir no hace falta la generación estructural intermedia ni materializar de nuevo la semántica: `prepare`, `build --semantic graphify-out/host-semantic.snapshot.json`, `graphify-out/verify.py`. Tras reconstruir, revalidar las notas manuales de auditoría del reporte. La skill/comando local se descubren al cerrar y reiniciar OpenCode desde este proyecto.

## Alcance real

- 17 conceptos curados de fuentes leídas: stack, contexto docente, roles, matrícula, asignaciones, consistencia de notas/reglas, integridad, entregas, infraestructura/hot reload, privacidad/migración y límites de verificación E0.
- 65 relaciones semánticas: 58 EXTRACTED, 7 INFERRED con confianza explícita. Cada nodo/arista incluye cita, línea y SHA-256, y el snapshot contiene los 61 hashes de fuente. No se afirma plan cumplido, aceptación académica ni semántica exhaustiva.
- Extracción previa a construcción: 211 nodos/647 aristas; 62 nodos y 146 relaciones AST, 40 documentos/92 identificadores y 436 relaciones documentales, más la semántica indicada.
- La librería añade 36 nodos sintéticos/de referencia y colapsa 89 relaciones por pares dirigidos repetidos. Auditoría completa en `extraction.json`; visualización/análisis sobre el DiGraph de 558 aristas.

## Verificación efectiva

- **PASS:** hashes de fuentes actuales = manifiesto publicado = inventario = source_manifest semántico, 61/61; también coincide SHA-256 del snapshot.
- **PASS:** evidencia semántica verificada por el loader real, sin endpoints faltantes/self-loops, sin extremos inexistentes en el grafo publicado.
- **AST revisado:** 21/21 archivos representados. Dos `__init__.py` vacíos reales; seis archivos de wiring/configuración sin símbolos declarados modelados (URLs, WSGI, bootstrap, setup, Vite), no una extracción AST vacía.
- **Dangling revisados:** 57 destinos originales sin nodo de definición: 56 stdlib/dependencias externas y 1 CSS existente pero fuera de extensiones admitidas. Diagnóstico normalizado: 34 dangling + 23 referencias externas. No se ocultaron ni se inventaron definiciones locales.
- **Unresolved documental revisado:** solo README.md:42 → docs/graph.md, existente y excluido intencionalmente. Cero enlaces documentales realmente rotos; sin identificadores no definidos registrados.
- **Consultas PASS:** matrícula/asignación 52 nodos/186 aristas; hot reload 14/36; privacidad/migración 31/98. Contextos completos persistidos con fuentes y confianza.
- JSON/HTML/reporte generados por APIs reales de librería. No se hizo una nueva comprobación visual de navegador del HTML.

## Entregables persistentes

`graph.json`, `graph.html`, `GRAPH_REPORT.md`, `manifest.json`, `host-semantic.snapshot.json`, `extraction.json`, `diagnostics.json`, `unresolved.json`, `verification.json`, `query-results.json`. Especificación curada reproducible: `build-semantic.py`; auditor ejecutable: `verify.py`. `pending-manifest.json` es inventario auxiliar ignorado por Git; el manifiesto completo publicado sí se versiona.

## Limitaciones operativas conservadas

CI no ejecutada en GitHub. Bloqueo Docker vigente por permisos del daemon, registrado por el coordinador; no se acreditan ejecución de contenedores, PostgreSQL/persistencia de volumen, imágenes, Nginx/TLS/Dokploy. Las pruebas E0/UI registradas en aceptación son evidencia del coordinador, no nuevas ejecuciones de este agente. E0 sigue parcialmente verificada; generar el grafo no cierra sus criterios.

No se invocaron CLI con auto-update, instalador global ni API nueva; no se modificó configuración global, AGENTS.md, STATE ni fuentes del corpus. Sin commits ni push.
