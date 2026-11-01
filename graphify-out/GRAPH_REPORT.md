# Graph Report - teacherApp2.00  (2026-11-01)

## Corpus Check
- 168 files · ~110,479 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 2142 nodes · 5269 edges · 98 communities (73 shown, 25 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 408 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b4459c2d`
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
- pages.tsx
- api.py
- SafeCrudTests
- assignment_final
- tasks/E6.md
- reporting.py
- GradebookView
- .login
- dashboard-home.tsx
- serialize_session
- environment
- ReadinessTests
- admin.py
- content-planner.tsx
- .login
- .login
- TeachingSessionAuthentication
- Button
- apps.py
- kanban-board.tsx
- report_views.py
- with
- frontend
- compilerOptions
- App.tsx
- components.json
- deletion.py
- package.json
- report-designer.tsx
- teacher-home.tsx
- ReportApiTests
- docs/requisitos.md
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- api.ts
- Period
- 0009_merge_content_plan_duplicates.py
- curriculum.py
- ensure_period_open
- EvaluationViewSet
- django_db
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- .make_period
- .login
- RubricEvaluation
- ReportTests
- linked_assignments
- permissions.py
- E3
- curriculum.py
- serializers.py
- AttendanceView
- Button
- ADR 0003 — Jerarquía institucional y matrícula
- tasks/E7.md
- Planificación curricular (adaptación aprobada)
- RubricCriterionSerializer
- docs/INDEX.md
- Aceptación técnica — Navegación y dashboard
- CsvPanel
- Contrato — reportes académicos y diseñador
- Evidencia — reportes académicos, justificantes y diseñador
- scripts
- E5Base
- health
- DeletionAudit
- KanbanTask
- AttendanceJustificationSerializer
- RubricPanel
- RecoveryPanel
- describeError
- SectionReportTests
- seed_demo.py
- visible_trackable_order
- ReopenTests
- EnrollmentTransferTests
- Evidencia — navegación docente por módulos
- Evidencia — jerarquía y matrícula
- CannotDelete

## God Nodes (most connected - your core abstractions)
1. `Button` - 60 edges
2. `E1` - 51 edges
3. `Alert` - 49 edges
4. `Enrollment` - 48 edges
5. `Assignment` - 40 edges
6. `ContentTrackingTests` - 39 edges
7. `GradebookView()` - 39 edges
8. `SafeCrudTests` - 36 edges
9. `Grade` - 33 edges
10. `E0` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Eliminación` --references--> `ContentBoardOrder`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Auditoría` --references--> `DeletionAudit`  [INFERRED]
  docs/api-crud.md → backend/core/models.py

## Import Cycles
- None detected.

## Communities (98 total, 25 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.16
Nodes (33): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada, Aislamiento docente de asignaciones y nómina (+25 more)

### Community 1 - "serializers.py"
Cohesion: 0.10
Nodes (22): AcademicYear, Meta, Assignment, Meta, ContentFollowUp, Meta, ContentNode, Meta (+14 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.23
Nodes (21): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+13 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "Enrollment"
Cohesion: 0.16
Nodes (16): active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date(), parse_shift() (+8 more)

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.18
Nodes (24): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+16 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.16
Nodes (14): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), page(), period (+6 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.24
Nodes (7): apply_grade_cells(), GradeViewSet, grading_conflict(), validate_grade_cells(), GradeBulkSerializer, GradeSerializer, Meta

### Community 10 - "pages.tsx"
Cohesion: 0.11
Nodes (47): currentAcademicYear(), EnrollmentsPage(), queryPath(), QuickEnrollment(), submit(), SectionSearch(), StudentSearch(), TransferControl() (+39 more)

### Community 11 - "api.py"
Cohesion: 0.06
Nodes (29): AcademicYearViewSet, assignment_column_labels(), attendance_conflict(), BaseResourceViewSet, csv_cell(), csv_response(), EnrollmentViewSet, format_decimal() (+21 more)

### Community 13 - "assignment_final"
Cohesion: 0.06
Nodes (20): assignment_report_csv(), AssignmentViewSet, build_assignment_report(), build_section_report(), period_subtotal(), period_weights_complete(), section_report_context(), apply_recovery() (+12 more)

### Community 14 - "tasks/E6.md"
Cohesion: 0.33
Nodes (7): AC-E6-01, AC-E6-02, AC-E6-03, E6-01, E6-02, E6-03, E6-04

### Community 15 - "reporting.py"
Cohesion: 0.09
Nodes (19): _attendance_rows(), block_types(), _context_lines(), export_csv(), export_markdown(), export_pdf(), export_xlsx(), institution_logo_path() (+11 more)

### Community 16 - "GradebookView"
Cohesion: 0.16
Nodes (20): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+12 more)

### Community 17 - ".login"
Cohesion: 0.10
Nodes (7): AdministrationTests, E1Base, EnrollmentAdministrationTests, EnrollmentVolumeSearchTests, SessionTests, StudentGenderTests, TeacherScopeTests

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.14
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

### Community 23 - "content-planner.tsx"
Cohesion: 0.09
Nodes (32): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+24 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "Button"
Cohesion: 0.09
Nodes (29): ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport(), loadPreview() (+21 more)

### Community 29 - "kanban-board.tsx"
Cohesion: 0.13
Nodes (24): handleDragEnd(), Board, columns, DroppableColumn(), KanbanBoard(), columnTasks(), deleteTask(), handleDragEnd() (+16 more)

### Community 30 - "report_views.py"
Cohesion: 0.06
Nodes (25): can_read_coordination_data(), is_teacher(), accessible_templates(), assignment_scope(), attendance_scope(), AttendanceJustificationViewSet, JustificationUpdateSerializer, parse_date() (+17 more)

### Community 35 - "with"
Cohesion: 0.07
Nodes (32): env, runs-on, services, steps, DATABASE_URL, DEBUG, POSTGRES_DB, POSTGRES_PASSWORD (+24 more)

### Community 36 - "frontend"
Cohesion: 0.07
Nodes (28): build, command, condition, environment, volumes, target, backend, ALLOWED_HOSTS (+20 more)

### Community 37 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, baseUrl, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+10 more)

### Community 38 - "App.tsx"
Cohesion: 0.12
Nodes (30): AcademicYearsPage, adminPages(), App(), AssignmentsPage, AuditPage, AuthenticatedApp(), EnrollmentsPage, NavGroup (+22 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "deletion.py"
Cohesion: 0.09
Nodes (9): AuditPermission, deletion_blockers(), DeletionAuditViewSet, SafeDeleteMixin, PeriodClosed, Recovery, Meta, Rubric (+1 more)

### Community 41 - "package.json"
Cohesion: 0.03
Nodes (72): dependencies, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0 (+64 more)

### Community 42 - "report-designer.tsx"
Cohesion: 0.12
Nodes (20): defaultElement(), ICONS, initialElements(), LABELS, makeId(), PaletteItem(), REPEATABLE, ReportTemplateDesigner() (+12 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.05
Nodes (58): ATTENDANCE_OPTIONS, CellKey, closurePendingGroups(), DraftStatus, GradePreviewRow, GradeValue, PENDING_LABELS, PendingGroup (+50 more)

### Community 45 - "docs/requisitos.md"
Cohesion: 0.13
Nodes (20): Semilla demo condicionada a DEBUG, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, Privacidad y acceso a datos académicos, Entregas utilizables con aceptación, R04 (+12 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.12
Nodes (14): ClosureAudit, Meta, ClosureAuditSerializer, Meta, Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/` (+6 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "api.ts"
Cohesion: 0.15
Nodes (17): renderApp(), api, ApiError, download(), exportCsv(), ImportRowError, parseError(), request() (+9 more)

### Community 51 - "Period"
Cohesion: 0.14
Nodes (8): Evaluation, Meta, Period, Meta, E3Base, IntegrityTests, E4Base, RubricVersioningTests

### Community 54 - "ensure_period_open"
Cohesion: 0.12
Nodes (12): closure_incomplete_response(), ensure_period_open(), grading_write_scope_error(), lock_period(), period_closure_status(), PeriodViewSet, recovery_not_eligible(), RecoveryViewSet (+4 more)

### Community 55 - "EvaluationViewSet"
Cohesion: 0.17
Nodes (11): build_rubric_rows(), csv_error(), EvaluationViewSet, is_blank_row(), normalize_header(), parse_csv_rows(), read_csv_file(), RubricLevel (+3 more)

### Community 56 - "django_db"
Cohesion: 0.09
Nodes (14): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+6 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.18
Nodes (11): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación, `rubric-evaluations/` (+3 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 63 - "RubricEvaluation"
Cohesion: 0.20
Nodes (6): RubricEvaluationViewSet, RubricEvaluation, Meta, RubricEvaluationCreateSerializer, RubricEvaluationSerializer, Meta

### Community 65 - "linked_assignments"
Cohesion: 0.25
Nodes (5): linked_assignments(), owned_assignments(), plan_data(), summarize(), PlanInput

### Community 66 - "permissions.py"
Cohesion: 0.16
Nodes (14): AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), EnrollmentPermission, GradingPermission (+6 more)

### Community 67 - "E3"
Cohesion: 0.14
Nodes (31): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02 (+23 more)

### Community 68 - "curriculum.py"
Cohesion: 0.13
Nodes (10): ContentConflict, FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column(), KanbanPermission (+2 more)

### Community 69 - "serializers.py"
Cohesion: 0.05
Nodes (22): validate_grade_value(), AssignmentSerializer, Meta, AttendanceAuditSerializer, Meta, AttendanceEntryInputSerializer, clean_date_range(), EvaluationSerializer (+14 more)

### Community 70 - "AttendanceView"
Cohesion: 0.16
Nodes (20): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), copy(), handleBack() (+12 more)

### Community 71 - "Button"
Cohesion: 0.15
Nodes (18): class-variance-authority@^0.7.1, HealthPanel(), checkHealth(), HealthState, isHealth(), EditField, AlertProps, AlertVariant (+10 more)

### Community 72 - "ADR 0003 — Jerarquía institucional y matrícula"
Cohesion: 0.50
Nodes (4): ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

### Community 73 - "tasks/E7.md"
Cohesion: 0.33
Nodes (7): AC-E7-01, AC-E7-02, AC-E7-03, E7-01, E7-02, E7-03, E7-04

### Community 74 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 76 - "docs/INDEX.md"
Cohesion: 0.13
Nodes (14): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador, Backend, Evidencia — matrícula ágil, Flujo comprobado, Verificación (+6 more)

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.11
Nodes (16): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación, Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F (+8 more)

### Community 78 - "CsvPanel"
Cohesion: 0.33
Nodes (5): ClosePeriodDialog(), CsvPanel(), confirmImport(), resetFileKeepSuccess(), useEscape()

### Community 79 - "Contrato — reportes académicos y diseñador"
Cohesion: 0.22
Nodes (9): Asistencia, Contrato — reportes académicos y diseñador, Exportaciones, `GET reports/`, `GET reports/export/`, Justificantes, `report-settings/`, `report-templates/` (+1 more)

### Community 80 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.29
Nodes (6): Comandos y resultados, Diseñador visual, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas, Justificantes, Reportes

### Community 81 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 83 - "health"
Cohesion: 0.60
Nodes (3): health(), overview(), ready()

### Community 84 - "DeletionAudit"
Cohesion: 0.18
Nodes (9): DeletionAuditSerializer, Meta, DeletionAudit, Meta, Auditoría, Contrato CRUD seguro, Edición, Eliminación (+1 more)

### Community 85 - "KanbanTask"
Cohesion: 0.19
Nodes (8): safe_delete(), board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta, KanbanTask, Meta

### Community 87 - "RubricPanel"
Cohesion: 0.13
Nodes (17): buildDraft(), buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), formatGrade(), gradeBaseline() (+9 more)

