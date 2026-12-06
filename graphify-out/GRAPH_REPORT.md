# Graph Report - teacherApp2.00  (2026-12-05)

## Corpus Check
- 221 files · ~142,232 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 8, .css 4, .lock 1)

## Summary
- 2608 nodes · 6586 edges · 134 communities (104 shown, 30 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 506 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b468b211`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- test_e5.py
- smoke-production.py
- tasks/E2.md
- environment
- models.py
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- journal-page.tsx
- enrollment-panel.tsx
- Student
- .login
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
- SafeCrudTests
- Grade
- with
- frontend
- compilerOptions
- App.tsx
- components.json
- docs/api-e1.md
- JournalTests
- django_db_models_deletion
- teacher-home.tsx
- ReportApiTests
- api.py
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Evidencia — reportes académicos, justificantes y diseñador
- journal.py
- devDependencies
- 0009_merge_content_plan_duplicates.py
- ContentPlanViewSet
- EvaluationViewSet
- package.json
- test_e4.py
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- validate_grade_value
- ContentTrackingTests
- enrollment_import.py
- .make_period
- vite.config.ts
- report_views.py
- EvaluationSerializer
- ConductEventViewSet
- SearchCombobox
- Cuentas demo (solo desarrollo)
- PeriodSerializer
- docs/INDEX.md
- Button
- report-center.tsx
- conduct-page.tsx
- scripts
- user_roles
- E3Base
- E5Base
- Contrato — reportes académicos y diseñador
- JournalEntryViewSet
- conduct.py
- ReportTests
- conduct_exports.py
- health
- Aceptación técnica — Navegación y dashboard
- csv_response
- RosterOrderRegressionTests
- AttendanceView
- ReportTests
- Planificación curricular (adaptación aprobada)
- JournalEntryRevision
- seed_demo.py
- assignment_final
- DeletionAudit
- ConductEventSerializer
- ReportTemplateSerializer
- TeacherSerializer
- PeriodClosed
- vitest
- ConductBase
- SectionReportTests
- Evidencia — formularios buscables y modales
- APIView
- JournalRaceTests
- Contrato — Convivencia escolar (Instrumentos 001 y 002)
- AttendanceJustificationSerializer
- Recursos
- SectionEnrollmentImportTests
- JournalRevisionQuerySet
- teacher-home.tsx
- EnrollmentTransferTests
- KanbanViewSet
- SectionReportTests
- Evidencia — jerarquía y matrícula
- Evidencia — navegación docente por módulos
- Acta de aceptación de uso — plantilla
- AttendanceJustificationSerializer
- ReportDocumentTests
- Convivencia escolar — Instrumentos 001 y 002
- Evidencia — jerarquía y matrícula
- PeriodClosed
- Section roster order
- describeError
- Document template editor
- JournalSerializer
- .create
- ADR 0005 — Promedio final por períodos evaluados
- Promedio final por períodos evaluados
- Acta de aceptación de uso — plantilla
- Evidencia — Convivencia escolar 001/002
- Evidencia — editor de plantillas de documento
- Evidencia — formularios buscables y modales
- ADR 0003 — Jerarquía institucional y matrícula
- Convivencia escolar — Instrumentos 001 y 002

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
- `Eliminación` --references--> `ContentBoardOrder`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Justificantes` --references--> `validated()`  [INFERRED]
  docs/api-reportes.md → backend/core/journal.py

## Import Cycles
- 2-file cycle: `frontend/src/components/reports/document-report-preview.tsx -> frontend/src/components/reports/document-template-editor.tsx -> frontend/src/components/reports/document-report-preview.tsx`

## Communities (134 total, 30 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.12
Nodes (37): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada (+29 more)

### Community 1 - "test_e5.py"
Cohesion: 0.08
Nodes (14): SafeDeleteMixin, Evaluation, Meta, Period, Meta, Recovery, Meta, Rubric (+6 more)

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
Cohesion: 0.13
Nodes (16): AcademicYear, Meta, ContentFollowUp, Meta, ContentPlan, Meta, JournalEntry, Meta (+8 more)

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.17
Nodes (22): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, E0 verificada técnicamente y lista para prueba docente, Histórico E0 antes de habilitar Docker no vigente (+14 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.10
Nodes (21): API, Contrato E7 — anecdótico y diario reflexivo privados, Entidades, Política y límites, Tipos de respuesta comunes, assignment, closedPeriod, evaluation (+13 more)

### Community 9 - "journal-page.tsx"
Cohesion: 0.12
Nodes (31): UX acordada, JournalEditor(), readCurrent(), save(), JournalMode, Node, Plan, emptyPage (+23 more)

### Community 10 - "enrollment-panel.tsx"
Cohesion: 0.13
Nodes (41): currentAcademicYear(), EnrollmentsPage(), queryPath(), QuickEnrollment(), submit(), SectionSearch(), StudentSearch(), TransferControl() (+33 more)

### Community 11 - "Student"
Cohesion: 0.18
Nodes (5): Student, Meta, E1Base, EnrollmentVolumeSearchTests, SectionRosterOrderTests

### Community 13 - "E3"
Cohesion: 0.12
Nodes (29): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02 (+21 more)

### Community 14 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0 (+8 more)

### Community 15 - "reporting.py"
Cohesion: 0.07
Nodes (31): build_assignment_report(), build_section_report(), period_weights_complete(), GradingRule, Meta, resolve_document(), _academic_accent_uses_dark_ink(), _academic_note_rows() (+23 more)

### Community 16 - "serializers.py"
Cohesion: 0.08
Nodes (21): AssignmentViewSet, AttendanceSessionViewSet, Assignment, Meta, AttendanceAudit, Meta, AttendanceEntry, Meta (+13 more)

### Community 17 - ".login"
Cohesion: 0.12
Nodes (5): AdministrationTests, EnrollmentAdministrationTests, SessionTests, StudentGenderTests, TeacherScopeTests

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.19
Nodes (18): attendanceBadge(), Counts(), currentShift(), DashboardHome(), copyInstitutional(), institutionalCopy(), describe(), formatDate() (+10 more)

### Community 19 - "docs/roadmap.md"
Cohesion: 0.11
Nodes (33): Dokploy y TLS real pendientes sin sesión autenticada acreditada, Smoke de producción local E1 sin login válido por cookies Secure, AC-E6-01, AC-E6-02, AC-E6-03, AC-E7-01, AC-E7-02, AC-E7-03 (+25 more)

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.17
Nodes (18): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+10 more)

### Community 23 - "content-planner.tsx"
Cohesion: 0.06
Nodes (57): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+49 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.09
Nodes (5): EvaluationTests, GradeBulkTests, IntegrityTests, PeriodTests, ResultsTests

### Community 27 - "document-template-model.ts"
Cohesion: 0.07
Nodes (42): DocumentReportPreview(), COMMANDS, DocumentTemplateEditor(), save(), starter(), TemplateDesignerProps, availableFields(), BLOCK_FIELDS (+34 more)

### Community 30 - "Grade"
Cohesion: 0.19
Nodes (14): active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date(), parse_shift() (+6 more)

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

### Community 40 - "docs/api-e1.md"
Cohesion: 0.11
Nodes (20): App(), AuthenticatedApp(), Splash(), anonymous, assignment, dashboard, directorSession, registrarSession (+12 more)

### Community 42 - "django_db_models_deletion"
Cohesion: 0.10
Nodes (12): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+4 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.06
Nodes (35): AssignmentReport, AssignmentReportPeriod, AssignmentReportStudent, AssignmentReportStudentPeriod, AssignmentReportSummary, AssignmentResults, AttendanceEntry, AttendanceJustification (+27 more)

### Community 45 - "api.py"
Cohesion: 0.05
Nodes (37): AcademicYearViewSet, apply_grade_cells(), BaseResourceViewSet, EnrollmentViewSet, GradeViewSet, grading_conflict(), period_closure_status(), RecoveryViewSet (+29 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.11
Nodes (15): ClosureAudit, Meta, ClosureAuditSerializer, Meta, ClosureAuditTests, Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres (+7 more)

### Community 49 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.33
Nodes (6): Comandos y resultados, Diseñador visual, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas, Justificantes, Reportes

### Community 50 - "journal.py"
Cohesion: 0.05
Nodes (34): ConductCardView, board_column(), FollowUpInput, MoveInput, NodeChange, NodeInput, PlanChange, store_column() (+26 more)

### Community 51 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, @types/node@^22.15.0, @types/react@^19.1.0 (+6 more)

### Community 53 - "ContentPlanViewSet"
Cohesion: 0.14
Nodes (11): ContentConflict, ContentPlanViewSet, linked_assignments(), node_structure(), visit(), owned_assignments(), plan_data(), summarize() (+3 more)

### Community 54 - "EvaluationViewSet"
Cohesion: 0.08
Nodes (19): closure_incomplete_response(), csv_error(), ensure_period_open(), EvaluationViewSet, format_decimal(), grading_write_scope_error(), lock_period(), normalize_header() (+11 more)

### Community 55 - "package.json"
Cohesion: 0.18
Nodes (10): @dnd-kit/sortable@^9.0.0, @types/react-dom@^19.1.0, typescript@~5.8.3, name, private, type, version, @dnd-kit/sortable (+2 more)

### Community 56 - "test_e4.py"
Cohesion: 0.14
Nodes (6): RubricEvaluation, Meta, SectionSerializer, Meta, RosterOrderRegressionTests, interleave()

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.18
Nodes (11): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación, `rubric-evaluations/` (+3 more)

### Community 59 - "validate_grade_value"
Cohesion: 0.11
Nodes (9): build_rubric_rows(), is_blank_row(), validate_grade_value(), validate_weight(), GradeCellSerializer, RecoverySerializer, Meta, RubricLevelSerializer (+1 more)

### Community 61 - "enrollment_import.py"
Cohesion: 0.19
Nodes (8): _error(), import_section_enrollments(), _read_rows(), _validate(), EnrollmentSerializer, Meta, StudentSerializer, Meta

### Community 63 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.0, vite@^6.3.5, @vitejs/plugin-react@^4.4.1, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 64 - "report_views.py"
Cohesion: 0.07
Nodes (26): section_report_context(), validate_attendance_context(), ReportSettings, Meta, can_read_coordination_data(), is_coordination(), is_teacher(), accessible_templates() (+18 more)

### Community 65 - "EvaluationSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 66 - "ConductEventViewSet"
Cohesion: 0.32
Nodes (4): ConductCorrectSerializer, ConductCreateSerializer, ConductEventViewSet, is_coordination()

### Community 67 - "SearchCombobox"
Cohesion: 0.11
Nodes (19): Alcance implementado, Combobox reutilizable, Formularios administrativos en modal, Listas grandes, ResourcePanel(), handleSubmit(), renderField(), update() (+11 more)

### Community 68 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 69 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 70 - "docs/INDEX.md"
Cohesion: 0.15
Nodes (6): Comprobaciones, Ejecución, Evidencia — rediseño de avisos, Alcance aprobado, Criterios, CRUD — edición y eliminación segura

### Community 71 - "Button"
Cohesion: 0.09
Nodes (39): Mode, OrderConfig, OrderForm(), submit(), FieldDef, Identified, LoadState, Option (+31 more)

### Community 72 - "report-center.tsx"
Cohesion: 0.08
Nodes (34): ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport(), loadPreview() (+26 more)

### Community 73 - "conduct-page.tsx"
Cohesion: 0.17
Nodes (19): allPages(), codeLabel(), CODES, ConductPage(), download(), loadMonthly(), voidEvent(), displayDate() (+11 more)

### Community 74 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 75 - "user_roles"
Cohesion: 0.13
Nodes (6): ConductPermission, JournalPermission, AttendancePermission, user_roles(), IsDirector, ReportTemplateViewSet

### Community 78 - "Contrato — reportes académicos y diseñador"
Cohesion: 0.18
Nodes (12): journal_pdf(), text(), Asistencia, Contrato — reportes académicos y diseñador, Exportaciones, `GET reports/`, `GET reports/export/`, Justificantes (+4 more)

### Community 79 - "JournalEntryViewSet"
Cohesion: 0.18
Nodes (6): conceal(), JournalConflict, JournalEntryViewSet, query_data(), snapshot(), validated()

### Community 80 - "conduct.py"
Cohesion: 0.21
Nodes (9): accessible_sections(), _add_sex(), can_access_section(), card_payload(), ConductMonthlyView, monthly_payload(), teacher_section_ids(), VoidSerializer (+1 more)

### Community 81 - "ReportTests"
Cohesion: 0.15
Nodes (21): applyRecovery(), CsvPanel(), confirmImport(), resetFileKeepSuccess(), describeActionError(), formatGrade(), createEvaluation(), saveGrades() (+13 more)

### Community 82 - "conduct_exports.py"
Cohesion: 0.18
Nodes (5): card_pdf(), _header(), monthly_pdf(), _response(), _text()

### Community 83 - "health"
Cohesion: 0.60
Nodes (3): health(), overview(), ready()

### Community 84 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 85 - "csv_response"
Cohesion: 0.25
Nodes (6): assignment_column_labels(), assignment_report_csv(), csv_cell(), csv_response(), format_report_value(), section_report_csv()

### Community 87 - "AttendanceView"
Cohesion: 0.18
Nodes (17): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), copy(), handleBack() (+9 more)

### Community 89 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 90 - "JournalEntryRevision"
Cohesion: 0.25
Nodes (4): JournalRevisionSerializer, Meta, JournalEntryRevision, Meta

### Community 91 - "seed_demo.py"
Cohesion: 0.14
Nodes (6): Command, image_file(), AttendanceJustification, Meta, ReportTemplate, Meta

### Community 92 - "assignment_final"
Cohesion: 0.10
Nodes (8): period_subtotal(), apply_recovery(), assignment_final(), period_total(), quantize_places(), rubric_score(), GradingCalculationTests, GradingE4CalculationTests

### Community 93 - "DeletionAudit"
Cohesion: 0.18
Nodes (9): DeletionAuditSerializer, Meta, DeletionAudit, Meta, Auditoría, Contrato CRUD seguro, Edición, Eliminación (+1 more)

### Community 94 - "ConductEventSerializer"
Cohesion: 0.18
Nodes (5): code_label(), ConductEventSerializer, Meta, ConductEvent, Meta

### Community 95 - "ReportTemplateSerializer"
Cohesion: 0.29
Nodes (5): validate_document(), require(), validate_field(), ReportTemplateSerializer, Meta

### Community 97 - "PeriodClosed"
Cohesion: 0.40
Nodes (5): coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard

### Community 98 - "vitest"
Cohesion: 0.06
Nodes (25): permissions, section, student, year, assignment, enrollment, event, monthly (+17 more)

### Community 100 - "SectionReportTests"
Cohesion: 0.18
Nodes (18): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), handleBack(), openCsv(), openEvalForm(), openPeriodForm() (+10 more)

