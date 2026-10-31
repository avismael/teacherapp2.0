# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 124 files · ~73,143 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1617 nodes · 3734 edges · 72 communities (57 shown, 15 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 287 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1d0c00af`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- models.py
- smoke-production.py
- tasks/E2.md
- environment
- RubricSerializer
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- GradeViewSet
- App.tsx
- teacher-home.tsx
- E5Base
- E5Base
- kanban.py
- Button
- GradebookView
- .login
- TeacherSerializer
- serialize_session
- environment
- ReadinessTests
- admin.py
- permissions.py
- .login
- .login
- TeachingSessionAuthentication
- admin-home.tsx
- apps.py
- content-planner.tsx
- serializers.py
- with
- frontend
- compilerOptions
- package.json
- components.json
- TeacherHome
- RubricPanel
- api.py
- PeriodClosurePanel
- tasks/E3.md
- ensure_period_open
- docs/INDEX.md
- teacherapp-api
- docs/roadmap.md
- Cuentas demo (solo desarrollo)
- AssignmentViewSet
- PeriodSerializer
- E3Base
- RubricEvaluationViewSet
- Cierre (por período de una materia)
- docs/roadmap.md
- django_conf
- content-planner.test.tsx
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- validate_grade_value
- KanbanTests
- ResizeObserverStub
- api.ts
- rubric_score
- curriculum.py
- Assignment
- AttendanceView
- lucide-react
- EvaluationSerializer
- CsvPanel

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `ContentTrackingTests` - 39 edges
3. `GradebookView()` - 37 edges
4. `Enrollment` - 35 edges
5. `E0` - 33 edges
6. `Button` - 32 edges
7. `E2` - 32 edges
8. `Assignment` - 31 edges
9. `E5Base` - 28 edges
10. `Grade` - 26 edges

## Surprising Connections (you probably didn't know these)
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Cierre (por período de una materia)` --references--> `ClosureAudit`  [INFERRED]
  docs/api-e5.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Semilla demo condicionada a DEBUG` --creates_synthetic_role_accounts--> `Permisos E1 por grupos y mínimo privilegio`  [EXTRACTED]
  backend/core/management/commands/seed_demo.py → docs/permisos.md

## Import Cycles
- None detected.

## Communities (72 total, 15 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.16
Nodes (32): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada, Aislamiento docente de asignaciones y nómina (+24 more)

### Community 1 - "models.py"
Cohesion: 0.12
Nodes (9): Command, AcademicYear, Meta, Section, Meta, Student, Meta, Subject (+1 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.25
Nodes (22): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+14 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "RubricSerializer"
Cohesion: 0.27
Nodes (3): RubricViewSet, RubricSerializer, Meta

### Community 7 - "acceptance/E0.md"
Cohesion: 0.15
Nodes (25): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+17 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.16
Nodes (14): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), page(), period (+6 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.36
Nodes (4): apply_grade_cells(), GradeViewSet, grading_conflict(), GradeBulkSerializer

### Community 10 - "App.tsx"
Cohesion: 0.12
Nodes (22): App(), AuthenticatedApp(), ROLE_LABELS, Splash(), anonymous, assignment, renderApp(), roster (+14 more)

### Community 11 - "teacher-home.tsx"
Cohesion: 0.06
Nodes (46): ATTENDANCE_OPTIONS, buildDraft(), CellKey, DraftStatus, gradeBaseline(), GradePreviewRow, GradeValue, PENDING_LABELS (+38 more)

### Community 12 - "E5Base"
Cohesion: 0.07
Nodes (5): ClosedWriteBlockTests, ClosureTests, ReopenTests, ReportTests, SectionReportTests

### Community 13 - "E5Base"
Cohesion: 0.18
Nodes (6): ClosureAudit, Meta, ClosureAuditSerializer, Meta, ClosureAuditTests, E5Base

### Community 14 - "kanban.py"
Cohesion: 0.13
Nodes (11): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta, ContentPlan, Meta, KanbanBoard (+3 more)

### Community 15 - "Button"
Cohesion: 0.22
Nodes (11): class-variance-authority@^0.7.1, HealthPanel(), checkHealth(), HealthState, isHealth(), Badge(), badgeVariants, ButtonProps (+3 more)

### Community 16 - "GradebookView"
Cohesion: 0.17
Nodes (19): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+11 more)

### Community 17 - ".login"
Cohesion: 0.15
Nodes (4): AdministrationTests, E1Base, SessionTests, TeacherScopeTests

### Community 19 - "serialize_session"
Cohesion: 0.24
Nodes (6): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.12
Nodes (22): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+14 more)

### Community 23 - "permissions.py"
Cohesion: 0.11
Nodes (23): attendance_conflict(), EnrollmentViewSet, normalized_attendance_entries(), StudentViewSet, teacher_section_ids(), validate_active_enrollments(), validate_attendance_context(), KanbanPermission (+15 more)

### Community 24 - ".login"
Cohesion: 0.07
Nodes (9): Rubric, Meta, CSVTests, E4Base, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests (+1 more)

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "admin-home.tsx"
Cohesion: 0.10
Nodes (25): NoAccess(), Workspace(), canLeave(), handleLogout(), navigate(), AdminHome(), Data, describeError() (+17 more)

### Community 29 - "content-planner.tsx"
Cohesion: 0.09
Nodes (35): allAssignments(), ContentPlanner(), create(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+27 more)

