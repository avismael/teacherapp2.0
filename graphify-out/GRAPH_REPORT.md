# Alcance y evidencia

AST + enlaces documentales EXTRACTED + semántica del anfitrión validada

Las referencias no prueban implementación, cumplimiento ni entrega. La coincidencia de una cita no valida su interpretación semántica.
Tokens del anfitrión: desconocidos; los ceros del reporte de librería son placeholders, no coste total cero.
El DiGraph colapsa relaciones con iguales extremos; extraction.json conserva todas las evidencias.
Manifest SHA-256: manifest.json. Identificadores ambiguos/no definidos: unresolved.json.

## Auditoría final tras corrección documental — 2026-10-30

62/62 hashes de fuentes y hash del snapshot PASS; ocho consultas refrescadas con etiquetas de estado verificadas. 40 documentos y 22 archivos de código; extracción 223 nodos/711 aristas (451 documentales, 162 AST, 98 semánticas). Semántica parcial: 22 conceptos, 85 relaciones EXTRACTED y 13 INFERRED. Grafo publicado: 263 nodos/607 aristas/13 comunidades. Las formulaciones secundarias de backend/README, ADR 0001 y arquitectura fueron corregidas por su propietario y releídas; no quedan como discrepancias pendientes.

E0 verificada técnicamente y lista para prueba docente; Docker desbloqueado. Cuatro resultados técnicos enlazados a aceptación E0:85–88. Evidencia Docker/UI atribuida al registro coordinador/infraestructura, no reejecutada aquí. Registro inicial Docker bloqueado conservado como histórico. No acredita aceptación docente, CI remota, sesión autenticada ni Dokploy/TLS real; E1–E8 siguen pendientes.

Diagnóstico conservado: 66 destinos AST originales sin definición (65 externos/stdlib y un CSS existente no admitido); 43 dangling y 23 referencias externas según librería. 40 nodos sintéticos añadidos, **104 colapsos** de aristas; extraction.json preserva las 711 evidencias. Sin extremos inexistentes publicados/endpoints faltantes/self-loops. Único unresolved: README.md:42 → docs/graph.md, existente y excluido intencionalmente. AST 22/22 archivos; dos vacíos y seis archivos de wiring/configuración sin símbolos modelados. Exportaciones verificadas, sin nueva prueba visual de navegador. Smoke/fixtures previamente PASS no repetidos en este refresh. YAML/Dockerfiles/Nginx no extraídos directamente; semántica no exhaustiva. Tokens reales desconocidos. Sin cambios de fuentes/STATE, sin commits.

Estas notas manuales requieren revalidación tras reconstruir; evidencia comprobable en verification.json, diagnostics.json y query-results.json.

# Graph Report - teacherApp2.00  (2026-10-30)

## Corpus Check
- Cobertura limitada a texto Markdown/TXT/RST y extensiones de código admitidas por el wrapper.

## Summary
- 263 nodes · 607 edges · 13 communities (10 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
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

## God Nodes (most connected - your core abstractions)
1. `E1` - 38 edges
2. `E0` - 34 edges
3. `E8` - 22 edges
4. `E2` - 19 edges
5. `E3` - 19 edges
6. `E5` - 18 edges
7. `E7` - 18 edges
8. `E4` - 16 edges
9. `E6` - 16 edges
10. `E0 verificada técnicamente y lista para prueba docente` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Smoke HTTP producción sin datos ni simulación TLS` --has_recorded_local_pass_against_final_image--> `Producción local aislada Gunicorn Nginx persistencia y recuperación`  [EXTRACTED]
  scripts/smoke-production.py → docs/acceptance/E0.md
- `Smoke HTTP producción sin datos ni simulación TLS` --integrated_without_remote_execution--> `CI preparada sin ejecución remota en GitHub`  [EXTRACTED]
  scripts/smoke-production.py → docs/acceptance/E0.md
- `RT03` --has_partial_e0_validation_scope--> `AC-E0-03`  [INFERRED]
  docs/requisitos.md → docs/acceptance/E0.md
- `R02` --references--> `E2`  [EXTRACTED]
  docs/requisitos.md → docs/roadmap.md
- `R04` --references--> `E4`  [EXTRACTED]
  docs/requisitos.md → docs/roadmap.md

## Import Cycles
- None detected.

## Communities (13 total, 3 thin omitted)

### Community 0 - "Comunidad 0"
Cohesion: 0.14
Nodes (31): AC-E3-01, AC-E3-02, AC-E3-03, AC-E5-01, AC-E5-02, AC-E5-03, AC-E7-01, AC-E7-02 (+23 more)

### Community 1 - "Comunidad 1"
Cohesion: 0.14
Nodes (25): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+17 more)

### Community 2 - "Comunidad 2"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "Comunidad 3"
Cohesion: 0.10
Nodes (5): PublicEndpointTests, ReadinessTests, health(), overview(), ready()

### Community 4 - "Comunidad 4"
Cohesion: 0.10
Nodes (26): AC-E1-01, AC-E1-02, AC-E1-03, Asignación docente materia sección año, Matrícula estudiante sección año, Privacidad y acceso a datos académicos, Roles y aislamiento por ámbito, Integridad transaccional sin duplicados (+18 more)

### Community 5 - "Comunidad 5"
Cohesion: 0.16
Nodes (12): App(), milestones, HealthPanel(), checkHealth(), HealthState, isHealth(), Badge(), badgeVariants (+4 more)

### Community 6 - "Comunidad 6"
Cohesion: 0.30
Nodes (10): AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, R08, E8, E8-01, E8-02 (+2 more)

### Community 8 - "Comunidad 8"
Cohesion: 0.29
Nodes (8): AC-E4-01, AC-E4-02, AC-E4-03, E4-01, E4-02, E4-03, E4-04, E4-05

### Community 9 - "Comunidad 9"
Cohesion: 0.33
Nodes (7): AC-E2-01, AC-E2-02, AC-E2-03, E2-01, E2-02, E2-03, E2-04

### Community 10 - "Comunidad 10"
Cohesion: 0.33
Nodes (7): AC-E6-01, AC-E6-02, AC-E6-03, E6-01, E6-02, E6-03, E6-04

## Knowledge Gaps
- **23 isolated node(s):** `RT05`, `RT07`, `E2-01`, `E2-02`, `E2-03` (+18 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 65 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `Comunidad 0` to `Comunidad 1`, `Comunidad 4`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **What connects `RT05`, `RT07`, `E2-01` to the rest of the system?**
  _23 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Comunidad 0` be split into smaller, more focused modules?**
  _Cohesion score 0.14059196617336153 - nodes in this community are weakly interconnected._
- **Should `Comunidad 1` be split into smaller, more focused modules?**
  _Cohesion score 0.14264264264264265 - nodes in this community are weakly interconnected._
- **Should `Comunidad 2` be split into smaller, more focused modules?**
  _Cohesion score 0.0766488413547237 - nodes in this community are weakly interconnected._
- **Should `Comunidad 3` be split into smaller, more focused modules?**
  _Cohesion score 0.0967741935483871 - nodes in this community are weakly interconnected._
- **Should `Comunidad 4` be split into smaller, more focused modules?**
  _Cohesion score 0.0989247311827957 - nodes in this community are weakly interconnected._
