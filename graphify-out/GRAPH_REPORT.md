# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 104 files · ~40,540 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1020 nodes · 2231 edges · 48 communities (38 shown, 10 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 156 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `522ce72a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- serializers.py
- smoke-production.py
- tasks/E2.md
- environment
- AttendanceSessionViewSet
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- Grade
- auth.tsx
- admin-home.tsx
- teacher-home.tsx
- api.py
- App.tsx
- button.tsx
- GradebookView
- .login
- views.py
- serialize_session
- environment
- ReadinessTests
- admin.py
- permissions.py
- Recursos
- .login
- TeachingSessionAuthentication
- serializers.py
- apps.py
- E3
- with
- frontend
- compilerOptions
- package.json
- components.json
- docs/roadmap.md
- E1
- teacherapp-api
- docs/roadmap.md
- Cuentas demo (solo desarrollo)
- assignment_final
- E3Base

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `E0` - 33 edges
3. `E2` - 32 edges
4. `GradebookView()` - 26 edges
5. `Enrollment` - 25 edges
6. `E3` - 24 edges
7. `E8` - 23 edges
8. `Assignment` - 21 edges
9. `E3Base` - 21 edges
10. `AttendanceView()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Integridad de matrícula y año derivado de sección` --implements_unique_active_enrollment_rule--> `Integridad transaccional sin duplicados`  [INFERRED]
  backend/core/models.py → docs/requisitos.md
- `Semilla demo condicionada a DEBUG` --creates_synthetic_role_accounts--> `Permisos E1 por grupos y mínimo privilegio`  [EXTRACTED]
  backend/core/management/commands/seed_demo.py → docs/permisos.md
- `Migración E1 con restricción de matrícula activa anual` --materializes_assignment_constraint--> `Asignación única solo para docente activo con rol`  [EXTRACTED]
  backend/core/migrations/0001_initial.py → docs/api-e1.md
- `Integridad de matrícula y año derivado de sección` --implements_year_derivation_for--> `Matrícula estudiante sección año`  [INFERRED]
  backend/core/models.py → docs/modelo-datos.md

## Import Cycles
- None detected.

## Communities (48 total, 10 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.19
Nodes (27): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aislamiento docente de asignaciones y nómina, Verificación automatizada E1 con 19 pruebas backend y 12 frontend (+19 more)

### Community 1 - "serializers.py"
Cohesion: 0.07
Nodes (17): Command, Migration, Migration, Migration, AcademicYear, Meta, Assignment, Meta (+9 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.18
Nodes (28): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+20 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "AttendanceSessionViewSet"
Cohesion: 0.13
Nodes (10): attendance_conflict(), AttendanceSessionViewSet, normalized_attendance_entries(), validate_active_enrollments(), AttendanceSession, Meta, AttendanceSessionCorrectionSerializer, AttendanceSessionCreateSerializer (+2 more)

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.16
Nodes (25): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+17 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.11
Nodes (26): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), reloadSession() (+18 more)

### Community 9 - "Grade"
Cohesion: 0.20
Nodes (9): apply_grade_cells(), GradeViewSet, grading_conflict(), validate_grade_cells(), Grade, Meta, GradeBulkSerializer, GradeSerializer (+1 more)

### Community 10 - "auth.tsx"
Cohesion: 0.13
Nodes (17): anonymous, assignment, renderApp(), roster, teacherSession, api, ApiError, parseError() (+9 more)

### Community 11 - "admin-home.tsx"
Cohesion: 0.12
Nodes (18): AdminHome(), Data, describeError(), FieldDef, Identified, Option, handleSubmit(), ResourcePanelProps (+10 more)

### Community 12 - "teacher-home.tsx"
Cohesion: 0.13
Nodes (22): ATTENDANCE_OPTIONS, CellKey, dateBounds(), DraftStatus, GradeValue, initialDate(), RequestState, Selection (+14 more)

