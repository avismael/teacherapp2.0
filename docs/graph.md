# Integración local Graphify

## Estado y activación

Skill: `.opencode/skills/graphify/SKILL.md`. Comando: `.opencode/commands/graphify.md`.
Cerrar y reiniciar OpenCode desde este proyecto para descubrir `/graphify` en futuras sesiones.
La instalación es local al proyecto. El script importa la librería de graphifyy; no ejecuta el entrypoint que puede hacer auto-update ni el instalador que puede modificar AGENTS.md.

Grafo actualizado tras la verificación técnica E0 el **2026-10-30**: **263 nodos, 607 aristas, 13 comunidades**, sobre **62 fuentes (40 documentos y 22 archivos de código)**, con graphifyy **0.9.82**. Sustituye la publicación anterior de 61 fuentes/247 nodos/558 aristas. Incluye AST real, estructura documental y semántica parcial curada por el anfitrión. E0 está verificada técnicamente y lista para prueba docente; Docker desbloqueado. No acredita aceptación docente, CI remota ni Dokploy/TLS real. El snapshot versionable es `graphify-out/host-semantic.snapshot.json`. No se modifica STATE del coordinador. `prepare` por sí solo sigue siendo un inventario, no una generación del grafo.

## Comandos reales

Desde `/home/avifernando/Projects/teacherApp2.00`:

```bash
python3 scripts/graphify.py --help
python3 scripts/graphify.py info
python3 scripts/graphify.py prepare
# Una vez listas las fuentes: grafo estructural/documental determinista.
python3 scripts/graphify.py build
# Con extracción semántica hecha por el agente anfitrión:
python3 scripts/graphify.py build --semantic graphify-out/host-semantic.snapshot.json
python3 scripts/graphify.py vocabulary
python3 scripts/graphify.py query "matrícula asignación"
# Verificar hashes, evidencia, exportaciones, endpoints y ocho consultas; guardar auditoría.
/home/avifernando/.local/share/uv/tools/graphifyy/bin/python graphify-out/verify.py
```

El runner busca primero una librería importable y después el Python existente de `~/.local/share/uv/tools/graphifyy/bin/python`. Para otra instalación: `GRAPHIFY_PYTHON=/ruta/al/python python3 scripts/graphify.py info`. No instala ni actualiza dependencias. Las APIs se verificaron con la versión que muestra `info`; una actualización del paquete requiere repetir la comprobación funcional.

`build` reconstruye el corpus completo, incluyendo documentos cambiados y eliminados. Si disminuye el número de nodos publicados, exige revisar el cambio y ejecutar `build --force` (también admite `--semantic`). No se promete actualización semántica documental mediante `graphify update`; este flujo no utiliza su manifiesto incremental ni su CLI.

## Fuentes, exclusiones y límites

Se admiten documentos `.md`, `.txt`, `.rst` y código `.py`, `.js`, `.jsx`, `.ts`, `.tsx`, `.go`, `.rs`, `.java`, `.c`, `.cpp`, `.h`, `.hpp`, `.cs`, `.rb`, `.php`, `.swift`, `.kt`, `.scala`, `.lua`. No se procesa PDF, Office, imagen ni audio automáticamente. El descubrimiento no sigue symlinks.

`.graphifyignore` añade globs relativos al proyecto (fnmatch, sin negaciones ni semántica gitignore completa). Las exclusiones obligatorias del script cubren `.git`, `.opencode`, `graphify-out`, entornos, dependencias, uploads, generados, cachés, secretos, `.env*`, bases de datos, claves/credenciales y archivos STATE, también en carpetas anidadas. Se excluyen esta guía y los scripts Graphify para evitar autorreferencia. Solo archivos de extensiones admitidas entran al corpus; no se escanean binarios. Un secreto incrustado en un documento admitido debe excluirse explícitamente antes de generar.

El extractor documental reconoce las convenciones observadas en `docs/INDEX.md`: `R00`/`RT01` en requisitos, `E0` en la primera celda de tablas del roadmap, `E0-01` en tareas y `AC-E0-01` en aceptación. Requisitos/tareas/criterios se definen al inicio de un encabezado, primera celda de tabla o elemento de lista, dentro de su ubicación canónica. Además admite identificadores genéricos al inicio de encabezados (`REQ-01`, `RF-01`, `RNF-01`, `TASK-01`, `TAREA-01`, `DEL-01`, `ENTREGA-01`, `HU-01`, `US-01`, `ADR-01`). Crea referencias a identificadores con definición única. También procesa enlaces Markdown locales a documentos del corpus; ignora URL externas y anchors sin ruta. Enlaces a anchors de otro documento apuntan al archivo, no a una sección verificada. No es un parser Markdown completo: no resuelve enlaces wiki ni distingue bloques de código. `contains`/`references` son hechos textuales EXTRACTED con confianza 1.0; **no significan que una tarea implemente un requisito o que una entrega esté completada**. Identificadores sin definición o ambiguos, y enlaces ausentes/excluidos/no documentales, quedan en `unresolved.json`. No se inventan nodos de requisito/tarea/entrega si las fuentes no los contienen.

