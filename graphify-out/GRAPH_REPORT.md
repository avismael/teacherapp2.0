# Graph Report - teacherApp2.00  (2026-12-06)

## Corpus Check
- 222 files · ~144,103 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 8, .css 4, .lock 1)

## Summary
- 2617 nodes · 6611 edges · 130 communities (99 shown, 31 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 506 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cae5e803`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- teacher-home.tsx
- smoke-production.py
- tasks/E2.md
- environment
- models.py
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- journal-page.tsx
- enrollment-panel.tsx
- curriculum.py
- .login
- E5
- dependencies
- reporting.py
- serializers.py
- Student
- dashboard-home.tsx
- ordered_section_roster
- environment
- ReadinessTests
- admin.py
- content-planner.tsx
- .login
- .login
- TeachingSessionAuthentication
- document-template-model.ts
- apps.py
- GradeViewSet
- Grade
- with
- frontend
- compilerOptions
- App.tsx
- components.json
- report_views.py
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
- ensure_period_open
- 0006-aceptacion-por-autorizacion.md
- test_e4.py
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- RubricLevel
- ContentTrackingTests
- enrollment_import.py
- Evidencia — jerarquía y matrícula
- package.json
- ReportSettings
- EvaluationSerializer
- build_assignment_report
- SearchCombobox
- Cuentas demo (solo desarrollo)
- PeriodSerializer
- E1
- Button
- report-center.tsx
- conduct-page.tsx
- scripts
- core/urls.py
- ResizeObserverStub
- linked_assignments
- assignment_final
- journal.py
- conduct.py
- ReportTests
- conduct_exports.py
- health
- Aceptación técnica — Navegación y dashboard
- App.test.tsx
- SafeDeleteMixin
- AttendanceView
- .make_period
- Planificación curricular (adaptación aprobada)
- api.ts
- E2
- Command
- .create
- ReportTemplateSerializer
- SafeCrudTests
- E5Base
- Period
- vitest
- ConductBase
- SectionReportTests
- Evidencia — formularios buscables y modales
- APIView
- JournalRaceTests
- vite.config.ts
- TeacherSerializer
- Recursos
- SectionEnrollmentImportTests
- docs/INDEX.md
- PeriodClosurePanel
- ReportTests
- KanbanViewSet
- SectionReportTests
- Evidencia — jerarquía y matrícula
- Evidencia — navegación docente por módulos
- Acta de aceptación de uso — plantilla
- AttendanceJustificationSerializer
- ReportDocumentTests
- Acta de aceptación de uso
- Section roster order
- describeError
- Document template editor
- ADR 0005 — Promedio final por períodos evaluados
- Promedio final por períodos evaluados
- EnrollmentTransferTests
- dashboard-home.test.tsx
- Contrato CRUD seguro
- ADR 0003 — Jerarquía institucional y matrícula
- Evidencia — formularios buscables y modales
- JournalRevisionQuerySet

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
- `Combobox reutilizable` --references--> `SearchCombobox()`  [INFERRED]
  docs/acceptance/formularios-ui.md → frontend/src/components/ui/search-combobox.tsx

## Import Cycles
- 2-file cycle: `frontend/src/components/reports/document-report-preview.tsx -> frontend/src/components/reports/document-template-editor.tsx -> frontend/src/components/reports/document-report-preview.tsx`

## Communities (130 total, 31 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.13
Nodes (35): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada (+27 more)

### Community 1 - "teacher-home.tsx"
Cohesion: 0.09
Nodes (26): ATTENDANCE_OPTIONS, CellKey, closurePendingGroups(), dateBounds(), defaultAttendanceDate(), DraftStatus, GradePreviewRow, GradeValue (+18 more)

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
Cohesion: 0.11
Nodes (24): ConductCardView, AcademicYear, Meta, Assignment, Meta, ContentFollowUp, Meta, ContentNode (+16 more)

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.19
Nodes (21): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, E0 verificada técnicamente y lista para prueba docente, Histórico E0 antes de habilitar Docker no vigente (+13 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.10
Nodes (21): API, Contrato E7 — anecdótico y diario reflexivo privados, Entidades, Política y límites, Tipos de respuesta comunes, assignment, closedPeriod, evaluation (+13 more)

### Community 9 - "journal-page.tsx"
Cohesion: 0.13
Nodes (30): JournalEditor(), readCurrent(), save(), JournalMode, Node, Plan, emptyPage, JournalExport() (+22 more)

### Community 10 - "enrollment-panel.tsx"
Cohesion: 0.11
Nodes (46): currentAcademicYear(), EnrollmentsPage(), queryPath(), QuickEnrollment(), submit(), SectionSearch(), StudentSearch(), TransferControl() (+38 more)

### Community 11 - "curriculum.py"
Cohesion: 0.13
Nodes (13): board_column(), ContentConflict, FollowUpInput, MoveInput, node_structure(), visit(), NodeChange, NodeInput (+5 more)

### Community 13 - "E5"
Cohesion: 0.14
Nodes (19): AC-E6-01, AC-E6-02, AC-E6-03, AC-E7-01, AC-E7-02, AC-E7-03, R05, R06 (+11 more)

### Community 14 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0 (+8 more)

### Community 15 - "reporting.py"
Cohesion: 0.10
Nodes (24): resolve_document(), _academic_accent_uses_dark_ink(), _academic_note_rows(), _academic_notes_tables(), _attendance_rows(), block_types(), _context_lines(), _document_pdf_story() (+16 more)

### Community 16 - "serializers.py"
Cohesion: 0.05
Nodes (30): AssignmentViewSet, AttendanceSessionViewSet, AttendanceAudit, Meta, AttendanceEntry, Meta, AttendanceJustification, Meta (+22 more)

### Community 17 - "Student"
Cohesion: 0.07
Nodes (12): _add_sex(), monthly_payload(), Student, Meta, AdministrationTests, E1Base, EnrollmentAdministrationTests, EnrollmentVolumeSearchTests (+4 more)

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.18
Nodes (19): attendanceBadge(), Counts(), currentShift(), DashboardHome(), copyInstitutional(), institutionalCopy(), describe(), formatDate() (+11 more)

### Community 19 - "ordered_section_roster"
Cohesion: 0.27
Nodes (5): ordered_section_roster(), roster_order_config(), RosterOrderConfigSerializer, RosterOrderConflict, save_roster_order()

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.13
Nodes (20): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+12 more)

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
Nodes (32): COMMANDS, DocumentTemplateEditor(), save(), starter(), TemplateDesignerProps, availableFields(), BLOCK_FIELDS, DOCUMENT_FIELDS (+24 more)

### Community 29 - "GradeViewSet"
Cohesion: 0.36
Nodes (4): apply_grade_cells(), GradeViewSet, grading_conflict(), GradeBulkSerializer

### Community 30 - "Grade"
Cohesion: 0.18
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
Cohesion: 0.14
Nodes (26): AcademicYearsPage, adminPages(), AssignmentsPage, AuditPage, ConductPage, EnrollmentsPage, JournalPage, NavGroup (+18 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "report_views.py"
Cohesion: 0.14
Nodes (20): can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), can_read_coordination_data(), has_any_role(), is_coordination(), is_teacher() (+12 more)

### Community 42 - "django_db_models_deletion"
Cohesion: 0.05
Nodes (24): validate_grade_cells(), Migration, Migration, Migration, Migration, Migration, Migration, Migration (+16 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.05
Nodes (38): AssignmentReport, AssignmentReportPeriod, AssignmentReportStudent, AssignmentReportStudentPeriod, AssignmentReportSummary, AttendanceEntry, AttendanceJustification, AttendanceSession (+30 more)

### Community 45 - "api.py"
Cohesion: 0.08
Nodes (25): AcademicYearViewSet, assignment_column_labels(), assignment_report_csv(), BaseResourceViewSet, csv_cell(), csv_response(), EnrollmentViewSet, format_decimal() (+17 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Evidencia — reportes académicos, justificantes y diseñador"
Cohesion: 0.33
Nodes (6): Comandos y resultados, Diseñador visual, Evidencia — reportes académicos, justificantes y diseñador, Exportaciones comprobadas, Justificantes, Reportes

### Community 50 - "deletion.py"
Cohesion: 0.13
Nodes (7): CannotDelete, deletion_blockers(), DeletionAuditSerializer, Meta, DeletionAuditViewSet, safe_delete(), KanbanPermission

### Community 51 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, @types/node@^22.15.0, @types/react@^19.1.0 (+6 more)

### Community 54 - "ensure_period_open"
Cohesion: 0.09
Nodes (16): closure_incomplete_response(), ensure_period_open(), EvaluationViewSet, grading_write_scope_error(), lock_period(), PeriodViewSet, RecoveryViewSet, RubricEvaluationViewSet (+8 more)

### Community 55 - "0006-aceptacion-por-autorizacion.md"
Cohesion: 0.13
Nodes (13): ADR 0004 — Aceptación de uso del centro, Consecuencias, Contexto, Decisión, Invariantes, ADR 0006 — Aceptación por autorización del propietario, sin actas, Consecuencias, Contexto (+5 more)

### Community 56 - "test_e4.py"
Cohesion: 0.14
Nodes (6): RubricEvaluation, Meta, SectionSerializer, Meta, RosterOrderRegressionTests, interleave()

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.18
Nodes (11): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación, `rubric-evaluations/` (+3 more)

### Community 59 - "RubricLevel"
Cohesion: 0.09
Nodes (16): build_rubric_rows(), csv_error(), is_blank_row(), normalize_header(), parse_csv_rows(), read_csv_file(), validate_grade_value(), RubricLevel (+8 more)

### Community 61 - "enrollment_import.py"
Cohesion: 0.19
Nodes (9): _error(), import_section_enrollments(), _read_rows(), _validate(), export_csv(), EnrollmentSerializer, Meta, StudentSerializer (+1 more)

### Community 62 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.50
Nodes (4): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula

### Community 63 - "package.json"
Cohesion: 0.18
Nodes (10): @dnd-kit/sortable@^9.0.0, @types/react-dom@^19.1.0, typescript@~5.8.3, name, private, type, version, @dnd-kit/sortable (+2 more)

### Community 64 - "ReportSettings"
Cohesion: 0.12
Nodes (8): ReportSettings, Meta, AttendanceJustificationViewSet, ReportSettingsSerializer, Meta, ReportSettingsView, settings_payload(), get_report_settings()

### Community 65 - "EvaluationSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 66 - "build_assignment_report"
Cohesion: 0.10
Nodes (12): build_assignment_report(), build_section_report(), period_subtotal(), period_weights_complete(), recovery_not_eligible(), section_report_context(), validate_recovery_eligibility(), apply_recovery() (+4 more)

### Community 67 - "SearchCombobox"
Cohesion: 0.11
Nodes (20): Alcance implementado, Combobox reutilizable, Formularios administrativos en modal, Listas grandes, UX acordada, ResourcePanel(), handleSubmit(), renderField() (+12 more)

### Community 68 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 69 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 70 - "E1"
Cohesion: 0.15
Nodes (18): Dokploy y TLS real pendientes sin sesión autenticada acreditada, AC-E8-01, AC-E8-02, AC-E8-03, Acceso LAN solo de desarrollo sin acreditar TLS, Migración conciliada sin modificar fuentes, Entregas utilizables con aceptación, R07 (+10 more)

### Community 71 - "Button"
Cohesion: 0.09
Nodes (39): FieldDef, Identified, LoadState, Option, ResourcePanelProps, ConfirmDelete(), HealthPanel(), checkHealth() (+31 more)

### Community 72 - "report-center.tsx"
Cohesion: 0.09
Nodes (31): DocumentReportPreview(), ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport() (+23 more)

### Community 73 - "conduct-page.tsx"
Cohesion: 0.17
Nodes (19): allPages(), codeLabel(), CODES, ConductPage(), download(), loadMonthly(), voidEvent(), displayDate() (+11 more)

### Community 74 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 75 - "core/urls.py"
Cohesion: 0.21
Nodes (3): ReportDataView, ReportSettingsLogoView, ReportTemplateViewSet

### Community 77 - "linked_assignments"
Cohesion: 0.25
Nodes (5): linked_assignments(), owned_assignments(), plan_data(), summarize(), PlanInput

### Community 78 - "assignment_final"
Cohesion: 0.12
Nodes (6): assignment_final(), quantize_places(), rubric_score(), validate_weight(), GradingCalculationTests, GradingE4CalculationTests

### Community 79 - "journal.py"
Cohesion: 0.05
Nodes (33): conceal(), EntryExportFilter, journal_pdf(), text(), IdentityFilter, JournalConflict, JournalCreate, JournalEntryViewSet (+25 more)

### Community 80 - "conduct.py"
Cohesion: 0.06
Nodes (24): accessible_sections(), can_access_section(), card_payload(), code_label(), ConductCorrectSerializer, ConductCreateSerializer, ConductEventSerializer, Meta (+16 more)

### Community 81 - "ReportTests"
Cohesion: 0.16
Nodes (18): applyRecovery(), buildDraft(), describeActionError(), formatGrade(), gradeBaseline(), saveGrades(), gradeDelta(), parseCsv() (+10 more)

### Community 82 - "conduct_exports.py"
Cohesion: 0.18
Nodes (5): card_pdf(), _header(), monthly_pdf(), _response(), _text()

### Community 83 - "health"
Cohesion: 0.39
Nodes (3): health(), overview(), ready()

### Community 84 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

### Community 85 - "App.test.tsx"
Cohesion: 0.11
Nodes (20): App(), AuthenticatedApp(), Splash(), anonymous, assignment, dashboard, directorSession, registrarSession (+12 more)

### Community 87 - "AttendanceView"
Cohesion: 0.20
Nodes (16): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+8 more)

### Community 89 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 90 - "api.ts"
Cohesion: 0.44
Nodes (7): ApiError, download(), exportCsv(), ImportRowError, parseError(), request(), requestResponse()

### Community 91 - "E2"
Cohesion: 0.13
Nodes (27): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02 (+19 more)

### Community 92 - "Command"
Cohesion: 0.26
Nodes (4): Command, image_file(), ReportTemplate, Meta

### Community 93 - ".create"
Cohesion: 0.36
Nodes (4): attendance_conflict(), normalized_attendance_entries(), validate_active_enrollments(), validate_attendance_context()

### Community 94 - "ReportTemplateSerializer"
Cohesion: 0.29
Nodes (5): validate_document(), require(), validate_field(), ReportTemplateSerializer, Meta

### Community 97 - "Period"
Cohesion: 0.13
Nodes (7): Period, Meta, E3Base, GradingRuleApiTests, IntegrityTests, E4Base, RubricVersioningTests

### Community 98 - "vitest"
Cohesion: 0.07
Nodes (26): permissions, section, student, year, assignment, enrollment, event, monthly (+18 more)

### Community 100 - "SectionReportTests"
Cohesion: 0.16
Nodes (20): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+12 more)

### Community 101 - "Evidencia — formularios buscables y modales"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 102 - "APIView"
Cohesion: 0.24
Nodes (6): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView

### Community 104 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.0, vite@^6.3.5, @vitejs/plugin-react@^4.4.1, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 106 - "Recursos"
Cohesion: 0.22
Nodes (9): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de calificación, Regla de cálculo (versión 1) (+1 more)

### Community 108 - "docs/INDEX.md"
Cohesion: 0.08
Nodes (26): Comprobado, Evidencia — Convivencia escolar 001/002, Pendientes, Verificación técnica, Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador (+18 more)

### Community 109 - "PeriodClosurePanel"
Cohesion: 0.17
Nodes (7): ClosePeriodDialog(), CsvPanel(), confirmImport(), resetFileKeepSuccess(), formatTimestamp(), PeriodClosurePanel(), useEscape()

### Community 111 - "KanbanViewSet"
Cohesion: 0.24
Nodes (5): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta

### Community 113 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.40
Nodes (4): API, Contrato — Convivencia escolar (Instrumentos 001 y 002), Modelo y permisos, PDFs

### Community 114 - "Evidencia — navegación docente por módulos"
Cohesion: 0.40
Nodes (4): Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas

### Community 115 - "Acta de aceptación de uso — plantilla"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — matrícula ágil, Flujo comprobado, Verificación

### Community 118 - "Acta de aceptación de uso"
Cohesion: 0.50
Nodes (4): Acta de aceptación de uso, Anexo por módulo, Datos del acta, Declaración

### Community 121 - "Section roster order"
Cohesion: 0.40
Nodes (4): Log, Section roster order, Specs, Tasks

### Community 122 - "describeError"
Cohesion: 0.22
Nodes (16): exportFile(), describeError(), ErrorPanel(), createPeriod(), JustificationControl(), download(), upload(), validate() (+8 more)

### Community 123 - "Document template editor"
Cohesion: 0.40
Nodes (4): Document template editor, Log, Specs, Tasks

### Community 126 - "ADR 0005 — Promedio final por períodos evaluados"
Cohesion: 0.40
Nodes (5): ADR 0005 — PF con períodos pendientes en 0.00, Consecuencias, Contexto, Decisión, Invariantes

### Community 127 - "Promedio final por períodos evaluados"
Cohesion: 0.40
Nodes (4): Log, Promedio final por períodos evaluados, Specs, Tasks

### Community 129 - "dashboard-home.test.tsx"
Cohesion: 0.40
Nodes (5): coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard

### Community 131 - "Contrato CRUD seguro"
Cohesion: 0.22
Nodes (8): store_column(), ContentBoardOrder, Meta, Auditoría, Contrato CRUD seguro, Edición, Eliminación, Interfaz

### Community 132 - "ADR 0003 — Jerarquía institucional y matrícula"
Cohesion: 0.50
Nodes (4): ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

### Community 135 - "Evidencia — formularios buscables y modales"
Cohesion: 0.50
Nodes (4): Backend, Evidencia — formularios buscables y modales, Limitaciones y pendientes, Verificación

## Knowledge Gaps
- **485 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+480 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 805 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `E1` to `E1 implementada y verificada técnicamente con aceptación pendiente`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _485 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.1254355400696864 - nodes in this community are weakly interconnected._
- **Why does `E6` connect `E5` to `E1`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Should `teacher-home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08831908831908832 - nodes in this community are weakly interconnected._
- **Why does `E5` connect `E5` to `tasks/E2.md`, `E2`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._