# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 134 files · ~82,144 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1734 nodes · 4031 edges · 80 communities (62 shown, 18 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 319 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `791449f5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- test_e5.py
- smoke-production.py
- tasks/E2.md
- environment
- Enrollment
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- GradeViewSet
- App.tsx
- admin-home.tsx
- E5Base
- dependencies
- kanban.py
- PeriodClosurePanel
- GradebookView
- .login
- dashboard-home.tsx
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
- teacher-home.tsx
- E3
- ensure_period_open
- DashboardTests
- teacherapp-api
- models.py
- Cuentas demo (solo desarrollo)
- AssignmentViewSet
- PeriodSerializer
- 0009_merge_content_plan_duplicates.py
- RubricEvaluation
- RubricEvaluationViewSet
- docs/roadmap.md
- django_conf
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- EvaluationSerializer
- E3Base
- docs/INDEX.md
- kanban-board.tsx
- Planificación curricular (adaptación aprobada)
- api.py
- E2Base
- curriculum.py
- Recovery
- AttendanceView
- assignment_final
- views.py
- CsvPanel
- exceptions.py
- .create
- api-dashboard.md
- Aceptación técnica — Navegación y dashboard
- TeacherSerializer
- ResizeObserverStub

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `Enrollment` - 43 edges
3. `ContentTrackingTests` - 39 edges
4. `GradebookView()` - 37 edges
5. `Assignment` - 36 edges
6. `Button` - 36 edges
7. `E0` - 33 edges
8. `E2` - 32 edges
9. `Grade` - 31 edges
10. `Section` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- ``recoveries/`` --references--> `recovery_not_eligible()`  [INFERRED]
  docs/api-e4.md → backend/core/api.py
- `Cierre (por período de una materia)` --references--> `ClosureAudit`  [INFERRED]
  docs/api-e5.md → backend/core/models.py

## Import Cycles
- None detected.

## Communities (80 total, 18 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.12
Nodes (38): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada (+30 more)

### Community 1 - "test_e5.py"
Cohesion: 0.11
Nodes (10): Command, AcademicYear, Meta, Section, Meta, Student, Meta, Subject (+2 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.25
Nodes (22): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+14 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "Enrollment"
Cohesion: 0.17
Nodes (15): period_closure_status(), active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date() (+7 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.15
Nodes (27): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+19 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.16
Nodes (14): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), page(), period (+6 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.36
Nodes (4): apply_grade_cells(), GradeViewSet, grading_conflict(), GradeBulkSerializer

### Community 10 - "App.tsx"
Cohesion: 0.09
Nodes (29): App(), AuthenticatedApp(), NavItem, NoAccess(), ROLE_LABELS, Splash(), anonymous, assignment (+21 more)

### Community 11 - "admin-home.tsx"
Cohesion: 0.09
Nodes (28): AdminHome(), Data, describeError(), FieldDef, Identified, Option, ResourcePanel(), handleSubmit() (+20 more)

### Community 12 - "E5Base"
Cohesion: 0.05
Nodes (21): ClosureAudit, Meta, ClosureAuditSerializer, Meta, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests, E5Base (+13 more)

### Community 13 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, @radix-ui/react-slot@^1.2.3, react@^19.1.0 (+9 more)

### Community 14 - "kanban.py"
Cohesion: 0.16
Nodes (8): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta, KanbanBoard, KanbanTask, Meta

### Community 15 - "PeriodClosurePanel"
Cohesion: 0.14
Nodes (12): ClosePeriodDialog(), closurePendingGroups(), describeActionError(), formatTimestamp(), pendingItemText(), pendingLabel(), PeriodClosurePanel(), closePeriod() (+4 more)

### Community 16 - "GradebookView"
Cohesion: 0.16
Nodes (22): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+14 more)

### Community 17 - ".login"
Cohesion: 0.14
Nodes (4): AdministrationTests, SessionTests, StudentGenderTests, TeacherScopeTests

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.13
Nodes (23): attendanceBadge(), Counts(), currentShift(), DashboardHome(), copyInstitutional(), institutionalCopy(), describe(), formatDate() (+15 more)

### Community 19 - "serialize_session"
Cohesion: 0.24
Nodes (6): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.16
Nodes (18): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+10 more)

### Community 23 - "permissions.py"
Cohesion: 0.16
Nodes (17): validate_attendance_context(), KanbanPermission, AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers() (+9 more)

### Community 24 - ".login"
Cohesion: 0.07
Nodes (9): Rubric, Meta, CSVTests, E4Base, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests (+1 more)

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "admin-home.tsx"
Cohesion: 0.22
Nodes (14): lucide-react@^0.468.0, HealthPanel(), checkHealth(), HealthState, isHealth(), Badge(), badgeVariants, Button (+6 more)

### Community 29 - "content-planner.tsx"
Cohesion: 0.08
Nodes (35): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+27 more)

### Community 30 - "serializers.py"
Cohesion: 0.06
Nodes (26): AttendanceSessionViewSet, validate_grade_value(), AttendanceAudit, Meta, AttendanceEntry, Meta, AttendanceSession, Meta (+18 more)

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
Cohesion: 0.18
Nodes (15): applyRecovery(), exportFile(), describeError(), ErrorPanel(), createPeriod(), LoadingPanel(), periodSubtotal(), recoveriesPath() (+7 more)

