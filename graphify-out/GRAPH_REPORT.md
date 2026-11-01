# Graph Report - teacherApp2.00  (2026-11-01)

## Corpus Check
- 165 files · ~107,898 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 2100 nodes · 5150 edges · 97 communities (80 shown, 17 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 401 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e5dcea7f`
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
- Grade
- pages.tsx
- api.py
- E5Base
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
- dependencies
- devDependencies
- ReportSettings
- teacher-home.tsx
- ReportApiTests
- docs/requisitos.md
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- api.ts
- PeriodSerializer
- 0009_merge_content_plan_duplicates.py
- curriculum.py
- ensure_period_open
- EvaluationViewSet
- django_db
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- vitest
- App.test.tsx
- AttendanceJustification
- Enrollment
- user_roles
- permissions.py
- E3
- deletion.py
- serializers.py
- AttendanceView
- Button
- ADR 0003 — Jerarquía institucional y matrícula
- setup.ts
- Planificación curricular (adaptación aprobada)
- RubricCriterionSerializer
- docs/INDEX.md
- Aceptación técnica — Navegación y dashboard
- CsvPanel
- Contrato — reportes académicos y diseñador
- Evidencia — reportes académicos, justificantes y diseñador
- scripts
- content-planner.test.tsx
- health
- DeletionAudit
- KanbanTask
- AttendanceJustificationSerializer
- RubricPanel
- RecoveryPanel
- describeError
- AttendanceSessionViewSet
- Command
- normalize_template_config
- dashboard-home.test.tsx
- Evidencia — navegación docente por módulos
- Evidencia — navegación administrativa separada

## God Nodes (most connected - your core abstractions)
1. `Button` - 54 edges
2. `E1` - 51 edges
3. `Enrollment` - 47 edges
4. `Alert` - 44 edges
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

## Communities (97 total, 17 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.18
Nodes (29): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada, Aislamiento docente de asignaciones y nómina (+21 more)

### Community 1 - "serializers.py"
Cohesion: 0.08
Nodes (24): AcademicYear, Meta, Assignment, Meta, AttendanceEntry, Meta, AttendanceSession, Meta (+16 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.22
Nodes (22): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+14 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "Enrollment"
Cohesion: 0.16
Nodes (14): visible_trackable_order(), visit(), active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section() (+6 more)

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.13
Nodes (28): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+20 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.14
Nodes (16): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), openAttendance(), openGrades() (+8 more)

### Community 9 - "Grade"
Cohesion: 0.09
Nodes (17): apply_grade_cells(), GradeViewSet, grading_conflict(), RubricEvaluationViewSet, validate_grade_cells(), Evaluation, Meta, Grade (+9 more)

### Community 10 - "pages.tsx"
Cohesion: 0.17
Nodes (26): AcademicYearsPage(), AssignmentsPage(), AuditPage(), EnrollmentsPage(), SectionsPage(), StudentsPage(), SubjectsPage(), TeachersPage() (+18 more)

### Community 11 - "api.py"
Cohesion: 0.09
Nodes (20): AcademicYearViewSet, BaseResourceViewSet, EnrollmentViewSet, SectionViewSet, StudentViewSet, SubjectViewSet, TeacherViewSet, StandardPagination (+12 more)

### Community 12 - "E5Base"
Cohesion: 0.05
Nodes (12): ClosureAudit, Meta, ClosureAuditSerializer, Meta, SafeCrudTests, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests (+4 more)

### Community 13 - "assignment_final"
Cohesion: 0.09
Nodes (9): period_subtotal(), apply_recovery(), assignment_final(), period_total(), quantize_places(), rubric_score(), validate_weight(), GradingCalculationTests (+1 more)

### Community 14 - "tasks/E6.md"
Cohesion: 0.33
Nodes (7): AC-E6-01, AC-E6-02, AC-E6-03, E6-01, E6-02, E6-03, E6-04

### Community 15 - "reporting.py"
Cohesion: 0.10
Nodes (20): attendance_report(), _attendance_rows(), block_types(), _context_lines(), export_csv(), export_markdown(), export_pdf(), export_xlsx() (+12 more)

### Community 16 - "GradebookView"
Cohesion: 0.17
Nodes (19): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+11 more)

### Community 17 - ".login"
Cohesion: 0.11
Nodes (6): AdministrationTests, E1Base, EnrollmentAdministrationTests, SessionTests, StudentGenderTests, TeacherScopeTests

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
Cohesion: 0.16
Nodes (18): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+10 more)

### Community 23 - "content-planner.tsx"
Cohesion: 0.09
Nodes (33): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+25 more)

### Community 24 - ".login"
Cohesion: 0.07
Nodes (9): Rubric, Meta, CSVTests, E4Base, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests (+1 more)

### Community 25 - ".login"
Cohesion: 0.09
Nodes (6): E3Base, EvaluationTests, GradeBulkTests, IntegrityTests, PeriodTests, ResultsTests

### Community 27 - "Button"
Cohesion: 0.06
Nodes (52): ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport(), loadPreview() (+44 more)

### Community 29 - "kanban-board.tsx"
Cohesion: 0.13
Nodes (24): handleDragEnd(), Board, columns, DroppableColumn(), KanbanBoard(), columnTasks(), deleteTask(), handleDragEnd() (+16 more)

### Community 30 - "report_views.py"
Cohesion: 0.19
Nodes (11): ReportTemplate, Meta, accessible_templates(), parse_date(), report_kind(), report_payload(), ReportDataView, ReportExportView (+3 more)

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
Cohesion: 0.14
Nodes (20): App(), AuthenticatedApp(), NavGroup, NavItem, NoAccess(), OfficeReportCenter, ReportCenter, ReportSettingsPage (+12 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3 (+10 more)

### Community 41 - "devDependencies"
Cohesion: 0.11
Nodes (23): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@~5.8.3 (+15 more)

### Community 42 - "ReportSettings"
Cohesion: 0.17
Nodes (6): ReportSettings, Meta, ReportSettingsSerializer, Meta, ReportSettingsView, settings_payload()

### Community 43 - "teacher-home.tsx"
Cohesion: 0.05
Nodes (55): ATTENDANCE_OPTIONS, CellKey, DraftStatus, GradePreviewRow, GradeValue, PENDING_LABELS, PendingGroup, RequestState (+47 more)

### Community 45 - "docs/requisitos.md"
Cohesion: 0.16
Nodes (18): Semilla demo condicionada a DEBUG, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, Privacidad y acceso a datos académicos, R04, R05 (+10 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "api.ts"
Cohesion: 0.18
Nodes (16): renderApp(), ApiError, download(), exportCsv(), ImportRowError, parseError(), request(), requestResponse() (+8 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 53 - "curriculum.py"
Cohesion: 0.17
Nodes (9): ContentConflict, ContentPlanViewSet, linked_assignments(), node_structure(), visit(), owned_assignments(), plan_data(), summarize() (+1 more)

### Community 54 - "ensure_period_open"
Cohesion: 0.15
Nodes (9): closure_incomplete_response(), ensure_period_open(), grading_write_scope_error(), lock_period(), period_closure_status(), PeriodViewSet, recovery_not_eligible(), validate_recovery_eligibility() (+1 more)

### Community 55 - "EvaluationViewSet"
Cohesion: 0.11
Nodes (14): build_rubric_rows(), csv_cell(), csv_error(), csv_response(), EvaluationViewSet, format_decimal(), is_blank_row(), normalize_header() (+6 more)

### Community 56 - "django_db"
Cohesion: 0.09
Nodes (14): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+6 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.18
Nodes (11): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación, `rubric-evaluations/` (+3 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "vitest"
Cohesion: 0.13
Nodes (13): @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, health, task, assignment, config, report (+5 more)

### Community 62 - "App.test.tsx"
Cohesion: 0.22
Nodes (7): anonymous, assignment, dashboard, directorSession, registrarSession, roster, teacherSession

### Community 63 - "AttendanceJustification"
Cohesion: 0.22
Nodes (4): AttendanceJustification, Meta, AttendanceJustificationViewSet, JustificationUpdateSerializer

### Community 64 - "Enrollment"
Cohesion: 0.10
Nodes (15): assignment_column_labels(), assignment_report_csv(), AssignmentViewSet, build_assignment_report(), build_section_report(), format_report_value(), period_weights_complete(), section_report_csv() (+7 more)

### Community 65 - "user_roles"
Cohesion: 0.19
Nodes (3): user_roles(), IsDirector, ReportTemplateViewSet

### Community 66 - "permissions.py"
Cohesion: 0.12
Nodes (18): RecoveryViewSet, RubricViewSet, section_report_context(), teacher_section_ids(), SafeDeleteMixin, PeriodClosed, can_manage_assignments(), can_manage_catalogs() (+10 more)

### Community 67 - "E3"
Cohesion: 0.11
Nodes (39): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02 (+31 more)

### Community 68 - "deletion.py"
Cohesion: 0.08
Nodes (20): board_column(), FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column(), AuditPermission (+12 more)

### Community 69 - "serializers.py"
Cohesion: 0.06
Nodes (19): validate_grade_value(), AttendanceAudit, Meta, Recovery, Meta, AssignmentSerializer, Meta, AttendanceAuditSerializer (+11 more)

### Community 70 - "AttendanceView"
Cohesion: 0.17
Nodes (19): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+11 more)

### Community 71 - "Button"
Cohesion: 0.12
Nodes (27): EnrollmentStatus(), FieldDef, Identified, LoadState, Option, ResourcePanelProps, ConfirmDelete(), HealthPanel() (+19 more)

### Community 72 - "ADR 0003 — Jerarquía institucional y matrícula"
Cohesion: 0.50
Nodes (4): ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

### Community 73 - "setup.ts"
Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^6.6.3, ResizeObserverStub, @testing-library/jest-dom

### Community 74 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 76 - "docs/INDEX.md"
Cohesion: 0.10
Nodes (18): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador, Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula (+10 more)

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 78 - "CsvPanel"
Cohesion: 0.12
Nodes (13): ClosePeriodDialog(), closurePendingGroups(), CsvPanel(), confirmImport(), resetFileKeepSuccess(), describeActionError(), formatTimestamp(), pendingItemText() (+5 more)

### Community 79 - "Contrato — reportes académicos y diseñador"
Cohesion: 0.22
Nodes (9): Asistencia, Contrato — reportes académicos y diseñador, Exportaciones, `GET reports/`, `GET reports/export/`, Justificantes, `report-settings/`, `report-templates/` (+1 more)

### Community 80 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.29
Nodes (6): Comandos y resultados, Diseñador visual, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas, Justificantes, Reportes

### Community 81 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 82 - "content-planner.test.tsx"
Cohesion: 0.40
Nodes (5): assignments, json(), mockApi(), open(), plan

### Community 83 - "health"
Cohesion: 0.39
Nodes (3): health(), overview(), ready()

### Community 84 - "DeletionAudit"
Cohesion: 0.15
Nodes (10): DeletionAuditSerializer, Meta, DeletionAuditViewSet, DeletionAudit, Meta, Auditoría, Contrato CRUD seguro, Edición (+2 more)

### Community 85 - "KanbanTask"
Cohesion: 0.24
Nodes (5): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta

### Community 87 - "RubricPanel"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 88 - "RecoveryPanel"
Cohesion: 0.18
Nodes (17): applyRecovery(), buildDraft(), formatGrade(), gradeBaseline(), saveGrades(), gradeDelta(), parseCsv(), parseGrade() (+9 more)

### Community 89 - "describeError"
Cohesion: 0.23
Nodes (14): exportFile(), describeError(), ErrorPanel(), createPeriod(), JustificationControl(), download(), upload(), validate() (+6 more)

### Community 90 - "AttendanceSessionViewSet"
Cohesion: 0.15
Nodes (9): attendance_conflict(), AttendanceSessionViewSet, normalized_attendance_entries(), validate_active_enrollments(), validate_attendance_context(), AttendanceSessionCorrectionSerializer, AttendanceSessionCreateSerializer, AttendanceSessionSerializer (+1 more)

### Community 93 - "normalize_template_config"
Cohesion: 0.32
Nodes (5): ReportTemplateSerializer, Meta, element_id(), get_report_settings(), normalize_template_config()

### Community 94 - "dashboard-home.test.tsx"
Cohesion: 0.40
Nodes (5): coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard

### Community 95 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 96 - "Evidencia — navegación administrativa separada"
Cohesion: 0.50
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación

## Knowledge Gaps
- **388 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+383 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 652 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `acceptance/E0.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _388 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08428446005267778 - nodes in this community are weakly interconnected._
- **Why does `E3` connect `E3` to `acceptance/E0.md`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07765151515151515 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `acceptance/E0.md` be split into smaller, more focused modules?**
  _Cohesion score 0.1346153846153846 - nodes in this community are weakly interconnected._