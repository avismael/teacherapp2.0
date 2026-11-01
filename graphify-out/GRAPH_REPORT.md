# Graph Report - teacherApp2.00  (2026-11-01)

## Corpus Check
- 175 files · ~113,989 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 2182 nodes · 5376 edges · 106 communities (80 shown, 26 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 413 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `10352c2d`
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
- vitest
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
- E8
- report_views.py
- with
- frontend
- compilerOptions
- App.tsx
- components.json
- is_teacher
- package.json
- report-designer.tsx
- teacher-home.tsx
- ReportApiTests
- docs/roadmap.md
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- api.ts
- AttendanceJustificationViewSet
- 0009_merge_content_plan_duplicates.py
- ContentPlanViewSet
- Rubric
- Student
- deletion.py
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- .make_period
- .login
- RubricEvaluation
- ReportTests
- dependencies
- permissions.py
- E3
- PeriodSerializer
- serializers.py
- AttendanceView
- Button
- normalize_template_config
- SearchCombobox
- Planificación curricular (adaptación aprobada)
- RubricCriterionSerializer
- docs/INDEX.md
- Aceptación técnica — Navegación y dashboard
- App.test.tsx
- Contrato — reportes académicos y diseñador
- Evidencia — reportes académicos, justificantes y diseñador
- scripts
- E5Base
- health
- Contrato CRUD seguro
- KanbanTask
- AttendanceJustificationSerializer
- office-report-center.test.tsx
- teacher-home.tsx
- ReportTemplateViewSet
- SectionReportTests
- Command
- dashboard-home.test.tsx
- ReopenTests
- EnrollmentTransferTests
- Evidencia — navegación docente por módulos
- Evidencia — matrícula ágil
- Evidencia — navegación administrativa separada
- ResizeObserverStub
- RubricPanel
- RecoveryPanel
- PeriodClosurePanel
- describeError
- content-planner.test.tsx
- Evidencia — formularios buscables y modales

## God Nodes (most connected - your core abstractions)
1. `Button` - 62 edges
2. `Alert` - 52 edges
3. `E1` - 51 edges
4. `Enrollment` - 50 edges
5. `Assignment` - 40 edges
6. `ContentTrackingTests` - 39 edges
7. `GradebookView()` - 39 edges
8. `SafeCrudTests` - 36 edges
9. `Grade` - 33 edges
10. `E0` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Eliminación` --references--> `ContentBoardOrder`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Auditoría` --references--> `DeletionAudit`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py

## Import Cycles
- None detected.

## Communities (106 total, 26 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.13
Nodes (36): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada (+28 more)

### Community 1 - "serializers.py"
Cohesion: 0.07
Nodes (30): AcademicYear, Meta, Assignment, Meta, AttendanceAudit, Meta, AttendanceEntry, Meta (+22 more)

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
Nodes (15): active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date(), parse_shift() (+7 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.14
Nodes (28): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+20 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.14
Nodes (16): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), openAttendance(), openGrades() (+8 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.20
Nodes (9): apply_grade_cells(), GradeViewSet, grading_conflict(), validate_grade_cells(), Grade, Meta, GradeBulkSerializer, GradeSerializer (+1 more)

### Community 10 - "pages.tsx"
Cohesion: 0.11
Nodes (40): currentAcademicYear(), EnrollmentsPage(), queryPath(), QuickEnrollment(), submit(), SectionSearch(), StudentSearch(), TransferControl() (+32 more)

### Community 11 - "api.py"
Cohesion: 0.06
Nodes (35): AcademicYearViewSet, assignment_column_labels(), assignment_report_csv(), attendance_conflict(), AttendanceSessionViewSet, BaseResourceViewSet, csv_cell(), csv_response() (+27 more)

### Community 13 - "assignment_final"
Cohesion: 0.05
Nodes (21): AssignmentViewSet, build_assignment_report(), build_section_report(), period_subtotal(), period_weights_complete(), section_report_context(), apply_recovery(), assignment_final() (+13 more)

### Community 14 - "vitest"
Cohesion: 0.11
Nodes (16): @testing-library/user-event@^14.6.1, vitest@^4.1.12, permissions, section, student, year, health, task (+8 more)

### Community 15 - "reporting.py"
Cohesion: 0.10
Nodes (20): attendance_report(), _attendance_rows(), block_types(), _context_lines(), export_csv(), export_markdown(), export_pdf(), export_xlsx() (+12 more)

### Community 16 - "GradebookView"
Cohesion: 0.17
Nodes (19): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+11 more)

### Community 17 - ".login"
Cohesion: 0.12
Nodes (5): AdministrationTests, EnrollmentAdministrationTests, SessionTests, StudentGenderTests, TeacherScopeTests

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.22
Nodes (16): attendanceBadge(), Counts(), currentShift(), DashboardHome(), institutionalCopy(), describe(), formatDate(), genderLine() (+8 more)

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
Cohesion: 0.06
Nodes (53): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+45 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.09
Nodes (5): EvaluationTests, GradeBulkTests, IntegrityTests, PeriodTests, ResultsTests

### Community 27 - "Button"
Cohesion: 0.09
Nodes (33): ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport(), loadPreview() (+25 more)

### Community 29 - "E8"
Cohesion: 0.16
Nodes (20): AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, R07 (+12 more)

### Community 30 - "report_views.py"
Cohesion: 0.18
Nodes (11): accessible_templates(), parse_date(), report_kind(), report_payload(), ReportDataView, ReportExportView, ReportSettingsLogoView, ReportSettingsView (+3 more)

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
Nodes (29): AcademicYearsPage, adminPages(), App(), AssignmentsPage, AuditPage, AuthenticatedApp(), EnrollmentsPage, NavGroup (+21 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "is_teacher"
Cohesion: 0.20
Nodes (7): teacher_section_ids(), validate_attendance_context(), can_read_coordination_data(), is_coordination(), is_teacher(), assignment_scope(), attendance_scope()

### Community 41 - "package.json"
Cohesion: 0.10
Nodes (20): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @testing-library/react@^16.3.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0 (+12 more)

### Community 42 - "report-designer.tsx"
Cohesion: 0.10
Nodes (22): defaultElement(), ICONS, initialElements(), LABELS, makeId(), PaletteItem(), REPEATABLE, ReportTemplateDesigner() (+14 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.05
Nodes (37): AssignmentReport, AssignmentReportPeriod, AssignmentReportStudent, AssignmentReportStudentPeriod, AssignmentReportSummary, AssignmentResults, AttendanceEntry, AttendanceJustification (+29 more)

### Community 45 - "docs/roadmap.md"
Cohesion: 0.12
Nodes (25): AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02 (+17 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.12
Nodes (14): ClosureAudit, Meta, ClosureAuditSerializer, Meta, Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/` (+6 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "api.ts"
Cohesion: 0.16
Nodes (16): renderApp(), ApiError, download(), exportCsv(), ImportRowError, parseError(), request(), requestResponse() (+8 more)

### Community 51 - "AttendanceJustificationViewSet"
Cohesion: 0.14
Nodes (4): AttendanceJustificationViewSet, JustificationUpdateSerializer, ReportSettingsSerializer, Meta

### Community 53 - "ContentPlanViewSet"
Cohesion: 0.14
Nodes (11): ContentConflict, ContentPlanViewSet, linked_assignments(), node_structure(), visit(), owned_assignments(), plan_data(), summarize() (+3 more)

### Community 54 - "Rubric"
Cohesion: 0.07
Nodes (24): build_rubric_rows(), closure_incomplete_response(), csv_error(), ensure_period_open(), EvaluationViewSet, grading_write_scope_error(), is_blank_row(), lock_period() (+16 more)

### Community 55 - "Student"
Cohesion: 0.18
Nodes (6): Student, Meta, StudentSerializer, Meta, E1Base, EnrollmentVolumeSearchTests

### Community 56 - "deletion.py"
Cohesion: 0.04
Nodes (39): board_column(), FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column(), AuditPermission (+31 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.17
Nodes (12): recovery_not_eligible(), Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación (+4 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 63 - "RubricEvaluation"
Cohesion: 0.18
Nodes (6): RubricEvaluation, Meta, RubricEvaluationSerializer, Meta, E4Base, RubricVersioningTests

### Community 65 - "dependencies"
Cohesion: 0.11
Nodes (22): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3 (+14 more)

### Community 66 - "permissions.py"
Cohesion: 0.21
Nodes (8): can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), has_any_role(), session_permissions(), user_roles(), IsDirector

### Community 67 - "E3"
Cohesion: 0.31
Nodes (12): AC-E3-01, AC-E3-02, AC-E3-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación, R03, E3, E3-01 (+4 more)

### Community 68 - "PeriodSerializer"
Cohesion: 0.22
Nodes (3): clean_date_range(), PeriodSerializer, Meta

### Community 69 - "serializers.py"
Cohesion: 0.05
Nodes (23): validate_grade_value(), Evaluation, Meta, AssignmentSerializer, Meta, AttendanceAuditSerializer, Meta, AttendanceEntryInputSerializer (+15 more)

### Community 70 - "AttendanceView"
Cohesion: 0.15
Nodes (19): copyInstitutional(), asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), copy() (+11 more)

### Community 71 - "Button"
Cohesion: 0.09
Nodes (39): FieldDef, Identified, LoadState, Option, ResourcePanelProps, ConfirmDelete(), HealthPanel(), checkHealth() (+31 more)

### Community 72 - "normalize_template_config"
Cohesion: 0.28
Nodes (5): ReportTemplateSerializer, Meta, element_id(), get_report_settings(), normalize_template_config()

### Community 73 - "SearchCombobox"
Cohesion: 0.15
Nodes (15): Alcance implementado, Combobox reutilizable, Formularios administrativos en modal, Listas grandes, RosterStudentComboboxProps, ComboboxOption, normalize(), SearchCombobox() (+7 more)

### Community 74 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 76 - "docs/INDEX.md"
Cohesion: 0.08
Nodes (22): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador, Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula (+14 more)

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 78 - "App.test.tsx"
Cohesion: 0.22
Nodes (7): anonymous, assignment, dashboard, directorSession, registrarSession, roster, teacherSession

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

### Community 84 - "Contrato CRUD seguro"
Cohesion: 0.40
Nodes (5): Auditoría, Contrato CRUD seguro, Edición, Eliminación, Interfaz

### Community 85 - "KanbanTask"
Cohesion: 0.30
Nodes (4): board_data(), KanbanViewSet, TaskSerializer, Meta

### Community 87 - "office-report-center.test.tsx"
Cohesion: 0.29
Nodes (5): config, enrollment, report, section, settings

### Community 88 - "teacher-home.tsx"
Cohesion: 0.11
Nodes (20): ATTENDANCE_OPTIONS, buildDraft(), CellKey, dateBounds(), defaultAttendanceDate(), DraftStatus, gradeBaseline(), GradePreviewRow (+12 more)

### Community 91 - "Command"
Cohesion: 0.23
Nodes (4): Command, image_file(), ReportSettings, Meta

### Community 92 - "dashboard-home.test.tsx"
Cohesion: 0.40
Nodes (5): coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard

### Community 95 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 96 - "Evidencia — matrícula ágil"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — matrícula ágil, Flujo comprobado, Verificación

### Community 97 - "Evidencia — navegación administrativa separada"
Cohesion: 0.50
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación

### Community 98 - "ResizeObserverStub"
Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^6.6.3, ResizeObserverStub, @testing-library/jest-dom

### Community 100 - "RubricPanel"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 101 - "RecoveryPanel"
Cohesion: 0.21
Nodes (15): applyRecovery(), formatGrade(), saveGrades(), gradeDelta(), parseCsv(), parseGrade(), parseWeight(), periodSubtotal() (+7 more)

### Community 102 - "PeriodClosurePanel"
Cohesion: 0.18
Nodes (8): closurePendingGroups(), describeActionError(), formatTimestamp(), pendingItemText(), pendingLabel(), PeriodClosurePanel(), closePeriod(), confirmReopen()

### Community 103 - "describeError"
Cohesion: 0.31
Nodes (9): exportFile(), describeError(), createPeriod(), JustificationControl(), download(), upload(), validate(), exportReport() (+1 more)

### Community 104 - "content-planner.test.tsx"
Cohesion: 0.40
Nodes (5): assignments, json(), mockApi(), open(), plan

### Community 105 - "Evidencia — formularios buscables y modales"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — formularios buscables y modales, Limitaciones y pendientes, Verificación

## Knowledge Gaps
- **407 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+402 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 679 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `acceptance/E0.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _407 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.12955465587044535 - nodes in this community are weakly interconnected._
- **Why does `E7` connect `E8` to `docs/roadmap.md`, `acceptance/E0.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0694579681921454 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._