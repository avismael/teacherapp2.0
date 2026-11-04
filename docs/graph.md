# Graphify y memoria persistente

## Estado

Graphify CLI oficial (`graphifyy` 0.9.99) está instalado con `uv tool` e integrado en OpenCode a nivel de proyecto:

- Skill oficial: `.opencode/skills/graphify/`.
- Recordatorio de consulta previa: `.opencode/plugins/graphify.js` y sección Graphify de `AGENTS.md`.
- Grafo persistente: `graphify-out/graph.json`, visualización HTML, reporte, auditoría y wiki.
- Engram 3.6.0 complementa el grafo con memoria curada entre sesiones bajo el proyecto `teacherapp-2`; no sustituye el análisis estructural.

Actualización estructural vigente: **2026-11-04**, tras implementar Convivencia escolar en `feat/convivencia`, mediante `graphify update .` (AST local, sin extracción semántica nueva): **2442 nodos, 6061 aristas y 120 comunidades**. El corpus detectado es de 196 archivos; 153 archivos de código fueron procesados, siete no produjeron símbolos y trece no tienen extensión compatible. Se actualizaron `graph.json`, `graph.html` y `GRAPH_REPORT.md`; el reporte indica `Built from commit: 6ccb40bf`. El CLI avisó que las etiquetas de comunidades necesitan actualización. Esto no acredita reextracción semántica de los documentos nuevos: para estado y evidencia usar `docs/context/STATE.md` y las fichas de aceptación.

Última reconstrucción semántica completa documentada: **2026-10-30**, después de E1. Resultado histórico verificado:

- 86 fuentes: 42 documentos y 44 archivos de código.
- 517 nodos, 1,222 aristas y 31 comunidades.
- 286 nodos AST y 674 relaciones AST.
- 41 conceptos semánticos curados y 180 relaciones: 155 `EXTRACTED`, 25 `INFERRED`.
- 86/86 hashes de fuentes y hash del snapshot semántico coincidentes.
- Wiki de 41 artículos en `graphify-out/wiki/`.
- Benchmark local: aproximadamente **19.6x menos tokens por consulta** frente a leer todo el corpus.

E0–E7, Convivencia escolar, CRUD, matrícula ágil y formularios UI cuentan con verificación técnica según el estado vigente; el grafo no convierte planes o referencias en evidencia de cumplimiento. La aceptación de uso del centro, el teléfono real, TLS/Dokploy y CI remota siguen pendientes. E8 sigue pendiente; Convivencia escolar está verificada en rama y pendiente de aceptación/retención.

## Uso habitual

Para preguntas de estructura, dependencias, rutas o impacto, consultar primero el grafo:

```sh
graphify query "sesión CSRF permisos docentes"
graphify explain "LoginView"
graphify path "LoginView" "TeachingSessionAuthentication" --undirected
graphify affected "Enrollment" --depth 2
graphify god-nodes --top 10
```

Para navegación amplia:

```sh
graphify export wiki
graphify benchmark graphify-out/graph.json
```

Después de modificar código:

```sh
graphify update .
```

`query`, `path`, `explain` y `affected` devuelven subgrafos acotados y deben preferirse a leer el reporte completo o buscar archivos uno a uno. `GRAPH_REPORT.md` se reserva para revisión arquitectónica amplia; `wiki/index.md` es el punto de entrada documental.

## Reconstrucción reproducible

El código se extrae localmente con tree-sitter. La semántica documental vigente fue curada por el agente anfitrión con citas literales, líneas y SHA-256, sin API externa:

```sh
python3 scripts/graphify.py prepare
python3 graphify-out/build-semantic.py
python3 scripts/graphify.py build --semantic graphify-out/host-semantic.snapshot.json
/home/avifernando/.local/share/uv/tools/graphifyy/bin/python graphify-out/verify.py
```

La adaptación conserva trazabilidad de requisitos, tareas y criterios que el CLI AST por sí solo no interpreta. `host-semantic.snapshot.json` es versionable; no se debe renovar a ciegas si cambian sus fuentes. `extraction.json` conserva relaciones repetidas que el `DiGraph` puede colapsar.

Instalación oficial reproducible:

```sh
uv tool install graphifyy
graphify install --platform opencode --project
```

La sesión de OpenCode debe reiniciarse tras instalar o actualizar la skill/plugin.

## Auditoría y límites

- `verification.json`: hashes, cobertura AST, consultas de estado y límites.
- `diagnostics.json`: 81 referencias AST colgantes normalizadas por la librería, 34 referencias externas y 142 relaciones colapsadas por extremos repetidos; el grafo publicado no tiene endpoints inexistentes.
- `unresolved.json`: una referencia intencional a este documento, excluido para evitar autorreferencia.
- Archivos Compose, Dockerfiles, Nginx y CI no tienen extracción AST directa en esta configuración; su evidencia procede de documentación de aceptación.
- No se leen `.env`, secretos, bases locales, datos reales ni `../teacherApp`.
- Los contadores de tokens de extracción semántica curada son desconocidos; no deben presentarse como coste cero.
