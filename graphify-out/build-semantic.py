"""Materialize host-curated concepts with frozen source hashes and exact citations.

This is a curated extraction specification, not an LLM call or automatic semantic
inference. Run after prepare; review the specification again if sources change.
"""
import importlib.util
import json
from pathlib import Path
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('project_graph', ROOT / 'scripts/graphify.py')
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)
out = ROOT / 'graphify-out'
hashes = json.loads((out / 'pending-manifest.json').read_text())['files']
assert runner.manifest(runner.corpus(ROOT)) == hashes, 'Repeat prepare; corpus changed'

# Alias, label, evidence source, one-based line. Sources were read by the host.
concepts = [
    ('frontend', 'Stack frontend React TypeScript Vite Tailwind shadcn', 'docs/decisions/0001-stack.md', 12),
    ('backend', 'Stack backend Django DRF PostgreSQL', 'docs/decisions/0001-stack.md', 13),
    ('context', 'Contexto docente año sección materia', 'docs/ux/flujos.md', 3),
    ('roles', 'Roles y aislamiento por ámbito', 'docs/permisos.md', 3),
    ('enrollment', 'Matrícula estudiante sección año', 'docs/modelo-datos.md', 13),
    ('assignment', 'Asignación docente materia sección año', 'docs/modelo-datos.md', 14),
    ('grades', 'Consistencia de notas y versión de regla', 'docs/reglas-academicas.md', 33),
    ('rules', 'Reglas académicas pendientes de aprobación', 'docs/reglas-academicas.md', 16),
    ('integrity', 'Integridad transaccional sin duplicados', 'docs/requisitos.md', 20),
    ('delivery', 'Entregas utilizables con aceptación', 'docs/producto.md', 17),
    ('infra', 'Infraestructura Compose dev prod y Dokploy', 'docs/decisions/0001-stack.md', 15),
    ('reload', 'Hot reload React y Django en desarrollo', 'docs/acceptance/E0.md', 65),
    ('privacy', 'Privacidad y acceso a datos académicos', 'docs/permisos.md', 23),
    ('migration', 'Migración conciliada sin modificar fuentes', 'docs/migracion.md', 3),
    ('ci', 'CI preparada sin ejecución remota en GitHub', 'docs/acceptance/E0.md', 78),
    ('docker', 'Docker desbloqueado y desarrollo PostgreSQL verificado', 'docs/desarrollo.md', 92),
    ('local', 'E0 verificada técnicamente y lista para prueba docente', 'docs/acceptance/E0.md', 3),
    ('historical', 'Histórico E0 antes de habilitar Docker no vigente', 'docs/acceptance/E0.md', 53),
    ('production', 'Producción local aislada Gunicorn Nginx persistencia y recuperación', 'docs/acceptance/E0.md', 70),
    ('tls', 'Dokploy y TLS real pendientes sin sesión autenticada acreditada', 'docs/acceptance/E0.md', 77),
    ('teacher', 'Aceptación de uso docente pendiente', 'docs/acceptance/E0.md', 85),
    ('smoke', 'Smoke HTTP producción sin datos ni simulación TLS', 'scripts/smoke-production.py', 2),
    # E1: technical implementation/verification is distinct from center acceptance.
    ('e1_technical', 'E1 implementada y verificada técnicamente con aceptación pendiente', 'docs/tasks/E1.md', 3),
    ('e1_acceptance', 'Aceptación de uso E1 no firmada', 'docs/acceptance/E1.md', 68),
    ('api_contract', 'Contrato API E1 de sesión recursos paginados y permisos', 'docs/api-e1.md', 3),
    ('session_csrf', 'Sesión Django y CSRF con 401 y 403 explícitos', 'docs/api-e1.md', 9),
    ('permissions_e1', 'Permisos E1 por grupos y mínimo privilegio', 'docs/permisos.md', 7),
    ('teacher_scope', 'Aislamiento docente de asignaciones y nómina', 'docs/acceptance/E1.md', 24),
    ('enrollment_integrity', 'Integridad de matrícula y año derivado de sección', 'backend/core/models.py', 109),
    ('assignment_integrity', 'Asignación única solo para docente activo con rol', 'docs/api-e1.md', 37),
    ('admin_ui', 'Panel administrativo E1 con acciones limitadas por permisos', 'frontend/src/components/admin-home.tsx', 140),
    ('teacher_ui', 'Vista docente de asignaciones y nómina activa', 'frontend/src/components/teacher-home.tsx', 146),
    ('lan_dev', 'Acceso LAN solo de desarrollo sin acreditar TLS', 'docs/desarrollo.md', 54),
    ('demo_seed', 'Semilla demo condicionada a DEBUG', 'backend/core/management/commands/seed_demo.py', 38),
    ('tests_e1', 'Verificación automatizada E1 con 19 pruebas backend y 12 frontend', 'docs/acceptance/E1.md', 47),
    ('prod_smoke_e1', 'Smoke de producción local E1 sin login válido por cookies Secure', 'docs/acceptance/E1.md', 61),
    ('adr_e1', 'ADR 0002 roles y matrícula E1 confirmados', 'docs/decisions/0002-e1-acceso-matricula.md', 3),
    ('frontend_session_ui', 'Frontend gestiona sesión expirada y errores de acceso', 'frontend/src/lib/auth.tsx', 46),
    ('migration_e1', 'Migración E1 con restricción de matrícula activa anual', 'backend/core/migrations/0001_initial.py', 211),
    ('backend_tests_e1', 'Pruebas backend E1 de sesión aislamiento y permisos', 'backend/core/test_e1.py', 129),
    ('frontend_tests_e1', 'Pruebas frontend E1 de acceso nómina y sesión', 'frontend/src/App.test.tsx', 69),
    # E2: implementation evidence remains distinct from teacher/use acceptance.
    ('e2_technical', 'E2 implementada y verificada técnicamente con aceptación docente pendiente', 'docs/tasks/E2.md', 3),
    ('e2_acceptance', 'Aceptación de uso E2 y dispositivo físico pendientes', 'docs/acceptance/E2.md', 61),
    ('attendance_rules', 'Reglas aprobadas E2 de estados jornada fecha y corrección', 'docs/reglas-academicas.md', 7),
    ('attendance_model', 'Modelo E2 de jornada detalle auditoría e índices', 'docs/modelo-datos.md', 15),
    ('attendance_api', 'Contrato API E2 idempotente y versionado', 'docs/api-e2.md', 55),
    ('attendance_scope', 'Permisos E2 docente coordinación y secretaría', 'docs/permisos.md', 35),
    ('attendance_conflict', 'Conflicto E2 409 sin sobrescritura', 'docs/acceptance/E2.md', 22),
    ('attendance_ui', 'Interfaz docente E2 responsive con guardado explícito', 'frontend/src/components/teacher-home.tsx', 167),
    ('attendance_tests', 'Verificación E2 con 32 pruebas backend y 17 frontend', 'docs/acceptance/E2.md', 43),
    ('attendance_migration', 'Migración core 0002 de asistencia aplicada en desarrollo', 'docs/modelo-datos.md', 5),
    ('attendance_seed', 'Semilla demo completa calendario o exige límites', 'backend/core/management/commands/seed_demo.py', 51),
]
nodes, edges, ids = [], [], {}


