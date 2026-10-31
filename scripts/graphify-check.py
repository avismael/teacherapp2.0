#!/usr/bin/env python3
"""Integration checks with synthetic sources only, outside the project corpus."""
import importlib.util
import json
from pathlib import Path
import tempfile
import sys

sys.dont_write_bytecode = True

spec = importlib.util.spec_from_file_location('project_graph', Path(__file__).with_name('graphify.py'))
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)


def check():
    with tempfile.TemporaryDirectory(prefix='graphify-check-', dir='/tmp/opencode') as directory:
        root = Path(directory)
        (root / 'docs/tasks').mkdir(parents=True)
        (root / 'docs/requisitos.md').write_text('# Requisitos\n\n| ID | Entrega |\n| R00 | E0 |\n')
        (root / 'docs/roadmap.md').write_text('# Roadmap\n\n| E0 Arranque | Pendiente |\n')
        (root / 'docs/tasks/E0.md').write_text('# E0\n\n## E0-01 Tarea\nReferencia R00. [requisito](../requisitos.md)\n')
        (root / 'sample.py').write_text('def value():\n    return 1\n')
        (root / '.env.md').write_text('MUST NOT SCAN')
        (root / 'docs/STATE.md').write_text('MUST NOT SCAN')
        (root / 'docs/private.md').symlink_to(root / '.env.md')
        (root / 'docs/uploads').mkdir()
        (root / 'docs/uploads/private.md').write_text('MUST NOT SCAN')
        files = runner.corpus(root)
        assert set(files) == {'docs/requisitos.md', 'docs/roadmap.md', 'docs/tasks/E0.md', 'sample.py'}
        hashes = runner.manifest(files)
        doc, unresolved = runner.documentary(files, hashes)
        labels = {n['id']: n['label'] for n in doc['nodes']}
        assert any(labels[e['source']] == 'R00' and labels[e['target']] == 'E0' for e in doc['edges'])
        assert any(labels[e['source']] == 'E0-01' and labels[e['target']] == 'R00' for e in doc['edges'])
        assert not unresolved
        runner.build(root)
        out = root / 'graphify-out'
        for name in ('graph.json', 'graph.html', 'GRAPH_REPORT.md', 'manifest.json', 'extraction.json', 'diagnostics.json'):
            assert (out / name).stat().st_size > 0, name
        graph = json.loads((out / 'graph.json').read_text())
        assert graph['directed'] and graph['links']
        assert any(n.get('extraction_method') == 'graphify_ast' for n in graph['nodes'])
        assert any(e.get('source_sha256') for e in graph['links'])
        assert runner.manifest(runner.corpus(root)) == hashes
        sem = {'source_manifest': {r: h['sha256'] for r, h in hashes.items()},
               'nodes': [{'id': 'docs_requisitos_test', 'label': 'Concepto comprobado', 'file_type': 'concept',
                          **runner.evidence('docs/requisitos.md', 1, '# Requisitos', hashes)}],
               'edges': [{'source': 'docs_requisitos_test', 'target': 'docs_roadmap_e0', 'relation': 'references',
                          'confidence': 'EXTRACTED', 'confidence_score': 1.0,
                          **runner.evidence('docs/requisitos.md', 4, '| R00 | E0 |', hashes)}], 'hyperedges': []}
        semantic = out / 'host-semantic.json'
        runner.dump(semantic, sem)
        runner.build(root, semantic)
        assert any(e.get('extraction_method') == 'host_semantic' for e in json.loads((out / 'graph.json').read_text())['links'])
        sem['nodes'][0]['evidence'] = 'FABRICATED'
        runner.dump(semantic, sem)
        published = (out / 'graph.json').read_bytes()
        try:
            runner.build(root, semantic)
        except ValueError as exc:
            assert 'Cita' in str(exc)
        else:
            raise AssertionError('Fabricated evidence accepted')
        assert (out / 'graph.json').read_bytes() == published
        sem['nodes'][0]['evidence'] = '# Requisitos'
        sem['source_manifest']['sample.py'] = 'stale'
        runner.dump(semantic, sem)
        try:
            runner.build(root, semantic)
        except ValueError as exc:
            assert 'source_manifest' in str(exc)
        else:
            raise AssertionError('Stale semantic input accepted')
        (root / 'docs/tasks/E0.md').unlink()
        try:
            runner.build(root)
        except ValueError as exc:
            assert 'Reducción' in str(exc)
        else:
            raise AssertionError('Shrink guard bypassed')
        assert (out / 'graph.json').read_bytes() == published
        runner.build(root, force=True)
        runner.query(root, 'requisitos')
    print('PASS: exclusions, requirement/task/delivery links, AST, exports, provenance, semantic validation, shrink guard, query')


if __name__ == '__main__':
    check()
