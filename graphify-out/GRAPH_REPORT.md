# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 116 files · ~63,282 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1459 nodes · 3345 edges · 69 communities (60 shown, 9 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 251 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `28caf86b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- models.py
- smoke-production.py
- tasks/E2.md
- environment
- EvaluationViewSet
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- GradeViewSet
- App.tsx
- teacher-home.tsx
- E5Base
- api.py
- kanban.py
- Button
- GradebookView
- .login
- views.py
- serialize_session
- environment
- ReadinessTests
- admin.py
- permissions.py
- .login
- .login
- TeachingSessionAuthentication
- admin-home.tsx
- apps.py
- App.test.tsx
- serializers.py
- with
- frontend
- compilerOptions
- package.json
- components.json
- TeacherHome
- RubricPanel
- BaseResourceViewSet
- PeriodClosurePanel
- tasks/E3.md
- ensure_period_open
- E1
- teacherapp-api
- docs/roadmap.md
- Cuentas demo (solo desarrollo)
- AssignmentViewSet
- PeriodSerializer
- E3Base
- Recovery
- Cierre (por período de una materia)
- docs/roadmap.md
- django_conf
- is_teacher
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- scripts
- assignment_final
- KanbanTests
- tasks/E6.md
- api.ts
- rubric_score
- E4Base
- Enrollment
- vite.config.ts

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `GradebookView()` - 37 edges
3. `Enrollment` - 35 edges
4. `E0` - 33 edges
5. `E2` - 32 edges
6. `E5Base` - 28 edges
7. `Button` - 28 edges
8. `Assignment` - 26 edges
9. `Grade` - 26 edges
10. `ClosedWriteBlockTests` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Cierre (por período de una materia)` --references--> `ClosureAudit`  [INFERRED]
  docs/api-e5.md → backend/core/models.py
- `Integridad de matrícula y año derivado de sección` --implements_unique_active_enrollment_rule--> `Integridad transaccional sin duplicados`  [INFERRED]
  backend/core/models.py → docs/requisitos.md
- `Semilla demo condicionada a DEBUG` --creates_synthetic_role_accounts--> `Permisos E1 por grupos y mínimo privilegio`  [EXTRACTED]
  backend/core/management/commands/seed_demo.py → docs/permisos.md
- ``recoveries/`` --references--> `recovery_not_eligible()`  [INFERRED]
  docs/api-e4.md → backend/core/api.py

## Import Cycles
- None detected.

## Communities (69 total, 9 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.17
Nodes (30): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada, Aislamiento docente de asignaciones y nómina (+22 more)

### Community 1 - "models.py"
Cohesion: 0.15
Nodes (8): AcademicYear, Meta, Section, Meta, Student, Meta, Subject, Meta

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.18
Nodes (28): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+20 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "EvaluationViewSet"
Cohesion: 0.10
Nodes (15): build_rubric_rows(), csv_error(), EvaluationViewSet, is_blank_row(), normalize_header(), parse_csv_rows(), read_csv_file(), validate_grade_value() (+7 more)

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.16
Nodes (25): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+17 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.16
Nodes (14): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), page(), period (+6 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.36
Nodes (4): apply_grade_cells(), GradeViewSet, grading_conflict(), GradeBulkSerializer

### Community 10 - "App.tsx"
Cohesion: 0.10
Nodes (26): App(), AuthenticatedApp(), NoAccess(), ROLE_LABELS, Splash(), anonymous, assignment, renderApp() (+18 more)

### Community 11 - "teacher-home.tsx"
Cohesion: 0.06
Nodes (46): ATTENDANCE_OPTIONS, buildDraft(), CellKey, closurePendingGroups(), DraftStatus, gradeBaseline(), GradePreviewRow, GradeValue (+38 more)

### Community 12 - "E5Base"
Cohesion: 0.06
Nodes (11): ClosureAudit, Meta, ClosureAuditSerializer, Meta, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests, E5Base (+3 more)

### Community 13 - "api.py"
Cohesion: 0.08
Nodes (9): assignment_column_labels(), csv_cell(), csv_response(), format_decimal(), format_report_value(), section_report_csv(), PeriodClosed, SectionSerializer (+1 more)

### Community 14 - "kanban.py"
Cohesion: 0.16
Nodes (8): board_data(), KanbanViewSet, TaskChangeSerializer, TaskSerializer, Meta, KanbanBoard, KanbanTask, Meta

### Community 15 - "Button"
Cohesion: 0.12
Nodes (26): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0, react-dom@^19.1.0, tailwind-merge@^3.3.0 (+18 more)

### Community 16 - "GradebookView"
Cohesion: 0.11
Nodes (29): CsvPanel(), confirmImport(), resetFileKeepSuccess(), evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation() (+21 more)

### Community 17 - ".login"
Cohesion: 0.15
Nodes (4): AdministrationTests, E1Base, SessionTests, TeacherScopeTests

### Community 18 - "views.py"
Cohesion: 0.33
Nodes (3): health(), overview(), ready()

### Community 19 - "serialize_session"
Cohesion: 0.24
Nodes (6): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.08
Nodes (24): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+16 more)

### Community 23 - "permissions.py"
Cohesion: 0.17
Nodes (15): KanbanPermission, AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), CatalogPermission (+7 more)

### Community 24 - ".login"
Cohesion: 0.08
Nodes (7): Rubric, Meta, CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.11
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "admin-home.tsx"
Cohesion: 0.10
Nodes (22): AdminHome(), Data, describeError(), FieldDef, Identified, Option, ResourcePanel(), handleSubmit() (+14 more)

### Community 29 - "App.test.tsx"
Cohesion: 0.16
Nodes (10): @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, health, task, @testing-library/jest-dom, @testing-library/react (+2 more)

### Community 30 - "serializers.py"
Cohesion: 0.06
Nodes (25): AttendanceSessionViewSet, period_closure_status(), Assignment, Meta, AttendanceAudit, Meta, AttendanceEntry, Meta (+17 more)

### Community 35 - "with"
Cohesion: 0.07
Nodes (32): env, runs-on, services, steps, DATABASE_URL, DEBUG, POSTGRES_DB, POSTGRES_PASSWORD (+24 more)

### Community 36 - "frontend"
Cohesion: 0.07
Nodes (28): build, command, condition, environment, volumes, target, backend, ALLOWED_HOSTS (+20 more)

### Community 37 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, baseUrl, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+10 more)

### Community 38 - "package.json"
Cohesion: 0.15
Nodes (17): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@~5.8.3, name (+9 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "TeacherHome"
Cohesion: 0.11
Nodes (29): applyRecovery(), asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack() (+21 more)

### Community 41 - "RubricPanel"
Cohesion: 0.12
Nodes (20): buildSelections(), computeRubricScore(), criteriaToDraft(), describeActionError(), draftKey(), draftToPayload(), formatGrade(), confirmReopen() (+12 more)

### Community 42 - "BaseResourceViewSet"
Cohesion: 0.10
Nodes (13): AcademicYearViewSet, BaseResourceViewSet, EnrollmentViewSet, StudentViewSet, SubjectViewSet, teacher_section_ids(), TeacherViewSet, StudentSerializer (+5 more)

### Community 43 - "PeriodClosurePanel"
Cohesion: 0.25
Nodes (5): ClosePeriodDialog(), formatTimestamp(), PeriodClosurePanel(), ReopenDialog(), useEscape()

### Community 44 - "tasks/E3.md"
Cohesion: 0.27
Nodes (11): AC-E3-01, AC-E3-02, AC-E3-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación, R03, E3-01, E3-02 (+3 more)

### Community 45 - "ensure_period_open"
Cohesion: 0.17
Nodes (8): ensure_period_open(), grading_write_scope_error(), lock_period(), recovery_not_eligible(), validate_recovery_eligibility(), validate_recovery_enrollment(), `recoveries/`, Recuperación

### Community 46 - "E1"
Cohesion: 0.28
Nodes (3): Entregas utilizables con aceptación, E1, E8

### Community 48 - "docs/roadmap.md"
Cohesion: 0.20
Nodes (13): Semilla demo condicionada a DEBUG, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, Privacidad y acceso a datos académicos, R08, RT04 (+5 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.40
Nodes (5): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "AssignmentViewSet"
Cohesion: 0.10
Nodes (14): assignment_report_csv(), AssignmentViewSet, build_assignment_report(), build_section_report(), closure_incomplete_response(), period_weights_complete(), PeriodViewSet, section_report_context() (+6 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.17
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 52 - "E3Base"
Cohesion: 0.14
Nodes (7): validate_grade_cells(), Evaluation, Meta, Period, Meta, E3Base, IntegrityTests

### Community 53 - "Recovery"
Cohesion: 0.15
Nodes (6): RecoveryViewSet, Recovery, Meta, StandardPagination, RecoverySerializer, Meta

### Community 54 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 55 - "docs/roadmap.md"
Cohesion: 0.14
Nodes (27): AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02, AC-E5-03, AC-E7-01, AC-E7-02 (+19 more)

### Community 56 - "django_conf"
Cohesion: 0.16
Nodes (6): Migration, Migration, Migration, Migration, Migration, Migration

### Community 57 - "is_teacher"
Cohesion: 0.13
Nodes (12): attendance_conflict(), normalized_attendance_entries(), RubricEvaluationViewSet, RubricViewSet, validate_active_enrollments(), validate_attendance_context(), can_read_coordination_data(), is_coordination() (+4 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.22
Nodes (9): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `rubric-evaluations/`, `rubrics/`, Rúbrica (por evaluación) (+1 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 60 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 61 - "assignment_final"
Cohesion: 0.15
Nodes (5): period_subtotal(), assignment_final(), period_total(), validate_weight(), GradingCalculationTests

### Community 63 - "tasks/E6.md"
Cohesion: 0.20
Nodes (11): AC-E6-01, AC-E6-02, AC-E6-03, Contrato E6 — tablero personal, Integración, Orden, conflictos y recuperación, Recurso `kanban-tasks/`, E6-01 (+3 more)

### Community 64 - "api.ts"
Cohesion: 0.23
Nodes (11): Board, columns, Task, TaskStatus, api, ApiError, exportCsv(), ImportRowError (+3 more)

### Community 65 - "rubric_score"
Cohesion: 0.22
Nodes (3): quantize_places(), rubric_score(), GradingE4CalculationTests

### Community 66 - "E4Base"
Cohesion: 0.24
Nodes (4): RubricEvaluation, Meta, E4Base, RubricVersioningTests

### Community 67 - "Enrollment"
Cohesion: 0.25
Nodes (3): Command, Enrollment, Meta

### Community 68 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.0, vite@^6.3.5, @vitejs/plugin-react@^4.4.1, @tailwindcss/vite, vite, @vitejs/plugin-react

## Knowledge Gaps
- **257 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+252 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 434 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _257 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `EvaluationViewSet` be split into smaller, more focused modules?**
  _Cohesion score 0.0967741935483871 - nodes in this community are weakly interconnected._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0962566844919786 - nodes in this community are weakly interconnected._
- **Should `teacher-home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05939716312056738 - nodes in this community are weakly interconnected._
- **Should `E5Base` be split into smaller, more focused modules?**
  _Cohesion score 0.06126126126126126 - nodes in this community are weakly interconnected._