El código se extrae mediante `graphify.extract.extract`, con raíz explícita. La librería puede producir relaciones INFERRED por resolución AST; se conserva su confianza original. Los nodos sintéticos/externos sin fuente del corpus pueden no tener hash propio.

## JSON semántico del agente anfitrión

No se requieren API keys ni llamadas a otro proveedor. El agente leyó las fuentes y añadió mediante apply_patch la especificación curada `graphify-out/build-semantic.py`, que materializó `graphify-out/host-semantic.snapshot.json` con el manifiesto real completo y las citas literales. El nombre `host-semantic.json` está ignorado por el repositorio; se utiliza el snapshot versionable sin cambiar el ignore global. Es una adaptación del esquema oficial `skills/opencode/references/extraction-spec.md` con evidencia obligatoria:

```json
{
  "source_manifest": {"docs/requisitos.md": "SHA256_REAL_DE_TODAS_LAS_FUENTES_DEL_CORPUS"},
  "nodes": [{
    "id": "docs_requisitos_trazabilidad",
    "label": "Trazabilidad",
    "file_type": "concept",
    "source_file": "docs/requisitos.md",
    "source_sha256": "SHA256_REAL",
    "source_line": 12,
    "evidence": "Cita literal presente en la línea 12"
  }],
  "edges": [],
  "hyperedges": []
}
```

El ejemplo es ilustrativo, no debe ejecutarse con hashes ficticios. `source_manifest` debe contener **todos** los pares ruta→SHA-256 de `pending-manifest.json.files` actual, sin el campo `kind`. Cada nodo y arista lleva fuente relativa admitida, hash, línea 1-indexada y cita literal no vacía dentro de esa línea. `source_location` se deriva de ruta y línea.

Las aristas incluyen `source`, `target`, `relation`, `confidence`, `confidence_score` y la evidencia anterior. Pueden referenciar IDs del extractor determinista/AST o de nodos semánticos nuevos; los nodos semánticos nuevos no pueden duplicar IDs existentes. Obtener IDs deterministas con `build` y leer `extraction.json`, o calcularlos con `node_id` del script. `file_type` semántico admite `document`, `concept`, `rationale`; IDs lowercase `[a-z0-9_]+`, deterministas a partir de ruta completa y entidad. No se admiten hyperedges en esta adaptación.

- EXTRACTED: relación explícita y confianza 1.0.
- INFERRED: interpretación justificada, confianza 0.95/0.85/0.75/0.65/0.55 según fuerza de evidencia.
- AMBIGUOUS: incertidumbre marcada, confianza 0.1–0.3.

La validación prueba origen, integridad y existencia de citas, no la corrección de la interpretación: el agente debe comprobar que la cita respalda la relación requisito/tarea/entrega afirmada. No deducir cumplimiento a partir de un plan. Si cambia cualquier fuente se rechaza el JSON hasta renovarlo. El script no transforma enlaces deterministas en una supuesta semántica completa.

## Salidas y auditoría

`build` utiliza APIs reales `build_from_json`, `cluster`, `score_all`, `god_nodes`, `surprising_connections`, `suggest_questions`, `report.generate`, `export.to_json`, `exporters.html.to_html` y `diagnostics.diagnose_extraction`. Publica:

| Archivo en `graphify-out/` | Contenido |
| --- | --- |
| `graph.json` | Grafo dirigido exportado por Graphify, legible con NetworkX |
| `graph.html` | Visualización Graphify (puede requerir recursos CDN/red del visualizador oficial) |
| `GRAPH_REPORT.md` | Alcance explícito, comunidades, cohesión, análisis y límites |
| `manifest.json` | Versión de graphifyy, modo, SHA-256 de cada fuente y del JSON semántico |
| `extraction.json` | Todas las relaciones y evidencias antes de colapsos del DiGraph |
| `diagnostics.json` | Endpoints, colapsos y otros diagnósticos de librería |
| `unresolved.json` | Identificadores no definidos o de definición ambigua |
| `host-semantic.snapshot.json` | 22 conceptos y 98 relaciones curadas, citas y manifiesto completo |
| `verification.json` | Verificación actual de hashes, endpoints, cobertura y consultas |
| `query-results.json` | Contextos recuperados de ocho consultas verificadas |

