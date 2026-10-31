"""Read-only checks of frozen sources; writes audit/query sidecars only."""
from collections import Counter
from contextlib import redirect_stdout
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'graphify-out'
spec = importlib.util.spec_from_file_location('project_graph', ROOT / 'scripts/graphify.py')
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)


def read(name):
    return json.loads((OUT / name).read_text())


published = read('manifest.json')
pending = read('pending-manifest.json')
snapshot = read('host-semantic.snapshot.json')
current = runner.manifest(runner.corpus(ROOT))
assert published['files'] == pending['files'] == current
assert snapshot['source_manifest'] == {r: h['sha256'] for r, h in current.items()}
assert published['host_semantic_sha256'] == hashlib.sha256((OUT / 'host-semantic.snapshot.json').read_bytes()).hexdigest()
extraction = read('extraction.json')
graph = read('graph.json')
diagnostics = read('diagnostics.json')
ids = {n['id'] for n in extraction['nodes']}
runner.load_semantic(OUT / 'host-semantic.snapshot.json', runner.corpus(ROOT), current,
                     [n['id'] for n in extraction['nodes'] if n.get('extraction_method') != 'host_semantic'])
dangling = [e for e in extraction['edges'] if e['source'] not in ids or e['target'] not in ids]
ast_nodes = [n for n in extraction['nodes'] if n.get('extraction_method') == 'graphify_ast']
code = [r for r, h in current.items() if h['kind'] == 'code']
ast_sources = Counter(n.get('source_file') for n in ast_nodes)
empty_code = [r for r in code if not (ROOT / r).stat().st_size]
css_refs = [e for e in dangling if e['source'] == 'frontend_src_main' and e['target'] == 'frontend_src_index']
assert len(css_refs) == 1 and "import './index.css'" in (ROOT / 'frontend/src/main.tsx').read_text()
assert (ROOT / 'frontend/src/index.css').is_file()
external = [e for e in dangling if e not in css_refs]
stdlib = {'os', 'sys', 'pathlib', 'urllib_parse', 'unittest_mock', 'signal', 'subprocess', 'time', 're'}
assert all(e['target'] in stdlib or e['target'].startswith(('django_', 'rest_framework_', 'ref_')) for e in external)
links = []
for item in read('unresolved.json'):
    if 'link' in item:
        path = (ROOT / item['source_file']).parent / item['link']
        links.append({'link': item['link'], 'source_location': item['source_location'],
                      'exists': path.exists(), 'directory': path.is_dir(),
                      'intentional_exclusion': path.resolve() == (ROOT / 'docs/graph.md').resolve()})
assert all(e['source'] in {n['id'] for n in graph['nodes']} and e['target'] in {n['id'] for n in graph['nodes']}
           for e in graph['links'])
assert diagnostics['missing_endpoint_edges'] == diagnostics['self_loop_edges'] == 0
assert ast_nodes and all(n.get('source_sha256') == current[n['source_file']]['sha256']
                         for n in ast_nodes if n.get('source_file') in current)
assert not [x for x in links if not x['exists'] and not x['intentional_exclusion']]

queries = {}
for terms in ('matrícula asignación', 'hot reload', 'privacidad migración'):
    capture = io.StringIO()
    with redirect_stdout(capture):
        runner.query(ROOT, terms)
    result = capture.getvalue()
    header, body = result.split('\n', 1)
    context = json.loads(body)
    assert context['nodes'] and context['edges'], terms
    queries[terms] = {'selection': header, **context}
runner.dump(OUT / 'query-results.json', queries)

audit = {'source_count': len(current), 'source_kinds': dict(Counter(h['kind'] for h in current.values())),
         'hashes_match': True, 'semantic_snapshot_hash_matches': True,
         'graph_nodes': len(graph['nodes']), 'graph_edges': len(graph['links']),
         'extraction_nodes': len(extraction['nodes']), 'extraction_edges': len(extraction['edges']),
         'node_methods': dict(Counter(n.get('extraction_method') for n in extraction['nodes'])),
         'edge_methods': dict(Counter(e.get('extraction_method') for e in extraction['edges'])),
         'semantic_confidences': dict(Counter(e['confidence'] for e in snapshot['edges'])),
         'ast_nodes': len(ast_nodes), 'ast_sources': dict(ast_sources),
         'code_without_callable_declarations': [r for r in code if not any(n.get('source_file') == r and n.get('_callable') for n in ast_nodes)],
         'code_without_any_ast_node': [r for r in code if r not in ast_sources],
         'empty_code_files': empty_code, 'dangling_raw_edges': dangling,
         'raw_dangling_review': {'total_before_library_normalization': len(dangling),
                                 'external_stdlib_or_third_party': len(external),
                                 'existing_css_not_in_supported_corpus': len(css_refs)},
         'library_diagnostics': {k: diagnostics[k] for k in ('dangling_endpoint_edges', 'external_reference_edges',
                                 'missing_endpoint_edges', 'self_loop_edges', 'directed_same_endpoint_collapsed_edges')},
         'synthetic_nodes_added_by_library': len(graph['nodes']) - len(extraction['nodes']),
         'unresolved_count': len(read('unresolved.json')), 'unresolved_links_review': links,
         'query_counts': {q: {'nodes': len(c['nodes']), 'edges': len(c['edges'])} for q, c in queries.items()},
         'published_graph_has_dangling_endpoints': False,
         'source_state_excluded': 'docs/context/STATE.md' not in current,
         'limits': ['Partial host semantics; no academic acceptance claims.',
                    'CI not executed in GitHub; Docker daemon permission block remains documented.',
                    'Raw AST external/unresolved endpoints and repeated-edge collapse retained in extraction/diagnostics.']}
runner.dump(OUT / 'verification.json', audit)
print(json.dumps({k: v for k, v in audit.items() if k not in ('ast_sources', 'dangling_raw_edges')}, indent=2, ensure_ascii=False))
print('Detailed raw endpoint evidence saved in graphify-out/verification.json')
