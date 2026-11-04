# Graph Report - teacherApp2.00  (2026-11-03)

## Corpus Check
- 186 files · ~125,038 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 8, .css 2, .lock 1)

## Summary
- 2329 nodes · 5772 edges · 109 communities (82 shown, 27 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 446 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f0e43680`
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
- GradeViewSet
- .make_period
- assignment_final
- vitest
- reporting.py
- test_e5.py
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
- Recovery
- Period
- assignment_final
- package.json
- permissions.py
- journal.py
- Contrato — reportes académicos y diseñador
- serializers.py
- docs/requisitos.md
- Button
- ReportTests
- enrollment-panel.tsx
- Planificación curricular (adaptación aprobada)
- JournalEntryRevision
- docs/INDEX.md
- Aceptación técnica — Navegación y dashboard
- SectionReportTests
- JournalEntryViewSet
- Evidencia — reportes académicos, justificantes y diseñador
- scripts
- E5Base
- health
- Aceptación técnica — Navegación y dashboard
- KanbanTask
- AttendanceJustificationSerializer
- RubricEvaluationViewSet
- ReopenTests
- ReportTemplateViewSet
- Skill Registry — teacherApp2.00
- Command
- dashboard-home.test.tsx
- JournalSerializer
- AcademicYear
- Evidencia — navegación docente por módulos
- Evidencia — matrícula ágil
- JournalRaceTests
- ResizeObserverStub
- office-report-center.test.tsx
- report-center.test.tsx
- GradebookView
- content-planner.test.tsx
- Contrato CRUD seguro
- Evidencia — CRUD seguro
- Evidencia — formularios buscables y modales
- Evidencia — jerarquía y matrícula
- Evidencia — rediseño de avisos
- JournalRevisionQuerySet

## God Nodes (most connected - your core abstractions)
1. `Button` - 68 edges
2. `Alert` - 58 edges
3. `Enrollment` - 55 edges
4. `E1` - 51 edges
5. `Assignment` - 44 edges
6. `ContentTrackingTests` - 39 edges
7. `GradebookView()` - 39 edges
8. `SafeCrudTests` - 36 edges
9. `JournalTests` - 36 edges
10. `Section` - 34 edges

## Surprising Connections (you probably didn't know these)
- `Combobox reutilizable` --references--> `SearchCombobox()`  [INFERRED]
  docs/acceptance/formularios-ui.md → frontend/src/components/ui/search-combobox.tsx
- `Eliminación` --references--> `ContentBoardOrder`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Auditoría` --references--> `DeletionAudit`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py

## Import Cycles
- None detected.

## Communities (109 total, 27 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.13
Nodes (36): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, Dokploy y TLS real pendientes sin sesión autenticada acreditada, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada (+28 more)

### Community 1 - "models.py"
Cohesion: 0.10
Nodes (24): Assignment, Meta, AttendanceEntry, Meta, ContentFollowUp, Meta, ContentNode, Meta (+16 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.26
Nodes (22): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+14 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "Enrollment"
Cohesion: 0.13
Nodes (18): period_closure_status(), board_column(), visible_trackable_order(), visit(), active_by_section(), attendance_counts(), coordination_block(), DashboardView (+10 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.19
Nodes (21): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, E0 verificada técnicamente y lista para prueba docente, Histórico E0 antes de habilitar Docker no vigente (+13 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.10
Nodes (21): API, Contrato E7 — anecdótico y diario reflexivo privados, Entidades, Política y límites, Tipos de respuesta comunes, assignment, closedPeriod, evaluation (+13 more)

### Community 9 - "journal-page.tsx"
Cohesion: 0.12
Nodes (33): JournalEditor(), readCurrent(), save(), JournalMode, Node, Plan, emptyPage, JournalExport() (+25 more)

### Community 10 - "pages.tsx"
Cohesion: 0.13
Nodes (28): Alcance implementado, Combobox reutilizable, Formularios administrativos en modal, Listas grandes, AcademicYearsPage(), AssignmentsPage(), AuditPage(), SectionsPage() (+20 more)

### Community 11 - "GradeViewSet"
Cohesion: 0.36
Nodes (4): apply_grade_cells(), GradeViewSet, grading_conflict(), GradeBulkSerializer

### Community 13 - "assignment_final"
Cohesion: 0.11
Nodes (16): assignment_column_labels(), assignment_report_csv(), AssignmentViewSet, build_assignment_report(), build_section_report(), format_report_value(), period_weights_complete(), section_report_context() (+8 more)

### Community 14 - "vitest"
Cohesion: 0.14
Nodes (12): @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, permissions, section, student, year, health (+4 more)

### Community 15 - "reporting.py"
Cohesion: 0.07
Nodes (22): csv_cell(), csv_response(), format_decimal(), _attendance_rows(), block_types(), _context_lines(), element_id(), export_csv() (+14 more)

### Community 16 - "test_e5.py"
Cohesion: 0.11
Nodes (7): Migration, Migration, Migration, Migration, Migration, Section, Meta

### Community 17 - ".login"
Cohesion: 0.10
Nodes (9): Student, Meta, AdministrationTests, E1Base, EnrollmentAdministrationTests, EnrollmentVolumeSearchTests, SessionTests, StudentGenderTests (+1 more)

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.18
Nodes (19): attendanceBadge(), Counts(), currentShift(), DashboardHome(), copyInstitutional(), institutionalCopy(), describe(), formatDate() (+11 more)

### Community 19 - "docs/roadmap.md"
Cohesion: 0.19
Nodes (16): AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02, AC-E6-03, E5, E6 (+8 more)

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.06
Nodes (30): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+22 more)

### Community 23 - "content-planner.tsx"
Cohesion: 0.06
Nodes (52): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+44 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "Button"
Cohesion: 0.06
Nodes (47): ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport(), loadPreview() (+39 more)

### Community 29 - "E7"
Cohesion: 0.18
Nodes (17): AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, E7 (+9 more)

### Community 30 - "report_views.py"
Cohesion: 0.07
Nodes (28): ReportSettings, Meta, ReportTemplate, Meta, can_read_coordination_data(), is_teacher(), accessible_templates(), assignment_scope() (+20 more)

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

### Community 40 - "AttendanceSessionViewSet"
Cohesion: 0.23
Nodes (7): attendance_conflict(), AttendanceSessionViewSet, normalized_attendance_entries(), validate_active_enrollments(), validate_attendance_context(), AttendanceSessionCorrectionSerializer, AttendanceSessionCreateSerializer

### Community 43 - "teacher-home.tsx"
Cohesion: 0.04
Nodes (81): asSessionPage(), ATTENDANCE_OPTIONS, attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack() (+73 more)

### Community 45 - "E3"
Cohesion: 0.18
Nodes (19): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación (+11 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.11
Nodes (15): ClosureAudit, Meta, ClosureAuditSerializer, Meta, ClosureAuditTests, Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres (+7 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "auth.tsx"
Cohesion: 0.10
Nodes (22): react-dom@^19.1.0, App(), AuthenticatedApp(), Splash(), anonymous, assignment, dashboard, directorSession (+14 more)

### Community 53 - "ContentPlanViewSet"
Cohesion: 0.17
Nodes (9): ContentConflict, ContentPlanViewSet, linked_assignments(), node_structure(), visit(), owned_assignments(), plan_data(), summarize() (+1 more)

### Community 54 - "ensure_period_open"
Cohesion: 0.13
Nodes (9): closure_incomplete_response(), ensure_period_open(), grading_write_scope_error(), lock_period(), PeriodViewSet, RubricViewSet, validate_recovery_eligibility(), validate_recovery_enrollment() (+1 more)

### Community 55 - "api.py"
Cohesion: 0.08
Nodes (24): AcademicYearViewSet, BaseResourceViewSet, build_rubric_rows(), CsrfView, csv_error(), EnrollmentViewSet, is_blank_row(), LoginView (+16 more)

### Community 56 - "deletion.py"
Cohesion: 0.07
Nodes (17): FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column(), CannotDelete, deletion_blockers() (+9 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.17
Nodes (12): recovery_not_eligible(), Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación (+4 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "django_db"
Cohesion: 0.12
Nodes (10): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+2 more)

### Community 62 - "Recovery"
Cohesion: 0.20
Nodes (5): RecoveryViewSet, Recovery, Meta, RecoverySerializer, Meta

### Community 63 - "Period"
Cohesion: 0.10
Nodes (12): EvaluationViewSet, validate_grade_cells(), Evaluation, Meta, Period, Meta, Rubric, Meta (+4 more)

### Community 64 - "assignment_final"
Cohesion: 0.08
Nodes (10): period_subtotal(), assignment_final(), period_total(), quantize_places(), rubric_score(), validate_grade_value(), validate_weight(), GradeCellSerializer (+2 more)

### Community 65 - "package.json"
Cohesion: 0.11
Nodes (23): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@~5.8.3 (+15 more)

### Community 66 - "permissions.py"
Cohesion: 0.14
Nodes (16): AuditPermission, AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), CatalogPermission (+8 more)

### Community 67 - "journal.py"
Cohesion: 0.10
Nodes (11): DeletionAuditViewSet, EntryExportFilter, IdentityFilter, JournalCreate, JournalFilters, JournalPatch, JournalPermission, JournalVersion (+3 more)

### Community 68 - "Contrato — reportes académicos y diseñador"
Cohesion: 0.20
Nodes (11): journal_pdf(), text(), Asistencia, Contrato — reportes académicos y diseñador, Exportaciones, `GET reports/`, `GET reports/export/`, Justificantes (+3 more)

### Community 69 - "serializers.py"
Cohesion: 0.05
Nodes (22): AttendanceAudit, Meta, AcademicYearSerializer, Meta, AssignmentSerializer, Meta, AttendanceAuditSerializer, Meta (+14 more)

### Community 70 - "docs/requisitos.md"
Cohesion: 0.20
Nodes (9): Semilla demo condicionada a DEBUG, Privacidad y acceso a datos académicos, R00, R04, R05, R06, R07, R08 (+1 more)

### Community 71 - "Button"
Cohesion: 0.06
Nodes (52): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3 (+44 more)

### Community 73 - "enrollment-panel.tsx"
Cohesion: 0.10
Nodes (31): UX acordada, currentAcademicYear(), EnrollmentsPage(), queryPath(), QuickEnrollment(), submit(), SectionSearch(), StudentSearch() (+23 more)

### Community 74 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.18
Nodes (11): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+3 more)

### Community 75 - "JournalEntryRevision"
Cohesion: 0.25
Nodes (4): JournalRevisionSerializer, Meta, JournalEntryRevision, Meta

### Community 76 - "docs/INDEX.md"
Cohesion: 0.20
Nodes (6): Entregas utilizables con aceptación, E0, E8, Alcance aprobado, Criterios, CRUD — edición y eliminación segura

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.18
Nodes (8): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación, Contrato — Dashboard de inicio, Parámetros y permisos, Respuesta, Semántica

### Community 79 - "JournalEntryViewSet"
Cohesion: 0.18
Nodes (6): conceal(), JournalConflict, JournalEntryViewSet, query_data(), snapshot(), validated()

### Community 80 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.29
Nodes (6): Comandos y resultados, Diseñador visual, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas, Justificantes, Reportes

### Community 81 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 83 - "health"
Cohesion: 0.60
Nodes (3): health(), overview(), ready()

### Community 84 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 85 - "KanbanTask"
Cohesion: 0.24
Nodes (5): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta

### Community 87 - "RubricEvaluationViewSet"
Cohesion: 0.24
Nodes (5): RubricEvaluationViewSet, RubricEvaluation, Meta, RubricEvaluationSerializer, Meta

### Community 90 - "Skill Registry — teacherApp2.00"
Cohesion: 0.33
Nodes (5): Contract, Loading protocol, Skill Registry — teacherApp2.00, Skills, Sources scanned

### Community 91 - "Command"
Cohesion: 0.16
Nodes (7): Command, image_file(), AttendanceJustification, Meta, AttendanceSession, Meta, attendance_report()

### Community 92 - "dashboard-home.test.tsx"
Cohesion: 0.40
Nodes (5): coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard

### Community 94 - "AcademicYear"
Cohesion: 0.19
Nodes (4): AcademicYear, Meta, EnrollmentTransferTests, E2Base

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
Cohesion: 0.05
Nodes (68): applyRecovery(), buildSelections(), computeRubricScore(), criteriaToDraft(), CsvPanel(), confirmImport(), exportFile(), resetFileKeepSuccess() (+60 more)

### Community 102 - "content-planner.test.tsx"
Cohesion: 0.40
Nodes (5): assignments, json(), mockApi(), open(), plan

### Community 103 - "Contrato CRUD seguro"
Cohesion: 0.40
Nodes (5): Auditoría, Contrato CRUD seguro, Edición, Eliminación, Interfaz

### Community 104 - "Evidencia — CRUD seguro"
Cohesion: 0.50
Nodes (4): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador

### Community 105 - "Evidencia — formularios buscables y modales"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — formularios buscables y modales, Limitaciones y pendientes, Verificación

### Community 106 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.21
Nodes (8): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula, ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

### Community 107 - "Evidencia — rediseño de avisos"
Cohesion: 0.50
Nodes (3): Comprobaciones, Ejecución, Evidencia — rediseño de avisos

## Knowledge Gaps
- **421 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+416 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 714 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E0` connect `docs/INDEX.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `acceptance/E0.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _421 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.12657004830917876 - nodes in this community are weakly interconnected._
- **Why does `E3Base` connect `Period` to `models.py`, `Enrollment`, `test_e5.py`, `.login`, `.login`, `AcademicYear`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Should `models.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10338164251207729 - nodes in this community are weakly interconnected._
- **Why does `report_payload()` connect `report_views.py` to `models.py`, `Enrollment`, `assignment_final`, `test_e5.py`, `Command`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._