def evidence(source, line):
    text = (ROOT / source).read_text().splitlines()[line - 1]
    assert text.strip()
    return runner.evidence(source, line, text, hashes)


def edge(source, target, relation, file, line, confidence='EXTRACTED', score=1.0):
    edges.append({'source': source, 'target': target, 'relation': relation,
                  'confidence': confidence, 'confidence_score': score, 'weight': 1.0,
                  **evidence(file, line)})


for alias, label, file, line in concepts:
    nid = runner.node_id(file, label)
    ids[alias] = nid
    nodes.append({'id': nid, 'label': label, 'file_type': 'concept',
                  'rationale': 'Concepto documental; no acredita implementación ni aceptación.',
                  **evidence(file, line)})
    if hashes[file]['kind'] == 'document':
        edge(runner.node_id(file, 'document'), nid, 'describes', file, line)

# Task plans and criterion expectations, never satisfaction/completion claims.
plans = [
    ('E0', 'E0-01', 'infra', 7), ('E0', 'E0-02', 'backend', 8),
    ('E0', 'E0-03', 'frontend', 9), ('E0', 'E0-04', 'reload', 10),
    ('E1', 'E1-01', 'roles', 7), ('E1', 'E1-01', 'enrollment', 7),
    ('E1', 'E1-01', 'assignment', 7), ('E1', 'E1-01', 'session_csrf', 7),
    ('E1', 'E1-01', 'permissions_e1', 7), ('E1', 'E1-02', 'context', 8),
    ('E1', 'E1-02', 'admin_ui', 8), ('E1', 'E1-02', 'teacher_ui', 8),
    ('E1', 'E1-03', 'roles', 9), ('E1', 'E1-03', 'api_contract', 9),
    ('E1', 'E1-03', 'frontend_session_ui', 9),
    ('E2', 'E2-01', 'attendance_model', 7), ('E2', 'E2-01', 'attendance_api', 7),
    ('E2', 'E2-02', 'attendance_ui', 8), ('E2', 'E2-03', 'attendance_conflict', 9),
    ('E2', 'E2-04', 'attendance_rules', 10), ('E3', 'E3-01', 'rules', 7),
    ('E3', 'E3-02', 'grades', 8), ('E3', 'E3-03', 'context', 9),
    ('E8', 'E8-01', 'migration', 7), ('E8', 'E8-02', 'migration', 8),
    ('E8', 'E8-03', 'infra', 9),
]
for delivery, task, concept, line in plans:
    file = f'docs/tasks/{delivery}.md'
    edge(runner.node_id(file, task), ids[concept], 'plans_work_on', file, line)

