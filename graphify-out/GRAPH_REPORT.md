# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 126 files · ~75,114 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1641 nodes · 3787 edges · 76 communities (62 shown, 14 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 287 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dd22186a`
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
- admin-home.tsx
- E5Base
- curriculum.py
- kanban.py
- Button
- GradebookView
- .login
- health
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
- App.test.tsx
- RubricPanel
- api.py
- teacher-home.tsx
- tasks/E3.md
- ensure_period_open
- scripts
- teacherapp-api
- docs/requisitos.md
- Cuentas demo (solo desarrollo)
- AssignmentViewSet
- PeriodSerializer
- 0009_merge_content_plan_duplicates.py
- test_e4.py
- RubricEvaluationViewSet
- docs/roadmap.md
- django_conf
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- validate_grade_value
- E3Base
- docs/INDEX.md
- kanban-board.tsx
- Planificación curricular (adaptación aprobada)
- TeacherSerializer
- Student
- ContentPlanViewSet
- AttendanceSessionViewSet
- AttendanceView
- exceptions.py
- node_structure
- EvaluationSerializer
- ResizeObserverStub
- CsvPanel

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `ContentTrackingTests` - 39 edges
3. `GradebookView()` - 37 edges
4. `Enrollment` - 35 edges
5. `Button` - 33 edges
6. `E0` - 33 edges
7. `E2` - 32 edges
8. `Assignment` - 31 edges
9. `E5Base` - 28 edges
10. `Grade` - 26 edges

