# Graph Report - teacherApp2.00  (2026-11-01)

## Corpus Check
- 165 files · ~106,985 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 2092 nodes · 5103 edges · 92 communities (72 shown, 20 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 388 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `448b09b8`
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
- report-designer.tsx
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
- RubricEvaluation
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
- curriculum.py
- components.json
- dependencies
- devDependencies
- core/urls.py
- teacher-home.tsx
- ReportApiTests
- E8
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- api.ts
- PeriodSerializer
- 0009_merge_content_plan_duplicates.py
- curriculum.py
- linked_assignments
- Rubric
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
- api.py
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
- TeacherSerializer
- Contrato — reportes académicos y diseñador
- Evidencia — reportes académicos, justificantes y diseñador
- scripts
- content-planner.test.tsx
- health
- Contrato CRUD seguro
- KanbanTask
- AttendanceJustificationSerializer
- 0015_reportsettings_graphic_blocks.py
- AttendanceSessionViewSet
- Period
- Evidencia — jerarquía y matrícula

## God Nodes (most connected - your core abstractions)
1. `Button` - 54 edges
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
- `Eliminación` --references--> `ContentBoardOrder`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Auditoría` --references--> `DeletionAudit`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- ``recoveries/`` --references--> `recovery_not_eligible()`  [INFERRED]
  docs/api-e4.md → backend/core/api.py

## Import Cycles
- None detected.

## Communities (92 total, 20 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.12
Nodes (40): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada (+32 more)

### Community 1 - "serializers.py"
Cohesion: 0.06
Nodes (34): Command, Migration, Migration, Migration, AcademicYear, Meta, Assignment, Meta (+26 more)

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
Cohesion: 0.28
Nodes (10): active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date(), parse_shift() (+2 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.17
Nodes (24): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+16 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.14
Nodes (16): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), openAttendance(), openGrades() (+8 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.20
Nodes (9): apply_grade_cells(), GradeViewSet, grading_conflict(), validate_grade_cells(), Grade, Meta, GradeBulkSerializer, GradeSerializer (+1 more)

### Community 10 - "pages.tsx"
Cohesion: 0.11
Nodes (43): AuthenticatedApp(), NavGroup, NavItem, NoAccess(), OfficeReportCenter, ReportCenter, ReportSettingsPage, ROLE_LABELS (+35 more)

### Community 11 - "report-designer.tsx"
Cohesion: 0.10
Nodes (22): defaultElement(), ICONS, initialElements(), LABELS, makeId(), PaletteItem(), REPEATABLE, ReportTemplateDesigner() (+14 more)

### Community 12 - "E5Base"
Cohesion: 0.06
Nodes (8): SafeCrudTests, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests, E5Base, ReopenTests, ReportTests, SectionReportTests

### Community 13 - "assignment_final"
Cohesion: 0.09
Nodes (9): period_subtotal(), apply_recovery(), assignment_final(), period_total(), quantize_places(), rubric_score(), validate_weight(), GradingCalculationTests (+1 more)

### Community 14 - "tasks/E6.md"
Cohesion: 0.33
Nodes (7): AC-E6-01, AC-E6-02, AC-E6-03, E6-01, E6-02, E6-03, E6-04

### Community 15 - "reporting.py"
Cohesion: 0.11
Nodes (18): _attendance_rows(), block_types(), _context_lines(), export_csv(), export_markdown(), export_pdf(), export_xlsx(), institution_logo_path() (+10 more)

### Community 16 - "GradebookView"
Cohesion: 0.06
Nodes (65): buildDraft(), buildSelections(), computeRubricScore(), criteriaToDraft(), CsvPanel(), confirmImport(), exportFile(), resetFileKeepSuccess() (+57 more)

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

### Community 23 - "RubricEvaluation"
Cohesion: 0.20
Nodes (6): RubricEvaluationViewSet, RubricEvaluation, Meta, RubricEvaluationCreateSerializer, RubricEvaluationSerializer, Meta

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "Button"
Cohesion: 0.09
Nodes (29): ACTIONS, emptyFilters(), Filters, OfficeAction, officeParams(), OfficeReportCenter(), exportReport(), loadPreview() (+21 more)

### Community 29 - "kanban-board.tsx"
Cohesion: 0.08
Nodes (40): openProgram(), DroppableColumn(), errorText(), PlanView(), clearNode(), columnCards(), columnLabel(), deleteNode() (+32 more)

### Community 30 - "report_views.py"
Cohesion: 0.16
Nodes (13): accessible_templates(), parse_date(), report_kind(), report_payload(), ReportTemplateSerializer, Meta, selected_template(), truthy() (+5 more)

### Community 35 - "with"
Cohesion: 0.07
Nodes (32): env, runs-on, services, steps, DATABASE_URL, DEBUG, POSTGRES_DB, POSTGRES_PASSWORD (+24 more)

### Community 36 - "frontend"
Cohesion: 0.07
Nodes (28): build, command, condition, environment, volumes, target, backend, ALLOWED_HOSTS (+20 more)

### Community 37 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, baseUrl, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+10 more)

### Community 38 - "curriculum.py"
Cohesion: 0.12
Nodes (14): board_column(), ContentConflict, FollowUpInput, MoveInput, node_structure(), visit(), NodeChange, NodeInput (+6 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3 (+7 more)

### Community 41 - "devDependencies"
Cohesion: 0.11
Nodes (23): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@~5.8.3 (+15 more)

### Community 42 - "core/urls.py"
Cohesion: 0.21
Nodes (7): ReportSettings, Meta, ReportDataView, ReportExportView, ReportSettingsLogoView, ReportSettingsView, settings_payload()

### Community 43 - "teacher-home.tsx"
Cohesion: 0.04
Nodes (68): applyRecovery(), ATTENDANCE_OPTIONS, CellKey, ClosePeriodDialog(), closurePendingGroups(), DraftStatus, formatTimestamp(), GradePreviewRow (+60 more)

### Community 45 - "E8"
Cohesion: 0.14
Nodes (20): AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, Entregas utilizables con aceptación (+12 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "api.ts"
Cohesion: 0.14
Nodes (19): App(), Splash(), renderApp(), api, ApiError, download(), exportCsv(), ImportRowError (+11 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.22
Nodes (3): clean_date_range(), PeriodSerializer, Meta

### Community 54 - "linked_assignments"
Cohesion: 0.25
Nodes (5): linked_assignments(), owned_assignments(), plan_data(), summarize(), PlanInput

### Community 55 - "Rubric"
Cohesion: 0.09
Nodes (19): build_rubric_rows(), csv_error(), ensure_period_open(), EvaluationViewSet, grading_write_scope_error(), is_blank_row(), lock_period(), normalize_header() (+11 more)

### Community 56 - "django_db"
Cohesion: 0.11
Nodes (10): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+2 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.18
Nodes (11): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación, `rubric-evaluations/` (+3 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "vitest"
Cohesion: 0.10
Nodes (18): @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, coordinationDashboard, json(), mockDashboard(), renderDashboard(), teacherDashboard (+10 more)

### Community 62 - "App.test.tsx"
Cohesion: 0.22
Nodes (7): anonymous, assignment, dashboard, directorSession, registrarSession, roster, teacherSession

### Community 63 - "AttendanceJustification"
Cohesion: 0.12
Nodes (7): AttendanceJustification, Meta, attendance_scope(), AttendanceJustificationViewSet, JustificationUpdateSerializer, ReportSettingsSerializer, Meta

### Community 64 - "Enrollment"
Cohesion: 0.09
Nodes (17): assignment_column_labels(), assignment_report_csv(), AssignmentViewSet, build_assignment_report(), build_section_report(), csv_cell(), csv_response(), format_decimal() (+9 more)

### Community 65 - "user_roles"
Cohesion: 0.19
Nodes (3): user_roles(), IsDirector, ReportTemplateViewSet

### Community 66 - "api.py"
Cohesion: 0.08
Nodes (32): AcademicYearViewSet, BaseResourceViewSet, closure_incomplete_response(), EnrollmentViewSet, period_closure_status(), PeriodViewSet, RecoveryViewSet, RubricViewSet (+24 more)

### Community 67 - "E3"
Cohesion: 0.13
Nodes (30): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02 (+22 more)

### Community 68 - "deletion.py"
Cohesion: 0.07
Nodes (15): AuditPermission, CannotDelete, deletion_blockers(), DeletionAuditSerializer, Meta, DeletionAuditViewSet, safe_delete(), PeriodClosed (+7 more)

### Community 69 - "serializers.py"
Cohesion: 0.04
Nodes (29): validate_grade_value(), ClosureAudit, Meta, Recovery, Meta, AcademicYearSerializer, Meta, AssignmentSerializer (+21 more)

### Community 70 - "AttendanceView"
Cohesion: 0.17
Nodes (19): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), listText() (+11 more)

### Community 71 - "Button"
Cohesion: 0.07
Nodes (47): FieldDef, Identified, LoadState, Option, ResourcePanelProps, ConfirmDelete(), allAssignments(), ContentPlanner() (+39 more)

### Community 72 - "ADR 0003 — Jerarquía institucional y matrícula"
Cohesion: 0.50
Nodes (4): ADR 0003 — Jerarquía institucional y matrícula, Consecuencias, Decisión, Invariantes

### Community 73 - "setup.ts"
Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^6.6.3, ResizeObserverStub, @testing-library/jest-dom

### Community 74 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.14
Nodes (14): ContentFollowUp, Meta, Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden (+6 more)

### Community 76 - "docs/INDEX.md"
Cohesion: 0.08
Nodes (22): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador, Comprobaciones, Ejecución, Evidencia — navegación docente por módulos, Navegación y vistas (+14 more)

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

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
Cohesion: 0.33
Nodes (3): health(), overview(), ready()

### Community 84 - "Contrato CRUD seguro"
Cohesion: 0.40
Nodes (5): Auditoría, Contrato CRUD seguro, Edición, Eliminación, Interfaz

### Community 85 - "KanbanTask"
Cohesion: 0.30
Nodes (4): board_data(), KanbanViewSet, TaskSerializer, Meta

### Community 90 - "AttendanceSessionViewSet"
Cohesion: 0.13
Nodes (10): attendance_conflict(), AttendanceSessionViewSet, normalized_attendance_entries(), validate_active_enrollments(), Enrollment, Meta, AttendanceSessionCorrectionSerializer, AttendanceSessionCreateSerializer (+2 more)

### Community 93 - "Period"
Cohesion: 0.13
Nodes (8): Evaluation, Meta, Period, Meta, E3Base, IntegrityTests, E4Base, RubricVersioningTests

### Community 94 - "Evidencia — jerarquía y matrícula"
Cohesion: 0.50
Nodes (4): Chromium, Comprobaciones, Ejecución, Evidencia — jerarquía y matrícula

## Knowledge Gaps
- **388 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+383 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 652 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `E1 implementada y verificada técnicamente con aceptación pendiente` to `acceptance/E0.md`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _388 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.11933395004625347 - nodes in this community are weakly interconnected._
- **Why does `E5` connect `E3` to `tasks/E2.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06255012028869286 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._