criteria = [
    ('E0', 'AC-E0-02', 'reload', 12), ('E0', 'AC-E0-04', 'infra', 14),
    ('E1', 'AC-E1-01', 'enrollment', 13), ('E1', 'AC-E1-01', 'assignment', 14),
    ('E1', 'AC-E1-01', 'admin_ui', 12), ('E1', 'AC-E1-01', 'permissions_e1', 16),
    ('E1', 'AC-E1-02', 'teacher_scope', 24), ('E1', 'AC-E1-02', 'session_csrf', 27),
    ('E1', 'AC-E1-03', 'enrollment_integrity', 36),
    ('E1', 'AC-E1-03', 'assignment_integrity', 37),
    ('E2', 'AC-E2-01', 'attendance_model', 8),
    ('E2', 'AC-E2-02', 'attendance_conflict', 18),
    ('E2', 'AC-E2-03', 'attendance_ui', 29),
    ('E3', 'AC-E3-01', 'grades', 7), ('E3', 'AC-E3-02', 'grades', 8),
    ('E3', 'AC-E3-03', 'rules', 9), ('E3', 'AC-E3-03', 'roles', 9),
    ('E8', 'AC-E8-01', 'migration', 7), ('E8', 'AC-E8-02', 'migration', 8),
]
for delivery, criterion, concept, line in criteria:
    file = f'docs/acceptance/{delivery}.md'
    edge(runner.node_id(file, criterion), ids[concept], 'requires_validation_of', file, line)

