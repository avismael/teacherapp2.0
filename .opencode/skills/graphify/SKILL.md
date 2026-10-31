---
name: graphify
description: Genera y consulta graphify-out, el grafo persistente de documentos, requisitos, tareas y entregas del proyecto. Usar con /graphify o preguntas de trazabilidad documental.
---

# Graphify local (adaptación de la skill oficial)

Lee `docs/graph.md`. Implementación verificada contra graphifyy instalado; no requiere API nueva, configuración global ni cambios en AGENTS.md. El agente anfitrión realiza la semántica en esta sesión; no despaches agentes salvo autorización expresa.

1. `python3 scripts/graphify.py prepare` descubre fuentes admitidas y escribe `graphify-out/pending-manifest.json`, sin generar el grafo. No leas secretos ni rutas excluidas. Espera si el coordinador aún está produciendo documentación.
2. Lee los documentos enumerados. Para semántica, crea con apply_patch `graphify-out/host-semantic.json` con el esquema de `docs/graph.md`. Cada nodo y arista debe incluir fuente, SHA-256, línea y cita literal verificable. Clasifica EXTRACTED solo cuando la relación sea explícita; usa INFERRED/AMBIGUOUS con su confianza cuando corresponda. Identifica requisitos, tareas y entregas que existan realmente; no supongas que una entrega está implementada por aparecer en un plan.
3. `python3 scripts/graphify.py build --semantic graphify-out/host-semantic.json` mezcla AST de Graphify, estructura documental determinista y semántica del anfitrión. Sin semántica, `python3 scripts/graphify.py build`: informa claramente que es un grafo documental de enlaces/identificadores EXTRACTED, no un grafo semántico completo.
4. Comprueba `graph.json`, `graph.html`, `GRAPH_REPORT.md`, `manifest.json`, `extraction.json` y `diagnostics.json`. Explica advertencias, cobertura y colapsos; nunca ocultes chunks o archivos omitidos. Tokens del anfitrión desconocidos no equivalen a coste cero.
5. Para preguntas con grafo existente, no reconstruyas: `python3 scripts/graphify.py vocabulary`, elige términos realmente presentes y ejecuta `python3 scripts/graphify.py query "términos"`. Es BFS contextual, no respuesta LLM. Lee fuentes citadas y verifica hashes antes de afirmar hechos; aclara si están desactualizados. Las rutas se pueden inspeccionar desde graph.json mediante NetworkX. No llames `graphify update` suponiendo que extrae semántica documental.

`--help` solo muestra ayuda. `build --force` permite reducción intencional del grafo después de revisar eliminaciones. No uses flags del CLI oficial que este wrapper no implementa.

Fuentes oficiales consultadas: `graphify/skill-opencode.md`, `graphify/skills/opencode/references/{extraction-spec,update,query}.md` dentro de la instalación de graphifyy. El script `info` muestra la ubicación y versión vigentes. La adaptación sustituye instalación/auto-update/delegación por librería local y semántica anfitrión con evidencia.

Después de instalar esta skill/comando, cerrar y reiniciar OpenCode desde la raíz del proyecto para descubrir `/graphify` en una sesión nueva.
