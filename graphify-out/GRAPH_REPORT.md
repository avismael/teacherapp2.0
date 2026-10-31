# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 107 files · ~51,774 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1252 nodes · 2817 edges · 63 communities (54 shown, 9 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 211 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8e50bafd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
- serializers.py
- smoke-production.py
- tasks/E2.md
- environment
- serializers.py
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- Grade
- auth.tsx
- admin-home.tsx
- teacher-home.tsx
- api.py
- App.tsx
- button.tsx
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
- Assignment
- apps.py
- EvaluationViewSet
- is_teacher
- with
- frontend
- compilerOptions
- package.json
- components.json
- RecoveryPanel
- RubricPanel
- E4Base
- AssignmentViewSet
- docs/roadmap.md
- grading_write_scope_error
- RecoveryViewSet
- teacherapp-api
- docs/roadmap.md
- Cuentas demo (solo desarrollo)
- GradingRule
- PeriodSerializer
- E3Base
- AttendanceView
- 0003_gradingrule_period_evaluation_grade_and_more.py
- E6
- describeError
- RubricEvaluationViewSet
- Contrato E4 — rúbricas, recuperación y CSV
- TeacherSerializer
- scripts
- Grade
- docs/requisitos.md

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `E0` - 33 edges
3. `GradebookView()` - 32 edges
4. `E2` - 32 edges
5. `Enrollment` - 30 edges
6. `RubricPanel()` - 25 edges
7. `E3` - 24 edges
8. `Assignment` - 23 edges
9. `E4Base` - 23 edges
10. `E8` - 23 edges

## Surprising Connections (you probably didn't know these)
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- ``recoveries/`` --references--> `recovery_not_eligible()`  [INFERRED]
  docs/api-e4.md → backend/core/api.py
- `Migración E1 con restricción de matrícula activa anual` --materializes_assignment_constraint--> `Asignación única solo para docente activo con rol`  [EXTRACTED]
  backend/core/migrations/0001_initial.py → docs/api-e1.md
- `Integridad de matrícula y año derivado de sección` --implements_year_derivation_for--> `Matrícula estudiante sección año`  [INFERRED]
  backend/core/models.py → docs/modelo-datos.md
- `Integridad de matrícula y año derivado de sección` --implements_unique_active_enrollment_rule--> `Integridad transaccional sin duplicados`  [INFERRED]
  backend/core/models.py → docs/requisitos.md

## Import Cycles
- None detected.

## Communities (63 total, 9 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.14
Nodes (34): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada (+26 more)

### Community 1 - "serializers.py"
Cohesion: 0.13
Nodes (6): AcademicYear, Meta, Section, Meta, Subject, Meta

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.25
Nodes (21): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+13 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "serializers.py"
Cohesion: 0.08
Nodes (19): AttendanceSessionViewSet, validate_grade_value(), AttendanceAudit, Meta, AttendanceEntry, Meta, AttendanceSession, Meta (+11 more)

### Community 6 - "AttendancePermissionAndCorrectionTests"
Cohesion: 0.17
Nodes (3): AttendanceCreationTests, AttendancePermissionAndCorrectionTests, E2Base

### Community 7 - "acceptance/E0.md"
Cohesion: 0.13
Nodes (30): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+22 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.13
Nodes (18): computeRubricScore(), LoadingPanel(), TeacherHome(), assignment, evaluation, json(), mockBase(), mockGradebook() (+10 more)

### Community 9 - "Grade"
Cohesion: 0.36
Nodes (4): apply_grade_cells(), GradeViewSet, grading_conflict(), GradeBulkSerializer

### Community 10 - "auth.tsx"
Cohesion: 0.12
Nodes (20): anonymous, assignment, renderApp(), roster, teacherSession, api, ApiError, exportCsv() (+12 more)

### Community 11 - "admin-home.tsx"
Cohesion: 0.08
Nodes (31): Data, FieldDef, Identified, Option, ResourcePanelProps, TabId, TABS, AcademicYear (+23 more)

### Community 12 - "teacher-home.tsx"
Cohesion: 0.14
Nodes (17): ATTENDANCE_OPTIONS, buildDraft(), CellKey, dateBounds(), DraftStatus, gradeBaseline(), GradePreviewRow, GradeValue (+9 more)

### Community 13 - "api.py"
Cohesion: 0.10
Nodes (11): AcademicYearViewSet, BaseResourceViewSet, SectionViewSet, SubjectViewSet, TeacherViewSet, StandardPagination, CatalogPermission, SectionSerializer (+3 more)

### Community 14 - "App.tsx"
Cohesion: 0.14
Nodes (19): App(), AuthenticatedApp(), NoAccess(), ROLE_LABELS, Splash(), View, Workspace(), AdminHome() (+11 more)

### Community 15 - "button.tsx"
Cohesion: 0.12
Nodes (21): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0, react-dom@^19.1.0, tailwind-merge@^3.3.0 (+13 more)