requirements = [
    ('R01', 'roles', 8), ('R01', 'enrollment', 8), ('R01', 'assignment', 8),
    ('R01', 'session_csrf', 8), ('R01', 'teacher_scope', 8),
    ('R02', 'attendance_rules', 9), ('R02', 'attendance_model', 9),
    ('R02', 'attendance_api', 9), ('R02', 'attendance_conflict', 9),
    ('R03', 'grades', 10), ('R03', 'rules', 10), ('R08', 'migration', 15),
    ('RT01', 'roles', 19), ('RT01', 'permissions_e1', 19),
    ('RT01', 'teacher_scope', 19), ('RT02', 'integrity', 20),
    ('RT02', 'enrollment_integrity', 20), ('RT02', 'assignment_integrity', 20),
    ('RT04', 'privacy', 22), ('RT05', 'attendance_model', 23),
    ('RT06', 'reload', 24), ('RT07', 'attendance_ui', 25),
]
for req, concept, line in requirements:
    edge(runner.node_id('docs/requisitos.md', req), ids[concept], 'requires', 'docs/requisitos.md', line)

for delivery, concept, line in [('E0', 'infra', 7), ('E1', 'enrollment', 8),
                                ('E2', 'attendance_model', 9), ('E3', 'grades', 10),
                                ('E8', 'migration', 15)]:
    edge(runner.node_id('docs/roadmap.md', delivery), ids[concept], 'plans_capability', 'docs/roadmap.md', line)

# Cross-document interpretation is explicitly INFERRED and does not imply delivery.
edge(ids['assignment'], ids['roles'], 'defines_scope_for', 'docs/permisos.md', 3, 'INFERRED', .85)
edge(ids['enrollment'], ids['grades'], 'constrains', 'docs/modelo-datos.md', 14, 'INFERRED', .85)
edge(ids['rules'], ids['grades'], 'gates_official_results', 'docs/reglas-academicas.md', 24, 'INFERRED', .85)
edge(ids['migration'], ids['privacy'], 'requires_protection_of', 'docs/migracion.md', 7, 'INFERRED', .85)
edge(ids['ci'], runner.node_id('docs/acceptance/E0.md', 'AC-E0-03'), 'is_not_remote_validation_of', 'docs/acceptance/E0.md', 78, 'INFERRED', .85)

# Current technical records are distinct from plans, historical limitations and
# academic/user acceptance. Evidence is attributed to the coordinator/infra log;
# this graph agent has not rerun Docker or browser checks.
e0 = runner.node_id('docs/roadmap.md', 'E0')
edge(e0, ids['local'], 'has_recorded_technical_status', 'docs/acceptance/E0.md', 3)
edge(e0, ids['teacher'], 'awaits_teacher_acceptance', 'docs/acceptance/E0.md', 3)
edge(e0, ids['tls'], 'does_not_accredit_target_deployment', 'docs/despliegue.md', 3)
edge(ids['historical'], ids['docker'], 'historical_block_resolved_by_current_verification', 'docs/acceptance/E0.md', 53)
edge(ids['docker'], ids['infra'], 'records_dev_runtime_evidence_for', 'docs/acceptance/E0.md', 61)
edge(ids['docker'], ids['enrollment'], 'does_not_implement_academic_enrollment', 'docs/tasks/E0.md', 22, 'INFERRED', .95)
edge(ids['local'], ids['reload'], 'records_container_reload_evidence_for', 'docs/acceptance/E0.md', 65)
edge(ids['local'], ids['production'], 'records_isolated_production_verification', 'docs/despliegue.md', 3)
edge(ids['production'], ids['tls'], 'does_not_accredit_tls_or_authenticated_session', 'docs/acceptance/E0.md', 77)
edge(ids['production'], ids['infra'], 'records_relative_redirect_fix', 'docs/acceptance/E0.md', 73)
edge(ids['production'], ids['infra'], 'records_persistence_evidence', 'docs/acceptance/E0.md', 74)
edge(ids['production'], ids['infra'], 'records_db_recovery_evidence', 'docs/acceptance/E0.md', 75)
edge(ids['production'], ids['infra'], 'records_dns_ip_change_evidence', 'docs/acceptance/E0.md', 76)
edge(ids['smoke'], ids['production'], 'has_recorded_local_pass_against_final_image', 'docs/acceptance/E0.md', 78)
edge(ids['smoke'], ids['ci'], 'integrated_without_remote_execution', 'docs/acceptance/E0.md', 78)