No se publican salidas si el corpus está vacío o si fallan exportaciones. Se preparan archivos en staging dentro de `graphify-out`; la sustitución final es por archivo, no una transacción multiarchivo. Un fallo durante la publicación requiere reconstruir. La caché AST puede cambiar durante una generación fallida. Si las fuentes cambian durante el análisis, se rechaza la publicación. El manifiesto permite detectar obsolescencia posteriormente; los hashes no incluyen archivos excluidos.

Un DiGraph conserva una arista por par dirigido: relaciones múltiples pueden colapsar en visualización/análisis. Revisar `diagnostics.json` y usar `extraction.json` para auditoría completa. Comunidades tienen etiquetas mecánicas, no etiquetas semánticas curadas. Por encima de 5.000 nodos el HTML avisa y usa agregación de comunidades de Graphify; si esa vista no es útil y no se genera HTML, el runner falla antes de publicar.

El reporte oficial recibe contadores de tokens cero como placeholders. La cabecera aclara que el consumo real del anfitrión es **desconocido**, no cero. No se atribuyen métricas de uso inventadas al agente.

Para consultar, usar vocabulario real y BFS de hasta dos saltos (contexto acotado); no es búsqueda semántica LLM ni respuesta automática. Consultar no refresca hashes: antes de citar, comparar `manifest.json.files` con `prepare` y revisar el archivo/línea. Las respuestas se sustentan en fuentes, no solo en centralidad o conexiones sorprendentes.

## Fuentes oficiales consultadas

En la instalación local de graphifyy: `graphify/skill-opencode.md`, `graphify/skills/opencode/references/extraction-spec.md`, `update.md`, `query.md`, y firmas/código de los módulos indicados arriba. `python3 scripts/graphify.py info` devuelve versión, Python y ubicación del paquete para futuras sesiones.

## Verificación de la integración

```bash
/home/avifernando/.local/share/uv/tools/graphifyy/bin/python scripts/graphify-check.py
```

La comprobación usa únicamente fixtures sintéticos temporales en `/tmp/opencode`, no genera el grafo final del proyecto. Verifica exclusiones/symlinks, enlaces requisito→entrega y tarea→requisito, AST, exportaciones reales, conservación de hashes, entrada semántica, rechazo de citas ficticias/hashes obsoletos, protección ante reducción y consulta BFS. Entorno verificado: graphifyy 0.9.82, Python de la instalación uv local.

## Resultado actualizado y revisión — 2026-10-30

Se ejecutaron `prepare`, `info`, materialización del snapshot con `graphify-out/build-semantic.py`, `build --semantic graphify-out/host-semantic.snapshot.json`, `vocabulary`, `graphify-out/verify.py` y `scripts/graphify-check.py`, usando la instalación uv indicada. No hizo falta `--force`: no hubo reducción del grafo. Ningún entrypoint CLI con auto-update ni proveedor externo fue invocado. No se modificaron fuentes del corpus ni STATE; sin commits.

La extracción previa a normalización tiene **223 nodos y 711 aristas**: 40 nodos de archivo documental, 92 identificadores explícitos, 69 nodos AST y 22 conceptos semánticos. Relaciones: 451 documentales, 162 AST y 98 semánticas (**85 EXTRACTED, 13 INFERRED**). El nuevo archivo de código es `scripts/smoke-production.py`. La semántica sigue siendo parcial: stack, contexto docente, roles, matrícula, asignaciones, notas/reglas pendientes, integridad, entregas, infraestructura, hot reload, privacidad, migración y evidencia/límites E0.

### Trazabilidad y estado temporal

- `docs/acceptance/E0.md:85–88` respalda cuatro relaciones `has_recorded_technical_result` para AC-E0-01…04. Son resultados técnicos **atribuidos al registro coordinador/infraestructura**, no ejecuciones nuevas de este agente.
- `docs/tasks/E0.md:26–28` respalda los avances registrados de E0-01…05. Los enlaces tarea→criterio (`work_supports_criterion`) y requisito→criterio (`has_partial_e0_validation_scope`, R00/RT03/RT06) son **INFERRED**, no cumplimiento total del requisito transversal.
- E0→estado técnico/lista para docente y aceptación docente pendiente: `docs/acceptance/E0.md:3,85`. Recargas/persistencia PostgreSQL, Nginx/Gunicorn, redirects relativos, DB caída/recuperada y DNS con IP distinta: líneas 61–78. Smoke PASS contra imagen final e integración CI: línea 78.
- La evidencia inicial SQLite y el bloqueo Docker de las líneas 32–53 se conservan como **históricos**. El concepto histórico enlaza explícitamente al bloqueo resuelto; no existe ya la relación vigente `blocks_runtime_validation_of`. `docs/context/CHANGELOG.md:7–17` también es historia, superada por su sección del día en líneas 19–27.
- `plans_work_on`, `requires_validation_of`, `plans_capability`, `contains` y `references` **no acreditan cumplimiento**. E1–E8 continúan pendientes.