## Surprising Connections (you probably didn't know these)
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Semilla demo condicionada a DEBUG` --creates_synthetic_role_accounts--> `Permisos E1 por grupos y mínimo privilegio`  [EXTRACTED]
  backend/core/management/commands/seed_demo.py → docs/permisos.md
- ``recoveries/`` --references--> `recovery_not_eligible()`  [INFERRED]
  docs/api-e4.md → backend/core/api.py

## Import Cycles
- None detected.

## Communities (76 total, 14 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.16
Nodes (32): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada, Aislamiento docente de asignaciones y nómina (+24 more)

### Community 1 - "models.py"
Cohesion: 0.12
Nodes (13): Migration, Assignment, Meta, ContentFollowUp, Meta, ContentPlan, Meta, KanbanBoard (+5 more)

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

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.15
Nodes (25): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+17 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.15
Nodes (15): computeRubricScore(), assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), page() (+7 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.36
Nodes (4): apply_grade_cells(), GradeViewSet, grading_conflict(), GradeBulkSerializer

### Community 10 - "App.tsx"
Cohesion: 0.17
Nodes (16): renderApp(), api, ApiError, exportCsv(), ImportRowError, parseError(), request(), requestResponse() (+8 more)

### Community 11 - "admin-home.tsx"
Cohesion: 0.10
Nodes (22): AdminHome(), Data, describeError(), FieldDef, Identified, Option, ResourcePanel(), handleSubmit() (+14 more)

### Community 12 - "E5Base"
Cohesion: 0.05
Nodes (21): ClosureAudit, Meta, ClosureAuditSerializer, Meta, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests, E5Base (+13 more)

### Community 13 - "curriculum.py"
Cohesion: 0.12
Nodes (14): board_column(), ContentConflict, FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column() (+6 more)

### Community 14 - "kanban.py"
Cohesion: 0.16
Nodes (7): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta, KanbanTask, Meta

### Community 15 - "Button"
Cohesion: 0.14
Nodes (16): class-variance-authority@^0.7.1, HealthPanel(), checkHealth(), HealthState, isHealth(), ClosePeriodDialog(), PeriodClosurePanel(), ReopenDialog() (+8 more)

### Community 16 - "GradebookView"
Cohesion: 0.11
Nodes (29): exportFile(), describeError(), ErrorPanel(), evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createPeriod() (+21 more)

### Community 17 - ".login"
Cohesion: 0.15
Nodes (4): AdministrationTests, E1Base, SessionTests, TeacherScopeTests

### Community 18 - "health"
Cohesion: 0.33
Nodes (3): health(), overview(), ready()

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
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "admin-home.tsx"
Cohesion: 0.16
Nodes (17): lucide-react@^0.468.0, react@^19.1.0, App(), AuthenticatedApp(), NoAccess(), ROLE_LABELS, Splash(), View (+9 more)

### Community 29 - "content-planner.tsx"
Cohesion: 0.09
Nodes (32): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+24 more)

### Community 30 - "serializers.py"
Cohesion: 0.06
Nodes (25): period_closure_status(), validate_grade_value(), AttendanceAudit, Meta, AttendanceEntry, Meta, Grade, Meta (+17 more)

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
Nodes (42): dependencies, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, @radix-ui/react-slot@^1.2.3, react-dom@^19.1.0, tailwind-merge@^3.3.0 (+34 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "App.test.tsx"
Cohesion: 0.11
Nodes (14): @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, anonymous, assignment, roster, teacherSession, assignments, json() (+6 more)

### Community 41 - "RubricPanel"
Cohesion: 0.15
Nodes (13): buildSelections(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion(), addLevel() (+5 more)

### Community 42 - "api.py"
Cohesion: 0.08
Nodes (14): assignment_column_labels(), assignment_report_csv(), build_rubric_rows(), closure_incomplete_response(), csv_cell(), csv_response(), format_decimal(), format_report_value() (+6 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.06
Nodes (45): ATTENDANCE_OPTIONS, buildDraft(), CellKey, closurePendingGroups(), DraftStatus, gradeBaseline(), GradePreviewRow, GradeValue (+37 more)

### Community 44 - "tasks/E3.md"
Cohesion: 0.27
Nodes (11): AC-E3-01, AC-E3-02, AC-E3-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación, R03, E3-01, E3-02 (+3 more)

### Community 45 - "ensure_period_open"
Cohesion: 0.12
Nodes (13): csv_error(), ensure_period_open(), EvaluationViewSet, grading_write_scope_error(), lock_period(), normalize_header(), parse_csv_rows(), PeriodViewSet (+5 more)

### Community 46 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 48 - "docs/requisitos.md"
Cohesion: 0.17
Nodes (16): Semilla demo condicionada a DEBUG, AC-E8-01, AC-E8-02, Migración conciliada sin modificar fuentes, Privacidad y acceso a datos académicos, R04, R05, R06 (+8 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "AssignmentViewSet"
Cohesion: 0.10
Nodes (16): AcademicYearViewSet, AssignmentViewSet, BaseResourceViewSet, build_section_report(), section_report_context(), SectionViewSet, SubjectViewSet, GradingRule (+8 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 53 - "test_e4.py"
Cohesion: 0.12
Nodes (8): AcademicYear, Meta, Rubric, Meta, RubricEvaluation, Meta, E4Base, RubricVersioningTests

### Community 54 - "RubricEvaluationViewSet"
Cohesion: 0.14
Nodes (7): RecoveryViewSet, RubricEvaluationViewSet, StandardPagination, GradingPermission, RubricEvaluationCreateSerializer, RubricEvaluationSerializer, Meta

### Community 55 - "docs/roadmap.md"
Cohesion: 0.11
Nodes (37): AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02 (+29 more)

### Community 56 - "django_conf"
Cohesion: 0.13
Nodes (8): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.22
Nodes (9): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `rubric-evaluations/`, `rubrics/`, Rúbrica (por evaluación) (+1 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "validate_grade_value"
Cohesion: 0.09
Nodes (10): build_assignment_report(), period_subtotal(), period_weights_complete(), apply_recovery(), assignment_final(), period_total(), quantize_places(), rubric_score() (+2 more)

### Community 62 - "E3Base"
Cohesion: 0.17
Nodes (7): validate_grade_cells(), Evaluation, Meta, Period, Meta, E3Base, IntegrityTests

### Community 64 - "kanban-board.tsx"
Cohesion: 0.14
Nodes (23): handleDragEnd(), Board, columns, DroppableColumn(), KanbanBoard(), columnTasks(), handleDragEnd(), handleFailure() (+15 more)

### Community 65 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 66 - "TeacherSerializer"
Cohesion: 0.25
Nodes (3): TeacherViewSet, TeacherSerializer, Meta

### Community 67 - "Student"
Cohesion: 0.29
Nodes (3): Command, Student, Meta

### Community 68 - "ContentPlanViewSet"
Cohesion: 0.21
Nodes (6): ContentPlanViewSet, linked_assignments(), owned_assignments(), plan_data(), summarize(), PlanInput

### Community 69 - "AttendanceSessionViewSet"
Cohesion: 0.14
Nodes (8): AttendanceSessionViewSet, AttendanceSession, Meta, Enrollment, Meta, AttendanceSessionCreateSerializer, AttendanceSessionSerializer, Meta

### Community 70 - "AttendanceView"
Cohesion: 0.20
Nodes (15): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), reloadSession() (+7 more)

### Community 72 - "node_structure"
Cohesion: 0.40
Nodes (4): node_structure(), visit(), visible_trackable_order(), visit()

### Community 73 - "EvaluationSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 75 - "CsvPanel"
Cohesion: 0.15
Nodes (21): applyRecovery(), CsvPanel(), confirmImport(), resetFileKeepSuccess(), describeActionError(), formatGrade(), createEvaluation(), saveGrades() (+13 more)

## Knowledge Gaps
- **288 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+283 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 488 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `docs/roadmap.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `docs/INDEX.md`, `acceptance/E0.md`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `ContentTrackingTests` (e.g. with `AcademicYear` and `Assignment`) actually correct?**
  _`ContentTrackingTests` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _288 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `models.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11517165005537099 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `acceptance/E0.md` be split into smaller, more focused modules?**
  _Cohesion score 0.1497326203208556 - nodes in this community are weakly interconnected._