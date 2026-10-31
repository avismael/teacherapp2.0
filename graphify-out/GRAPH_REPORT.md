# Alcance y evidencia

AST + enlaces documentales EXTRACTED + semántica del anfitrión validada

Las referencias no prueban implementación, cumplimiento ni entrega. La coincidencia de una cita no valida su interpretación semántica.
Tokens del anfitrión: desconocidos; los ceros del reporte de librería son placeholders, no coste total cero.
El DiGraph colapsa relaciones con iguales extremos; extraction.json conserva todas las evidencias.
Manifest SHA-256: manifest.json. Identificadores ambiguos/no definidos: unresolved.json.

# Graph Report - teacherApp2.00  (2026-10-30)

## Corpus Check
- Cobertura limitada a texto Markdown/TXT/RST y extensiones de código admitidas por el wrapper.

## Summary
- 517 nodes · 1222 edges · 31 communities (20 shown, 11 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 71 edges (avg confidence: 0.92)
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
- Comunidad 15
- Comunidad 16
- Comunidad 17
- Comunidad 18
- Comunidad 19
- Comunidad 20
- Comunidad 21
- Comunidad 22
- Comunidad 23
- Comunidad 24

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `E0` - 33 edges
3. `E2` - 25 edges
4. `E8` - 23 edges
5. `E3` - 21 edges
6. `E5` - 18 edges
7. `E7` - 18 edges
8. `Button` - 17 edges
9. `E4` - 16 edges
10. `E6` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Semilla demo condicionada a DEBUG` --creates_synthetic_role_accounts--> `Permisos E1 por grupos y mínimo privilegio`  [EXTRACTED]
  backend/core/management/commands/seed_demo.py → docs/permisos.md
- `E1-03` --plans_work_on--> `Frontend gestiona sesión expirada y errores de acceso`  [EXTRACTED]
  docs/tasks/E1.md → frontend/src/lib/auth.tsx
- `Smoke HTTP producción sin datos ni simulación TLS` --has_recorded_local_pass_against_final_image--> `Producción local aislada Gunicorn Nginx persistencia y recuperación`  [EXTRACTED]
  scripts/smoke-production.py → docs/acceptance/E0.md
- `Integridad de matrícula y año derivado de sección` --implements_year_derivation_for--> `Matrícula estudiante sección año`  [INFERRED]
  backend/core/models.py → docs/modelo-datos.md
- `Integridad de matrícula y año derivado de sección` --implements_unique_active_enrollment_rule--> `Integridad transaccional sin duplicados`  [INFERRED]
  backend/core/models.py → docs/requisitos.md

## Import Cycles
- None detected.

## Communities (31 total, 11 thin omitted)

### Community 0 - "Comunidad 0"
Cohesion: 0.06
Nodes (73): Semilla demo condicionada a DEBUG, Aceptación de uso E1 no firmada, Smoke de producción local E1 sin login válido por cookies Secure, AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02 (+65 more)

### Community 1 - "Comunidad 1"
Cohesion: 0.06
Nodes (62): App(), AuthenticatedApp(), NoAccess(), ROLE_LABELS, Splash(), renderApp(), View, Workspace() (+54 more)

### Community 2 - "Comunidad 2"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "Comunidad 3"
Cohesion: 0.16
Nodes (25): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+17 more)

### Community 4 - "Comunidad 4"
Cohesion: 0.18
Nodes (28): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aislamiento docente de asignaciones y nómina, Verificación automatizada E1 con 19 pruebas backend y 12 frontend (+20 more)

### Community 5 - "Comunidad 5"
Cohesion: 0.15
Nodes (3): Migration, Section, Meta

### Community 6 - "Comunidad 6"
Cohesion: 0.12
Nodes (5): anonymous, assignment, roster, teacherSession, health

### Community 7 - "Comunidad 7"
Cohesion: 0.18
Nodes (9): AcademicYearViewSet, BaseResourceViewSet, SectionViewSet, StudentViewSet, SubjectViewSet, teacher_section_ids(), TeacherViewSet, StandardPagination (+1 more)

### Community 8 - "Comunidad 8"
Cohesion: 0.30
Nodes (10): serialize_user(), can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), can_read_coordination_data(), has_any_role(), is_teacher() (+2 more)

### Community 9 - "Comunidad 9"
Cohesion: 0.16
Nodes (7): AcademicYear, Meta, AcademicYearSerializer, Meta, clean_date_range(), SectionSerializer, Meta

### Community 10 - "Comunidad 10"
Cohesion: 0.23
Nodes (3): AdministrationTests, E1Base, TeacherScopeTests

### Community 11 - "Comunidad 11"
Cohesion: 0.23
Nodes (3): health(), overview(), ready()

### Community 13 - "Comunidad 13"
Cohesion: 0.24
Nodes (6): AssignmentViewSet, EnrollmentViewSet, Enrollment, Meta, EnrollmentSerializer, Meta

### Community 14 - "Comunidad 14"
Cohesion: 0.27
Nodes (5): CsrfView, LoginView, LogoutView, serialize_session(), SessionView

### Community 15 - "Comunidad 15"
Cohesion: 0.27
Nodes (6): AcademicYearAdmin, AssignmentAdmin, EnrollmentAdmin, SectionAdmin, StudentAdmin, SubjectAdmin

### Community 16 - "Comunidad 16"
Cohesion: 0.20
Nodes (5): Command, Subject, Meta, SubjectSerializer, Meta

### Community 17 - "Comunidad 17"
Cohesion: 0.20
Nodes (5): Assignment, Meta, AssignmentSerializer, Meta, validate_teacher_account()

### Community 18 - "Comunidad 18"
Cohesion: 0.33
Nodes (7): AC-E2-01, AC-E2-02, AC-E2-03, E2-01, E2-02, E2-03, E2-04

### Community 19 - "Comunidad 19"
Cohesion: 0.33
Nodes (4): Student, Meta, StudentSerializer, Meta

### Community 21 - "Comunidad 21"
Cohesion: 0.33
Nodes (4): AssignmentPermission, EnrollmentPermission, RolePermission, TeacherPermission

## Knowledge Gaps
- **54 isolated node(s):** `RT05`, `RT07`, `E2-01`, `E2-02`, `E2-03` (+49 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 144 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `Comunidad 0` to `Comunidad 3`, `Comunidad 4`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **What connects `RT05`, `RT07`, `E2-01` to the rest of the system?**
  _54 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Comunidad 0` be split into smaller, more focused modules?**
  _Cohesion score 0.055884995507637016 - nodes in this community are weakly interconnected._
- **Should `Comunidad 1` be split into smaller, more focused modules?**
  _Cohesion score 0.05533279871692061 - nodes in this community are weakly interconnected._
- **Should `Comunidad 2` be split into smaller, more focused modules?**
  _Cohesion score 0.0766488413547237 - nodes in this community are weakly interconnected._
- **Should `Comunidad 5` be split into smaller, more focused modules?**
  _Cohesion score 0.14619883040935672 - nodes in this community are weakly interconnected._
- **Should `Comunidad 6` be split into smaller, more focused modules?**
  _Cohesion score 0.12280701754385964 - nodes in this community are weakly interconnected._