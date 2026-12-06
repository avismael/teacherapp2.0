# Graph Report - teacherApp2.00  (2026-12-05)

## Corpus Check
- 216 files · ~140,641 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 8, .css 4, .lock 1)

## Summary
- 2588 nodes · 6549 edges · 113 communities (88 shown, 25 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 507 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `96d77345`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- is_teacher
- smoke-production.py
- tasks/E2.md
- environment
- models.py
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- journal-page.tsx
- pages.tsx
- SectionRosterOrderTests
- SafeCrudTests
- E3
- dependencies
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
- document-template-model.ts
- apps.py
- docs/requisitos.md
- Grade
- with
- frontend
- compilerOptions
- App.tsx
- components.json
- journal.py
- JournalTests
- django_db_models_deletion
- teacher-home.tsx
- ReportApiTests
- permissions.py
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Evidencia — reportes académicos, justificantes y diseñador
- deletion.py
- devDependencies
- 0009_merge_content_plan_duplicates.py
- curriculum.py
- EvaluationViewSet
- package.json
- Evaluation
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- grading.py
- ContentTrackingTests
- JournalRevisionQuerySet
- E2Base
- vite.config.ts
- report_views.py
- EvaluationSerializer
- conduct.py
- SearchCombobox
- Cuentas demo (solo desarrollo)
- PeriodSerializer
- docs/INDEX.md
- alert.tsx
- report-center.tsx
- conduct-page.tsx
- scripts
- Contrato — reportes académicos y diseñador
- E3Base
- JournalEntryRevision
- api.ts
- JournalEntryViewSet
- JournalSerializer
- RecoveryPanel
- conduct_exports.py
- health
- Aceptación técnica — Navegación y dashboard
- ordered_section_roster
- EnrollmentTransferTests
- AttendanceView
- ResizeObserverStub
- JournalConflict
- seed_demo.py
- Evidencia — formularios buscables y modales
- vitest
- ConductBase
- GradebookView
- RubricPanel
- api.py
- JournalRaceTests
- Recursos
- SectionEnrollmentImportTests
- teacher-home.tsx
- KanbanViewSet
- Contrato — Convivencia escolar (Instrumentos 001 y 002)
- Evidencia — navegación docente por módulos
- Evidencia — matrícula ágil
- Evidencia — Convivencia escolar 001/002
- Convivencia escolar — Instrumentos 001 y 002
- Evidencia — jerarquía y matrícula
- Convivencia escolar — Instrumentos 001 y 002
- Section roster order
- describeError
- Document template editor
- AttendanceJustificationSerializer

## God Nodes (most connected - your core abstractions)
1. `Button` - 78 edges
2. `Enrollment` - 72 edges
3. `Alert` - 67 edges
4. `Assignment` - 52 edges
5. `E1` - 51 edges
6. `Student` - 47 edges
7. `Section` - 45 edges
8. `ContentTrackingTests` - 39 edges
9. `GradebookView()` - 39 edges
10. `Grade` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Auditoría` --references--> `DeletionAudit`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Justificantes` --references--> `validated()`  [INFERRED]
  docs/api-reportes.md → backend/core/journal.py
- `Combobox reutilizable` --references--> `SearchCombobox()`  [INFERRED]
  docs/acceptance/formularios-ui.md → frontend/src/components/ui/search-combobox.tsx

## Import Cycles
- 2-file cycle: `frontend/src/components/reports/document-report-preview.tsx -> frontend/src/components/reports/document-template-editor.tsx -> frontend/src/components/reports/document-report-preview.tsx`

## Communities (113 total, 25 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.20
Nodes (27): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aislamiento docente de asignaciones y nómina, Verificación automatizada E1 con 19 pruebas backend y 12 frontend (+19 more)

### Community 1 - "is_teacher"
Cohesion: 0.12
Nodes (13): attendance_conflict(), normalized_attendance_entries(), RecoveryViewSet, section_report_context(), validate_active_enrollments(), validate_attendance_context(), can_read_coordination_data(), is_coordination() (+5 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.23
Nodes (23): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+15 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "models.py"
Cohesion: 0.08
Nodes (33): AttendanceSessionViewSet, AcademicYear, Meta, Assignment, Meta, AttendanceAudit, Meta, AttendanceEntry (+25 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.12
Nodes (30): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+22 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.11
Nodes (19): API, Contrato E7 — anecdótico y diario reflexivo privados, Entidades, Política y límites, Tipos de respuesta comunes, assignment, closedPeriod, evaluation (+11 more)

### Community 9 - "journal-page.tsx"
Cohesion: 0.12
Nodes (31): JournalEditor(), readCurrent(), save(), JournalMode, Node, Plan, emptyPage, JournalExport() (+23 more)

### Community 10 - "pages.tsx"
Cohesion: 0.09
Nodes (57): currentAcademicYear(), EnrollmentsPage(), queryPath(), QuickEnrollment(), submit(), SectionSearch(), StudentSearch(), TransferControl() (+49 more)

### Community 12 - "SafeCrudTests"
Cohesion: 0.05
Nodes (9): AcademicPDFRegressionTests, SafeCrudTests, ClosedWriteBlockTests, ClosureTests, ReopenTests, ReportTests, SectionReportTests, ReportDocumentTests (+1 more)

### Community 13 - "E3"
Cohesion: 0.16
Nodes (20): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación (+12 more)

### Community 14 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0 (+8 more)

### Community 15 - "reporting.py"
Cohesion: 0.08
Nodes (29): _error(), import_section_enrollments(), _read_rows(), _validate(), _academic_accent_uses_dark_ink(), _academic_note_rows(), _academic_notes_tables(), _attendance_rows() (+21 more)

### Community 16 - "test_e5.py"
Cohesion: 0.15
Nodes (6): ClosureAudit, Meta, ClosureAuditSerializer, Meta, ClosureAuditTests, E5Base

### Community 17 - ".login"
Cohesion: 0.08
Nodes (13): DeletionAudit, Meta, Enrollment, Meta, Student, Meta, AdministrationTests, E1Base (+5 more)

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.13
Nodes (24): attendanceBadge(), Counts(), currentShift(), DashboardHome(), copyInstitutional(), institutionalCopy(), describe(), formatDate() (+16 more)

### Community 19 - "docs/roadmap.md"
Cohesion: 0.10
Nodes (35): AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02, AC-E6-03, AC-E7-01, AC-E7-02 (+27 more)

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.07
Nodes (29): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+21 more)

### Community 23 - "content-planner.tsx"
Cohesion: 0.06
Nodes (57): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+49 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.08
Nodes (6): EvaluationTests, GradeBulkTests, GradingRuleApiTests, IntegrityTests, PeriodTests, ResultsTests

### Community 27 - "document-template-model.ts"
Cohesion: 0.10
Nodes (32): DocumentReportPreview(), COMMANDS, DocumentTemplateEditor(), save(), starter(), TemplateDesignerProps, availableFields(), BLOCK_FIELDS (+24 more)

### Community 29 - "docs/requisitos.md"
Cohesion: 0.22
Nodes (8): Semilla demo condicionada a DEBUG, Privacidad y acceso a datos académicos, R00, R04, R05, R06, R07, RT04

### Community 30 - "Grade"
Cohesion: 0.16
Nodes (15): period_closure_status(), active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date() (+7 more)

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
Cohesion: 0.07
Nodes (47): AcademicYearsPage, adminPages(), App(), AssignmentsPage, AuditPage, AuthenticatedApp(), ConductPage, EnrollmentsPage (+39 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "journal.py"
Cohesion: 0.20
Nodes (9): EntryExportFilter, IdentityFilter, JournalCreate, JournalFilters, JournalPatch, JournalPermission, JournalVersion, JournalWrite (+1 more)

### Community 42 - "django_db_models_deletion"
Cohesion: 0.06
Nodes (20): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+12 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.05
Nodes (47): ReportSettingsPage, BLOCK_LABELS, BLOCKS, ReportSettingsModal(), update(), updateAllowed(), KINDS, settings (+39 more)

### Community 45 - "permissions.py"
Cohesion: 0.16
Nodes (15): AuditPermission, KanbanPermission, AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers() (+7 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.17
Nodes (10): Backend, Evidencia — editor de plantillas de documento, Flujo comprobado, Verificación, Comandos y resultados, Diseñador visual, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas (+2 more)

### Community 50 - "deletion.py"
Cohesion: 0.09
Nodes (8): DeletionAuditSerializer, Meta, DeletionAuditViewSet, SafeDeleteMixin, PeriodClosed, Recovery, Meta, StandardPagination

### Community 51 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, @types/node@^22.15.0, @types/react@^19.1.0 (+6 more)

### Community 53 - "curriculum.py"
Cohesion: 0.05
Nodes (43): board_column(), ContentConflict, ContentPlanViewSet, FollowUpInput, linked_assignments(), MoveInput, node_structure(), visit() (+35 more)

### Community 54 - "EvaluationViewSet"
Cohesion: 0.09
Nodes (18): build_rubric_rows(), closure_incomplete_response(), csv_error(), ensure_period_open(), grading_write_scope_error(), is_blank_row(), lock_period(), normalize_header() (+10 more)

### Community 55 - "package.json"
Cohesion: 0.18
Nodes (10): @dnd-kit/sortable@^9.0.0, @types/react-dom@^19.1.0, typescript@~5.8.3, name, private, type, version, @dnd-kit/sortable (+2 more)

### Community 56 - "Evaluation"
Cohesion: 0.08
Nodes (16): RubricEvaluationViewSet, validate_grade_cells(), deletion_blockers(), Evaluation, Meta, RubricEvaluation, Meta, AssignmentSerializer (+8 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.22
Nodes (9): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `rubric-evaluations/`, `rubrics/`, Rúbrica (por evaluación) (+1 more)

### Community 59 - "grading.py"
Cohesion: 0.07
Nodes (11): apply_recovery(), assignment_final(), quantize_places(), rubric_score(), validate_grade_value(), validate_weight(), GradeCellSerializer, RecoverySerializer (+3 more)

### Community 62 - "E2Base"
Cohesion: 0.22
Nodes (3): AttendanceSessionSerializer, Meta, E2Base

### Community 63 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.0, vite@^6.3.5, @vitejs/plugin-react@^4.4.1, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 64 - "report_views.py"
Cohesion: 0.08
Nodes (24): ReportSettings, Meta, resolve_document(), validate_document(), require(), validate_field(), accessible_templates(), parse_date() (+16 more)

### Community 65 - "EvaluationSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 66 - "conduct.py"
Cohesion: 0.10
Nodes (16): accessible_sections(), _add_sex(), can_access_section(), ConductCardView, ConductCorrectSerializer, ConductCreateSerializer, ConductEventViewSet, ConductMonthlyView (+8 more)

### Community 67 - "SearchCombobox"
Cohesion: 0.13
Nodes (19): Alcance implementado, Combobox reutilizable, Formularios administrativos en modal, Listas grandes, UX acordada, renderField(), update(), RosterStudentComboboxProps (+11 more)

### Community 68 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 69 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 70 - "docs/INDEX.md"
Cohesion: 0.11
Nodes (18): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador, Comprobaciones, Ejecución, Evidencia — rediseño de avisos, Contrato — Dashboard de inicio (+10 more)

### Community 71 - "alert.tsx"
Cohesion: 0.16
Nodes (14): HealthPanel(), checkHealth(), HealthState, isHealth(), AlertProps, AlertVariant, icons, roles (+6 more)

### Community 72 - "report-center.tsx"
Cohesion: 0.10
Nodes (29): ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport(), loadPreview() (+21 more)

### Community 73 - "conduct-page.tsx"
Cohesion: 0.17
Nodes (19): allPages(), codeLabel(), CODES, ConductPage(), download(), loadMonthly(), voidEvent(), displayDate() (+11 more)

### Community 74 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 75 - "Contrato — reportes académicos y diseñador"
Cohesion: 0.18
Nodes (12): journal_pdf(), text(), Asistencia, Contrato — reportes académicos y diseñador, Exportaciones, `GET reports/`, `GET reports/export/`, Justificantes (+4 more)

### Community 77 - "JournalEntryRevision"
Cohesion: 0.29
Nodes (4): JournalRevisionSerializer, Meta, JournalEntryRevision, Meta

### Community 78 - "api.ts"
Cohesion: 0.24
Nodes (11): Board, columns, Task, TaskStatus, ApiError, download(), exportCsv(), ImportRowError (+3 more)

### Community 79 - "JournalEntryViewSet"
Cohesion: 0.21
Nodes (5): conceal(), JournalEntryViewSet, query_data(), snapshot(), validated()

### Community 81 - "RecoveryPanel"
Cohesion: 0.13
Nodes (21): applyRecovery(), buildDraft(), CsvPanel(), confirmImport(), resetFileKeepSuccess(), describeActionError(), formatGrade(), gradeBaseline() (+13 more)

### Community 82 - "conduct_exports.py"
Cohesion: 0.18
Nodes (5): card_pdf(), _header(), monthly_pdf(), _response(), _text()

### Community 83 - "health"
Cohesion: 0.60
Nodes (3): health(), overview(), ready()

### Community 84 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.14
Nodes (12): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación, Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F (+4 more)

### Community 85 - "ordered_section_roster"
Cohesion: 0.07
Nodes (18): AssignmentViewSet, build_assignment_report(), build_section_report(), GradingRuleView, period_subtotal(), period_weights_complete(), SectionViewSet, period_total() (+10 more)

### Community 87 - "AttendanceView"
Cohesion: 0.20
Nodes (16): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+8 more)

### Community 91 - "seed_demo.py"
Cohesion: 0.17
Nodes (7): Command, image_file(), AttendanceJustification, Meta, ReportTemplate, Meta, attendance_report()

### Community 96 - "Evidencia — formularios buscables y modales"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — formularios buscables y modales, Limitaciones y pendientes, Verificación

### Community 98 - "vitest"
Cohesion: 0.07
Nodes (24): permissions, section, student, year, assignment, enrollment, event, monthly (+16 more)

### Community 99 - "ConductBase"
Cohesion: 0.11
Nodes (7): card_payload(), code_label(), ConductEventSerializer, Meta, ConductEvent, Meta, ConductBase

### Community 100 - "GradebookView"
Cohesion: 0.16
Nodes (20): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+12 more)

### Community 101 - "RubricPanel"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 102 - "api.py"
Cohesion: 0.05
Nodes (32): AcademicYearViewSet, apply_grade_cells(), assignment_column_labels(), assignment_report_csv(), BaseResourceViewSet, CsrfView, csv_cell(), csv_response() (+24 more)

### Community 106 - "Recursos"
Cohesion: 0.22
Nodes (9): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de calificación, Regla de cálculo (versión 1) (+1 more)

### Community 109 - "teacher-home.tsx"
Cohesion: 0.07
Nodes (33): ATTENDANCE_OPTIONS, CellKey, ClosePeriodDialog(), closurePendingGroups(), dateBounds(), defaultAttendanceDate(), DraftStatus, formatTimestamp() (+25 more)

### Community 111 - "KanbanViewSet"
Cohesion: 0.24
Nodes (5): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta

### Community 113 - "Contrato — Convivencia escolar (Instrumentos 001 y 002)"
Cohesion: 0.40
Nodes (4): API, Contrato — Convivencia escolar (Instrumentos 001 y 002), Modelo y permisos, PDFs

### Community 114 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 115 - "Evidencia — matrícula ágil"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — matrícula ágil, Flujo comprobado, Verificación

### Community 117 - "Evidencia — Convivencia escolar 001/002"
Cohesion: 0.40
Nodes (4): Comprobado, Evidencia — Convivencia escolar 001/002, Pendientes, Verificación técnica

### Community 118 - "Convivencia escolar — Instrumentos 001 y 002"
Cohesion: 0.40
Nodes (4): Convivencia escolar — Instrumentos 001 y 002, Log, Specs, Tasks

### Community 119 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.50
Nodes (4): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula

### Community 120 - "Convivencia escolar — Instrumentos 001 y 002"
Cohesion: 0.67
Nodes (3): Alcance, Convivencia escolar — Instrumentos 001 y 002, Verificación

### Community 121 - "Section roster order"
Cohesion: 0.40
Nodes (4): Log, Section roster order, Specs, Tasks

### Community 122 - "describeError"
Cohesion: 0.18
Nodes (18): exportFile(), describeError(), ErrorPanel(), createPeriod(), JustificationControl(), download(), upload(), validate() (+10 more)

### Community 123 - "Document template editor"
Cohesion: 0.40
Nodes (4): Document template editor, Log, Specs, Tasks

## Knowledge Gaps
- **467 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+462 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 785 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `acceptance/E0.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `docs/INDEX.md`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _467 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `is_teacher` be split into smaller, more focused modules?**
  _Cohesion score 0.12169312169312169 - nodes in this community are weakly interconnected._
- **Why does `E7` connect `docs/roadmap.md` to `acceptance/E0.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `models.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07800511508951406 - nodes in this community are weakly interconnected._