### Integridad y cobertura real

- **62/62 hashes coinciden** entre fuentes actuales, manifiesto publicado, inventario y `source_manifest` del snapshot. Coincide también SHA-256 del snapshot. STATE está excluido; CHANGELOG sí está incluido.
- **Un único unresolved documental**: `README.md:42` → `docs/graph.md`, existente y excluido intencionalmente. Cero enlaces realmente rotos e identificadores sin definición registrados.
- AST presente en **22/22 archivos**, 69 nodos. Dos `__init__.py` están vacíos. Seis archivos no vacíos sin símbolos declarados modelados: URLs de config/core, WSGI, bootstrap React, setup de test y `frontend/vite.config.ts`; nodos de archivo/imports sí representados. El auditor distingue además archivos sin declaraciones `_callable`, que no es la misma métrica. No se atribuye cobertura semántica completa al código.
- **66 aristas AST originales con destinos sin definición**: 65 stdlib/dependencias externas y un CSS existente fuera de extensiones admitidas (`frontend/src/main.tsx:4`). Diagnóstico de librería: **43 dangling y 23 referencias externas**, no 43 defectos locales descubiertos.
- La librería añade **40 nodos sintéticos/de referencia**. Cero extremos inexistentes en el grafo publicado, cero endpoints faltantes/self-loops; eso no resuelve dependencias externas a código local.
- **104 colapsos de aristas** por pares dirigidos repetidos, incluidas variantes de relación. `extraction.json` preserva las 711 evidencias; DiGraph visualiza 607. Los diagnósticos previos a materialización no son una resta directa del total publicado.
- Exportaciones JSON/HTML/reporte no vacías y HTML comprobado como documento. No se abrió de nuevo el visualizador en navegador. Fixture de integración sintético **PASS** (exclusiones/symlinks, trazabilidad, AST, exportaciones, hashes/citas, rechazo de obsolescencia, protección ante reducción y BFS).

Consultas BFS reales, persistidas con fuentes y confianza en `query-results.json`:

| Consulta | Nodos | Aristas |
| --- | ---: | ---: |
| `matrícula asignación` | 56 | 200 |
| `hot reload` | 26 | 76 |
| `privacidad migración` | 30 | 99 |
| `Docker desbloqueado` | 41 | 98 |
| `Producción local aislada` | 46 | 104 |
| `CI preparada` | 63 | 199 |
| `Histórico E0` | 41 | 84 |
| `Aceptación de uso docente` | 60 | 158 |

### Límites y pendientes

No se repitieron checks Docker/UI de E0: se leyó la evidencia detallada vigente. Esta sí acredita contenedores dev/prod local aislada, PostgreSQL y persistencia; **no acredita TLS ni Dokploy real, sesión autenticada, ejecución CI remota ni aceptación docente**. HTTPS para cookies/CSRF fue simulado; no equivale a TLS servido. Respaldo/restauración completo y capacidades académicas E1–E8 pendientes.

Compose/CI YAML, Dockerfiles y configuración Nginx no son extensiones extraídas directamente: el healthcheck dev y `absolute_redirect off` se reflejan mediante la evidencia documental, no un análisis AST de esos archivos. No se leyeron secretos, datos del alumnado ni MVP. Las formulaciones secundarias de `backend/README.md:63`, ADR `docs/decisions/0001-stack.md:3,23` y arquitectura `docs/arquitectura.md:3,28` fueron corregidas por su propietario y releídas para esta publicación final. Se renovaron manifiesto, snapshot, exportaciones y ocho consultas: **62/62 hashes PASS**, sin cambios de conceptos/citas semánticas necesarios ni repetición de smoke/fixtures ya aprobados. La nueva redacción añade tres referencias documentales y tres colapsos, sin cambiar nodos/aristas publicados. Para evidencia técnica detallada consultar aceptación E0.

Para reproducir con el corpus congelado basta `prepare`, `build --semantic graphify-out/host-semantic.snapshot.json` y `graphify-out/verify.py`; el snapshot contiene la extracción host y hashes. `build-semantic.py` materializa la especificación curada; **no renovar semántica a ciegas tras cambiar fuentes**: releer y revisar citas, líneas y relaciones primero. Las notas manuales de auditoría del reporte requieren revalidación tras reconstruir.