### Community 101 - "Evidencia — formularios buscables y modales"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 102 - "APIView"
Cohesion: 0.16
Nodes (12): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView, can_manage_assignments(), can_manage_catalogs() (+4 more)

### Community 104 - "Contrato — Convivencia escolar (Instrumentos 001 y 002)"
Cohesion: 0.40
Nodes (5): ADR 0004 — Aceptación de uso del centro, Consecuencias, Contexto, Decisión, Invariantes

### Community 105 - "AttendanceJustificationSerializer"
Cohesion: 0.50
Nodes (4): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador

### Community 106 - "Recursos"
Cohesion: 0.22
Nodes (9): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de calificación, Regla de cálculo (versión 1) (+1 more)

### Community 108 - "JournalRevisionQuerySet"
Cohesion: 0.50
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación administrativa separada, Navegación

### Community 109 - "teacher-home.tsx"
Cohesion: 0.06
Nodes (34): ATTENDANCE_OPTIONS, buildDraft(), CellKey, ClosePeriodDialog(), closurePendingGroups(), dateBounds(), defaultAttendanceDate(), DraftStatus (+26 more)

### Community 110 - "EnrollmentTransferTests"
Cohesion: 0.50
Nodes (4): Contrato — Dashboard de inicio, Parámetros y permisos, Respuesta, Semántica