# E1 technical implementation/verification is recorded, but center acceptance,
# TLS/Dokploy and remote CI remain outside the evidence. Task plans above are not
# completion claims; these edges only point to explicit E1 records.
e1 = runner.node_id('docs/roadmap.md', 'E1')
edge(e1, ids['e1_technical'], 'has_recorded_technical_status', 'docs/roadmap.md', 8)
edge(e1, ids['e1_acceptance'], 'awaits_user_acceptance', 'docs/acceptance/E1.md', 68)
edge(e1, ids['tls'], 'does_not_accredit_target_deployment', 'docs/acceptance/E1.md', 65)
edge(e1, ids['lan_dev'], 'has_recorded_dev_lan_verification', 'docs/acceptance/E1.md', 5)
edge(e1, ids['tests_e1'], 'has_recorded_automated_verification', 'docs/acceptance/E1.md', 47)
edge(e1, ids['prod_smoke_e1'], 'has_recorded_local_production_smoke', 'docs/acceptance/E1.md', 61)

edge(ids['e1_technical'], ids['session_csrf'], 'records_session_csrf_evidence', 'docs/acceptance/E1.md', 27)
edge(ids['e1_technical'], ids['permissions_e1'], 'records_permission_evidence', 'docs/acceptance/E1.md', 16)
edge(ids['e1_technical'], ids['teacher_scope'], 'records_teacher_isolation_evidence', 'docs/acceptance/E1.md', 24)
edge(ids['e1_technical'], ids['enrollment_integrity'], 'records_enrollment_integrity_evidence', 'docs/acceptance/E1.md', 36)
edge(ids['e1_technical'], ids['assignment_integrity'], 'records_assignment_integrity_evidence', 'docs/acceptance/E1.md', 37)
edge(ids['e1_technical'], ids['admin_ui'], 'records_admin_ui_evidence', 'docs/acceptance/E1.md', 12)
edge(ids['e1_technical'], ids['teacher_ui'], 'records_teacher_ui_evidence', 'docs/acceptance/E1.md', 25)
edge(ids['e1_technical'], ids['lan_dev'], 'records_dev_lan_evidence', 'docs/acceptance/E1.md', 66)
edge(ids['e1_acceptance'], ids['e1_technical'], 'is_distinct_from_technical_verification', 'docs/acceptance/E1.md', 68, 'INFERRED', .95)

edge(ids['api_contract'], ids['session_csrf'], 'defines_session_contract', 'docs/api-e1.md', 9)
edge(ids['api_contract'], ids['permissions_e1'], 'defines_permission_contract', 'docs/api-e1.md', 31)
edge(ids['api_contract'], ids['enrollment_integrity'], 'defines_enrollment_integrity', 'docs/api-e1.md', 36)
edge(ids['api_contract'], ids['assignment_integrity'], 'defines_assignment_integrity', 'docs/api-e1.md', 37)
edge(ids['adr_e1'], ids['permissions_e1'], 'records_confirmed_role_scope', 'docs/decisions/0002-e1-acceso-matricula.md', 5)
edge(ids['adr_e1'], ids['enrollment_integrity'], 'records_single_active_enrollment', 'docs/decisions/0002-e1-acceso-matricula.md', 7)
edge(ids['adr_e1'], ids['lan_dev'], 'limits_lan_to_development', 'docs/decisions/0002-e1-acceso-matricula.md', 10)

