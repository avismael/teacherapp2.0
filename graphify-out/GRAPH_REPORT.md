# Graph Report - teacherApp2.00  (2026-11-04)

## Corpus Check
- 196 files · ~132,476 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 8, .css 3, .lock 1)

## Summary
- 2442 nodes · 6061 edges · 120 communities (92 shown, 28 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 473 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6ccb40bf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- models.py
- smoke-production.py
- tasks/E2.md
- environment
- Enrollment
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- journal-page.tsx
- pages.tsx
- Assignment
- .make_period
- action
- vitest
- reporting.py
- 0015_reportsettings_graphic_blocks.py
- .login
- dashboard-home.tsx
- docs/roadmap.md
- environment
- ReadinessTests
- admin.py
- content-planner.tsx
- .login
- .login
- TeachingSessionAuthentication
- Button
- apps.py
- E7
- report_views.py
- with
- frontend
- compilerOptions
- App.tsx
- components.json
- AttendanceSessionViewSet
- JournalTests
- SafeCrudTests
- teacher-home.tsx
- ReportApiTests
- E3
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- auth.tsx
- .login
- 0009_merge_content_plan_duplicates.py
- ContentPlanViewSet
- ensure_period_open
- api.py
- deletion.py
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- django_db
- is_teacher
- Period
- assignment_final
- package.json
- IsDirector
- journal.py
- Contrato — reportes académicos y diseñador
- PeriodSerializer
- api.ts
- Button
- ReportTests
- conduct-page.tsx
- Planificación curricular (adaptación aprobada)
- JournalEntryRevision
- docs/INDEX.md
- Aceptación técnica — Navegación y dashboard
- EvaluationViewSet
- JournalEntryViewSet
- Evidencia — reportes académicos, justificantes y diseñador
- scripts
- conduct_exports.py
- health
- Aceptación técnica — Navegación y dashboard
- KanbanTask
- AttendanceJustificationSerializer
- AttendanceView
- E5Base
- ReportTemplateViewSet
- Skill Registry — teacherApp2.00
- Command
- dashboard-home.test.tsx
- JournalSerializer
- Student
- Evidencia — navegación docente por módulos
- Evidencia — matrícula ágil
- JournalRaceTests
- ResizeObserverStub
- office-report-center.test.tsx
- report-center.test.tsx
- GradebookView
- validate_grade_value
- ReportSettings
- Evidencia — CRUD seguro
- Evidencia — formularios buscables y modales
- Evidencia — jerarquía y matrícula
- AttendanceJustificationViewSet
- JournalRevisionQuerySet
- ConductBase
- serialize_session
- apply_recovery
- RubricLevel
- EvaluationSerializer
- conduct-page.test.tsx
- TeacherSerializer
- App
- Contrato — Convivencia escolar (Instrumentos 001 y 002)
- Convivencia escolar — Instrumentos 001 y 002
- ADR 0003 — Jerarquía institucional y matrícula

## God Nodes (most connected - your core abstractions)
1. `Button` - 72 edges
2. `Enrollment` - 61 edges
3. `Alert` - 61 edges
4. `E1` - 51 edges
5. `Assignment` - 48 edges
6. `Section` - 41 edges
7. `Student` - 39 edges
8. `ContentTrackingTests` - 39 edges
9. `GradebookView()` - 39 edges
10. `SafeCrudTests` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Combobox reutilizable` --references--> `SearchCombobox()`  [INFERRED]
  docs/acceptance/formularios-ui.md → frontend/src/components/ui/search-combobox.tsx
- `Eliminación` --references--> `ContentBoardOrder`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Auditoría` --references--> `DeletionAudit`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py

## Import Cycles
- None detected.

## Communities (120 total, 28 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.15
Nodes (32): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada, Aislamiento docente de asignaciones y nómina (+24 more)

### Community 1 - "models.py"
Cohesion: 0.07
Nodes (38): FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column(), deletion_blockers(), safe_delete() (+30 more)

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
Cohesion: 0.21
Nodes (12): active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date(), parse_shift() (+4 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.17
Nodes (25): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+17 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.10
Nodes (21): API, Contrato E7 — anecdótico y diario reflexivo privados, Entidades, Política y límites, Tipos de respuesta comunes, assignment, closedPeriod, evaluation (+13 more)

### Community 9 - "journal-page.tsx"
Cohesion: 0.12
Nodes (32): Formularios administrativos en modal, UX acordada, JournalEditor(), readCurrent(), save(), JournalMode, Node, Plan (+24 more)

### Community 10 - "pages.tsx"
Cohesion: 0.12
Nodes (36): EnrollmentsPage(), TransferControl(), transfer(), AcademicYearsPage(), AssignmentsPage(), AuditPage(), SectionsPage(), StudentsPage() (+28 more)

### Community 11 - "Assignment"
Cohesion: 0.08
Nodes (22): accessible_sections(), _add_sex(), can_access_section(), card_payload(), code_label(), ConductCardView, ConductCorrectSerializer, ConductCreateSerializer (+14 more)

### Community 13 - "action"
Cohesion: 0.15
Nodes (6): assignment_column_labels(), assignment_report_csv(), closure_incomplete_response(), format_report_value(), PeriodViewSet, section_report_csv()

### Community 14 - "vitest"
Cohesion: 0.14
Nodes (12): @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, permissions, section, student, year, health (+4 more)

### Community 15 - "reporting.py"
Cohesion: 0.14
Nodes (18): _attendance_rows(), block_types(), _context_lines(), export_csv(), export_markdown(), export_pdf(), export_xlsx(), institution_logo_path() (+10 more)

### Community 17 - ".login"
Cohesion: 0.12
Nodes (5): AdministrationTests, EnrollmentAdministrationTests, SessionTests, StudentGenderTests, TeacherScopeTests

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.18
Nodes (19): attendanceBadge(), Counts(), currentShift(), DashboardHome(), copyInstitutional(), institutionalCopy(), describe(), formatDate() (+11 more)

### Community 19 - "docs/roadmap.md"
Cohesion: 0.09
Nodes (32): Comprobado, Evidencia — Convivencia escolar 001/002, Pendientes, Verificación técnica, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01 (+24 more)

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.17
Nodes (17): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+9 more)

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
Cohesion: 0.05
Nodes (53): @dnd-kit/core@^6.3.1, @dnd-kit/utilities@^3.2.2, ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter() (+45 more)

### Community 29 - "E7"
Cohesion: 0.11
Nodes (25): Semilla demo condicionada a DEBUG, AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes (+17 more)

### Community 30 - "report_views.py"
Cohesion: 0.18
Nodes (13): accessible_templates(), attendance_scope(), JustificationUpdateSerializer, parse_date(), report_kind(), report_payload(), ReportDataView, ReportExportView (+5 more)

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
Cohesion: 0.13
Nodes (27): AcademicYearsPage, adminPages(), AssignmentsPage, AuditPage, ConductPage, EnrollmentsPage, JournalPage, NavGroup (+19 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "AttendanceSessionViewSet"
Cohesion: 0.14
Nodes (10): attendance_conflict(), AttendanceSessionViewSet, normalized_attendance_entries(), validate_active_enrollments(), AttendanceSession, Meta, AttendanceSessionCorrectionSerializer, AttendanceSessionCreateSerializer (+2 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.04
Nodes (70): ATTENDANCE_OPTIONS, buildDraft(), CellKey, ClosePeriodDialog(), closurePendingGroups(), dateBounds(), defaultAttendanceDate(), DraftStatus (+62 more)

### Community 45 - "E3"
Cohesion: 0.31
Nodes (12): AC-E3-01, AC-E3-02, AC-E3-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación, R03, E3, E3-01 (+4 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.12
Nodes (14): ClosureAudit, Meta, ClosureAuditSerializer, Meta, Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/` (+6 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "auth.tsx"
Cohesion: 0.11
Nodes (18): react-dom@^19.1.0, anonymous, assignment, dashboard, directorSession, registrarSession, renderApp(), roster (+10 more)

### Community 53 - "ContentPlanViewSet"
Cohesion: 0.13
Nodes (12): board_column(), ContentConflict, ContentPlanViewSet, linked_assignments(), node_structure(), visit(), owned_assignments(), plan_data() (+4 more)

### Community 54 - "ensure_period_open"
Cohesion: 0.24
Nodes (5): ensure_period_open(), grading_write_scope_error(), lock_period(), validate_recovery_eligibility(), validate_recovery_enrollment()

### Community 55 - "api.py"
Cohesion: 0.04
Nodes (57): AcademicYearViewSet, apply_grade_cells(), AssignmentViewSet, BaseResourceViewSet, build_assignment_report(), build_section_report(), EnrollmentViewSet, GradeViewSet (+49 more)

### Community 56 - "deletion.py"
Cohesion: 0.07
Nodes (20): AuditPermission, CannotDelete, DeletionAuditSerializer, Meta, DeletionAuditViewSet, PeriodClosed, KanbanPermission, TaskChangeSerializer (+12 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.17
Nodes (12): recovery_not_eligible(), Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación (+4 more)

### Community 59 - "Recursos"
Cohesion: 0.17
Nodes (10): GradingRule, Meta, Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos (+2 more)

### Community 61 - "django_db"
Cohesion: 0.09
Nodes (15): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+7 more)

### Community 62 - "is_teacher"
Cohesion: 0.17
Nodes (6): section_report_context(), validate_attendance_context(), can_read_coordination_data(), is_coordination(), is_teacher(), assignment_scope()

### Community 63 - "Period"
Cohesion: 0.10
Nodes (10): Evaluation, Meta, Period, Meta, RubricEvaluation, Meta, E3Base, IntegrityTests (+2 more)

### Community 64 - "assignment_final"
Cohesion: 0.20
Nodes (4): period_subtotal(), assignment_final(), period_total(), GradingCalculationTests

### Community 65 - "package.json"
Cohesion: 0.11
Nodes (23): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@~5.8.3 (+15 more)

### Community 67 - "journal.py"
Cohesion: 0.13
Nodes (9): EntryExportFilter, IdentityFilter, JournalCreate, JournalFilters, JournalPatch, JournalPermission, JournalVersion, JournalWrite (+1 more)

### Community 68 - "Contrato — reportes académicos y diseñador"
Cohesion: 0.20
Nodes (11): journal_pdf(), text(), Asistencia, Contrato — reportes académicos y diseñador, Exportaciones, `GET reports/`, `GET reports/export/`, Justificantes (+3 more)

### Community 69 - "PeriodSerializer"
Cohesion: 0.22
Nodes (3): clean_date_range(), PeriodSerializer, Meta

### Community 70 - "api.ts"
Cohesion: 0.16
Nodes (15): ConfirmDelete(), permissions, Board, columns, Task, TaskStatus, EditField, RecordActions() (+7 more)

### Community 71 - "Button"
Cohesion: 0.06
Nodes (47): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/sortable@^9.0.0, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0, tailwind-merge@^3.3.0 (+39 more)

### Community 73 - "conduct-page.tsx"
Cohesion: 0.17
Nodes (19): allPages(), codeLabel(), CODES, ConductPage(), download(), loadMonthly(), voidEvent(), displayDate() (+11 more)

### Community 74 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 75 - "JournalEntryRevision"
Cohesion: 0.25
Nodes (4): JournalRevisionSerializer, Meta, JournalEntryRevision, Meta

### Community 76 - "docs/INDEX.md"
Cohesion: 0.15
Nodes (10): Auditoría, Contrato CRUD seguro, Edición, Eliminación, Interfaz, Entregas utilizables con aceptación, E8, Alcance aprobado (+2 more)

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.18
Nodes (8): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación, Contrato — Dashboard de inicio, Parámetros y permisos, Respuesta, Semántica

### Community 78 - "EvaluationViewSet"
Cohesion: 0.20
Nodes (8): csv_cell(), csv_error(), csv_response(), EvaluationViewSet, format_decimal(), normalize_header(), parse_csv_rows(), read_csv_file()

### Community 79 - "JournalEntryViewSet"
Cohesion: 0.18
Nodes (6): conceal(), JournalConflict, JournalEntryViewSet, query_data(), snapshot(), validated()

### Community 80 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.29
Nodes (6): Comandos y resultados, Diseñador visual, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas, Justificantes, Reportes

### Community 81 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 82 - "conduct_exports.py"
Cohesion: 0.22
Nodes (5): card_pdf(), _header(), monthly_pdf(), _response(), _text()

### Community 83 - "health"
Cohesion: 0.60
Nodes (3): health(), overview(), ready()

### Community 84 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 85 - "KanbanTask"
Cohesion: 0.30
Nodes (4): board_data(), KanbanViewSet, TaskSerializer, Meta

### Community 87 - "AttendanceView"
Cohesion: 0.20
Nodes (16): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+8 more)

### Community 88 - "E5Base"
Cohesion: 0.19
Nodes (3): ClosureAuditTests, E5Base, ReopenTests

### Community 90 - "Skill Registry — teacherApp2.00"
Cohesion: 0.33
Nodes (5): Contract, Loading protocol, Skill Registry — teacherApp2.00, Skills, Sources scanned

### Community 91 - "Command"
Cohesion: 0.17
Nodes (7): Command, image_file(), AttendanceJustification, Meta, ReportTemplate, Meta, attendance_report()

### Community 92 - "dashboard-home.test.tsx"
Cohesion: 0.40
Nodes (5): coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard

### Community 94 - "Student"
Cohesion: 0.14
Nodes (6): Student, Meta, E1Base, EnrollmentTransferTests, EnrollmentVolumeSearchTests, E2Base

### Community 95 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 96 - "Evidencia — matrícula ágil"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — matrícula ágil, Flujo comprobado, Verificación

### Community 98 - "ResizeObserverStub"
Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^6.6.3, ResizeObserverStub, @testing-library/jest-dom

### Community 99 - "office-report-center.test.tsx"
Cohesion: 0.29
Nodes (5): config, enrollment, report, section, settings

### Community 100 - "report-center.test.tsx"
Cohesion: 0.29
Nodes (5): assignment, config, report, settings, student

### Community 101 - "GradebookView"
Cohesion: 0.06
Nodes (69): applyRecovery(), buildSelections(), computeRubricScore(), criteriaToDraft(), CsvPanel(), confirmImport(), exportFile(), resetFileKeepSuccess() (+61 more)

### Community 102 - "validate_grade_value"
Cohesion: 0.13
Nodes (7): build_rubric_rows(), is_blank_row(), validate_grade_value(), validate_weight(), GradeCellSerializer, RubricLevelSerializer, Meta

### Community 103 - "ReportSettings"
Cohesion: 0.18
Nodes (9): ReportSettings, Meta, ReportSettingsView, ReportTemplateSerializer, Meta, settings_payload(), element_id(), get_report_settings() (+1 more)

### Community 104 - "Evidencia — CRUD seguro"
Cohesion: 0.21
Nodes (7): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador, Comprobaciones, Ejecución, Evidencia — rediseño de avisos

### Community 105 - "Evidencia — formularios buscables y modales"
Cohesion: 0.29
Nodes (7): Alcance implementado, Backend, Combobox reutilizable, Evidencia — formularios buscables y modales, Limitaciones y pendientes, Listas grandes, Verificación

### Community 106 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.50
Nodes (4): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula

### Community 107 - "AttendanceJustificationViewSet"
Cohesion: 0.16
Nodes (3): AttendanceJustificationViewSet, ReportSettingsSerializer, Meta

### Community 110 - "serialize_session"
Cohesion: 0.24
Nodes (6): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView

### Community 111 - "apply_recovery"
Cohesion: 0.20
Nodes (4): apply_recovery(), quantize_places(), rubric_score(), GradingE4CalculationTests

### Community 112 - "RubricLevel"
Cohesion: 0.24
Nodes (5): RubricLevelInline, RubricLevel, Meta, RubricSerializer, Meta

### Community 113 - "EvaluationSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 114 - "conduct-page.test.tsx"
Cohesion: 0.29
Nodes (5): assignment, enrollment, event, monthly, section

### Community 116 - "App"
Cohesion: 0.47
Nodes (5): App(), AuthenticatedApp(), Splash(), LoginPage(), useAuth()

### Community 117 - "Contrato — Convivencia escolar (Instrumentos 001 y 002)"
Cohesion: 0.40
Nodes (4): API, Contrato — Convivencia escolar (Instrumentos 001 y 002), Modelo y permisos, PDFs

### Community 118 - "Convivencia escolar — Instrumentos 001 y 002"
Cohesion: 0.40
Nodes (4): Convivencia escolar — Instrumentos 001 y 002, Log, Specs, Tasks

### Community 119 - "ADR 0003 — Jerarquía institucional y matrícula"
Cohesion: 0.50
Nodes (4): ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

## Knowledge Gaps
- **444 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+439 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 751 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `E1 implementada y verificada técnicamente con aceptación pendiente` to `acceptance/E0.md`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _444 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.14615384615384616 - nodes in this community are weakly interconnected._
- **Why does `E2` connect `tasks/E2.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `acceptance/E0.md`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Should `models.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06925418569254185 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._