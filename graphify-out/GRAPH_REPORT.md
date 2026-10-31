# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 146 files · ~88,578 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1825 nodes · 4393 edges · 82 communities (66 shown, 16 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 354 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `26fe35ed`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- serializers.py
- smoke-production.py
- tasks/E2.md
- environment
- Enrollment
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- GradeViewSet
- Button
- kanban-board.tsx
- E5Base
- assignment_final
- E1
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
- KanbanViewSet
- with
- frontend
- compilerOptions
- package.json
- components.json
- ensure_period_open
- devDependencies
- Planificación curricular (adaptación aprobada)
- teacher-home.tsx
- E3
- EvaluationViewSet
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- Period
- PeriodSerializer
- 0009_merge_content_plan_duplicates.py
- curriculum.py
- App.test.tsx
- E5
- django_conf
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- scripts
- Rubric
- validate_grade_value
- AssignmentViewSet
- RubricEvaluationViewSet
- api.py
- setup.ts
- deletion.py
- serializers.py
- AttendanceView
- dashboard-home.test.tsx
- E2Base
- StudentSerializer
- health
- RubricCriterionSerializer
- api-dashboard.md
- Aceptación técnica — Navegación y dashboard
- TeacherSerializer
- Evidencia — CRUD seguro
- Evidencia — rediseño de avisos
- CRUD — edición y eliminación segura

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `Enrollment` - 43 edges
3. `Button` - 42 edges
4. `ContentTrackingTests` - 39 edges
5. `GradebookView()` - 39 edges
6. `Assignment` - 38 edges
7. `SafeCrudTests` - 36 edges
8. `Alert` - 33 edges
9. `E0` - 33 edges
10. `E2` - 32 edges

## Surprising Connections (you probably didn't know these)
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Eliminación` --references--> `ContentBoardOrder`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Auditoría` --references--> `DeletionAudit`  [INFERRED]
  docs/api-crud.md → backend/core/models.py

## Import Cycles
- None detected.

## Communities (82 total, 16 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.11
Nodes (40): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada (+32 more)

### Community 1 - "serializers.py"
Cohesion: 0.09
Nodes (18): Command, AcademicYear, Meta, Assignment, Meta, ContentFollowUp, Meta, ContentPlan (+10 more)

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
Cohesion: 0.13
Nodes (19): build_assignment_report(), build_section_report(), period_closure_status(), visible_trackable_order(), visit(), active_by_section(), attendance_counts(), coordination_block() (+11 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.17
Nodes (23): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+15 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.13
Nodes (17): applyRecovery(), assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), openAttendance() (+9 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.36
Nodes (4): apply_grade_cells(), GradeViewSet, grading_conflict(), GradeBulkSerializer

### Community 10 - "Button"
Cohesion: 0.10
Nodes (32): App(), AuthenticatedApp(), NavItem, NoAccess(), ROLE_LABELS, Splash(), View, Workspace() (+24 more)

### Community 11 - "kanban-board.tsx"
Cohesion: 0.10
Nodes (24): renderApp(), ConfirmDelete(), permissions, Board, columns, Task, TaskStatus, EditField (+16 more)

### Community 12 - "E5Base"
Cohesion: 0.05
Nodes (12): ClosureAudit, Meta, ClosureAuditSerializer, Meta, SafeCrudTests, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests (+4 more)

### Community 13 - "assignment_final"
Cohesion: 0.10
Nodes (8): period_subtotal(), apply_recovery(), assignment_final(), period_total(), quantize_places(), rubric_score(), GradingCalculationTests, GradingE4CalculationTests

### Community 14 - "E1"
Cohesion: 0.15
Nodes (22): AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, Entregas utilizables con aceptación (+14 more)

### Community 15 - "PeriodClosurePanel"
Cohesion: 0.17
Nodes (8): ClosePeriodDialog(), closurePendingGroups(), formatTimestamp(), pendingItemText(), pendingLabel(), PeriodClosurePanel(), closePeriod(), useEscape()

### Community 16 - "GradebookView"
Cohesion: 0.06
Nodes (58): buildSelections(), computeRubricScore(), criteriaToDraft(), CsvPanel(), confirmImport(), exportFile(), resetFileKeepSuccess(), describeActionError() (+50 more)

### Community 17 - ".login"
Cohesion: 0.14
Nodes (4): AdministrationTests, SessionTests, StudentGenderTests, TeacherScopeTests

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.18
Nodes (19): attendanceBadge(), Counts(), currentShift(), DashboardHome(), copyInstitutional(), institutionalCopy(), describe(), formatDate() (+11 more)

### Community 19 - "serialize_session"
Cohesion: 0.24
Nodes (6): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.10
Nodes (22): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+14 more)

### Community 23 - "permissions.py"
Cohesion: 0.10
Nodes (22): attendance_conflict(), normalized_attendance_entries(), StudentViewSet, teacher_section_ids(), validate_active_enrollments(), validate_attendance_context(), AuditPermission, AssignmentPermission (+14 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.11
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "admin-home.tsx"
Cohesion: 0.17
Nodes (16): HealthPanel(), checkHealth(), HealthState, isHealth(), AlertProps, AlertVariant, icons, roles (+8 more)

### Community 29 - "content-planner.tsx"
Cohesion: 0.06
Nodes (57): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+49 more)

