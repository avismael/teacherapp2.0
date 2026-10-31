# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 143 files · ~88,033 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 1814 nodes · 4337 edges · 75 communities (60 shown, 15 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 354 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b42f780a`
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
- App.tsx
- Button
- E5Base
- assignment_final
- docs/requisitos.md
- PeriodClosurePanel
- GradebookView
- .login
- dashboard-home.tsx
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
- content-planner.tsx
- KanbanViewSet
- with
- frontend
- compilerOptions
- package.json
- components.json
- TeacherHome
- RubricPanel
- Planificación curricular (adaptación aprobada)
- teacher-home.tsx
- E3
- api.py
- DashboardTests
- teacherapp-api
- Cierre (por período de una materia)
- Cuentas demo (solo desarrollo)
- Evaluation
- PeriodSerializer
- 0009_merge_content_plan_duplicates.py
- curriculum.py
- RecoveryPanel
- docs/roadmap.md
- django_conf
- KanbanTests
- Contrato E4 — rúbricas, recuperación y CSV
- Recursos
- ContentTrackingTests
- scripts
- Rubric
- Contrato CRUD seguro
- kanban-board.tsx
- deletion.py
- serializers.py
- AttendanceView
- CsvPanel
- health
- RubricCriterionSerializer
- docs/INDEX.md
- Aceptación técnica — Navegación y dashboard
- TeacherSerializer

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `Enrollment` - 43 edges
3. `Button` - 42 edges
4. `ContentTrackingTests` - 39 edges
5. `Assignment` - 38 edges
6. `GradebookView()` - 38 edges
7. `SafeCrudTests` - 36 edges
8. `E0` - 33 edges
9. `E2` - 32 edges
10. `Grade` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Eliminación` --references--> `ContentBoardOrder`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Auditoría` --references--> `DeletionAudit`  [INFERRED]
  docs/api-crud.md → backend/core/models.py
- `Regla de cálculo (versión 1)` --references--> `GradingRule`  [INFERRED]
  docs/api-e3.md → backend/core/models.py
- `Seguimiento por sección/asignación` --references--> `ContentFollowUp`  [INFERRED]
  docs/api-e6.md → backend/core/models.py
- `Integración` --references--> `KanbanTask`  [INFERRED]
  docs/api-e6.md → backend/core/models.py

## Import Cycles
- None detected.

## Communities (75 total, 15 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.17
Nodes (31): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aceptación de uso E1 no firmada, Aislamiento docente de asignaciones y nómina (+23 more)

