# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 99 files · ~31,832 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 841 nodes · 1817 edges · 48 communities (35 shown, 13 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 118 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e8d58bde`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1
- serializers.py
- smoke-production.py
- tasks/E2.md
- environment
- AttendanceSessionViewSet
- AttendancePermissionAndCorrectionTests
- acceptance/E0.md
- teacher-home.tsx
- api.py
- auth.tsx
- admin-home.tsx
- health-panel.test.tsx
- permissions.py
- App.tsx
- button.tsx
- Enrollment
- .login
- views.py
- serialize_session
- environment
- ReadinessTests
- admin.py
- E2Base
- Button
- 0001_initial.py
- TeachingSessionAuthentication
- TeacherSerializer
- apps.py
- with
- frontend
- compilerOptions
- package.json
- components.json
- dependencies
- tasks/E4.md
- vite.config.ts
- teacher-home.test.tsx
- AssignmentSerializer
- scripts
- AcademicYearSerializer
- teacherapp-api

## God Nodes (most connected - your core abstractions)
1. `E1` - 51 edges
2. `E0` - 33 edges
3. `E2` - 32 edges
4. `E3` - 24 edges
5. `E8` - 23 edges
6. `Enrollment` - 22 edges
7. `AttendanceView()` - 20 edges
8. `Assignment` - 19 edges
9. `E5` - 18 edges
10. `E7` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Semilla demo condicionada a DEBUG` --creates_synthetic_role_accounts--> `Permisos E1 por grupos y mínimo privilegio`  [EXTRACTED]
  backend/core/management/commands/seed_demo.py → docs/permisos.md
- `E2 implementada y verificada técnicamente con aceptación docente pendiente` --records_demo_calendar_fix--> `Semilla demo completa calendario o exige límites`  [EXTRACTED]
  docs/tasks/E2.md → backend/core/management/commands/seed_demo.py
- `Migración E1 con restricción de matrícula activa anual` --materializes_assignment_constraint--> `Asignación única solo para docente activo con rol`  [EXTRACTED]
  backend/core/migrations/0001_initial.py → docs/api-e1.md
- `Integridad de matrícula y año derivado de sección` --implements_year_derivation_for--> `Matrícula estudiante sección año`  [INFERRED]
  backend/core/models.py → docs/modelo-datos.md
- `Integridad de matrícula y año derivado de sección` --implements_unique_active_enrollment_rule--> `Integridad transaccional sin duplicados`  [INFERRED]
  backend/core/models.py → docs/requisitos.md

## Import Cycles
- None detected.

## Communities (48 total, 13 thin omitted)

### Community 0 - "E1"
Cohesion: 0.05
Nodes (94): Semilla demo condicionada a DEBUG, Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, Dokploy y TLS real pendientes sin sesión autenticada acreditada, AC-E1-01, AC-E1-02, AC-E1-03 (+86 more)

### Community 1 - "serializers.py"
Cohesion: 0.08
Nodes (16): Command, AcademicYear, Meta, Assignment, Meta, AttendanceAudit, Meta, AttendanceEntry (+8 more)

### Community 2 - "smoke-production.py"
Cohesion: 0.08
Nodes (3): main(), main(), NoRedirect

### Community 3 - "tasks/E2.md"
Cohesion: 0.24
Nodes (21): Semilla demo completa calendario o exige límites, AC-E2-01, AC-E2-02, AC-E2-03, Aceptación de uso E2 y dispositivo físico pendientes, Conflicto E2 409 sin sobrescritura, Verificación E2 con 32 pruebas backend y 17 frontend, Contrato API E2 idempotente y versionado (+13 more)

### Community 4 - "environment"
Cohesion: 0.05
Nodes (45): build, condition, depends_on, environment, restart, volumes, context, dockerfile (+37 more)

### Community 5 - "AttendanceSessionViewSet"
Cohesion: 0.13
Nodes (10): attendance_conflict(), AttendanceSessionViewSet, normalized_attendance_entries(), validate_active_enrollments(), AttendanceSession, Meta, AttendanceSessionCorrectionSerializer, AttendanceSessionCreateSerializer (+2 more)

### Community 7 - "acceptance/E0.md"
Cohesion: 0.19
Nodes (21): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, E0 verificada técnicamente y lista para prueba docente, Histórico E0 antes de habilitar Docker no vigente (+13 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.16
Nodes (24): asSessionPage(), ATTENDANCE_OPTIONS, attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack() (+16 more)

### Community 9 - "api.py"
Cohesion: 0.11
Nodes (18): AcademicYearViewSet, BaseResourceViewSet, EnrollmentViewSet, SectionViewSet, StudentViewSet, SubjectViewSet, teacher_section_ids(), TeacherViewSet (+10 more)

### Community 10 - "auth.tsx"
Cohesion: 0.13
Nodes (17): anonymous, assignment, renderApp(), roster, teacherSession, api, ApiError, parseError() (+9 more)

### Community 11 - "admin-home.tsx"
Cohesion: 0.13
Nodes (19): Data, FieldDef, Identified, Option, ResourcePanelProps, TabId, TABS, AcademicYear (+11 more)

### Community 12 - "health-panel.test.tsx"
Cohesion: 0.18
Nodes (9): @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, health, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event (+1 more)

### Community 13 - "permissions.py"
Cohesion: 0.22
Nodes (12): AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers(), EnrollmentPermission, has_any_role() (+4 more)

### Community 14 - "App.tsx"
Cohesion: 0.27
Nodes (9): App(), AuthenticatedApp(), ROLE_LABELS, Splash(), View, LoginPage(), useAuth(), lucide-react (+1 more)

### Community 15 - "button.tsx"
Cohesion: 0.24
Nodes (10): HealthPanel(), checkHealth(), HealthState, isHealth(), Badge(), badgeVariants, ButtonProps, buttonVariants (+2 more)

### Community 16 - "Enrollment"
Cohesion: 0.18
Nodes (6): AssignmentViewSet, Enrollment, Meta, EnrollmentSerializer, Meta, E1Base

### Community 17 - ".login"
Cohesion: 0.17
Nodes (3): AdministrationTests, SessionTests, TeacherScopeTests

### Community 18 - "views.py"
Cohesion: 0.23
Nodes (3): health(), overview(), ready()

### Community 19 - "serialize_session"
Cohesion: 0.24
Nodes (6): CsrfView, LoginView, LogoutView, serialize_session(), serialize_user(), SessionView

### Community 20 - "environment"
Cohesion: 0.07
Nodes (35): build, depends_on, environment, healthcheck, context, dockerfile, condition, environment (+27 more)

### Community 22 - "admin.py"
Cohesion: 0.31
Nodes (6): AcademicYearAdmin, AssignmentAdmin, EnrollmentAdmin, SectionAdmin, StudentAdmin, SubjectAdmin

### Community 23 - "E2Base"
Cohesion: 0.21
Nodes (5): Student, Meta, StudentSerializer, Meta, E2Base

### Community 24 - "Button"
Cohesion: 0.23
Nodes (10): NoAccess(), Workspace(), AdminHome(), describeError(), ResourcePanel(), handleSubmit(), TeacherToggle(), toggle() (+2 more)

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

### Community 40 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0, react-dom@^19.1.0, tailwind-merge@^3.3.0 (+4 more)

### Community 41 - "tasks/E4.md"
Cohesion: 0.29
Nodes (8): AC-E4-01, AC-E4-02, AC-E4-03, E4-01, E4-02, E4-03, E4-04, E4-05

### Community 42 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.0, vite@^6.3.5, @vitejs/plugin-react@^4.4.1, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 43 - "teacher-home.test.tsx"
Cohesion: 0.38
Nodes (6): assignment, json(), mockBase(), openAttendance(), page(), roster

### Community 44 - "AssignmentSerializer"
Cohesion: 0.33
Nodes (3): AssignmentSerializer, Meta, validate_teacher_account()

### Community 45 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 46 - "AcademicYearSerializer"
Cohesion: 0.40
Nodes (3): AcademicYearSerializer, Meta, clean_date_range()

## Knowledge Gaps
- **174 isolated node(s):** `name`, `on`, `runs-on`, `image`, `POSTGRES_DB` (+169 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 269 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E0` connect `E1` to `acceptance/E0.md`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._
- **What connects `name`, `on`, `runs-on` to the rest of the system?**
  _174 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `E1` be split into smaller, more focused modules?**
  _Cohesion score 0.05426356589147287 - nodes in this community are weakly interconnected._
- **Why does `E2` connect `E1` to `tasks/E2.md`?**
  _High betweenness centrality (0.004) - this node is a cross-community bridge._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08484848484848485 - nodes in this community are weakly interconnected._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._