### Community 88 - "RecoveryPanel"
Cohesion: 0.12
Nodes (18): applyRecovery(), describeActionError(), formatTimestamp(), saveGrades(), gradeDelta(), parseCsv(), parseGrade(), PeriodClosurePanel() (+10 more)

### Community 89 - "describeError"
Cohesion: 0.19
Nodes (16): exportFile(), describeError(), ErrorPanel(), createPeriod(), JustificationControl(), download(), upload(), validate() (+8 more)

### Community 91 - "seed_demo.py"
Cohesion: 0.08
Nodes (16): AttendanceSessionViewSet, Command, image_file(), AttendanceAudit, Meta, AttendanceEntry, Meta, AttendanceJustification (+8 more)

### Community 92 - "visible_trackable_order"
Cohesion: 0.29
Nodes (5): board_column(), node_structure(), visit(), visible_trackable_order(), visit()

### Community 95 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 96 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.50
Nodes (4): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula

## Knowledge Gaps
- **395 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+390 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 662 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `E1 implementada y verificada técnicamente con aceptación pendiente` to `acceptance/E0.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _395 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09643483343074226 - nodes in this community are weakly interconnected._
- **Why does `E3` connect `E3` to `E1 implementada y verificada técnicamente con aceptación pendiente`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07765151515151515 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `pages.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11016949152542373 - nodes in this community are weakly interconnected._