### Community 16 - "GradebookView"
Cohesion: 0.21
Nodes (15): evaluationsPath(), GradebookView(), confirmDiscard(), handleBack(), openCsv(), openEvalForm(), openPeriodForm(), openRubric() (+7 more)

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
Cohesion: 0.07
Nodes (27): AcademicYearAdmin, AssignmentAdmin, EnrollmentAdmin, EvaluationAdmin, GradeAdmin, GradingRuleAdmin, PeriodAdmin, RecoveryAdmin (+19 more)

### Community 23 - "permissions.py"
Cohesion: 0.18
Nodes (15): AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), can_read_coordination_data(), EnrollmentPermission (+7 more)

### Community 24 - ".login"
Cohesion: 0.08
Nodes (7): Rubric, Meta, CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.10
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "Assignment"
Cohesion: 0.14
Nodes (6): Command, Assignment, Meta, AssignmentSerializer, Meta, validate_teacher_account()

### Community 29 - "EvaluationViewSet"
Cohesion: 0.15
Nodes (10): build_rubric_rows(), csv_cell(), csv_error(), csv_response(), EvaluationViewSet, format_decimal(), is_blank_row(), normalize_header() (+2 more)

### Community 30 - "is_teacher"
Cohesion: 0.15
Nodes (10): attendance_conflict(), EnrollmentViewSet, normalized_attendance_entries(), StudentViewSet, teacher_section_ids(), validate_active_enrollments(), validate_attendance_context(), is_teacher() (+2 more)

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
Cohesion: 0.08
Nodes (32): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @tailwindcss/vite@^4.1.0, @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, @types/node@^22.15.0 (+24 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "RecoveryPanel"
Cohesion: 0.18
Nodes (17): applyRecovery(), ErrorPanel(), formatGrade(), createEvaluation(), saveGrades(), gradeDelta(), parseCsv(), parseGrade() (+9 more)

### Community 41 - "RubricPanel"
Cohesion: 0.15
Nodes (13): buildSelections(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion(), addLevel() (+5 more)

### Community 42 - "E4Base"
Cohesion: 0.18
Nodes (6): RubricEvaluation, Meta, Student, Meta, E4Base, RubricVersioningTests

### Community 43 - "AssignmentViewSet"
Cohesion: 0.17
Nodes (7): AssignmentViewSet, Recovery, Meta, EnrollmentSerializer, Meta, RecoverySerializer, Meta

### Community 44 - "docs/roadmap.md"
Cohesion: 0.13
Nodes (30): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, AC-E5-01, AC-E5-02 (+22 more)

### Community 45 - "grading_write_scope_error"
Cohesion: 0.18
Nodes (3): grading_write_scope_error(), PeriodViewSet, RubricViewSet

### Community 46 - "RecoveryViewSet"
Cohesion: 0.20
Nodes (7): period_subtotal(), recovery_not_eligible(), RecoveryViewSet, validate_recovery_eligibility(), validate_recovery_enrollment(), `recoveries/`, Recuperación

### Community 48 - "docs/roadmap.md"
Cohesion: 0.18
Nodes (17): AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, R08 (+9 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.40
Nodes (5): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "GradingRule"
Cohesion: 0.06
Nodes (18): apply_recovery(), assignment_final(), period_total(), quantize_places(), rubric_score(), validate_weight(), GradingRule, Meta (+10 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.18
Nodes (5): AcademicYearSerializer, Meta, clean_date_range(), PeriodSerializer, Meta

### Community 52 - "E3Base"
Cohesion: 0.13
Nodes (9): validate_grade_cells(), Enrollment, Meta, Evaluation, Meta, Period, Meta, E3Base (+1 more)

### Community 53 - "AttendanceView"
Cohesion: 0.24
Nodes (12): asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack(), reloadSession() (+4 more)

### Community 54 - "0003_gradingrule_period_evaluation_grade_and_more.py"
Cohesion: 0.20
Nodes (4): Migration, Migration, Migration, Migration

### Community 55 - "E6"
Cohesion: 0.38
Nodes (8): AC-E6-01, AC-E6-02, AC-E6-03, E6, E6-01, E6-02, E6-03, E6-04

### Community 56 - "describeError"
Cohesion: 0.24
Nodes (8): CsvPanel(), confirmImport(), exportFile(), resetFileKeepSuccess(), describeError(), createPeriod(), triggerDownload(), useEscape()

### Community 57 - "RubricEvaluationViewSet"
Cohesion: 0.28
Nodes (4): RubricEvaluationViewSet, RubricEvaluationCreateSerializer, RubricEvaluationSerializer, Meta

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.22
Nodes (9): Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `rubric-evaluations/`, `rubrics/`, Rúbrica (por evaluación) (+1 more)

### Community 60 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 61 - "Grade"
Cohesion: 0.40
Nodes (4): Grade, Meta, GradeSerializer, Meta

### Community 62 - "docs/requisitos.md"
Cohesion: 0.40
Nodes (4): R04, R05, R06, R07

## Knowledge Gaps
- **224 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+219 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 372 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `acceptance/E0.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _224 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1 implementada y verificada técnicamente con aceptación pendiente` be split into smaller, more focused modules?**
  _Cohesion score 0.13846153846153847 - nodes in this community are weakly interconnected._
- **Why does `E3` connect `docs/roadmap.md` to `acceptance/E0.md`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.13445378151260504 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._