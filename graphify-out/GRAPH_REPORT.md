# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 148 files · ~89,998 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1839 nodes · 4417 edges · 82 communities (68 shown, 14 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 355 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `78823301`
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
- App.tsx
- E5Base
- assignment_final
- E1
- PlanView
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
- kanban-board.tsx
- KanbanViewSet
- with
- frontend
- compilerOptions
- content-planner.tsx
- components.json
- ensure_period_open
- devDependencies
- RubricPanel
- teacher-home.tsx
- tasks/E3.md
- E8
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- Evaluation
- PeriodSerializer
- 0009_merge_content_plan_duplicates.py
- curriculum.py
- vitest
- RolePermission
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
- RubricSerializer
- deletion.py
- serializers.py
- AttendanceView
- Workspace
- Recovery
- Contrato CRUD seguro
- health
- RubricCriterionSerializer
- docs/INDEX.md
- Aceptación técnica — Navegación y dashboard
- TeacherSerializer
- Evidencia — CRUD seguro
- Evidencia — rediseño de avisos
- Evidencia — jerarquía y matrícula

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
- `Eliminación` --references--> `ContentBoardOrder`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Auditoría` --references--> `DeletionAudit`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- ``recoveries/`` --references--> `recovery_not_eligible()`  [INFERRED]
  docs/api-e4.md → backend/core/api.py

## Import Cycles
- None detected.

## Communities (82 total, 14 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.13
Nodes (37): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aislamiento docente de asignaciones y nómina (+29 more)

### Community 1 - "serializers.py"
Cohesion: 0.09
Nodes (15): Command, AcademicYear, Meta, Assignment, Meta, Section, Meta, Student (+7 more)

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
Cohesion: 0.14
Nodes (16): active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date(), parse_shift() (+8 more)

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.14
Nodes (26): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+18 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.16
Nodes (14): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), page(), period (+6 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.20
Nodes (9): apply_grade_cells(), GradeViewSet, grading_conflict(), validate_grade_cells(), Grade, Meta, GradeBulkSerializer, GradeSerializer (+1 more)

### Community 10 - "Button"
Cohesion: 0.09
Nodes (35): AdminHome(), AuditRow, Data, DeletionAuditPanel(), describeError(), EnrollmentStatus(), FieldDef, Identified (+27 more)

### Community 11 - "App.tsx"
Cohesion: 0.09
Nodes (31): App(), AuthenticatedApp(), NavItem, ROLE_LABELS, Splash(), anonymous, assignment, dashboard (+23 more)

### Community 12 - "E5Base"
Cohesion: 0.06
Nodes (6): SafeCrudTests, ClosedWriteBlockTests, ClosureTests, ReopenTests, ReportTests, SectionReportTests

### Community 13 - "assignment_final"
Cohesion: 0.10
Nodes (8): period_subtotal(), apply_recovery(), assignment_final(), period_total(), quantize_places(), rubric_score(), GradingCalculationTests, GradingE4CalculationTests

### Community 14 - "E1"
Cohesion: 0.11
Nodes (37): AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02 (+29 more)

### Community 15 - "PlanView"
Cohesion: 0.17
Nodes (17): DroppableColumn(), PlanView(), clearNode(), columnCards(), columnLabel(), deleteNode(), followPanel(), labelFor() (+9 more)

### Community 16 - "GradebookView"
Cohesion: 0.07
Nodes (53): applyRecovery(), buildDraft(), CsvPanel(), confirmImport(), exportFile(), resetFileKeepSuccess(), describeActionError(), describeError() (+45 more)

### Community 17 - ".login"
Cohesion: 0.12
Nodes (5): AdministrationTests, EnrollmentAdministrationTests, SessionTests, StudentGenderTests, TeacherScopeTests

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.12
Nodes (26): @testing-library/user-event@^14.6.1, attendanceBadge(), Counts(), currentShift(), DashboardHome(), copyInstitutional(), institutionalCopy(), describe() (+18 more)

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
Cohesion: 0.15
Nodes (14): attendance_conflict(), normalized_attendance_entries(), teacher_section_ids(), validate_active_enrollments(), validate_attendance_context(), can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments() (+6 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.09
Nodes (5): EvaluationTests, GradeBulkTests, IntegrityTests, PeriodTests, ResultsTests

### Community 27 - "admin-home.tsx"
Cohesion: 0.09
Nodes (25): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0, react-dom@^19.1.0, tailwind-merge@^3.3.0 (+17 more)

### Community 29 - "kanban-board.tsx"
Cohesion: 0.13
Nodes (24): handleDragEnd(), Board, columns, DroppableColumn(), KanbanBoard(), columnTasks(), deleteTask(), handleDragEnd() (+16 more)

### Community 30 - "KanbanViewSet"
Cohesion: 0.30
Nodes (4): board_data(), KanbanViewSet, TaskSerializer, Meta

### Community 35 - "with"
Cohesion: 0.07
Nodes (32): env, runs-on, services, steps, DATABASE_URL, DEBUG, POSTGRES_DB, POSTGRES_PASSWORD (+24 more)

### Community 36 - "frontend"
Cohesion: 0.07
Nodes (28): build, command, condition, environment, volumes, target, backend, ALLOWED_HOSTS (+20 more)

### Community 37 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, baseUrl, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+10 more)

### Community 38 - "content-planner.tsx"
Cohesion: 0.10
Nodes (24): @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, allAssignments(), ContentPlanner(), openProgram(), errorText(), FollowUp, Kind (+16 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "ensure_period_open"
Cohesion: 0.10
Nodes (16): closure_incomplete_response(), csv_cell(), csv_error(), csv_response(), ensure_period_open(), EvaluationViewSet, grading_write_scope_error(), lock_period() (+8 more)

### Community 41 - "devDependencies"
Cohesion: 0.10
Nodes (25): @dnd-kit/utilities@^3.2.2, devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0 (+17 more)

### Community 42 - "RubricPanel"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.04
Nodes (57): ATTENDANCE_OPTIONS, CellKey, ClosePeriodDialog(), closurePendingGroups(), DraftStatus, formatTimestamp(), GradePreviewRow, GradeValue (+49 more)

### Community 44 - "tasks/E3.md"
Cohesion: 0.27
Nodes (11): AC-E3-01, AC-E3-02, AC-E3-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación, R03, E3-01, E3-02 (+3 more)

### Community 45 - "E8"
Cohesion: 0.32
Nodes (9): AC-E8-01, AC-E8-02, Migración conciliada sin modificar fuentes, R08, E8, E8-01, E8-02, E8-03 (+1 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "Evaluation"
Cohesion: 0.32
Nodes (3): Evaluation, Meta, E3Base

### Community 51 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 53 - "curriculum.py"
Cohesion: 0.06
Nodes (35): board_column(), ContentConflict, ContentPlanViewSet, FollowUpInput, linked_assignments(), MoveInput, node_structure(), visit() (+27 more)

### Community 54 - "vitest"
Cohesion: 0.15
Nodes (8): @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, vitest@^4.1.12, task, ResizeObserverStub, @testing-library/jest-dom, @testing-library/react, vitest

### Community 55 - "RolePermission"
Cohesion: 0.21
Nodes (6): AuditPermission, AssignmentPermission, AttendancePermission, GradingPermission, RolePermission, user_roles()

### Community 56 - "django_conf"
Cohesion: 0.12
Nodes (9): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+1 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.18
Nodes (11): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación, `rubric-evaluations/` (+3 more)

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
Cohesion: 0.11
Nodes (13): assignment_column_labels(), assignment_report_csv(), AssignmentViewSet, build_assignment_report(), build_section_report(), format_report_value(), period_weights_complete(), section_report_context() (+5 more)

### Community 65 - "RubricEvaluationViewSet"
Cohesion: 0.29
Nodes (4): RubricEvaluationViewSet, RubricEvaluationCreateSerializer, RubricEvaluationSerializer, Meta

### Community 66 - "api.py"
Cohesion: 0.07
Nodes (21): AcademicYearViewSet, BaseResourceViewSet, EnrollmentViewSet, format_decimal(), RecoveryViewSet, SectionViewSet, StudentViewSet, SubjectViewSet (+13 more)

### Community 67 - "RubricSerializer"
Cohesion: 0.28
Nodes (3): RubricViewSet, RubricSerializer, Meta

### Community 68 - "deletion.py"
Cohesion: 0.08
Nodes (18): CannotDelete, deletion_blockers(), DeletionAuditSerializer, Meta, DeletionAuditViewSet, safe_delete(), TaskChangeSerializer, Migration (+10 more)

### Community 69 - "serializers.py"
Cohesion: 0.07
Nodes (22): AttendanceSessionViewSet, AttendanceAudit, Meta, AttendanceEntry, Meta, AttendanceSession, Meta, ClosureAudit (+14 more)

### Community 70 - "AttendanceView"
Cohesion: 0.17
Nodes (19): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+11 more)

### Community 71 - "Workspace"
Cohesion: 0.43
Nodes (6): NoAccess(), Workspace(), canLeave(), handleLogout(), navigate(), openAttendance()

### Community 73 - "Contrato CRUD seguro"
Cohesion: 0.40
Nodes (5): Auditoría, Contrato CRUD seguro, Edición, Eliminación, Interfaz

### Community 74 - "health"
Cohesion: 0.60
Nodes (3): health(), overview(), ready()

### Community 75 - "RubricCriterionSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 76 - "docs/INDEX.md"
Cohesion: 0.12
Nodes (13): Aceptación de uso E1 no firmada, Smoke de producción local E1 sin login válido por cookies Secure, Contrato — Dashboard de inicio, Parámetros y permisos, Respuesta, Semántica, ADR 0003 — Jerarquía institucional y matrícula, Consecuencias (+5 more)

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 79 - "Evidencia — CRUD seguro"
Cohesion: 0.50
Nodes (4): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador

### Community 80 - "Evidencia — rediseño de avisos"
Cohesion: 0.50
Nodes (3): Comprobaciones, Ejecución, Evidencia — rediseño de avisos

### Community 81 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.50
Nodes (4): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula

## Knowledge Gaps
- **336 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+331 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 555 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AuthenticatedApp()` connect `App.tsx` to `Workspace`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `ContentTrackingTests` (e.g. with `AcademicYear` and `Assignment`) actually correct?**
  _`ContentTrackingTests` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _336 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.12550607287449392 - nodes in this community are weakly interconnected._
- **Why does `Workspace()` connect `Workspace` to `content-planner.tsx`, `Button`, `GradebookView`, `dashboard-home.tsx`, `kanban-board.tsx`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09415584415584416 - nodes in this community are weakly interconnected._
- **Why does `E1` connect `E1` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `docs/INDEX.md`, `acceptance/E0.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._