edge(ids['permissions_e1'], ids['roles'], 'details_implemented_role_model', 'docs/permisos.md', 7)
edge(ids['permissions_e1'], ids['teacher_scope'], 'defines_teacher_isolation', 'docs/permisos.md', 23)
edge(ids['teacher_scope'], ids['session_csrf'], 'requires_explicit_session_errors', 'docs/permisos.md', 25)
edge(ids['enrollment_integrity'], ids['enrollment'], 'implements_year_derivation_for', 'backend/core/models.py', 109, 'INFERRED', .95)
edge(ids['enrollment_integrity'], ids['integrity'], 'implements_unique_active_enrollment_rule', 'backend/core/migrations/0001_initial.py', 211, 'INFERRED', .95)
edge(ids['assignment_integrity'], ids['assignment'], 'implements_unique_assignment_rule', 'backend/core/models.py', 136, 'INFERRED', .95)
edge(ids['assignment_integrity'], ids['permissions_e1'], 'requires_active_teacher_role', 'docs/permisos.md', 27)
edge(ids['admin_ui'], ids['permissions_e1'], 'enforces_permission_gated_actions', 'frontend/src/components/admin-home.tsx', 140)
edge(ids['admin_ui'], ids['enrollment'], 'provides_enrollment_form_for', 'frontend/src/components/admin-home.tsx', 227)
edge(ids['teacher_ui'], ids['teacher_scope'], 'renders_teacher_scoped_data', 'frontend/src/components/teacher-home.tsx', 146)
edge(ids['teacher_ui'], ids['enrollment'], 'shows_active_roster_for', 'frontend/src/components/teacher-home.tsx', 146)
edge(ids['frontend_session_ui'], ids['session_csrf'], 'handles_expired_session_response', 'frontend/src/lib/auth.tsx', 46)
edge(ids['demo_seed'], ids['permissions_e1'], 'creates_synthetic_role_accounts', 'backend/core/management/commands/seed_demo.py', 21)
edge(ids['demo_seed'], ids['privacy'], 'avoids_fixed_demo_password', 'backend/core/management/commands/seed_demo.py', 40)
edge(ids['migration_e1'], ids['enrollment_integrity'], 'materializes_enrollment_constraint', 'backend/core/migrations/0001_initial.py', 211)
edge(ids['migration_e1'], ids['assignment_integrity'], 'materializes_assignment_constraint', 'backend/core/migrations/0001_initial.py', 225)
edge(ids['tests_e1'], ids['e1_technical'], 'supports_technical_verification', 'docs/acceptance/E1.md', 47)
edge(ids['prod_smoke_e1'], ids['production'], 'extends_local_production_smoke_for_e1', 'docs/acceptance/E1.md', 61)
edge(ids['lan_dev'], ids['tls'], 'does_not_accredit_tls_or_dokploy', 'docs/desarrollo.md', 54)
edge(ids['backend_tests_e1'], ids['teacher_scope'], 'verifies_teacher_isolation', 'backend/core/test_e1.py', 129)
edge(ids['backend_tests_e1'], ids['tests_e1'], 'provides_backend_test_evidence', 'backend/core/test_e1.py', 129)
edge(ids['frontend_tests_e1'], ids['tests_e1'], 'provides_frontend_test_evidence', 'frontend/src/App.test.tsx', 69)