### Community 13 - "api.py"
Cohesion: 0.09
Nodes (23): AcademicYearViewSet, AssignmentViewSet, BaseResourceViewSet, EnrollmentViewSet, EvaluationViewSet, grading_write_scope_error(), PeriodViewSet, SectionViewSet (+15 more)

### Community 14 - "App.tsx"
Cohesion: 0.24
Nodes (9): App(), AuthenticatedApp(), NoAccess(), ROLE_LABELS, Splash(), View, Workspace(), useAuth() (+1 more)

### Community 15 - "button.tsx"
Cohesion: 0.18
Nodes (16): class-variance-authority@^0.7.1, ResourcePanel(), HealthPanel(), checkHealth(), HealthState, isHealth(), LoginPage(), Badge() (+8 more)

### Community 16 - "GradebookView"
Cohesion: 0.16
Nodes (22): buildDraft(), describeError(), evaluationsPath(), formatGrade(), gradeBaseline(), GradebookView(), confirmDiscard(), createEvaluation() (+14 more)

### Community 17 - ".login"
Cohesion: 0.17
Nodes (3): AdministrationTests, SessionTests, TeacherScopeTests

### Community 18 - "views.py"
Cohesion: 0.33
Nodes (3): health(), overview(), ready()

### Community 19 - "serialize_session"
Cohesion: 0.12
Nodes (9): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView, clean_date_range(), PeriodSerializer (+1 more)

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.24
Nodes (10): AcademicYearAdmin, AssignmentAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin, SectionAdmin (+2 more)

### Community 23 - "permissions.py"
Cohesion: 0.20
Nodes (12): AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), GradingPermission, has_any_role() (+4 more)

### Community 24 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "serializers.py"
Cohesion: 0.07
Nodes (18): AttendanceAudit, Meta, AttendanceEntry, Meta, AcademicYearSerializer, Meta, AssignmentSerializer, Meta (+10 more)

### Community 30 - "E3"
Cohesion: 0.27
Nodes (11): AC-E3-01, AC-E3-02, AC-E3-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación, R03, E3-01, E3-02 (+3 more)

### Community 35 - "with"
Cohesion: 0.07
Nodes (32): env, runs-on, services, steps, DATABASE_URL, DEBUG, POSTGRES_DB, POSTGRES_PASSWORD (+24 more)

### Community 36 - "frontend"
Cohesion: 0.07
Nodes (28): build, command, condition, environment, volumes, target, backend, ALLOWED_HOSTS (+20 more)

### Community 37 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, baseUrl, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+10 more)

### Community 38 - "package.json"
Cohesion: 0.05
Nodes (49): dependencies, clsx@^2.1.1, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0, react-dom@^19.1.0, tailwind-merge@^3.3.0, devDependencies (+41 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 44 - "docs/roadmap.md"
Cohesion: 0.12
Nodes (26): AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02 (+18 more)

### Community 46 - "E1"
Cohesion: 0.28
Nodes (6): Aceptación de uso E1 no firmada, Smoke de producción local E1 sin login válido por cookies Secure, Entregas utilizables con aceptación, E1, E8, E1-04

### Community 48 - "docs/roadmap.md"
Cohesion: 0.14
Nodes (21): Semilla demo condicionada a DEBUG, AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes (+13 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.40
Nodes (5): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "assignment_final"
Cohesion: 0.11
Nodes (7): assignment_final(), period_total(), quantize_places(), validate_grade_value(), validate_weight(), GradeCellSerializer, GradingCalculationTests

### Community 52 - "E3Base"
Cohesion: 0.09
Nodes (10): Evaluation, Meta, GradingRule, Meta, Period, Meta, EvaluationSerializer, Meta (+2 more)

## Knowledge Gaps
- **197 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+192 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 313 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `E1` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `acceptance/E0.md`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _197 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07130333138515488 - nodes in this community are weakly interconnected._
- **Why does `E3` connect `docs/roadmap.md` to `E1`, `tasks/E2.md`, `E3`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `AttendanceSessionViewSet` be split into smaller, more focused modules?**
  _Cohesion score 0.1341991341991342 - nodes in this community are weakly interconnected._