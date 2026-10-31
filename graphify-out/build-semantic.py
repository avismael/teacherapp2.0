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
    ('enrollment', 'Matrícula estudiante sección año', 'docs/modelo-datos.md', 11),
    ('assignment', 'Asignación docente materia sección año', 'docs/modelo-datos.md', 12),
    ('grades', 'Consistencia de notas y versión de regla', 'docs/reglas-academicas.md', 20),
    ('rules', 'Reglas académicas pendientes de aprobación', 'docs/reglas-academicas.md', 24),
    ('integrity', 'Integridad transaccional sin duplicados', 'docs/requisitos.md', 20),
    ('delivery', 'Entregas utilizables con aceptación', 'docs/producto.md', 17),
    ('infra', 'Infraestructura Compose dev prod y Dokploy', 'docs/decisions/0001-stack.md', 15),
    ('reload', 'Hot reload React y Django en desarrollo', 'docs/desarrollo.md', 52),
    ('privacy', 'Privacidad y acceso a datos académicos', 'docs/permisos.md', 27),
    ('migration', 'Migración conciliada sin modificar fuentes', 'docs/migracion.md', 3),
    ('ci', 'CI preparada sin ejecución en GitHub', 'docs/acceptance/E0.md', 49),
    ('docker', 'Docker bloqueado por permisos del daemon', 'docs/acceptance/E0.md', 47),
    ('local', 'Verificación técnica local parcial E0', 'docs/acceptance/E0.md', 53),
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
    edge(runner.node_id(file, 'document'), nid, 'describes', file, line)

# Task plans and criterion expectations, never satisfaction/completion claims.
plans = [
    ('E0', 'E0-01', 'infra', 7), ('E0', 'E0-02', 'backend', 8),
    ('E0', 'E0-03', 'frontend', 9), ('E0', 'E0-04', 'reload', 10),
    ('E1', 'E1-01', 'roles', 7), ('E1', 'E1-01', 'enrollment', 7),
    ('E1', 'E1-01', 'assignment', 7), ('E1', 'E1-02', 'context', 8),
    ('E1', 'E1-03', 'roles', 9), ('E3', 'E3-01', 'rules', 7),
    ('E3', 'E3-02', 'grades', 8), ('E3', 'E3-03', 'context', 9),
    ('E8', 'E8-01', 'migration', 7), ('E8', 'E8-02', 'migration', 8),
    ('E8', 'E8-03', 'infra', 9),
]
for delivery, task, concept, line in plans:
    file = f'docs/tasks/{delivery}.md'
    edge(runner.node_id(file, task), ids[concept], 'plans_work_on', file, line)

criteria = [
    ('E0', 'AC-E0-02', 'reload', 12), ('E0', 'AC-E0-04', 'infra', 14),
    ('E1', 'AC-E1-01', 'enrollment', 7), ('E1', 'AC-E1-01', 'assignment', 7),
    ('E1', 'AC-E1-02', 'roles', 8), ('E1', 'AC-E1-03', 'integrity', 9),
    ('E3', 'AC-E3-01', 'grades', 7), ('E3', 'AC-E3-02', 'grades', 8),
    ('E3', 'AC-E3-03', 'rules', 9), ('E3', 'AC-E3-03', 'roles', 9),
    ('E8', 'AC-E8-01', 'migration', 7), ('E8', 'AC-E8-02', 'migration', 8),
]
for delivery, criterion, concept, line in criteria:
    file = f'docs/acceptance/{delivery}.md'
    edge(runner.node_id(file, criterion), ids[concept], 'requires_validation_of', file, line)

requirements = [
    ('R01', 'roles', 8), ('R01', 'enrollment', 8), ('R01', 'assignment', 8),
    ('R03', 'grades', 10), ('R03', 'rules', 10), ('R08', 'migration', 15),
    ('RT01', 'roles', 19), ('RT02', 'integrity', 20), ('RT04', 'privacy', 22),
    ('RT06', 'reload', 24),
]
for req, concept, line in requirements:
    edge(runner.node_id('docs/requisitos.md', req), ids[concept], 'requires', 'docs/requisitos.md', line)

for delivery, concept, line in [('E0', 'infra', 7), ('E1', 'enrollment', 8),
                               ('E3', 'grades', 10), ('E8', 'migration', 15)]:
    edge(runner.node_id('docs/roadmap.md', delivery), ids[concept], 'plans_capability', 'docs/roadmap.md', line)

# Cross-document interpretation is explicitly INFERRED and does not imply delivery.
edge(ids['assignment'], ids['roles'], 'defines_scope_for', 'docs/permisos.md', 3, 'INFERRED', .85)
edge(ids['enrollment'], ids['grades'], 'constrains', 'docs/modelo-datos.md', 14, 'INFERRED', .85)
edge(ids['rules'], ids['grades'], 'gates_official_results', 'docs/reglas-academicas.md', 24, 'INFERRED', .85)
edge(ids['migration'], ids['privacy'], 'requires_protection_of', 'docs/migracion.md', 7, 'INFERRED', .85)
edge(ids['docker'], ids['infra'], 'blocks_runtime_validation_of', 'docs/despliegue.md', 3, 'INFERRED', .95)
edge(ids['local'], ids['reload'], 'records_local_only_evidence_for', 'docs/acceptance/E0.md', 45, 'INFERRED', .95)
edge(ids['ci'], runner.node_id('docs/acceptance/E0.md', 'AC-E0-03'), 'is_not_remote_validation_of', 'docs/acceptance/E0.md', 49, 'INFERRED', .85)

snapshot = {'source_manifest': {r: h['sha256'] for r, h in hashes.items()},
            'scope': 'Curated partial host semantics, plans and expected criteria; no claim of acceptance.',
            'nodes': nodes, 'edges': edges, 'hyperedges': []}
# Real schema/evidence gate before publication of the reproducible snapshot.
path = out / 'host-semantic.snapshot.json'
runner.dump(path, snapshot)
base = json.loads((out / 'extraction.json').read_text())
known = [n['id'] for n in base['nodes'] if n.get('extraction_method') != 'host_semantic']
runner.load_semantic(path, runner.corpus(ROOT), hashes, known)
print(f'Curated snapshot: {len(nodes)} nodes, {len(edges)} edges, {len(hashes)} source hashes')