### Community 41 - "RubricPanel"
Cohesion: 0.13
Nodes (17): buildDraft(), buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), formatGrade(), gradeBaseline() (+9 more)

### Community 42 - "api.py"
Cohesion: 0.10
Nodes (14): build_rubric_rows(), csv_cell(), csv_error(), csv_response(), EvaluationViewSet, format_decimal(), is_blank_row(), normalize_header() (+6 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.05
Nodes (50): ATTENDANCE_OPTIONS, CellKey, DraftStatus, GradePreviewRow, GradeValue, PENDING_LABELS, PendingGroup, RequestState (+42 more)

### Community 44 - "E3"
Cohesion: 0.12
Nodes (30): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02 (+22 more)

### Community 45 - "ensure_period_open"
Cohesion: 0.15
Nodes (9): ensure_period_open(), grading_write_scope_error(), lock_period(), recovery_not_eligible(), RubricViewSet, validate_recovery_eligibility(), validate_recovery_enrollment(), `recoveries/` (+1 more)

### Community 48 - "models.py"
Cohesion: 0.15
Nodes (9): Assignment, Meta, ContentFollowUp, Meta, ContentNode, Meta, ContentPlan, Meta (+1 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "AssignmentViewSet"
Cohesion: 0.08
Nodes (16): assignment_report_csv(), AssignmentViewSet, build_assignment_report(), build_section_report(), closure_incomplete_response(), period_subtotal(), period_weights_complete(), PeriodViewSet (+8 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 54 - "RubricEvaluationViewSet"
Cohesion: 0.29
Nodes (4): RubricEvaluationViewSet, RubricEvaluationCreateSerializer, RubricEvaluationSerializer, Meta

### Community 55 - "docs/roadmap.md"
Cohesion: 0.19
Nodes (19): AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, R08 (+11 more)

### Community 56 - "django_conf"
Cohesion: 0.12
Nodes (10): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+2 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.22
Nodes (9): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `rubric-evaluations/`, `rubrics/`, Rúbrica (por evaluación) (+1 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "EvaluationSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 62 - "E3Base"
Cohesion: 0.17
Nodes (7): validate_grade_cells(), Evaluation, Meta, Period, Meta, E3Base, IntegrityTests

### Community 63 - "docs/INDEX.md"
Cohesion: 0.16
Nodes (8): AC-E6-01, AC-E6-02, AC-E6-03, Entregas utilizables con aceptación, E6-01, E6-02, E6-03, E6-04

### Community 64 - "kanban-board.tsx"
Cohesion: 0.14
Nodes (23): handleDragEnd(), Board, columns, DroppableColumn(), KanbanBoard(), columnTasks(), handleDragEnd(), handleFailure() (+15 more)

### Community 65 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 66 - "api.py"
Cohesion: 0.08
Nodes (19): AcademicYearViewSet, assignment_column_labels(), BaseResourceViewSet, EnrollmentViewSet, format_report_value(), section_report_csv(), SectionViewSet, StudentViewSet (+11 more)

### Community 68 - "curriculum.py"
Cohesion: 0.09
Nodes (22): board_column(), ContentConflict, ContentPlanViewSet, FollowUpInput, linked_assignments(), MoveInput, node_structure(), visit() (+14 more)

### Community 69 - "Recovery"
Cohesion: 0.22
Nodes (5): RecoveryViewSet, Recovery, Meta, RecoverySerializer, Meta

### Community 70 - "AttendanceView"
Cohesion: 0.17
Nodes (19): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+11 more)

### Community 71 - "assignment_final"
Cohesion: 0.11
Nodes (6): assignment_final(), quantize_places(), rubric_score(), validate_weight(), GradingCalculationTests, GradingE4CalculationTests

### Community 72 - "views.py"
Cohesion: 0.39
Nodes (3): health(), overview(), ready()

### Community 73 - "CsvPanel"
Cohesion: 0.24
Nodes (9): CsvPanel(), confirmImport(), resetFileKeepSuccess(), parseCsv(), parseWeight(), previewGrades(), previewRubric(), round2() (+1 more)

### Community 75 - ".create"
Cohesion: 0.43
Nodes (3): attendance_conflict(), normalized_attendance_entries(), validate_active_enrollments()

### Community 76 - "api-dashboard.md"
Cohesion: 0.50
Nodes (4): Contrato — Dashboard de inicio, Parámetros y permisos, Respuesta, Semántica

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.29
Nodes (7): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Verificación reproducida

## Knowledge Gaps
- **310 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+305 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 518 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `acceptance/E0.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `ContentTrackingTests` (e.g. with `AcademicYear` and `Assignment`) actually correct?**
  _`ContentTrackingTests` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _310 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.12156448202959831 - nodes in this community are weakly interconnected._
- **Why does `E2` connect `tasks/E2.md` to `acceptance/E0.md`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Should `test_e5.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11295681063122924 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._