# E2 technical records and their explicit limits. These edges do not claim
# teacher acceptance, physical-device coverage, deployment or academic effects.
e2 = runner.node_id('docs/roadmap.md', 'E2')
edge(e2, ids['e2_technical'], 'has_recorded_technical_status', 'docs/roadmap.md', 9)
edge(e2, ids['e2_acceptance'], 'awaits_user_acceptance', 'docs/acceptance/E2.md', 61)
edge(e2, ids['tls'], 'does_not_accredit_target_deployment', 'docs/acceptance/E2.md', 63)
edge(e2, ids['attendance_tests'], 'has_recorded_automated_verification', 'docs/acceptance/E2.md', 43)
edge(ids['e2_acceptance'], ids['e2_technical'], 'is_distinct_from_technical_verification', 'docs/acceptance/E2.md', 61, 'INFERRED', .95)
edge(ids['e2_technical'], ids['attendance_rules'], 'records_approved_product_rules', 'docs/reglas-academicas.md', 3)
edge(ids['e2_technical'], ids['attendance_model'], 'records_implemented_model', 'docs/modelo-datos.md', 15)
edge(ids['e2_technical'], ids['attendance_api'], 'records_implemented_api', 'docs/api-e2.md', 55)
edge(ids['e2_technical'], ids['attendance_scope'], 'records_permission_scope', 'docs/permisos.md', 35)
edge(ids['e2_technical'], ids['attendance_conflict'], 'records_concurrency_evidence', 'docs/acceptance/E2.md', 22)
edge(ids['e2_technical'], ids['attendance_ui'], 'records_frontend_flow', 'frontend/src/components/teacher-home.tsx', 167)
edge(ids['e2_technical'], ids['attendance_migration'], 'records_applied_dev_migration', 'docs/modelo-datos.md', 5)
edge(ids['e2_technical'], ids['attendance_seed'], 'records_demo_calendar_fix', 'docs/acceptance/E2.md', 57)
edge(ids['attendance_api'], ids['attendance_model'], 'defines_operations_for', 'docs/api-e2.md', 55)
edge(ids['attendance_api'], ids['attendance_conflict'], 'defines_optimistic_conflict', 'docs/api-e2.md', 65)
edge(ids['attendance_scope'], ids['teacher_scope'], 'extends_teacher_isolation_to_attendance', 'docs/permisos.md', 40, 'INFERRED', .95)
edge(ids['attendance_ui'], ids['attendance_conflict'], 'surfaces_conflict_without_overwrite', 'frontend/src/components/teacher-home.tsx', 276)
edge(ids['attendance_migration'], ids['attendance_model'], 'materializes_attendance_constraints', 'backend/core/migrations/0002_attendancesession_attendanceentry_attendanceaudit_and_more.py', 16)

# Requirement/task/criterion traceability: explicit task advancement is recorded,
# while criterion-to-requirement mappings are interpretations, not full compliance.
for criterion, line in [('AC-E0-01', 85), ('AC-E0-02', 86),
                        ('AC-E0-03', 87), ('AC-E0-04', 88)]:
    cid = runner.node_id('docs/acceptance/E0.md', criterion)
    edge(cid, ids['local'], 'has_recorded_technical_result', 'docs/acceptance/E0.md', line)
for task, line in [('E0-01', 26), ('E0-02', 26), ('E0-03', 26),
                   ('E0-04', 27), ('E0-05', 28)]:
    edge(runner.node_id('docs/tasks/E0.md', task), ids['local'],
         'has_coordinator_recorded_advancement', 'docs/tasks/E0.md', line)
for criterion, task, line in [('AC-E0-01', 'E0-03', 9),
                               ('AC-E0-02', 'E0-04', 10),
                               ('AC-E0-03', 'E0-03', 9),
                               ('AC-E0-04', 'E0-01', 7)]:
    edge(runner.node_id('docs/tasks/E0.md', task),
         runner.node_id('docs/acceptance/E0.md', criterion),
         'work_supports_criterion', 'docs/tasks/E0.md', line, 'INFERRED', .85)
for req, criterion, line in [('R00', 'AC-E0-01', 7),
                             ('RT03', 'AC-E0-03', 21),
                             ('RT06', 'AC-E0-02', 24)]:
    edge(runner.node_id('docs/requisitos.md', req),
          runner.node_id('docs/acceptance/E0.md', criterion),
          'has_partial_e0_validation_scope', 'docs/requisitos.md', line, 'INFERRED', .85)

# E1 traceability is evidence-backed but deliberately narrower than a claim of
# center acceptance or total requirement compliance. Criterion results are
# explicit; task/requirement mappings are cross-document interpretations.
for criterion, line in [('AC-E1-01', 10), ('AC-E1-02', 22), ('AC-E1-03', 34)]:
    edge(runner.node_id('docs/acceptance/E1.md', criterion), ids['e1_technical'],
         'has_recorded_technical_result', 'docs/acceptance/E1.md', line)
