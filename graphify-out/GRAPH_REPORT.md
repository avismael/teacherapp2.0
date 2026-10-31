# Graph Report - teacherApp2.00  (2026-10-31)

## Corpus Check
- 100 files · ~32,298 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 8, .lock 1, .css 1)

## Summary
- 847 nodes · 1823 edges · 50 communities (38 shown, 12 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 118 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2b1a4de0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E1 implementada y verificada técnicamente con aceptación pendiente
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
- serializers.py
- apps.py
- E2
- with
- frontend
- compilerOptions
- package.json
- components.json
- dependencies
- tasks/E4.md
- vite.config.ts
- teacher-home.test.tsx
- docs/roadmap.md
- scripts
- E1
- teacherapp-api
- E7
- Cuentas demo (solo desarrollo)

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
- `Migración E1 con restricción de matrícula activa anual` --materializes_assignment_constraint--> `Asignación única solo para docente activo con rol`  [EXTRACTED]
  backend/core/migrations/0001_initial.py → docs/api-e1.md
- `Integridad de matrícula y año derivado de sección` --implements_year_derivation_for--> `Matrícula estudiante sección año`  [INFERRED]
  backend/core/models.py → docs/modelo-datos.md
- `Integridad de matrícula y año derivado de sección` --implements_unique_active_enrollment_rule--> `Integridad transaccional sin duplicados`  [INFERRED]
  backend/core/models.py → docs/requisitos.md
- `Frontend gestiona sesión expirada y errores de acceso` --handles_expired_session_response--> `Sesión Django y CSRF con 401 y 403 explícitos`  [EXTRACTED]
  frontend/src/lib/auth.tsx → docs/api-e1.md

## Import Cycles
- None detected.

## Communities (50 total, 12 thin omitted)

### Community 0 - "E1 implementada y verificada técnicamente con aceptación pendiente"
Cohesion: 0.18
Nodes (29): Migración E1 con restricción de matrícula activa anual, Integridad de matrícula y año derivado de sección, Pruebas backend E1 de sesión aislamiento y permisos, AC-E1-01, AC-E1-02, AC-E1-03, Aislamiento docente de asignaciones y nómina, Verificación automatizada E1 con 19 pruebas backend y 12 frontend (+21 more)

### Community 1 - "serializers.py"
Cohesion: 0.09
Nodes (14): Command, AcademicYear, Meta, Assignment, Meta, AttendanceAudit, Meta, Section (+6 more)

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
Cohesion: 0.17
Nodes (25): AC-E0-01, AC-E0-02, AC-E0-03, AC-E0-04, Aceptación de uso docente pendiente, CI preparada sin ejecución remota en GitHub, Dokploy y TLS real pendientes sin sesión autenticada acreditada, E0 verificada técnicamente y lista para prueba docente (+17 more)

### Community 8 - "teacher-home.tsx"
Cohesion: 0.17
Nodes (23): asSessionPage(), ATTENDANCE_OPTIONS, attendancePath(), AttendanceView(), changeDate(), changeShift(), confirmDiscard(), handleBack() (+15 more)

### Community 9 - "api.py"
Cohesion: 0.11
Nodes (14): AcademicYearViewSet, BaseResourceViewSet, EnrollmentViewSet, SectionViewSet, SubjectViewSet, TeacherViewSet, validate_attendance_context(), StandardPagination (+6 more)

### Community 10 - "auth.tsx"
Cohesion: 0.13
Nodes (17): anonymous, assignment, renderApp(), roster, teacherSession, api, ApiError, parseError() (+9 more)

### Community 11 - "admin-home.tsx"
Cohesion: 0.13
Nodes (20): Data, FieldDef, Identified, Option, ResourcePanelProps, TabId, TABS, AcademicYear (+12 more)

### Community 12 - "health-panel.test.tsx"
Cohesion: 0.18
Nodes (9): @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, vitest@^4.1.12, health, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event (+1 more)

### Community 13 - "permissions.py"
Cohesion: 0.16
Nodes (16): StudentViewSet, teacher_section_ids(), AssignmentPermission, AttendancePermission, can_manage_assignments(), can_manage_catalogs(), can_manage_enrollments(), can_manage_teachers() (+8 more)

### Community 14 - "App.tsx"
Cohesion: 0.31
Nodes (7): App(), AuthenticatedApp(), ROLE_LABELS, Splash(), View, LoginPage(), useAuth()

### Community 15 - "button.tsx"
Cohesion: 0.23
Nodes (12): class-variance-authority@^0.7.1, HealthPanel(), checkHealth(), HealthState, isHealth(), Badge(), badgeVariants, ButtonProps (+4 more)

### Community 16 - "Enrollment"
Cohesion: 0.24
Nodes (5): AssignmentViewSet, Enrollment, Meta, EnrollmentSerializer, Meta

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

### Community 24 - "Button"
Cohesion: 0.21
Nodes (11): NoAccess(), Workspace(), AdminHome(), describeError(), ResourcePanel(), handleSubmit(), TeacherToggle(), toggle() (+3 more)

### Community 27 - "serializers.py"
Cohesion: 0.08
Nodes (15): AttendanceEntry, Meta, AcademicYearSerializer, Meta, AssignmentSerializer, Meta, AttendanceAuditSerializer, Meta (+7 more)

### Community 30 - "E2"
Cohesion: 0.16
Nodes (21): Semilla demo condicionada a DEBUG, AC-E3-01, AC-E3-02, AC-E3-03, Privacidad y acceso a datos académicos, Consistencia de notas y versión de regla, Reglas académicas pendientes de aprobación, R03 (+13 more)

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
Nodes (13): devDependencies, jsdom@^26.1.0, tailwindcss@^4.1.0, @types/node@^22.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@~5.8.3, jsdom (+5 more)

### Community 39 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+8 more)

### Community 40 - "dependencies"
Cohesion: 0.16
Nodes (15): dependencies, clsx@^2.1.1, lucide-react@^0.468.0, @radix-ui/react-slot@^1.2.3, react@^19.1.0, react-dom@^19.1.0, tailwind-merge@^3.3.0, name (+7 more)

### Community 41 - "tasks/E4.md"
Cohesion: 0.29
Nodes (8): AC-E4-01, AC-E4-02, AC-E4-03, E4-01, E4-02, E4-03, E4-04, E4-05

### Community 42 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.0, vite@^6.3.5, @vitejs/plugin-react@^4.4.1, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 43 - "teacher-home.test.tsx"
Cohesion: 0.38
Nodes (6): assignment, json(), mockBase(), openAttendance(), page(), roster

### Community 44 - "docs/roadmap.md"
Cohesion: 0.19
Nodes (17): AC-E5-01, AC-E5-02, AC-E5-03, AC-E6-01, AC-E6-02, AC-E6-03, E4, E5 (+9 more)

### Community 45 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check, dev, preview, test

### Community 46 - "E1"
Cohesion: 0.24
Nodes (6): Aceptación de uso E1 no firmada, Smoke de producción local E1 sin login válido por cookies Secure, Entregas utilizables con aceptación, E1, E8, E1-04

### Community 48 - "E7"
Cohesion: 0.18
Nodes (17): AC-E7-01, AC-E7-02, AC-E7-03, AC-E8-01, AC-E8-02, AC-E8-03, Migración conciliada sin modificar fuentes, E7 (+9 more)

### Community 49 - "Cuentas demo (solo desarrollo)"
Cohesion: 0.33
Nodes (5): Crear las cuentas, Cuentas demo (solo desarrollo), Datos sintéticos creados, Recorrido mínimo de prueba, Usuarios y roles

## Knowledge Gaps
- **178 isolated node(s):** `Crear las cuentas`, `Usuarios y roles`, `Datos sintéticos creados`, `Recorrido mínimo de prueba`, `Meta` (+173 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 273 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `E1` connect `E1` to `E1 implementada y verificada técnicamente con aceptación pendiente`, `acceptance/E0.md`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **What connects `Crear las cuentas`, `Usuarios y roles`, `Datos sintéticos creados` to the rest of the system?**
  _178 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `serializers.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08668076109936575 - nodes in this community are weakly interconnected._
- **Why does `E2` connect `E2` to `tasks/E2.md`, `E1`, `acceptance/E0.md`?**
  _High betweenness centrality (0.004) - this node is a cross-community bridge._
- **Should `smoke-production.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `environment` be split into smaller, more focused modules?**
  _Cohesion score 0.050241545893719805 - nodes in this community are weakly interconnected._
- **Should `AttendanceSessionViewSet` be split into smaller, more focused modules?**
  _Cohesion score 0.1341991341991342 - nodes in this community are weakly interconnected._