### Community 1 - "serializers.py"
Cohesion: 0.07
Nodes (29): Command, Migration, Migration, AcademicYear, Meta, Assignment, Meta, AttendanceAudit (+21 more)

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
Cohesion: 0.11
Nodes (18): active_by_section(), attendance_counts(), coordination_block(), DashboardView, empty_gender_counts(), gender_by_section(), parse_date(), parse_shift() (+10 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.14
Nodes (25): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+17 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.16
Nodes (14): assignment, closedPeriod, evaluation, json(), mockBase(), mockGradebook(), page(), period (+6 more)

### Community 9 - "GradeViewSet"
Cohesion: 0.20
Nodes (9): apply_grade_cells(), GradeViewSet, grading_conflict(), validate_grade_cells(), Grade, Meta, GradeBulkSerializer, GradeSerializer (+1 more)

### Community 10 - "App.tsx"
Cohesion: 0.09
Nodes (31): App(), AuthenticatedApp(), NavItem, NoAccess(), ROLE_LABELS, Splash(), anonymous, assignment (+23 more)

### Community 11 - "Button"
Cohesion: 0.08
Nodes (37): AdminHome(), AuditRow, Data, DeletionAuditPanel(), describeError(), EnrollmentStatus(), FieldDef, Identified (+29 more)

### Community 12 - "E5Base"
Cohesion: 0.06
Nodes (8): SafeCrudTests, ClosedWriteBlockTests, ClosureAuditTests, ClosureTests, E5Base, ReopenTests, ReportTests, SectionReportTests

### Community 13 - "assignment_final"
Cohesion: 0.12
Nodes (5): assignment_final(), quantize_places(), rubric_score(), GradingCalculationTests, GradingE4CalculationTests

### Community 14 - "docs/requisitos.md"
Cohesion: 0.13
Nodes (18): Semilla demo condicionada a DEBUG, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, Privacidad y acceso a datos académicos, Entregas utilizables con aceptación, R04 (+10 more)

### Community 15 - "PeriodClosurePanel"
Cohesion: 0.15
Nodes (11): ClosePeriodDialog(), closurePendingGroups(), describeActionError(), formatTimestamp(), pendingItemText(), pendingLabel(), PeriodClosurePanel(), closePeriod() (+3 more)

### Community 16 - "GradebookView"
Cohesion: 0.15
Nodes (23): evaluationsPath(), GradebookView(), applyPeriodUpdate(), confirmDiscard(), createEvaluation(), handleBack(), openCsv(), openEvalForm() (+15 more)

### Community 17 - ".login"
Cohesion: 0.14
Nodes (4): AdministrationTests, SessionTests, StudentGenderTests, TeacherScopeTests

### Community 18 - "dashboard-home.tsx"
Cohesion: 0.15
Nodes (21): attendanceBadge(), Counts(), currentShift(), DashboardHome(), institutionalCopy(), describe(), formatDate(), genderLine() (+13 more)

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
Cohesion: 0.09
Nodes (26): attendance_conflict(), AttendanceSessionViewSet, EnrollmentViewSet, normalized_attendance_entries(), teacher_section_ids(), validate_active_enrollments(), validate_attendance_context(), AuditPermission (+18 more)

### Community 24 - ".login"
Cohesion: 0.09
Nodes (5): CSVTests, E4IntegrityTests, RecoveryTests, RubricEndpointTests, RubricEvaluationTests

### Community 25 - ".login"
Cohesion: 0.11
Nodes (4): EvaluationTests, GradeBulkTests, PeriodTests, ResultsTests

### Community 27 - "admin-home.tsx"
Cohesion: 0.22
Nodes (11): class-variance-authority@^0.7.1, HealthPanel(), checkHealth(), HealthState, isHealth(), Badge(), badgeVariants, ButtonProps (+3 more)

### Community 29 - "content-planner.tsx"
Cohesion: 0.07
Nodes (45): allAssignments(), ContentPlanner(), openProgram(), DroppableColumn(), errorText(), FollowUp, Kind, kinds (+37 more)

### Community 30 - "KanbanViewSet"
Cohesion: 0.30
Nodes (4): board_data(), KanbanViewSet, TaskSerializer, Meta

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
Cohesion: 0.05
Nodes (51): dependencies, clsx@^2.1.1, @dnd-kit/core@^6.3.1, @dnd-kit/sortable@^9.0.0, @dnd-kit/utilities@^3.2.2, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0 (+43 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "TeacherHome"
Cohesion: 0.24
Nodes (11): exportFile(), describeError(), ErrorPanel(), createPeriod(), LoadingPanel(), ReportView(), exportReport(), TeacherHome() (+3 more)

### Community 41 - "RubricPanel"
Cohesion: 0.14
Nodes (14): buildSelections(), computeRubricScore(), criteriaToDraft(), draftKey(), draftToPayload(), rubricEvaluationsPath(), RubricPanel(), addCriterion() (+6 more)

### Community 42 - "Planificación curricular (adaptación aprobada)"
Cohesion: 0.17
Nodes (12): Arrastre de tablero (tipo Trello), Conflictos, `content-plans/`, Contrato E6 — desarrollo de contenidos y tareas conservadas, Integración, Jerarquía y orden, Orden, conflictos y recuperación, Planificación curricular (adaptación aprobada) (+4 more)

### Community 43 - "teacher-home.tsx"
Cohesion: 0.05
Nodes (50): ATTENDANCE_OPTIONS, CellKey, DraftStatus, GradePreviewRow, GradeValue, PENDING_LABELS, PendingGroup, RequestState (+42 more)

### Community 44 - "E3"
Cohesion: 0.16
Nodes (20): AC-E3-01, AC-E3-02, AC-E3-03, AC-E4-01, AC-E4-02, AC-E4-03, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación (+12 more)

### Community 45 - "api.py"
Cohesion: 0.06
Nodes (35): AcademicYearViewSet, assignment_column_labels(), assignment_report_csv(), BaseResourceViewSet, build_rubric_rows(), build_section_report(), closure_incomplete_response(), csv_cell() (+27 more)

### Community 48 - "Cierre (por período de una materia)"
Cohesion: 0.20
Nodes (10): Bloqueo de escritura en períodos cerrados, Cierre (por período de una materia), Contrato E5 — reportes y cierres, `GET assignments/<id>/report/`, `GET periods/<id>/`, `GET sections/<id>/report/`, Permisos y ámbito, `POST periods/<id>/close/` (+2 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (6): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Probar el desarrollo de contenidos (E6 adaptada), Recorrido mínimo de prueba, Usuarios y roles

### Community 50 - "Evaluation"
Cohesion: 0.07
Nodes (15): AssignmentViewSet, build_assignment_report(), period_subtotal(), period_weights_complete(), apply_recovery(), period_total(), validate_weight(), Evaluation (+7 more)

### Community 51 - "PeriodSerializer"
Cohesion: 0.22
Nodes (3): clean_date_range(), PeriodSerializer, Meta

### Community 53 - "curriculum.py"
Cohesion: 0.10
Nodes (20): board_column(), ContentConflict, ContentPlanViewSet, FollowUpInput, linked_assignments(), MoveInput, node_structure(), visit() (+12 more)

### Community 54 - "RecoveryPanel"
Cohesion: 0.24
Nodes (10): applyRecovery(), buildDraft(), formatGrade(), gradeBaseline(), periodSubtotal(), recoveriesPath(), RecoveryPanel(), saveRecovery() (+2 more)

### Community 55 - "docs/roadmap.md"
Cohesion: 0.15
Nodes (27): AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02, AC-E6-03, AC-E7-01, AC-E7-02 (+19 more)

### Community 56 - "django_conf"
Cohesion: 0.12
Nodes (9): Migration, Migration, Migration, Migration, Migration, Migration, Migration, Migration (+1 more)

### Community 58 - "Contrato E4 — rúbricas, recuperación y CSV"
Cohesion: 0.17
Nodes (12): recovery_not_eligible(), Contrato E4 — rúbricas, recuperación y CSV, CSV (atómico, UTF-8, coma), Cálculo (extiende E3), Notas (por evaluación), Permisos y ámbito, `recoveries/`, Recuperación (+4 more)

### Community 59 - "Recursos"
Cohesion: 0.25
Nodes (8): Contrato E3 — notas, `evaluations/`, `grades/`, `periods/`, Permisos y ámbito, Recursos, Regla de cálculo (versión 1), Resultados

### Community 61 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 62 - "Rubric"
Cohesion: 0.13
Nodes (9): RubricEvaluationViewSet, Rubric, Meta, RubricEvaluation, Meta, RubricEvaluationSerializer, Meta, E4Base (+1 more)

### Community 63 - "Contrato CRUD seguro"
Cohesion: 0.40
Nodes (5): Auditoría, Contrato CRUD seguro, Edición, Eliminación, Interfaz

### Community 64 - "kanban-board.tsx"
Cohesion: 0.16
Nodes (16): Board, columns, DroppableColumn(), KanbanBoard(), columnTasks(), deleteTask(), handleFailure(), labelFor() (+8 more)

### Community 68 - "deletion.py"
Cohesion: 0.07
Nodes (14): CannotDelete, deletion_blockers(), DeletionAuditSerializer, Meta, DeletionAuditViewSet, safe_delete(), SafeDeleteMixin, PeriodClosed (+6 more)

### Community 69 - "serializers.py"
Cohesion: 0.04
Nodes (33): validate_grade_value(), AttendanceEntry, Meta, ClosureAudit, Meta, Recovery, Meta, RubricLevel (+25 more)

### Community 70 - "AttendanceView"
Cohesion: 0.13
Nodes (22): copyInstitutional(), asSessionPage(), attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), copy() (+14 more)

### Community 71 - "CsvPanel"
Cohesion: 0.32
Nodes (6): CsvPanel(), confirmImport(), resetFileKeepSuccess(), parseCsv(), previewGrades(), previewRubric()

### Community 74 - "health"
Cohesion: 0.60
Nodes (3): health(), overview(), ready()

### Community 75 - "RubricCriterionSerializer"
Cohesion: 0.20
Nodes (4): EvaluationSerializer, Meta, RubricCriterionSerializer, Meta

### Community 76 - "docs/INDEX.md"
Cohesion: 0.15
Nodes (12): Comandos, Comprobaciones, Evidencia — CRUD seguro, Navegador, Contrato — Dashboard de inicio, Parámetros y permisos, Respuesta, Semántica (+4 more)

### Community 77 - "Aceptación técnica — Navegación y dashboard"
Cohesion: 0.25
Nodes (8): Aceptación técnica — Navegación y dashboard, Asistencia: estadísticas y copiar, Dashboard, Género y reporte diario M/F, Límites, Navegación, Resumen M/F del docente y tabla por sección, Verificación reproducida

## Knowledge Gaps
- **324 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+319 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 543 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `docs/roadmap.md` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `acceptance/E0.md`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `ContentTrackingTests` (e.g. with `AcademicYear` and `Assignment`) actually correct?**
  _`ContentTrackingTests` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _324 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07298245614035087 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `Enrollment` be split into smaller, more focused modules?**
  _Cohesion score 0.10606060606060606 - nodes in this community are weakly interconnected._