### Community 30 - "serializers.py"
Cohesion: 0.06
Nodes (23): period_closure_status(), AttendanceAudit, Meta, AttendanceEntry, Meta, Grade, Meta, Recovery (+15 more)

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
Cohesion: 0.06
Nodes (39): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, @types/node@^22.15.0 (+31 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "TeacherHome"
Cohesion: 0.17
Nodes (16): applyRecovery(), exportFile(), describeError(), ErrorPanel(), createPeriod(), LoadingPanel(), periodSubtotal(), recoveriesPath() (+8 more)

### Community 41 - "RubricPanel"
Cohesion: 0.13
Nodes (18): buildSelections(), computeRubricScore(), criteriaToDraft(), describeActionError(), draftKey(), draftToPayload(), formatGrade(), confirmReopen() (+10 more)

### Community 42 - "api.py"
Cohesion: 0.08
Nodes (15): AcademicYearViewSet, BaseResourceViewSet, closure_incomplete_response(), SectionViewSet, SubjectViewSet, TeacherViewSet, validate_recovery_enrollment(), PeriodClosed (+7 more)

### Community 43 - "PeriodClosurePanel"
Cohesion: 0.17
Nodes (9): ClosePeriodDialog(), closurePendingGroups(), formatTimestamp(), pendingItemText(), pendingLabel(), PeriodClosurePanel(), closePeriod(), ReopenDialog() (+1 more)

### Community 44 - "tasks/E3.md"
Cohesion: 0.27
Nodes (11): AC-E3-01, AC-E3-02, AC-E3-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación, R03, E3-01, E3-02 (+3 more)

### Community 45 - "ensure_period_open"
Cohesion: 0.09
Nodes (16): csv_cell(), csv_error(), csv_response(), ensure_period_open(), EvaluationViewSet, format_decimal(), grading_write_scope_error(), lock_period() (+8 more)

### Community 48 - "docs/roadmap.md"
Cohesion: 0.17
Nodes (16): Semilla demo condicionada a DEBUG, AC-E8-01, AC-E8-02, Migración conciliada sin modificar fuentes, Privacidad y acceso a datos académicos, R04, R05, R06 (+8 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "AssignmentViewSet"
Cohesion: 0.08
Nodes (16): assignment_column_labels(), assignment_report_csv(), AssignmentViewSet, build_assignment_report(), build_section_report(), format_report_value(), period_subtotal(), period_weights_complete() (+8 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 52 - "E3Base"
Cohesion: 0.17
Nodes (7): validate_grade_cells(), Evaluation, Meta, Period, Meta, E3Base, IntegrityTests

### Community 53 - "RubricEvaluationViewSet"
Cohesion: 0.14
Nodes (7): RecoveryViewSet, RubricEvaluationViewSet, StandardPagination, GradingPermission, RubricEvaluationCreateSerializer, RubricEvaluationSerializer, Meta

### Community 54 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 55 - "docs/roadmap.md"
Cohesion: 0.11
Nodes (37): AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02 (+29 more)

### Community 56 - "django_conf"
Cohesion: 0.13
Nodes (8): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration

### Community 57 - "content-planner.test.tsx"
Cohesion: 0.40
Nodes (5): assignments, json(), mockApi(), open(), plan

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.22
Nodes (9): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `rubric-evaluations/`, `rubrics/`, Rúbrica (por evaluación) (+1 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "validate_grade_value"
Cohesion: 0.10
Nodes (10): build_rubric_rows(), is_blank_row(), assignment_final(), quantize_places(), validate_grade_value(), validate_weight(), GradeCellSerializer, RecoverySerializer (+2 more)

### Community 64 - "api.ts"
Cohesion: 0.23
Nodes (11): Board, columns, Task, TaskStatus, api, ApiError, exportCsv(), ImportRowError (+3 more)

### Community 68 - "curriculum.py"
Cohesion: 0.05
Nodes (42): board_column(), ContentConflict, ContentPlanViewSet, FollowUpInput, linked_assignments(), MoveInput, node_structure(), visit() (+34 more)

### Community 69 - "Assignment"
Cohesion: 0.10
Nodes (12): AttendanceSessionViewSet, Assignment, Meta, AttendanceSession, Meta, Enrollment, Meta, AttendanceSessionCreateSerializer (+4 more)

### Community 70 - "AttendanceView"
Cohesion: 0.22
Nodes (14): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), reloadSession() (+6 more)

### Community 72 - "lucide-react"
Cohesion: 0.12
Nodes (17): dependencies, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0 (+9 more)

### Community 73 - "EvaluationSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 75 - "CsvPanel"
Cohesion: 0.21
Nodes (12): CsvPanel(), confirmImport(), resetFileKeepSuccess(), saveGrades(), gradeDelta(), parseCsv(), parseGrade(), parseWeight() (+4 more)

## Knowledge Gaps
- **286 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+281 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 482 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `docs/roadmap.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `docs/INDEX.md`, `acceptance/E0.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `ContentTrackingTests` (e.g. with `AcademicYear` and `Assignment`) actually correct?**
  _`ContentTrackingTests` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _286 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `models.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11951219512195121 - nodes in this community are weakly interconnected._
- **Why does `E3` connect `docs/roadmap.md` to `tasks/E2.md`, `tasks/E3.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._