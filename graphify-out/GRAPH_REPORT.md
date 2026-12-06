# Graph Report - teacherApp2.00  (2026-12-05)

## Corpus Check
- 218 files · ~141,609 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 8, .css 4, .lock 1)

## Summary
- 2599 nodes · 6578 edges · 123 communities (97 shown, 26 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 508 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e9167ddb`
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
- serializers.py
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
- shared.tsx
- Grade
- with
- frontend
- compilerOptions
- App.tsx
- components.json
- auth.tsx
- JournalTests
- django_db_models_deletion
- teacher-home.tsx
- ReportApiTests
- api.py
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Evidencia — reportes académicos, justificantes y diseñador
- deletion.py
- devDependencies
- 0009_merge_content_plan_duplicates.py
- ContentPlanViewSet
- EvaluationViewSet
- package.json
- Evaluation
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- grading.py
- ContentTrackingTests
- enrollment_import.py
- E2Base
- vite.config.ts
- report_views.py
- EvaluationSerializer
- ConductEventViewSet
- SearchCombobox
- Cuentas demo (solo desarrollo)
- PeriodSerializer
- docs/INDEX.md
- alert.tsx
- report-center.tsx
- conduct-page.tsx
- scripts
- conduct.py
- Period
- ContentProgress
- api.ts
- journal.py
- ConductEvent
- RecoveryPanel
- conduct_exports.py
- health
- Aceptación técnica — Navegación y dashboard
- ordered_section_roster
- EnrollmentTransferTests
- AttendanceView
- ResizeObserverStub
- Planificación curricular (adaptación aprobada)
- GradeViewSet
- seed_demo.py
- rubric_score
- ContentBoardOrder
- ConductEventSerializer
- AssignmentSerializer
- TeacherSerializer
- dashboard-home.test.tsx
- vitest
- ConductBase
- GradebookView
- RubricPanel
- APIView
- JournalRaceTests
- ADR 0004 — Aceptación de uso del centro
- Evidencia — CRUD seguro
- Recursos
- SectionEnrollmentImportTests
- Evidencia — navegación administrativa separada
- PeriodClosurePanel
- Contrato — Dashboard de inicio
- KanbanViewSet
- DeletionAuditSerializer
- Contrato — Convivencia escolar (Instrumentos 001 y 002)
- Evidencia — navegación docente por módulos
- Evidencia — matrícula ágil
- IsDirector
- ContentConflict
- Convivencia escolar — Instrumentos 001 y 002
- Evidencia — jerarquía y matrícula
- Section roster order
- describeError
- Document template editor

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
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Log` --references--> `can_access_section()`  [INFERRED]
  odd/tasks/convivencia.md → backend/core/conduct.py

## Import Cycles
- 2-file cycle: `frontend/src/components/reports/document-report-preview.tsx -> frontend/src/components/reports/document-template-editor.tsx -> frontend/src/components/reports/document-report-preview.tsx`

## Communities (123 total, 26 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.20
Nodes (27): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aislamiento docente de asignaciones y nómina, Verificación automatizada E1 con 19 pruebas backend y 12 frontend (+19 more)

### Community 1 - "is_teacher"
Cohesion: 0.14
Nodes (11): EnrollmentViewSet, section_report_context(), teacher_section_ids(), validate_attendance_context(), can_read_coordination_data(), is_coordination(), is_teacher(), assignment_scope() (+3 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.25
Nodes (22): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+14 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "models.py"
Cohesion: 0.10
Nodes (24): AcademicYear, Meta, Assignment, Meta, ContentFollowUp, Meta, ContentNode, Meta (+16 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.12
Nodes (30): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+22 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.11
Nodes (19): API, Contrato E7 — anecdótico y diario reflexivo privados, Entidades, Política y límites, Tipos de respuesta comunes, assignment, closedPeriod, evaluation (+11 more)

### Community 9 - "journal-page.tsx"
Cohesion: 0.13
Nodes (30): JournalEditor(), readCurrent(), save(), JournalMode, Node, Plan, emptyPage, JournalExport() (+22 more)

### Community 10 - "pages.tsx"
Cohesion: 0.12
Nodes (30): currentAcademicYear(), EnrollmentsPage(), queryPath(), QuickEnrollment(), submit(), SectionSearch(), StudentSearch(), TransferControl() (+22 more)

### Community 12 - "SafeCrudTests"
Cohesion: 0.05
Nodes (11): AcademicPDFRegressionTests, SafeCrudTests, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests, E5Base, ReopenTests, ReportTests (+3 more)

### Community 13 - "E3"
Cohesion: 0.09
Nodes (36): Semilla demo condicionada a DEBUG, AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01 (+28 more)

### Community 14 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0 (+8 more)

### Community 15 - "reporting.py"
Cohesion: 0.10
Nodes (24): resolve_document(), _academic_accent_uses_dark_ink(), _academic_note_rows(), _academic_notes_tables(), _attendance_rows(), block_types(), _context_lines(), _document_pdf_story() (+16 more)

### Community 16 - "serializers.py"
Cohesion: 0.06
Nodes (29): attendance_conflict(), AttendanceSessionViewSet, normalized_attendance_entries(), validate_active_enrollments(), deletion_blockers(), AttendanceAudit, Meta, AttendanceEntry (+21 more)

### Community 17 - ".login"
Cohesion: 0.10
Nodes (9): Student, Meta, AdministrationTests, E1Base, EnrollmentAdministrationTests, EnrollmentVolumeSearchTests, SessionTests, StudentGenderTests (+1 more)

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.18
Nodes (19): attendanceBadge(), Counts(), currentShift(), DashboardHome(), copyInstitutional(), institutionalCopy(), describe(), formatDate() (+11 more)

### Community 19 - "docs/roadmap.md"
Cohesion: 0.09
Nodes (34): AC-E6-01, AC-E6-02, AC-E6-03, AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02 (+26 more)

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.08
Nodes (26): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+18 more)

### Community 23 - "content-planner.tsx"
Cohesion: 0.06
Nodes (57): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+49 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "document-template-model.ts"
Cohesion: 0.10
Nodes (32): DocumentReportPreview(), COMMANDS, DocumentTemplateEditor(), save(), starter(), TemplateDesignerProps, availableFields(), BLOCK_FIELDS (+24 more)

### Community 29 - "shared.tsx"
Cohesion: 0.16
Nodes (28): AcademicYearsPage(), AssignmentsPage(), AuditPage(), SectionsPage(), StudentsPage(), SubjectsPage(), TeachersPage(), RosterOrderEditor() (+20 more)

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
Cohesion: 0.13
Nodes (27): AcademicYearsPage, adminPages(), AssignmentsPage, AuditPage, ConductPage, EnrollmentsPage, JournalPage, NavGroup (+19 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "auth.tsx"
Cohesion: 0.11
Nodes (20): App(), AuthenticatedApp(), Splash(), anonymous, assignment, dashboard, directorSession, registrarSession (+12 more)

### Community 42 - "django_db_models_deletion"
Cohesion: 0.06
Nodes (18): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+10 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.04
Nodes (61): ATTENDANCE_OPTIONS, CellKey, DraftStatus, GradePreviewRow, GradeValue, PENDING_LABELS, PendingGroup, RequestState (+53 more)

### Community 45 - "api.py"
Cohesion: 0.07
Nodes (32): AcademicYearViewSet, BaseResourceViewSet, RecoveryViewSet, SectionViewSet, StudentViewSet, SubjectViewSet, TeacherViewSet, SafeDeleteMixin (+24 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.33
Nodes (6): Comandos y resultados, Diseñador visual, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas, Justificantes, Reportes

### Community 50 - "deletion.py"
Cohesion: 0.13
Nodes (8): NodeChange, NodeInput, PlanChange, AuditPermission, CannotDelete, DeletionAuditViewSet, safe_delete(), KanbanPermission

### Community 51 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, @types/node@^22.15.0, @types/react@^19.1.0 (+6 more)

### Community 53 - "ContentPlanViewSet"
Cohesion: 0.22
Nodes (4): ContentPlanViewSet, linked_assignments(), owned_assignments(), PlanInput

### Community 54 - "EvaluationViewSet"
Cohesion: 0.09
Nodes (18): closure_incomplete_response(), csv_error(), ensure_period_open(), EvaluationViewSet, format_decimal(), grading_write_scope_error(), lock_period(), normalize_header() (+10 more)

### Community 55 - "package.json"
Cohesion: 0.18
Nodes (10): @dnd-kit/sortable@^9.0.0, @types/react-dom@^19.1.0, typescript@~5.8.3, name, private, type, version, @dnd-kit/sortable (+2 more)

### Community 56 - "Evaluation"
Cohesion: 0.08
Nodes (14): RubricEvaluationViewSet, validate_grade_cells(), Evaluation, Meta, RubricEvaluation, Meta, RubricEvaluationSerializer, Meta (+6 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.22
Nodes (9): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `rubric-evaluations/`, `rubrics/`, Rúbrica (por evaluación) (+1 more)

### Community 59 - "grading.py"
Cohesion: 0.08
Nodes (11): build_rubric_rows(), is_blank_row(), assignment_final(), validate_grade_value(), validate_weight(), Recovery, Meta, GradeCellSerializer (+3 more)

### Community 61 - "enrollment_import.py"
Cohesion: 0.16
Nodes (10): assignment_column_labels(), csv_cell(), csv_response(), section_report_csv(), _error(), import_section_enrollments(), _read_rows(), _validate() (+2 more)

### Community 63 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.0, vite@^6.3.5, @vitejs/plugin-react@^4.4.1, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 64 - "report_views.py"
Cohesion: 0.05
Nodes (27): ReportSettings, Meta, validate_document(), require(), validate_field(), accessible_templates(), AttendanceJustificationSerializer, Meta (+19 more)

### Community 65 - "EvaluationSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 66 - "ConductEventViewSet"
Cohesion: 0.29
Nodes (4): ConductCorrectSerializer, ConductCreateSerializer, ConductEventViewSet, VoidSerializer

### Community 67 - "SearchCombobox"
Cohesion: 0.14
Nodes (18): Alcance implementado, Combobox reutilizable, Formularios administrativos en modal, Listas grandes, UX acordada, RosterStudentCombobox(), RosterStudentComboboxProps, ComboboxOption (+10 more)

### Community 68 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 69 - "PeriodSerializer"
Cohesion: 0.22
Nodes (3): clean_date_range(), PeriodSerializer, Meta

### Community 70 - "docs/INDEX.md"
Cohesion: 0.09
Nodes (19): Acta de aceptación de uso — plantilla, Anexo por módulo, Datos del acta, Declaración, Comprobado, Evidencia — Convivencia escolar 001/002, Pendientes, Verificación técnica (+11 more)

### Community 71 - "alert.tsx"
Cohesion: 0.09
Nodes (27): HealthPanel(), checkHealth(), HealthState, isHealth(), LoginPage(), BLOCK_LABELS, BLOCKS, ReportSettingsModal() (+19 more)

### Community 72 - "report-center.tsx"
Cohesion: 0.10
Nodes (28): ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport(), loadPreview() (+20 more)

### Community 73 - "conduct-page.tsx"
Cohesion: 0.22
Nodes (16): allPages(), codeLabel(), CODES, ConductPage(), download(), loadMonthly(), voidEvent(), displayDate() (+8 more)

### Community 74 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 75 - "conduct.py"
Cohesion: 0.27
Nodes (6): accessible_sections(), can_access_section(), ConductPermission, is_coordination(), teacher_section_ids(), user_roles()

### Community 76 - "Period"
Cohesion: 0.13
Nodes (7): GradingRule, Meta, Period, Meta, E3Base, GradingRuleApiTests, IntegrityTests

### Community 77 - "ContentProgress"
Cohesion: 0.17
Nodes (11): board_column(), FollowUpInput, MoveInput, node_structure(), visit(), plan_data(), summarize(), visible_trackable_order() (+3 more)

### Community 78 - "api.ts"
Cohesion: 0.24
Nodes (11): Board, columns, Task, TaskStatus, ApiError, download(), exportCsv(), ImportRowError (+3 more)

### Community 79 - "journal.py"
Cohesion: 0.05
Nodes (33): conceal(), EntryExportFilter, journal_pdf(), text(), IdentityFilter, JournalConflict, JournalCreate, JournalEntryViewSet (+25 more)

### Community 80 - "ConductEvent"
Cohesion: 0.18
Nodes (7): _add_sex(), card_payload(), ConductCardView, ConductMonthlyView, monthly_payload(), ConductEvent, Meta

### Community 81 - "RecoveryPanel"
Cohesion: 0.16
Nodes (16): applyRecovery(), CsvPanel(), confirmImport(), resetFileKeepSuccess(), describeActionError(), saveGrades(), gradeDelta(), parseCsv() (+8 more)

### Community 82 - "conduct_exports.py"
Cohesion: 0.18
Nodes (5): card_pdf(), _header(), monthly_pdf(), _response(), _text()

### Community 83 - "health"
Cohesion: 0.46
Nodes (3): health(), overview(), ready()

### Community 84 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 85 - "ordered_section_roster"
Cohesion: 0.08
Nodes (14): assignment_report_csv(), AssignmentViewSet, build_assignment_report(), build_section_report(), format_report_value(), GradingRuleView, period_subtotal(), period_weights_complete() (+6 more)

### Community 87 - "AttendanceView"
Cohesion: 0.17
Nodes (19): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+11 more)

### Community 89 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 90 - "GradeViewSet"
Cohesion: 0.27
Nodes (6): apply_grade_cells(), GradeViewSet, grading_conflict(), GradeBulkSerializer, GradeSerializer, Meta

### Community 91 - "seed_demo.py"
Cohesion: 0.26
Nodes (4): Command, image_file(), ReportTemplate, Meta

### Community 92 - "rubric_score"
Cohesion: 0.22
Nodes (3): quantize_places(), rubric_score(), GradingE4CalculationTests

### Community 93 - "ContentBoardOrder"
Cohesion: 0.22
Nodes (8): store_column(), ContentBoardOrder, Meta, Auditoría, Contrato CRUD seguro, Edición, Eliminación, Interfaz

### Community 94 - "ConductEventSerializer"
Cohesion: 0.29
Nodes (3): code_label(), ConductEventSerializer, Meta

### Community 95 - "AssignmentSerializer"
Cohesion: 0.33
Nodes (3): AssignmentSerializer, Meta, validate_teacher_account()

### Community 97 - "dashboard-home.test.tsx"
Cohesion: 0.40
Nodes (5): coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard

### Community 98 - "vitest"
Cohesion: 0.07
Nodes (24): permissions, section, student, year, assignment, enrollment, event, monthly (+16 more)

### Community 100 - "GradebookView"
Cohesion: 0.16
Nodes (20): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+12 more)

### Community 101 - "RubricPanel"
Cohesion: 0.12
Nodes (19): buildDraft(), buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), formatGrade(), gradeBaseline() (+11 more)

### Community 102 - "APIView"
Cohesion: 0.24
Nodes (6): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView

### Community 104 - "ADR 0004 — Aceptación de uso del centro"
Cohesion: 0.40
Nodes (5): ADR 0004 — Aceptación de uso del centro, Consecuencias, Contexto, Decisión, Invariantes

### Community 105 - "Evidencia — CRUD seguro"
Cohesion: 0.50
Nodes (4): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador

### Community 106 - "Recursos"
Cohesion: 0.22
Nodes (9): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de calificación, Regla de cálculo (versión 1) (+1 more)

### Community 108 - "Evidencia — navegación administrativa separada"
Cohesion: 0.50
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación

### Community 109 - "PeriodClosurePanel"
Cohesion: 0.17
Nodes (8): ClosePeriodDialog(), closurePendingGroups(), formatTimestamp(), pendingItemText(), pendingLabel(), PeriodClosurePanel(), closePeriod(), useEscape()

### Community 110 - "Contrato — Dashboard de inicio"
Cohesion: 0.50
Nodes (4): Contrato — Dashboard de inicio, Parámetros y permisos, Respuesta, Semántica

### Community 111 - "KanbanViewSet"
Cohesion: 0.24
Nodes (5): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta

### Community 113 - "Contrato — Convivencia escolar (Instrumentos 001 y 002)"
Cohesion: 0.19
Nodes (8): API, Contrato — Convivencia escolar (Instrumentos 001 y 002), Modelo y permisos, PDFs, ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

### Community 114 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 115 - "Evidencia — matrícula ágil"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — matrícula ágil, Flujo comprobado, Verificación

### Community 118 - "Convivencia escolar — Instrumentos 001 y 002"
Cohesion: 0.40
Nodes (4): Convivencia escolar — Instrumentos 001 y 002, Log, Specs, Tasks

### Community 119 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.50
Nodes (4): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula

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
- **473 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+468 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 791 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `acceptance/E0.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `docs/INDEX.md`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _473 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `is_teacher` be split into smaller, more focused modules?**
  _Cohesion score 0.13675213675213677 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `models.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09941944847605225 - nodes in this community are weakly interconnected._
- **Should `acceptance/E0.md` be split into smaller, more focused modules?**
  _Cohesion score 0.12073170731707317 - nodes in this community are weakly interconnected._