# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 110 files · ~60,060 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1403 nodes · 3231 edges · 62 communities (53 shown, 9 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 245 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2dc2f58d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- Enrollment
- smoke-production.py
- tasks/E2.md
- environment
- serializers.py
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- Grade
- auth.tsx
- teacher-home.tsx
- E5Base
- api.py
- App.tsx
- Badge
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
- AttendanceSessionViewSet
- with
- frontend
- compilerOptions
- package.json
- components.json
- TeacherHome
- RubricPanel
- dependencies
- PeriodClosurePanel
- docs/roadmap.md
- EvaluationViewSet
- EvaluationSerializer
- teacherapp-api
- docs/roadmap.md
- Cuentas demo (solo desarrollo)
- GradingRule
- PeriodSerializer
- E3Base
- AttendanceView
- Cierre (por período de una materia)
- docs/roadmap.md
- CsvPanel
- Rubric
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- scripts
- exceptions.py

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `GradebookView()` - 37 edges
3. `Enrollment` - 35 edges
4. `E0` - 33 edges
5. `E2` - 32 edges
6. `E5Base` - 28 edges
7. `Assignment` - 26 edges
8. `Grade` - 26 edges
9. `Button` - 26 edges
10. `ClosedWriteBlockTests` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Cierre (por período de una materia)` --references--> `ClosureAudit`  [INFERRED]
  docs/api-e5.md → backend/core/models.py
- `Semilla demo condicionada a DEBUG` --creates_synthetic_role_accounts--> `Permisos E1 por grupos y mínimo privilegio`  [EXTRACTED]
  backend/core/management/commands/seed_demo.py → docs/permisos.md
- ``recoveries/`` --references--> `recovery_not_eligible()`  [INFERRED]
  docs/api-e4.md → backend/core/api.py
- `Migración E1 con restricción de matrícula activa anual` --materializes_assignment_constraint--> `Asignación única solo para docente activo con rol`  [EXTRACTED]
  backend/core/migrations/0001_initial.py → docs/api-e1.md

## Import Cycles
- None detected.

## Communities (62 total, 9 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.16
Nodes (32): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada, Aislamiento docente de asignaciones y nómina (+24 more)

### Community 1 - "Enrollment"
Cohesion: 0.07
Nodes (23): Command, Migration, Migration, Migration, Migration, Migration, AcademicYear, Meta (+15 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.25
Nodes (22): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+14 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "serializers.py"
Cohesion: 0.05
Nodes (25): validate_grade_value(), AttendanceEntry, Meta, Recovery, Meta, RubricCriterion, Meta, RubricLevel (+17 more)

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.14
Nodes (28): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+20 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.14
Nodes (16): save(), draftFrom(), assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook() (+8 more)

### Community 9 - "Grade"
Cohesion: 0.17
Nodes (10): apply_grade_cells(), GradeViewSet, grading_conflict(), period_subtotal(), validate_grade_cells(), Grade, Meta, GradeBulkSerializer (+2 more)

### Community 10 - "auth.tsx"
Cohesion: 0.21
Nodes (10): renderApp(), setCsrfToken(), setUnauthorizedHandler(), AuthContext, AuthContextValue, AuthProvider(), AuthState, SessionResponse (+2 more)

### Community 11 - "teacher-home.tsx"
Cohesion: 0.06
Nodes (47): ATTENDANCE_OPTIONS, CellKey, closurePendingGroups(), DraftStatus, GradePreviewRow, GradeValue, PENDING_LABELS, PendingGroup (+39 more)

### Community 12 - "E5Base"
Cohesion: 0.06
Nodes (11): ClosureAudit, Meta, ClosureAuditSerializer, Meta, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests, E5Base (+3 more)

### Community 13 - "api.py"
Cohesion: 0.06
Nodes (22): AcademicYearViewSet, assignment_column_labels(), assignment_report_csv(), BaseResourceViewSet, csv_cell(), csv_response(), format_decimal(), format_report_value() (+14 more)

### Community 14 - "App.tsx"
Cohesion: 0.18
Nodes (16): App(), AuthenticatedApp(), NoAccess(), ROLE_LABELS, Splash(), View, Workspace(), AdminHome() (+8 more)

### Community 15 - "Badge"
Cohesion: 0.22
Nodes (11): class-variance-authority@^0.7.1, HealthPanel(), checkHealth(), HealthState, isHealth(), Badge(), badgeVariants, ButtonProps (+3 more)

### Community 16 - "GradebookView"
Cohesion: 0.16
Nodes (22): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+14 more)

### Community 17 - ".login"
Cohesion: 0.17
Nodes (3): AdministrationTests, SessionTests, TeacherScopeTests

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
Cohesion: 0.16
Nodes (18): AcademicYearAdmin, AssignmentAdmin, ClosureAuditAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin (+10 more)

### Community 23 - "permissions.py"
Cohesion: 0.12
Nodes (20): EnrollmentViewSet, RecoveryViewSet, teacher_section_ids(), validate_attendance_context(), AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs() (+12 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.11
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "admin-home.tsx"
Cohesion: 0.12
Nodes (20): Data, FieldDef, Identified, Option, ResourcePanelProps, TabId, TABS, api (+12 more)

### Community 29 - "App.test.tsx"
Cohesion: 0.13
Nodes (13): @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, anonymous, assignment, roster, teacherSession (+5 more)

### Community 30 - "AttendanceSessionViewSet"
Cohesion: 0.13
Nodes (10): attendance_conflict(), AttendanceSessionViewSet, normalized_attendance_entries(), validate_active_enrollments(), AttendanceSession, Meta, AttendanceSessionCorrectionSerializer, AttendanceSessionCreateSerializer (+2 more)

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
Cohesion: 0.11
Nodes (23): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@~5.8.3 (+15 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "TeacherHome"
Cohesion: 0.15
Nodes (19): applyRecovery(), buildDraft(), exportFile(), describeError(), ErrorPanel(), formatGrade(), gradeBaseline(), createPeriod() (+11 more)

### Community 41 - "RubricPanel"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 42 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, clsx@^2.1.1, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0, react-dom@^19.1.0, tailwind-merge@^3.3.0, clsx (+4 more)

### Community 43 - "PeriodClosurePanel"
Cohesion: 0.20
Nodes (8): ClosePeriodDialog(), describeActionError(), formatTimestamp(), PeriodClosurePanel(), closePeriod(), confirmReopen(), ReopenDialog(), useEscape()

### Community 44 - "docs/roadmap.md"
Cohesion: 0.13
Nodes (21): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, Stack backend Django DRF PostgreSQL, Stack frontend React TypeScript Vite Tailwind shadcn (+13 more)

### Community 45 - "EvaluationViewSet"
Cohesion: 0.10
Nodes (17): build_rubric_rows(), closure_incomplete_response(), csv_error(), ensure_period_open(), EvaluationViewSet, grading_write_scope_error(), is_blank_row(), lock_period() (+9 more)

### Community 46 - "EvaluationSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 48 - "docs/roadmap.md"
Cohesion: 0.22
Nodes (12): Semilla demo condicionada a DEBUG, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, Privacidad y acceso a datos académicos, R08, RT04 (+4 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.40
Nodes (5): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "GradingRule"
Cohesion: 0.06
Nodes (18): AssignmentViewSet, build_assignment_report(), build_section_report(), period_weights_complete(), section_report_context(), SectionViewSet, apply_recovery(), assignment_final() (+10 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.22
Nodes (3): clean_date_range(), PeriodSerializer, Meta

### Community 52 - "E3Base"
Cohesion: 0.15
Nodes (6): Evaluation, Meta, Period, Meta, E3Base, IntegrityTests

### Community 53 - "AttendanceView"
Cohesion: 0.26
Nodes (12): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), reloadSession() (+4 more)

### Community 54 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 55 - "docs/roadmap.md"
Cohesion: 0.12
Nodes (29): AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02, AC-E6-03, AC-E7-01, AC-E7-02 (+21 more)

### Community 56 - "CsvPanel"
Cohesion: 0.24
Nodes (9): CsvPanel(), confirmImport(), resetFileKeepSuccess(), parseCsv(), parseWeight(), previewGrades(), previewRubric(), round2() (+1 more)

### Community 57 - "Rubric"
Cohesion: 0.16
Nodes (7): RubricEvaluationViewSet, Rubric, Meta, RubricEvaluation, Meta, RubricEvaluationSerializer, Meta

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.17
Nodes (12): recovery_not_eligible(), Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación (+4 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 60 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

## Knowledge Gaps
- **246 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+241 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 411 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `acceptance/E0.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _246 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Enrollment` be split into smaller, more focused modules?**
  _Cohesion score 0.06664198445020363 - nodes in this community are weakly interconnected._
- **Why does `E5` connect `docs/roadmap.md` to `tasks/E2.md`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05230496453900709 - nodes in this community are weakly interconnected._