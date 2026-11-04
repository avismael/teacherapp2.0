# Instrucciones del proyecto

- Lee `docs/context/STATE.md` para el estado vigente del coordinador y `docs/INDEX.md` para las fuentes de producto y arquitectura. Si STATE aún no existe, no deduzcas avances.
- Trabaja desde las fichas `docs/tasks/`; respeta dependencias, responsables, alcance por archivo y criterios de aceptación.
- `../teacherApp` es el MVP de referencia: no modificar, migrar ni ejecutar escrituras sobre sus datos.
- Stack acordado: React + TypeScript + Vite + Tailwind + shadcn/ui; Django + DRF; PostgreSQL; uv; Docker Compose; Dokploy.
- Entrega incrementos utilizables; no inventes reglas académicas ni declares pruebas sin evidencia. Registra bloqueos y decisiones pendientes.
- El estado operativo vive en `docs/context/STATE.md`; `main` integra el código en `10352c2` e incluye E0–E6, matrícula ágil y formularios UI. E7 está integrada en `main` con `5dacfe0`; Convivencia escolar está verificada en `feat/convivencia` (253 backend/111 frontend). Retención formal, firma digital y aceptación de uso pendientes. No confundir validación local de producción ni acceso LAN de desarrollo con despliegue HTTPS en Dokploy.
- El usuario autorizó commits por incremento después de verificar funcionamiento; registrar alcance y bloqueos, sin push salvo instrucción expresa. Respetar la propiedad de archivos asignada; `docs/context/**` y `docs/graph.md` son del coordinador/agente de grafo.
- Verificaciones y comandos efectivos: `docs/desarrollo.md`. Compose dev requiere ambos archivos `compose.yaml` y `compose.dev.yaml`; producción usa `compose.prod.yaml`.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## Engram

- Persistent project memory is local in Engram under project `teacherapp-2`, pinned by `.engram/config.json`.
- At the start of related work, confirm the project and recover focused context with Engram before repeating prior decisions. Save only durable decisions, discoveries, fixes, configuration changes, user constraints, and session handoffs.
- Never store passwords, secrets, raw tool output, student records, or conversational transcripts in Engram.
- Use Engram for historical decisions and continuity. Use Graphify for code structure, dependencies, paths, callers, and change impact.