### Community 111 - "KanbanViewSet"
Cohesion: 0.23
Nodes (7): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta, KanbanTask, Meta

### Community 113 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.40
Nodes (4): API, Contrato — Convivencia escolar (Instrumentos 001 y 002), Modelo y permisos, PDFs

### Community 114 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 115 - "Acta de aceptación de uso — plantilla"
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
Cohesion: 0.22
Nodes (16): exportFile(), describeError(), ErrorPanel(), createPeriod(), JustificationControl(), download(), upload(), validate() (+8 more)

### Community 123 - "Document template editor"
Cohesion: 0.40
Nodes (4): Document template editor, Log, Specs, Tasks

### Community 125 - ".create"
Cohesion: 0.60
Nodes (3): attendance_conflict(), normalized_attendance_entries(), validate_active_enrollments()

### Community 126 - "ADR 0005 — Promedio final por períodos evaluados"
Cohesion: 0.40
Nodes (5): ADR 0005 — Promedio final por períodos evaluados, Consecuencias, Contexto, Decisión, Invariantes

### Community 127 - "Promedio final por períodos evaluados"
Cohesion: 0.40
Nodes (4): Log, Promedio final por períodos evaluados, Specs, Tasks

### Community 128 - "Acta de aceptación de uso — plantilla"
Cohesion: 0.50
Nodes (4): Acta de aceptación de uso — plantilla, Anexo por módulo, Datos del acta, Declaración

### Community 129 - "Evidencia — Convivencia escolar 001/002"
Cohesion: 0.50
Nodes (4): Comprobado, Evidencia — Convivencia escolar 001/002, Pendientes, Verificación técnica

### Community 130 - "Evidencia — editor de plantillas de documento"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — editor de plantillas de documento, Flujo comprobado, Verificación

### Community 131 - "Evidencia — formularios buscables y modales"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — formularios buscables y modales, Limitaciones y pendientes, Verificación

### Community 132 - "ADR 0003 — Jerarquía institucional y matrícula"
Cohesion: 0.50
Nodes (4): ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

### Community 133 - "Convivencia escolar — Instrumentos 001 y 002"
Cohesion: 0.67
Nodes (3): Alcance, Convivencia escolar — Instrumentos 001 y 002, Verificación

## Knowledge Gaps
- **481 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+476 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 801 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `docs/roadmap.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `docs/INDEX.md`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _481 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.12010796221322537 - nodes in this community are weakly interconnected._
- **Why does `E0` connect `docs/roadmap.md` to `acceptance/E0.md`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Should `test_e5.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08163265306122448 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._