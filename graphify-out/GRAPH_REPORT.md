# Alcance y evidencia

AST + enlaces documentales EXTRACTED + semántica del anfitrión validada

Las referencias no prueban implementación, cumplimiento ni entrega. La coincidencia de una cita no valida su interpretación semántica.
Tokens del anfitrión: desconocidos; los ceros del reporte de librería son placeholders, no coste total cero.
El DiGraph colapsa relaciones con iguales extremos; extraction.json conserva todas las evidencias.
Manifest SHA-256: manifest.json. Identificadores ambiguos/no definidos: unresolved.json.

## Auditoría de la publicación — 2026-10-30

- 61 fuentes congeladas: 40 documentos y 21 archivos de código; 61/61 hashes y hash del snapshot comprobados. STATE excluido.
- Semántica host parcial y curada: 17 conceptos, 65 relaciones (58 EXTRACTED, 7 INFERRED); snapshot versionable `host-semantic.snapshot.json` con manifiesto completo y citas verificadas. Los planes y criterios no son cumplimiento.
- Extracción original: 211 nodos/647 aristas; publicación: 247/558. La librería añade 36 referencias sintéticas y colapsa 89 aristas de pares repetidos. Todas las evidencias se conservan en `extraction.json`.
- Diagnóstico previo a construcción: 34 dangling y 23 referencias externas; revisados los 57 destinos sin definición original: 56 stdlib/terceros y un import CSS existente fuera del corpus admitido. No se fabricaron implementaciones para cerrarlos. JSON publicado sin extremos inexistentes, 0 endpoints faltantes y 0 self-loops.
- AST no vacío: 62 nodos, archivos representados 21/21, dos `__init__.py` vacíos reales y seis archivos de wiring/configuración sin símbolos declarados modelados por el extractor. Ver detalle en `verification.json` y `../docs/graph.md`.
- Unresolved documental único: `README.md:42` → `docs/graph.md`, existente y excluido intencionalmente; sin enlaces documentales realmente rotos.
- Hashes y tres consultas BFS validados; evidencia en `verification.json` y `query-results.json`.
- CI GitHub no ejecutada; Docker sigue bloqueado por permisos del daemon según aceptación E0. No se acreditan contenedores/PostgreSQL/persistencia ni despliegue. No se hizo prueba nueva de navegador del HTML. Tokens host desconocidos; ceros de librería son placeholders.

Esta sección es revisión posterior del reporte generado por las APIs Graphify; revalidar tras reconstruir.

# Graph Report - teacherApp2.00  (2026-10-30)

## Corpus Check
- Cobertura limitada a texto Markdown/TXT/RST y extensiones de código admitidas por el wrapper.

## Summary
- 247 nodes · 558 edges · 16 communities (12 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Comunidad 0
- Comunidad 1
- Comunidad 2
- Comunidad 3
- Comunidad 4
- Comunidad 5
- Comunidad 6
- Comunidad 7
- Comunidad 8
- Comunidad 9
- Comunidad 10
- Comunidad 11
- Comunidad 12
- Comunidad 13
- Comunidad 14

## God Nodes (most connected - your core abstractions)
1. `E1` - 37 edges
2. `E0` - 29 edges
3. `E8` - 22 edges
4. `E2` - 19 edges
5. `E3` - 19 edges
6. `E5` - 18 edges
7. `E7` - 18 edges
8. `E4` - 16 edges
9. `E6` - 16 edges
10. `Roles y aislamiento por ámbito` - 8 edges

## Surprising Connections (you probably didn't know these)
- `R00` --references--> `E0`  [EXTRACTED]
  docs/requisitos.md → docs/roadmap.md
- `R02` --references--> `E2`  [EXTRACTED]
  docs/requisitos.md → docs/roadmap.md
- `R04` --references--> `E4`  [EXTRACTED]
  docs/requisitos.md → docs/roadmap.md
- `R05` --references--> `E5`  [EXTRACTED]
  docs/requisitos.md → docs/roadmap.md
- `R06` --references--> `E6`  [EXTRACTED]
  docs/requisitos.md → docs/roadmap.md

## Import Cycles
- None detected.

## Communities (16 total, 4 thin omitted)

### Community 0 - "Comunidad 0"
Cohesion: 0.10
Nodes (5): PublicEndpointTests, ReadinessTests, health(), overview(), ready()

### Community 1 - "Comunidad 1"
Cohesion: 0.27
Nodes (11): Entregas utilizables con aceptación, E0, E1, E2, E3, E4, E5, E6 (+3 more)

### Community 2 - "Comunidad 2"
Cohesion: 0.11
Nodes (24): AC-E1-01, AC-E1-02, AC-E1-03, Asignación docente materia sección año, Matrícula estudiante sección año, Privacidad y acceso a datos académicos, Roles y aislamiento por ámbito, Integridad transaccional sin duplicados (+16 more)

### Community 3 - "Comunidad 3"
Cohesion: 0.16
Nodes (12): App(), milestones, HealthPanel(), checkHealth(), HealthState, isHealth(), Badge(), badgeVariants (+4 more)

### Community 5 - "Comunidad 5"
Cohesion: 0.15
Nodes (18): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, CI preparada sin ejecución en GitHub, Docker bloqueado por permisos del daemon, Verificación técnica local parcial E0, Infraestructura Compose dev prod y Dokploy (+10 more)

### Community 6 - "Comunidad 6"
Cohesion: 0.24
Nodes (12): AC-E3-01, AC-E3-02, AC-E3-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación, R03, E1-02, E3-01 (+4 more)

### Community 8 - "Comunidad 8"
Cohesion: 0.29
Nodes (8): AC-E4-01, AC-E4-02, AC-E4-03, E4-01, E4-02, E4-03, E4-04, E4-05

### Community 9 - "Comunidad 9"
Cohesion: 0.36
Nodes (8): AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, R08, E8-01, E8-02, E8-05

### Community 10 - "Comunidad 10"
Cohesion: 0.33
Nodes (7): AC-E2-01, AC-E2-02, AC-E2-03, E2-01, E2-02, E2-03, E2-04

### Community 11 - "Comunidad 11"
Cohesion: 0.33
Nodes (7): AC-E5-01, AC-E5-02, AC-E5-03, E5-01, E5-02, E5-03, E5-04

### Community 12 - "Comunidad 12"
Cohesion: 0.33
Nodes (7): AC-E6-01, AC-E6-02, AC-E6-03, E6-01, E6-02, E6-03, E6-04

### Community 13 - "Comunidad 13"
Cohesion: 0.33
Nodes (7): AC-E7-01, AC-E7-02, AC-E7-03, E7-01, E7-02, E7-03, E7-04

## Knowledge Gaps
- **24 isolated node(s):** `RT03`, `RT05`, `RT07`, `E2-01`, `E2-02` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 60 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `Comunidad 1` to `Comunidad 2`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `RT03`, `RT05`, `RT07` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Comunidad 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0967741935483871 - nodes in this community are weakly interconnected._
- **Why does `E0` connect `Comunidad 1` to `Comunidad 5`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Comunidad 2` be split into smaller, more focused modules?**
  _Cohesion score 0.10837438423645321 - nodes in this community are weakly interconnected._
- **Why does `E3` connect `Comunidad 1` to `Comunidad 6`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `Comunidad 4` be split into smaller, more focused modules?**
  _Cohesion score 0.11067193675889328 - nodes in this community are weakly interconnected._
