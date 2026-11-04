# Graph Report - teacherApp2.00  (2026-11-03)

## Corpus Check
- 187 files · ~126,341 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 8, .css 2, .lock 1)

## Summary
- 2350 nodes · 5855 edges · 109 communities (84 shown, 25 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 447 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5e73afc1`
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
- journal-page.tsx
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
- permissions.py
- JournalTests
- report-designer.tsx
- teacher-home.tsx
- ReportApiTests
- docs/roadmap.md
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- auth.tsx
- ReportSettings
- 0009_merge_content_plan_duplicates.py
- ContentPlanViewSet
- ensure_period_open
- BaseResourceViewSet
- deletion.py
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- django_db
- EvaluationViewSet
- RubricEvaluation
- assignment_final
- package.json
- user_roles
- journal.py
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
- AttendanceJustification
- JournalEntryViewSet
- Evidencia — reportes académicos, justificantes y diseñador
- scripts
- E5Base
- health
- tasks/E7.md
- KanbanTask
- AttendanceJustificationSerializer
- RubricEvaluationViewSet
- teacher-home.tsx
- ReportTemplateViewSet
- Skill Registry — teacherApp2.00
- seed_demo.py
- dashboard-home.test.tsx
- JournalSerializer
- EnrollmentTransferTests
- Evidencia — navegación docente por módulos
- Evidencia — matrícula ágil
- JournalRaceTests
- ResizeObserverStub
- RubricPanel
- RecoveryPanel
- CsvPanel
- describeError
- E2Base
- Evidencia — formularios buscables y modales
- Evidencia — jerarquía y matrícula
- ADR 0003 — Jerarquía institucional y matrícula
- JournalRevisionQuerySet

## God Nodes (most connected - your core abstractions)
1. `Button` - 70 edges
2. `Alert` - 60 edges
3. `Enrollment` - 55 edges
4. `E1` - 51 edges
5. `JournalTests` - 46 edges
6. `Assignment` - 44 edges
7. `ContentTrackingTests` - 39 edges
8. `GradebookView()` - 39 edges
9. `SafeCrudTests` - 36 edges
10. `Section` - 34 edges

## Surprising Connections (you probably didn't know these)
- `Combobox reutilizable` --references--> `SearchCombobox()`  [INFERRED]
  docs/acceptance/formularios-ui.md → frontend/src/components/ui/search-combobox.tsx
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Formularios administrativos en modal` --references--> `FormDialog()`  [INFERRED]
  docs/acceptance/formularios-ui.md → frontend/src/components/ui/form-dialog.tsx

## Import Cycles
- None detected.

## Communities (109 total, 25 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.14
Nodes (33): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada (+25 more)

### Community 1 - "serializers.py"
Cohesion: 0.09
Nodes (24): AcademicYear, Meta, Assignment, Meta, AttendanceAudit, Meta, ContentFollowUp, Meta (+16 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.16
Nodes (27): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+19 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "Enrollment"
Cohesion: 0.11
Nodes (18): active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date(), parse_shift() (+10 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.19
Nodes (21): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, E0 verificada técnicamente y lista para prueba docente, Histórico E0 antes de habilitar Docker no vigente (+13 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.11
Nodes (19): API, Contrato E7 — diario, anecdótico y portafolio privado, Entidades, Política y límites, Tipos de respuesta comunes, assignment, closedPeriod, evaluation (+11 more)

### Community 9 - "journal-page.tsx"
Cohesion: 0.14
Nodes (32): JournalEditor(), readCurrent(), save(), Node, Plan, emptyPage, JournalExport(), download() (+24 more)

### Community 10 - "pages.tsx"
Cohesion: 0.11
Nodes (41): Formularios administrativos en modal, currentAcademicYear(), EnrollmentsPage(), queryPath(), QuickEnrollment(), submit(), SectionSearch(), StudentSearch() (+33 more)

### Community 11 - "api.py"
Cohesion: 0.08
Nodes (17): apply_grade_cells(), assignment_column_labels(), assignment_report_csv(), csv_cell(), csv_response(), format_decimal(), format_report_value(), GradeViewSet (+9 more)

### Community 12 - "SafeCrudTests"
Cohesion: 0.06
Nodes (6): SafeCrudTests, ClosedWriteBlockTests, ClosureTests, ReopenTests, ReportTests, SectionReportTests

### Community 13 - "assignment_final"
Cohesion: 0.10
Nodes (13): AssignmentViewSet, build_assignment_report(), build_section_report(), period_subtotal(), period_weights_complete(), section_report_context(), SectionViewSet, period_total() (+5 more)

### Community 14 - "vitest"
Cohesion: 0.07
Nodes (24): @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, permissions, section, student, year (+16 more)

### Community 15 - "reporting.py"
Cohesion: 0.12
Nodes (20): attendance_report(), _attendance_rows(), block_types(), _context_lines(), export_csv(), export_markdown(), export_pdf(), export_xlsx() (+12 more)

### Community 16 - "GradebookView"
Cohesion: 0.20
Nodes (16): evaluationsPath(), GradebookView(), confirmDiscard(), handleBack(), openCsv(), openEvalForm(), openPeriodForm(), openReport() (+8 more)

### Community 17 - ".login"
Cohesion: 0.10
Nodes (7): AdministrationTests, E1Base, EnrollmentAdministrationTests, EnrollmentVolumeSearchTests, SessionTests, StudentGenderTests, TeacherScopeTests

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

### Community 23 - "content-planner.tsx"
Cohesion: 0.06
Nodes (57): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+49 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "Button"
Cohesion: 0.08
Nodes (34): ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport(), loadPreview() (+26 more)

### Community 29 - "E8"
Cohesion: 0.18
Nodes (17): Dokploy y TLS real pendientes sin sesión autenticada acreditada, AC-E8-01, AC-E8-02, AC-E8-03, Acceso LAN solo de desarrollo sin acreditar TLS, Migración conciliada sin modificar fuentes, Entregas utilizables con aceptación, R08 (+9 more)

### Community 30 - "report_views.py"
Cohesion: 0.17
Nodes (12): accessible_templates(), assignment_scope(), attendance_scope(), IsDirector, parse_date(), report_kind(), report_payload(), ReportDataView (+4 more)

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
Nodes (26): AcademicYearsPage, adminPages(), AssignmentsPage, AuditPage, EnrollmentsPage, JournalPage, NavGroup, NavItem (+18 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "permissions.py"
Cohesion: 0.17
Nodes (13): attendance_conflict(), normalized_attendance_entries(), validate_active_enrollments(), validate_attendance_context(), can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers() (+5 more)

### Community 42 - "report-designer.tsx"
Cohesion: 0.10
Nodes (22): defaultElement(), ICONS, initialElements(), LABELS, makeId(), PaletteItem(), REPEATABLE, ReportTemplateDesigner() (+14 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.05
Nodes (36): AssignmentReportPeriod, AssignmentReportStudent, AssignmentReportStudentPeriod, AssignmentReportSummary, AssignmentResults, AttendanceEntry, AttendanceJustification, AttendanceSession (+28 more)

### Community 45 - "docs/roadmap.md"
Cohesion: 0.11
Nodes (38): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02 (+30 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "auth.tsx"
Cohesion: 0.11
Nodes (20): App(), AuthenticatedApp(), Splash(), anonymous, assignment, dashboard, directorSession, registrarSession (+12 more)

### Community 51 - "ReportSettings"
Cohesion: 0.17
Nodes (6): ReportSettings, Meta, ReportSettingsSerializer, Meta, ReportSettingsView, settings_payload()

### Community 53 - "ContentPlanViewSet"
Cohesion: 0.17
Nodes (9): ContentConflict, ContentPlanViewSet, linked_assignments(), node_structure(), visit(), owned_assignments(), plan_data(), summarize() (+1 more)

### Community 54 - "ensure_period_open"
Cohesion: 0.10
Nodes (14): closure_incomplete_response(), ensure_period_open(), grading_write_scope_error(), lock_period(), period_closure_status(), PeriodViewSet, recovery_not_eligible(), RecoveryViewSet (+6 more)

### Community 55 - "BaseResourceViewSet"
Cohesion: 0.08
Nodes (15): AcademicYearViewSet, BaseResourceViewSet, EnrollmentViewSet, StudentViewSet, SubjectViewSet, teacher_section_ids(), TeacherViewSet, CatalogPermission (+7 more)

### Community 56 - "deletion.py"
Cohesion: 0.06
Nodes (29): board_column(), FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column(), visible_trackable_order() (+21 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.18
Nodes (11): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación, `rubric-evaluations/` (+3 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "django_db"
Cohesion: 0.09
Nodes (15): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+7 more)

### Community 62 - "EvaluationViewSet"
Cohesion: 0.09
Nodes (17): build_rubric_rows(), csv_error(), EvaluationViewSet, is_blank_row(), normalize_header(), parse_csv_rows(), read_csv_file(), validate_grade_value() (+9 more)

### Community 63 - "RubricEvaluation"
Cohesion: 0.16
Nodes (6): Rubric, Meta, RubricEvaluation, Meta, E4Base, RubricVersioningTests

### Community 64 - "assignment_final"
Cohesion: 0.10
Nodes (7): apply_recovery(), assignment_final(), quantize_places(), rubric_score(), validate_weight(), GradingCalculationTests, GradingE4CalculationTests

### Community 65 - "package.json"
Cohesion: 0.06
Nodes (47): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3 (+39 more)

### Community 66 - "user_roles"
Cohesion: 0.16
Nodes (8): AuditPermission, JournalPermission, AssignmentPermission, AttendancePermission, EnrollmentPermission, RolePermission, TeacherPermission, user_roles()

### Community 67 - "journal.py"
Cohesion: 0.19
Nodes (9): EntryExportFilter, IdentityFilter, JournalCreate, JournalFilters, JournalPatch, JournalVersion, JournalWrite, PortfolioFilters (+1 more)

### Community 68 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 69 - "serializers.py"
Cohesion: 0.07
Nodes (20): AttendanceSessionViewSet, AttendanceEntry, Meta, AttendanceSession, Meta, ClosureAudit, Meta, AssignmentSerializer (+12 more)

### Community 70 - "AttendanceView"
Cohesion: 0.20
Nodes (16): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+8 more)

### Community 71 - "Button"
Cohesion: 0.12
Nodes (26): FieldDef, Identified, LoadState, Option, ResourcePanelProps, ConfirmDelete(), HealthPanel(), checkHealth() (+18 more)

### Community 72 - "normalize_template_config"
Cohesion: 0.32
Nodes (5): ReportTemplateSerializer, Meta, element_id(), get_report_settings(), normalize_template_config()

### Community 73 - "SearchCombobox"
Cohesion: 0.20
Nodes (13): UX acordada, RosterStudentCombobox(), RosterStudentComboboxProps, ComboboxOption, normalize(), SearchCombobox(), choose(), onKeyDown() (+5 more)

### Community 74 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 75 - "RubricCriterionSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 76 - "docs/INDEX.md"
Cohesion: 0.17
Nodes (10): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador, Comprobaciones, Ejecución, Evidencia — rediseño de avisos, Alcance aprobado (+2 more)

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.11
Nodes (16): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación, Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F (+8 more)

### Community 78 - "AttendanceJustification"
Cohesion: 0.22
Nodes (4): AttendanceJustification, Meta, AttendanceJustificationViewSet, JustificationUpdateSerializer

### Community 79 - "JournalEntryViewSet"
Cohesion: 0.08
Nodes (22): conceal(), journal_pdf(), text(), JournalConflict, JournalEntryViewSet, JournalPortfolioConflict, JournalRevisionSerializer, Meta (+14 more)

### Community 80 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.29
Nodes (6): Comandos y resultados, Diseñador visual, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas, Justificantes, Reportes

### Community 81 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 83 - "health"
Cohesion: 0.57
Nodes (3): health(), overview(), ready()

### Community 84 - "tasks/E7.md"
Cohesion: 0.33
Nodes (7): AC-E7-01, AC-E7-02, AC-E7-03, E7-01, E7-02, E7-03, E7-04

### Community 85 - "KanbanTask"
Cohesion: 0.24
Nodes (5): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta

### Community 87 - "RubricEvaluationViewSet"
Cohesion: 0.29
Nodes (4): RubricEvaluationViewSet, RubricEvaluationCreateSerializer, RubricEvaluationSerializer, Meta

### Community 88 - "teacher-home.tsx"
Cohesion: 0.09
Nodes (25): ATTENDANCE_OPTIONS, CellKey, closurePendingGroups(), dateBounds(), defaultAttendanceDate(), DraftStatus, GradePreviewRow, GradeValue (+17 more)

### Community 90 - "Skill Registry — teacherApp2.00"
Cohesion: 0.33
Nodes (5): Contract, Loading protocol, Skill Registry — teacherApp2.00, Skills, Sources scanned

### Community 91 - "seed_demo.py"
Cohesion: 0.15
Nodes (6): Command, image_file(), Evaluation, Meta, ReportTemplate, Meta

### Community 92 - "dashboard-home.test.tsx"
Cohesion: 0.40
Nodes (5): coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard

### Community 95 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 96 - "Evidencia — matrícula ágil"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — matrícula ágil, Flujo comprobado, Verificación

### Community 100 - "RubricPanel"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 101 - "RecoveryPanel"
Cohesion: 0.14
Nodes (22): applyRecovery(), buildDraft(), describeActionError(), formatGrade(), gradeBaseline(), applyPeriodUpdate(), createEvaluation(), saveGrades() (+14 more)

### Community 102 - "CsvPanel"
Cohesion: 0.17
Nodes (7): ClosePeriodDialog(), CsvPanel(), confirmImport(), resetFileKeepSuccess(), formatTimestamp(), PeriodClosurePanel(), useEscape()

### Community 103 - "describeError"
Cohesion: 0.19
Nodes (16): exportFile(), describeError(), ErrorPanel(), createPeriod(), JustificationControl(), download(), upload(), validate() (+8 more)

### Community 105 - "Evidencia — formularios buscables y modales"
Cohesion: 0.29
Nodes (7): Alcance implementado, Backend, Combobox reutilizable, Evidencia — formularios buscables y modales, Limitaciones y pendientes, Listas grandes, Verificación

### Community 106 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.50
Nodes (4): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula

### Community 107 - "ADR 0003 — Jerarquía institucional y matrícula"
Cohesion: 0.50
Nodes (4): ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

## Knowledge Gaps
- **421 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+416 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 716 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E0` connect `E8` to `acceptance/E0.md`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `JournalTests` (e.g. with `JournalEntryViewSet` and `AcademicYear`) actually correct?**
  _`JournalTests` has 8 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _421 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.13630229419703105 - nodes in this community are weakly interconnected._
- **Why does `AC-E0-03` connect `acceptance/E0.md` to `E8`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09471153846153846 - nodes in this community are weakly interconnected._
- **Why does `E1` connect `E8` to `E1 implementada y verificada técnicamente con aceptación pendiente`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._