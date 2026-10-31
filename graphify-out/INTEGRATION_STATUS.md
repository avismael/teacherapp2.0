# Graphify — actualización tras verificación técnica E0, 2026-10-30

**GENERADO Y VERIFICADO:** 263 nodos, 607 aristas, 13 comunidades; 62 fuentes (40 documentos, 22 archivos de código). Graphifyy 0.9.82, Python uv local. Reemplaza la publicación anterior de 247/558 sobre 61 fuentes. Corpus congelado intacto; STATE excluido y sin modificar. Sin commits ni push.

## Comandos ejecutados

Desde la raíz del proyecto:

```bash
python3 scripts/graphify.py prepare
python3 scripts/graphify.py info
/home/avifernando/.local/share/uv/tools/graphifyy/bin/python graphify-out/build-semantic.py
python3 scripts/graphify.py build --semantic graphify-out/host-semantic.snapshot.json
python3 scripts/graphify.py vocabulary
/home/avifernando/.local/share/uv/tools/graphifyy/bin/python graphify-out/verify.py
/home/avifernando/.local/share/uv/tools/graphifyy/bin/python scripts/graphify-check.py
```

No se usó `--force` (no hubo reducción), instalador/CLI con auto-update, configuración global ni API nueva. `host-semantic.snapshot.json` es versionable; `host-semantic.json` y el inventario auxiliar están ignorados. Caché AST descartable en `cache/`, excluida por el ignore local.

Para reproducir: `prepare`, `build --semantic graphify-out/host-semantic.snapshot.json`, `graphify-out/verify.py`. No materializar nuevamente sin revisar las fuentes si cambiaron; el loader rechaza un snapshot con manifiesto obsoleto. Notas manuales del reporte deben revalidarse después de reconstruir.

## Cobertura real y trazabilidad

- Extracción: **223 nodos / 711 aristas**. Documentos: 40 archivos y 92 identificadores, 451 relaciones; AST: 69 nodos, 162 relaciones; host: **22 conceptos y 98 relaciones (85 EXTRACTED, 13 INFERRED)**.
- Semántica parcial, no exhaustiva. Conserva stack, contexto docente, roles, matrícula/asignaciones, notas/reglas pendientes, integridad, infraestructura/recarga, privacidad/migración y amplía evidencia técnica E0.
- E0 está **verificada técnicamente y lista para prueba docente**, Docker desbloqueado. Cuatro resultados técnicos AC-E0-01…04 enlazados a `docs/acceptance/E0.md:85–88`; avances E0-01…05 a `docs/tasks/E0.md:26–28`. Relación tarea→criterio y alcance R00/RT03/RT06→criterio son INFERRED, no cumplimiento total del requisito.
- Producción local aislada, recargas, PostgreSQL/persistencia, redirects relativos, caída/recuperación DB, DNS con IP distinta y smoke contra imagen final se enlazan a aceptación E0:61–78. Smoke tiene también evidencia en `scripts/smoke-production.py:2` y extracción AST real.
- El registro inicial SQLite/Docker bloqueado se conserva **histórico**, no vigente (`docs/acceptance/E0.md:32–53`, CHANGELOG:7–17). El concepto histórico enlaza al bloqueo resuelto. Eliminada la relación `blocks_runtime_validation_of`; no queda un concepto vigente que afirme Docker bloqueado.
- `references`/`contains` y relaciones de plan no prueban cumplimiento. No se afirma aceptación académica/docente ni implementación E1–E8.

## Verificaciones efectivas

- **PASS 62/62 hashes:** fuentes actuales = manifiesto publicado = inventario = source_manifest semántico. SHA-256 del snapshot coincide con manifest.
- **PASS:** citas/líneas/hashes y endpoints semánticos validados por loader real. Cuatro resultados técnicos E0 auditados. Grafo publicado sin extremos inexistentes; cero endpoints faltantes/self-loops.
- **PASS:** JSON/HTML/reporte no vacíos, HTML con estructura de documento. No prueba visual nueva de navegador del visualizador.
- **PASS fixtures de integración** en `/tmp/opencode`: exclusiones/symlinks, enlaces requisito/tarea/entrega, AST, exportaciones, integridad, semántica, rechazo de citas ficticias/hashes obsoletos, protección ante reducción y BFS.
- **AST 22/22 archivos representados**, incluidos smoke y sus imports. Dos `__init__.py` vacíos; seis archivos de wiring/configuración sin símbolos declarados modelados, no extracción vacía (URLs config/core, WSGI, main React, setup test, Vite).
- **66 destinos AST originales sin definición:** 65 stdlib/dependencias externas + 1 CSS existente no admitido. Diagnóstico: 43 dangling + 23 referencias externas. No se presentan como defectos locales ni se inventan implementaciones.
- **40 nodos sintéticos/de referencia** añadidos; **104 colapsos de aristas** por par dirigido. El DiGraph no conserva todas las relaciones: auditar `extraction.json` para las 711 evidencias.
- **Unresolved:** solo README.md:42 → docs/graph.md, existente y excluido intencionalmente. Cero enlaces realmente rotos/identificadores sin definición registrados.

Consultas reales ejecutadas por `verify.py` mediante el mismo runner BFS, después de revisar vocabulario:

| Consulta | Nodos | Aristas |
| --- | ---: | ---: |
| matrícula asignación | 56 | 200 |
| hot reload | 26 | 76 |
| privacidad migración | 30 | 99 |
| Docker desbloqueado | 41 | 98 |
| Producción local aislada | 46 | 104 |
| CI preparada | 63 | 199 |
| Histórico E0 | 41 | 84 |
| Aceptación de uso docente | 60 | 158 |

## Entregables

`graph.json`, `graph.html`, `GRAPH_REPORT.md`, `manifest.json`, `host-semantic.snapshot.json`, `extraction.json`, `diagnostics.json`, `unresolved.json`, `verification.json`, `query-results.json`; especificación `build-semantic.py` y auditor `verify.py`. Las salidas se verifican contra hashes de las fuentes admitidas, no de archivos excluidos.

## Límites y pendientes

La evidencia E0 de Docker/UI fue leída y atribuida al coordinador/infraestructura, **no reejecutada por este agente**. Sí acredita dev y prod local aislada; **no Dokploy/TLS real, sesión autenticada, CI remota ni aceptación de uso docente**. Prueba CSRF/cookies con esquema HTTPS simulado no es TLS real. Respaldo/restauración completo y E1–E8 pendientes.

Compose/CI YAML, Nginx y Dockerfiles no son extensiones extraídas directamente: healthcheck dev y `absolute_redirect off` se reflejan por evidencia documental. No se leyeron secretos, datos de alumnado ni MVP.

Refresh final tras correcciones del propietario en `backend/README.md:63`, ADR `docs/decisions/0001-stack.md:3,23` y `docs/arquitectura.md:3,28`: fuentes releídas, hashes y snapshot renovados, build y verify ejecutados de nuevo, ocho consultas refrescadas. No cambiaron citas/conceptos semánticos; las tres referencias documentales adicionales producen tres colapsos más. **62/62 hashes PASS**, incluido hash del snapshot. No se repitieron smoke ni fixtures de integración ya PASS. No se modificaron fuentes del corpus. Tokens reales del anfitrión desconocidos, no coste cero.