for task, criterion, line in [('E1-01', 'AC-E1-01', 7),
                              ('E1-02', 'AC-E1-02', 8),
                              ('E1-03', 'AC-E1-02', 9),
                              ('E1-03', 'AC-E1-03', 9)]:
    edge(runner.node_id('docs/tasks/E1.md', task),
         runner.node_id('docs/acceptance/E1.md', criterion),
         'work_supports_criterion', 'docs/tasks/E1.md', line, 'INFERRED', .85)
for req, criterion, line in [('R01', 'AC-E1-01', 8),
                             ('R01', 'AC-E1-02', 8),
                             ('RT01', 'AC-E1-02', 19),
                             ('RT02', 'AC-E1-03', 20)]:
    edge(runner.node_id('docs/requisitos.md', req),
         runner.node_id('docs/acceptance/E1.md', criterion),
          'has_partial_e1_validation_scope', 'docs/requisitos.md', line, 'INFERRED', .85)

# E2 requirement/task/criterion/evidence links are evidence-backed but scoped:
# reference and partial validation are not total compliance or use acceptance.
for criterion, line in [('AC-E2-01', 10), ('AC-E2-02', 20), ('AC-E2-03', 31)]:
    edge(runner.node_id('docs/acceptance/E2.md', criterion), ids['e2_technical'],
         'has_recorded_technical_result', 'docs/acceptance/E2.md', line)
for task, criterion, line in [('E2-01', 'AC-E2-01', 7),
                              ('E2-01', 'AC-E2-02', 7),
                              ('E2-02', 'AC-E2-01', 8),
                              ('E2-02', 'AC-E2-03', 8),
                              ('E2-03', 'AC-E2-02', 9),
                              ('E2-03', 'AC-E2-03', 9)]:
    edge(runner.node_id('docs/tasks/E2.md', task),
         runner.node_id('docs/acceptance/E2.md', criterion),
         'work_supports_criterion', 'docs/tasks/E2.md', line, 'INFERRED', .85)
for req, criterion, line in [('R02', 'AC-E2-01', 9),
                              ('R02', 'AC-E2-02', 9),
                              ('RT01', 'AC-E2-02', 19),
                              ('RT02', 'AC-E2-02', 20),
                              ('RT03', 'AC-E2-03', 21),
                              ('RT05', 'AC-E2-02', 23),
                              ('RT07', 'AC-E2-03', 25)]:
    edge(runner.node_id('docs/requisitos.md', req),
         runner.node_id('docs/acceptance/E2.md', criterion),
         'has_partial_e2_validation_scope', 'docs/requisitos.md', line, 'INFERRED', .85)

snapshot = {'source_manifest': {r: h['sha256'] for r, h in hashes.items()},
            'scope': 'Curated partial host semantics with attributed E0, E1 and E2 technical evidence. E1/E2 technical verification does not imply center acceptance, physical-device coverage, remote CI or Dokploy/TLS.',
            'nodes': nodes, 'edges': edges, 'hyperedges': []}
# Real schema/evidence gate before publication of the reproducible snapshot.
path = out / 'host-semantic.snapshot.json'
runner.dump(path, snapshot)
base = json.loads((out / 'extraction.json').read_text())
known = [n['id'] for n in base['nodes'] if n.get('extraction_method') != 'host_semantic']
# New document sources may not exist in the previously published extraction; their
# deterministic file nodes are added by the next build before the semantic layer.
known += [runner.node_id(rel, 'document') for rel, meta in hashes.items()
          if meta['kind'] == 'document']
runner.load_semantic(path, runner.corpus(ROOT), hashes, known)
print(f'Curated snapshot: {len(nodes)} nodes, {len(edges)} edges, {len(hashes)} source hashes')