### Community 30 - "KanbanViewSet"
Cohesion: 0.23
Nodes (7): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta, KanbanTask, Meta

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
Cohesion: 0.11
Nodes (22): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3 (+14 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "ensure_period_open"
Cohesion: 0.11
Nodes (13): closure_incomplete_response(), ensure_period_open(), grading_write_scope_error(), lock_period(), PeriodViewSet, recovery_not_eligible(), RecoveryViewSet, RubricViewSet (+5 more)

### Community 41 - "devDependencies"
Cohesion: 0.10
Nodes (19): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@~5.8.3 (+11 more)

### Community 42 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.04
Nodes (66): AuditRow, Data, FieldDef, Identified, Option, ResourcePanelProps, TabId, TABS (+58 more)

### Community 44 - "E3"
Cohesion: 0.14
Nodes (22): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación (+14 more)

### Community 45 - "EvaluationViewSet"
Cohesion: 0.11
Nodes (16): assignment_column_labels(), assignment_report_csv(), csv_cell(), csv_error(), csv_response(), EvaluationViewSet, format_decimal(), format_report_value() (+8 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "Period"
Cohesion: 0.15
Nodes (7): validate_grade_cells(), Evaluation, Meta, Period, Meta, E3Base, IntegrityTests

### Community 51 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 53 - "curriculum.py"
Cohesion: 0.17
Nodes (9): ContentConflict, ContentPlanViewSet, linked_assignments(), node_structure(), visit(), owned_assignments(), plan_data(), summarize() (+1 more)

### Community 54 - "App.test.tsx"
Cohesion: 0.13
Nodes (13): @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, anonymous, assignment, dashboard, roster, teacherSession (+5 more)

### Community 55 - "E5"
Cohesion: 0.17
Nodes (15): AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02, AC-E6-03, E5, E5-01 (+7 more)

### Community 56 - "django_conf"
Cohesion: 0.12
Nodes (9): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+1 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.22
Nodes (9): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `rubric-evaluations/`, `rubrics/`, Rúbrica (por evaluación) (+1 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 62 - "Rubric"
Cohesion: 0.16
Nodes (6): Rubric, Meta, RubricEvaluation, Meta, E4Base, RubricVersioningTests

### Community 63 - "validate_grade_value"
Cohesion: 0.11
Nodes (9): build_rubric_rows(), is_blank_row(), validate_grade_value(), validate_weight(), GradeCellSerializer, RecoverySerializer, Meta, RubricLevelSerializer (+1 more)

### Community 64 - "AssignmentViewSet"
Cohesion: 0.20
Nodes (5): AssignmentViewSet, GradingRule, Meta, EnrollmentSerializer, Meta

### Community 65 - "RubricEvaluationViewSet"
Cohesion: 0.29
Nodes (4): RubricEvaluationViewSet, RubricEvaluationCreateSerializer, RubricEvaluationSerializer, Meta

### Community 66 - "api.py"
Cohesion: 0.08
Nodes (12): AcademicYearViewSet, BaseResourceViewSet, EnrollmentViewSet, period_weights_complete(), SubjectViewSet, TeacherViewSet, validate_recovery_enrollment(), PeriodClosed (+4 more)

### Community 67 - "setup.ts"
Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^6.6.3, ResizeObserverStub, @testing-library/jest-dom

### Community 68 - "deletion.py"
Cohesion: 0.06
Nodes (29): board_column(), FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column(), CannotDelete (+21 more)

### Community 69 - "serializers.py"
Cohesion: 0.06
Nodes (25): AttendanceSessionViewSet, AttendanceAudit, Meta, AttendanceEntry, Meta, AttendanceSession, Meta, Recovery (+17 more)

### Community 70 - "AttendanceView"
Cohesion: 0.17
Nodes (19): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+11 more)

### Community 71 - "dashboard-home.test.tsx"
Cohesion: 0.40
Nodes (5): coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard

### Community 74 - "health"
Cohesion: 0.60
Nodes (3): health(), overview(), ready()

### Community 75 - "RubricCriterionSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 76 - "api-dashboard.md"
Cohesion: 0.33
Nodes (4): Contrato — Dashboard de inicio, Parámetros y permisos, Respuesta, Semántica

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 79 - "Evidencia — CRUD seguro"
Cohesion: 0.50
Nodes (4): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador

### Community 80 - "Evidencia — rediseño de avisos"
Cohesion: 0.50
Nodes (3): Comprobaciones, Ejecución, Evidencia — rediseño de avisos

### Community 81 - "CRUD — edición y eliminación segura"
Cohesion: 0.67
Nodes (3): Alcance aprobado, Criterios, CRUD — edición y eliminación segura

## Knowledge Gaps
- **330 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+325 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 549 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E0` connect `E1` to `acceptance/E0.md`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `ContentTrackingTests` (e.g. with `AcademicYear` and `Assignment`) actually correct?**
  _`ContentTrackingTests` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _330 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.11416490486257928 - nodes in this community are weakly interconnected._
- **Why does `E1` connect `E1` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `acceptance/E0.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09360126916975145 - nodes in this community are weakly interconnected._
- **Why does `E6` connect `E1` to `E5`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._