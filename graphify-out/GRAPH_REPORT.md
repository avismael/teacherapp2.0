# Graph Report - teacherApp2.00  (2026-11-01)

## Corpus Check
- 163 files · ~104,381 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 2053 nodes · 5035 edges · 95 communities (75 shown, 20 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 385 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `80050b0d`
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
- Alert
- E5Base
- assignment_final
- docs/roadmap.md
- reporting.py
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
- Button
- apps.py
- kanban-board.tsx
- report_views.py
- with
- frontend
- compilerOptions
- content-planner.tsx
- components.json
- EvaluationViewSet
- devDependencies
- get_report_settings
- teacher-home.tsx
- ReportApiTests
- E8
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- App.tsx
- PeriodSerializer
- 0009_merge_content_plan_duplicates.py
- curriculum.py
- Rubric
- ensure_period_open
- django_db
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- vitest
- Evidencia — navegación docente por módulos
- AttendanceJustification
- Enrollment
- permissions.py
- api.py
- E3
- deletion.py
- serializers.py
- AttendanceView
- Button
- ADR 0003 — Jerarquía institucional y matrícula
- Evidencia — navegación administrativa separada
- Planificación curricular (adaptación aprobada)
- RubricCriterionSerializer
- docs/INDEX.md
- Aceptación técnica — Navegación y dashboard
- TeacherSerializer
- Contrato — reportes académicos y diseñador
- Evidencia — reportes académicos, justificantes y diseñador
- RecoveryPanel
- OfficeReportCenter
- health
- RubricPanel
- KanbanTask
- AttendanceJustificationSerializer
- PeriodClosurePanel
- describeError
- ReportTemplateViewSet
- AttendanceSessionViewSet
- E2Base
- E3Base
- Evidencia — jerarquía y matrícula

## God Nodes (most connected - your core abstractions)
1. `Button` - 53 edges
2. `E1` - 51 edges
3. `Enrollment` - 47 edges
4. `Alert` - 44 edges
5. `Assignment` - 40 edges
6. `ContentTrackingTests` - 39 edges
7. `GradebookView()` - 39 edges
8. `SafeCrudTests` - 36 edges
9. `E0` - 33 edges
10. `E5Base` - 32 edges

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

## Communities (95 total, 20 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.14
Nodes (32): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada, Aislamiento docente de asignaciones y nómina (+24 more)

### Community 1 - "serializers.py"
Cohesion: 0.09
Nodes (23): Command, AcademicYear, Meta, Assignment, Meta, AttendanceAudit, Meta, AttendanceEntry (+15 more)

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
Nodes (16): visible_trackable_order(), visit(), active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section() (+8 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.18
Nodes (24): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+16 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.14
Nodes (16): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), openAttendance(), openGrades() (+8 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.18
Nodes (10): apply_grade_cells(), GradeViewSet, grading_conflict(), period_subtotal(), validate_grade_cells(), Grade, Meta, GradeBulkSerializer (+2 more)

### Community 10 - "pages.tsx"
Cohesion: 0.12
Nodes (39): NoAccess(), Workspace(), canLeave(), handleLogout(), navButton(), navigate(), openAttendance(), AcademicYearsPage() (+31 more)

### Community 11 - "Alert"
Cohesion: 0.21
Nodes (12): ConfirmDelete(), permissions, EditField, RecordActions(), Alert, ApiError, download(), exportCsv() (+4 more)

### Community 12 - "E5Base"
Cohesion: 0.05
Nodes (12): ClosureAudit, Meta, ClosureAuditSerializer, Meta, SafeCrudTests, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests (+4 more)

### Community 13 - "assignment_final"
Cohesion: 0.10
Nodes (7): apply_recovery(), assignment_final(), quantize_places(), rubric_score(), validate_weight(), GradingCalculationTests, GradingE4CalculationTests

### Community 14 - "docs/roadmap.md"
Cohesion: 0.14
Nodes (27): AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02, AC-E6-03, AC-E7-01, AC-E7-02 (+19 more)

### Community 15 - "reporting.py"
Cohesion: 0.12
Nodes (19): attendance_report(), _attendance_rows(), _context_lines(), export_csv(), export_markdown(), export_pdf(), export_xlsx(), _markdown_attendance() (+11 more)

### Community 16 - "GradebookView"
Cohesion: 0.16
Nodes (22): describeActionError(), evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv() (+14 more)

### Community 17 - ".login"
Cohesion: 0.11
Nodes (6): AdministrationTests, E1Base, EnrollmentAdministrationTests, SessionTests, StudentGenderTests, TeacherScopeTests

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.15
Nodes (21): attendanceBadge(), Counts(), currentShift(), DashboardHome(), institutionalCopy(), describe(), formatDate(), genderLine() (+13 more)

### Community 19 - "serialize_session"
Cohesion: 0.27
Nodes (5): CsrfView, LoginView, LogoutView, serialize_session(), SessionView

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.16
Nodes (18): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+10 more)

### Community 23 - "permissions.py"
Cohesion: 0.15
Nodes (5): teacher_section_ids(), validate_attendance_context(), can_read_coordination_data(), is_coordination(), is_teacher()

### Community 24 - ".login"
Cohesion: 0.08
Nodes (7): CSVTests, E4Base, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests, RubricVersioningTests

### Community 25 - ".login"
Cohesion: 0.11
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "Button"
Cohesion: 0.08
Nodes (37): ACTIONS, Filters, OfficeAction, TITLES, Action, ACTIONS, defaultFilters(), errorText() (+29 more)

### Community 29 - "kanban-board.tsx"
Cohesion: 0.10
Nodes (30): @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, handleDragEnd(), Board, columns, DroppableColumn(), KanbanBoard() (+22 more)

### Community 30 - "report_views.py"
Cohesion: 0.18
Nodes (13): ReportTemplate, Meta, accessible_templates(), assignment_scope(), parse_date(), report_kind(), report_payload(), ReportDataView (+5 more)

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
Cohesion: 0.09
Nodes (33): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+25 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "EvaluationViewSet"
Cohesion: 0.17
Nodes (10): build_rubric_rows(), csv_cell(), csv_error(), csv_response(), EvaluationViewSet, format_decimal(), is_blank_row(), normalize_header() (+2 more)

### Community 41 - "devDependencies"
Cohesion: 0.05
Nodes (46): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0, react-dom@^19.1.0, tailwind-merge@^3.3.0 (+38 more)

### Community 42 - "get_report_settings"
Cohesion: 0.21
Nodes (6): ReportSettings, Meta, ReportSettingsSerializer, Meta, ReportSettingsView, get_report_settings()

### Community 43 - "teacher-home.tsx"
Cohesion: 0.05
Nodes (55): ATTENDANCE_OPTIONS, CellKey, DraftStatus, GradePreviewRow, GradeValue, PENDING_LABELS, PendingGroup, RequestState (+47 more)

### Community 45 - "E8"
Cohesion: 0.13
Nodes (18): Semilla demo condicionada a DEBUG, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, Privacidad y acceso a datos académicos, Entregas utilizables con aceptación, R04 (+10 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "App.tsx"
Cohesion: 0.11
Nodes (25): App(), AuthenticatedApp(), NavGroup, NavItem, ROLE_LABELS, Splash(), anonymous, assignment (+17 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.12
Nodes (7): Period, Meta, AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 53 - "curriculum.py"
Cohesion: 0.17
Nodes (9): ContentConflict, ContentPlanViewSet, linked_assignments(), node_structure(), visit(), owned_assignments(), plan_data(), summarize() (+1 more)

### Community 54 - "Rubric"
Cohesion: 0.18
Nodes (6): Rubric, Meta, RubricLevel, Meta, RubricSerializer, Meta

### Community 55 - "ensure_period_open"
Cohesion: 0.12
Nodes (13): closure_incomplete_response(), ensure_period_open(), grading_write_scope_error(), lock_period(), period_closure_status(), PeriodViewSet, recovery_not_eligible(), RecoveryViewSet (+5 more)

### Community 56 - "django_db"
Cohesion: 0.11
Nodes (12): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+4 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.18
Nodes (11): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación, `rubric-evaluations/` (+3 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "vitest"
Cohesion: 0.10
Nodes (16): assignments, json(), mockApi(), open(), plan, health, task, assignment (+8 more)

### Community 62 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 63 - "AttendanceJustification"
Cohesion: 0.24
Nodes (5): AttendanceJustification, Meta, attendance_scope(), AttendanceJustificationViewSet, JustificationUpdateSerializer

### Community 64 - "Enrollment"
Cohesion: 0.10
Nodes (14): AssignmentViewSet, build_assignment_report(), build_section_report(), period_weights_complete(), section_report_context(), period_total(), Evaluation, Meta (+6 more)

### Community 65 - "permissions.py"
Cohesion: 0.22
Nodes (9): serialize_user(), can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), has_any_role(), session_permissions(), user_roles() (+1 more)

### Community 66 - "api.py"
Cohesion: 0.08
Nodes (24): AcademicYearViewSet, assignment_column_labels(), assignment_report_csv(), BaseResourceViewSet, EnrollmentViewSet, format_report_value(), RubricViewSet, section_report_csv() (+16 more)

### Community 67 - "E3"
Cohesion: 0.16
Nodes (20): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación (+12 more)

### Community 68 - "deletion.py"
Cohesion: 0.06
Nodes (30): board_column(), FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column(), AuditPermission (+22 more)

### Community 69 - "serializers.py"
Cohesion: 0.07
Nodes (19): validate_grade_value(), Recovery, Meta, AssignmentSerializer, Meta, AttendanceAuditSerializer, Meta, AttendanceEntryInputSerializer (+11 more)

### Community 70 - "AttendanceView"
Cohesion: 0.13
Nodes (22): copyInstitutional(), asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), copy() (+14 more)

### Community 71 - "Button"
Cohesion: 0.20
Nodes (16): HealthPanel(), checkHealth(), HealthState, isHealth(), ErrorPanel(), ReportView(), RosterView(), TeacherHome() (+8 more)

### Community 72 - "ADR 0003 — Jerarquía institucional y matrícula"
Cohesion: 0.50
Nodes (4): ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

### Community 73 - "Evidencia — navegación administrativa separada"
Cohesion: 0.50
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación

### Community 74 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 75 - "RubricCriterionSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 76 - "docs/INDEX.md"
Cohesion: 0.12
Nodes (14): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador, Comprobaciones, Ejecución, Evidencia — rediseño de avisos, Contrato — Dashboard de inicio (+6 more)

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 79 - "Contrato — reportes académicos y diseñador"
Cohesion: 0.22
Nodes (9): Asistencia, Contrato — reportes académicos y diseñador, Exportaciones, `GET reports/`, `GET reports/export/`, Justificantes, `report-settings/`, `report-templates/` (+1 more)

### Community 80 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.29
Nodes (6): Comandos y resultados, Diseñador, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas, Justificantes, Reportes

### Community 81 - "RecoveryPanel"
Cohesion: 0.14
Nodes (19): applyRecovery(), buildDraft(), CsvPanel(), confirmImport(), resetFileKeepSuccess(), formatGrade(), gradeBaseline(), gradeDelta() (+11 more)

### Community 82 - "OfficeReportCenter"
Cohesion: 0.38
Nodes (6): emptyFilters(), officeParams(), OfficeReportCenter(), exportReport(), loadPreview(), open()

### Community 83 - "health"
Cohesion: 0.60
Nodes (3): health(), overview(), ready()

### Community 84 - "RubricPanel"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 85 - "KanbanTask"
Cohesion: 0.23
Nodes (7): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta, KanbanTask, Meta

### Community 87 - "PeriodClosurePanel"
Cohesion: 0.15
Nodes (10): ClosePeriodDialog(), closurePendingGroups(), formatTimestamp(), pendingItemText(), pendingLabel(), PeriodClosurePanel(), closePeriod(), confirmReopen() (+2 more)

### Community 88 - "describeError"
Cohesion: 0.31
Nodes (9): exportFile(), describeError(), createPeriod(), JustificationControl(), download(), upload(), validate(), exportReport() (+1 more)

### Community 90 - "AttendanceSessionViewSet"
Cohesion: 0.13
Nodes (9): attendance_conflict(), AttendanceSessionViewSet, normalized_attendance_entries(), validate_active_enrollments(), StandardPagination, AttendanceSessionCorrectionSerializer, AttendanceSessionCreateSerializer, AttendanceSessionSerializer (+1 more)

### Community 94 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.50
Nodes (4): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula

## Knowledge Gaps
- **383 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+378 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 636 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `docs/roadmap.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `acceptance/E0.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _383 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.14366998577524892 - nodes in this community are weakly interconnected._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08798076923076924 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07765151515151515 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `Enrollment` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._