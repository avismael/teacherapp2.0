#!/usr/bin/env python3
"""Project-local Graphify library runner; never imports graphify.cli."""
from __future__ import annotations

import argparse
import copy
import fnmatch
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import sys
import tempfile
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
# Avoid shadowing the installed `graphify` package with this script's basename.
sys.path[:] = [p for p in sys.path if Path(p or '.').resolve() != Path(__file__).resolve().parent]
DOC = {'.md', '.txt', '.rst'}
CODE = {'.py', '.js', '.jsx', '.ts', '.tsx', '.go', '.rs', '.java', '.c',
        '.cpp', '.h', '.hpp', '.cs', '.rb', '.php', '.swift', '.kt', '.scala', '.lua'}
BLOCK_DIR = {'.git', '.opencode', 'graphify-out', '.venv', 'venv', 'node_modules',
             'uploads', 'generated', 'dist', 'build', 'coverage', '__pycache__',
             '.cache', '.next', '.pytest_cache', 'secrets'}
BLOCK_FILE = ('.env*', '*.db*', '*.sqlite*', '*.pem', '*.key', '*credentials*',
              '*secret*', 'state*')
IDENT = re.compile(r'\b(?:AC-E\d+-\d+|E\d+(?:-\d+)?|RT?\d+|(?:REQ|RF|RNF|TASK|TAREA|DEL|ENTREGA|HU|US|ADR)[-_]\d+(?:[-_.]\d+)*)\b', re.I)
LINK = re.compile(r'\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)|^\s*\[[^\]]+\]:\s*(\S+)')


def dump(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def sha(data):
    return hashlib.sha256(data).hexdigest()


def ensure_library():
    if importlib.util.find_spec('graphify'):
        return
    candidates = [os.environ.get('GRAPHIFY_PYTHON'),
                  str(Path.home() / '.local/share/uv/tools/graphifyy/bin/python')]
    for candidate in candidates:
        if candidate and Path(candidate).is_file() and Path(candidate).absolute() != Path(sys.executable).absolute():
            os.execv(candidate, [candidate, str(Path(__file__).resolve()), *sys.argv[1:]])
    raise SystemExit('Graphify no disponible. Define GRAPHIFY_PYTHON al Python que ya tenga graphifyy instalado.')


def corpus(root):
    ignore = root / '.graphifyignore'
    patterns = [s.strip() for s in ignore.read_text().splitlines()
                if s.strip() and not s.lstrip().startswith('#')] if ignore.exists() else []

    def blocked(path):
        rel = path.relative_to(root).as_posix()
        return (path.is_symlink() or any(p.lower() in BLOCK_DIR for p in path.relative_to(root).parts)
                or any(fnmatch.fnmatch(path.name.lower(), p) for p in BLOCK_FILE)
                or any(fnmatch.fnmatch(rel, p) or fnmatch.fnmatch(path.name, p) for p in patterns))

    files = {}
    for directory, dirs, names in os.walk(root, followlinks=False):
        dirs[:] = sorted(d for d in dirs if not blocked(Path(directory) / d))
        for name in sorted(names):
            path = Path(directory) / name
            if not blocked(path) and path.suffix.lower() in DOC | CODE:
                files[path.relative_to(root).as_posix()] = path
    return dict(sorted(files.items()))


def manifest(files):
    return {rel: {'sha256': sha(path.read_bytes()), 'kind': 'document' if path.suffix.lower() in DOC else 'code'}
            for rel, path in files.items()}


def node_id(path, label):
    return re.sub(r'[^a-z0-9]+', '_', str(Path(path).with_suffix('')).lower()).strip('_') + '_' + re.sub(r'[^a-z0-9]+', '_', label.lower()).strip('_')


def evidence(rel, line, text, hashes):
    return {'source_file': rel, 'source_location': f'{rel}:{line}', 'source_line': line,
            'source_sha256': hashes[rel]['sha256'], 'evidence': text}


def documentary(files, hashes):
    nodes, edges, definitions, lines_by_file = [], [], {}, {}
    paths = {p.resolve(): rel for rel, p in files.items()}
    file_ids = {rel: node_id(rel, 'document') for rel in files if files[rel].suffix.lower() in DOC}
    declared = {}

    def declaration(rel, text):
        heading = re.match(r'^#{1,6}\s+(.+)', text)
        table = re.match(r'^\s*\|\s*([^|]+)\|', text)
        bullet = re.match(r'^\s*[-*]\s+(.+)', text)
        candidate = (heading or table or bullet)
        if not candidate:
            return None
        match = IDENT.match(candidate.group(1).strip(' `*'))
        if not match:
            return None
        ident = match.group().upper()
        # Canonical definition locations avoid treating repeated references as definitions.
        if re.fullmatch(r'RT?\d+', ident):
            return ident if rel == 'docs/requisitos.md' else None
        if re.fullmatch(r'E\d+', ident):
            return ident if rel == 'docs/roadmap.md' and table else None
        if re.fullmatch(r'E\d+-\d+', ident):
            return ident if rel.startswith('docs/tasks/') else None
        if ident.startswith('AC-E'):
            return ident if rel.startswith('docs/acceptance/') else None
        return ident if heading else None

    for rel, fid in file_ids.items():
        lines = files[rel].read_text(encoding='utf-8').splitlines()
        lines_by_file[rel] = lines
        nodes.append({'id': fid, 'label': rel, 'file_type': 'document',
                      'extraction_method': 'document_links', **evidence(rel, 1, lines[0] if lines else '', hashes)})
        for num, text in enumerate(lines, 1):
            ident = declaration(rel, text)
            if ident:
                nid = node_id(rel, ident)
                declared[(rel, num)] = nid
                if not any(n['id'] == nid for n in nodes):
                    nodes.append({'id': nid, 'label': ident, 'file_type': 'concept',
                                  'extraction_method': 'explicit_identifier', **evidence(rel, num, text, hashes)})
                    definitions.setdefault(ident, []).append((nid, rel, num))

    def edge(source, target, relation, rel, num, text):
        if source != target:
            edges.append({'source': source, 'target': target, 'relation': relation,
                          'confidence': 'EXTRACTED', 'confidence_score': 1.0, 'weight': 1.0,
                          'extraction_method': 'document_links', **evidence(rel, num, text, hashes)})

    unresolved = []
    for rel, lines in lines_by_file.items():
        scope = file_ids[rel]
        for num, text in enumerate(lines, 1):
            if re.match(r'^#{1,6}\s+', text):
                scope = file_ids[rel]
            local_scope = declared.get((rel, num), scope)
            if (rel, num) in declared:
                edge(file_ids[rel], local_scope, 'contains', rel, num, text)
                if re.match(r'^#{1,6}\s+', text):
                    scope = local_scope
            for match in LINK.finditer(text):
                url = urlsplit(unquote((match.group(1) or match.group(2)).strip('<>')))
                if url.scheme or url.netloc or not url.path:
                    continue
                target = (files[rel].parent / url.path).resolve()
                target_rel = paths.get(target)
                if target_rel in file_ids:
                    edge(local_scope, file_ids[target_rel], 'references', rel, num, text)
                else:
                    unresolved.append({'link': url.path, 'reason': 'missing_or_excluded_or_non_document', **evidence(rel, num, text, hashes)})
            for ident in IDENT.findall(text):
                matches = definitions.get(ident.upper(), [])
                if len(matches) == 1:
                    nid, origin, lineno = matches[0]
                    if (origin, lineno) != (rel, num):
                        edge(local_scope, nid, 'references', rel, num, text)
                elif len(matches) != 1:
                    unresolved.append({'identifier': ident, **evidence(rel, num, text, hashes)})
    return {'nodes': nodes, 'edges': edges, 'hyperedges': []}, unresolved


def load_semantic(path, files, hashes, known_ids):
    data = json.loads(path.read_text(encoding='utf-8'))
    if data.get('source_manifest') != {r: h['sha256'] for r, h in hashes.items()}:
        raise ValueError('source_manifest semántico no coincide con el corpus actual; volver a leer fuentes.')
    if data.get('hyperedges'):
        raise ValueError('Este wrapper admite nodos/aristas semánticos; descompón hyperedges con evidencia.')
    ids = set(known_ids)
    for node in data['nodes']:
        if not re.fullmatch('[a-z0-9_]+', node['id']) or node['id'] in ids:
            raise ValueError('ID semántico inválido o duplicado: ' + node['id'])
        if node.get('file_type') not in {'document', 'concept', 'rationale'} or not node.get('label'):
            raise ValueError('Nodo semántico sin label/file_type válido')
        ids.add(node['id'])
    for item in data['nodes'] + data['edges']:
        rel = item['source_file']
        if rel not in files or item['source_sha256'] != hashes[rel]['sha256']:
            raise ValueError('Fuente semántica excluida o hash desactualizado: ' + rel)
        lines = files[rel].read_text(encoding='utf-8').splitlines()
        line = item['source_line']
        if not isinstance(line, int) or not 1 <= line <= len(lines) or not item.get('evidence') or item['evidence'] not in lines[line - 1]:
            raise ValueError('Cita semántica no verificable: ' + rel)
        item['source_location'] = f'{rel}:{line}'
        item['extraction_method'] = 'host_semantic'
    for edge in data['edges']:
        confidence, score = edge['confidence'], edge['confidence_score']
        valid = ((confidence == 'EXTRACTED' and score == 1.0)
                 or (confidence == 'INFERRED' and score in {.95, .85, .75, .65, .55})
                 or (confidence == 'AMBIGUOUS' and .1 <= score <= .3))
        if not valid or not edge.get('relation') or edge['source'] not in ids or edge['target'] not in ids:
            raise ValueError('Arista semántica inválida')
    return data


def build(root, semantic=None, force=False):
    from graphify.extract import extract
    from graphify.build import build_from_json
    from graphify.cluster import cluster, score_all
    from graphify.analyze import god_nodes, surprising_connections, suggest_questions
    from graphify.export import to_json
    from graphify.exporters.html import to_html
    from graphify.report import generate
    from graphify.diagnostics import diagnose_extraction
    from importlib.metadata import version

    out = root / 'graphify-out'
    out.mkdir(exist_ok=True)
    files = corpus(root)
    hashes = manifest(files)
    extraction, unresolved = documentary(files, hashes)
    code = [p for p in files.values() if p.suffix.lower() in CODE]
    ast = extract(code, cache_root=root, root=root, parallel=False) if code else {'nodes': [], 'edges': []}
    for kind in ('nodes', 'edges'):
        for item in ast[kind]:
            item['extraction_method'] = 'graphify_ast'
            source = item.get('source_file', '')
            rel = os.path.relpath(source, root) if Path(source).is_absolute() else source
            if rel in hashes:
                item['source_sha256'] = hashes[rel]['sha256']
        extraction[kind].extend(ast[kind])
    if semantic:
        sem = load_semantic(semantic, files, hashes, [n['id'] for n in extraction['nodes']])
        for kind in ('nodes', 'edges'):
            extraction[kind].extend(sem[kind])
    if not extraction['nodes']:
        raise ValueError('Corpus vacío: no se sobrescriben salidas existentes.')
    diagnostics = diagnose_extraction(copy.deepcopy(extraction), directed=True, root=str(root))
    graph = build_from_json(copy.deepcopy(extraction), root=root, directed=True, dedup=False)
    communities = cluster(graph)
    labels = {cid: f'Comunidad {cid}' for cid in communities}
    cohesion = score_all(graph, communities)
    gods = god_nodes(graph)
    surprises = surprising_connections(graph, communities)
    questions = suggest_questions(graph, communities, labels)
    detection = {'total_files': len(files), 'total_words': sum(len(p.read_text().split()) for p in files.values()),
                 'warning': 'Cobertura limitada a texto Markdown/TXT/RST y extensiones de código admitidas por el wrapper.'}
    report = generate(graph, communities, cohesion, labels, gods, surprises, detection,
                      {'input': 0, 'output': 0}, str(root), suggested_questions=questions)
    mode = 'AST + enlaces documentales EXTRACTED + semántica del anfitrión validada' if semantic else 'AST Graphify + enlaces/identificadores documentales EXTRACTED; SIN semántica completa'
    report = ('# Alcance y evidencia\n\n' + mode + '\n\n'
              'Las referencias no prueban implementación, cumplimiento ni entrega. La coincidencia de una cita no valida su interpretación semántica.\n'
              'Tokens del anfitrión: desconocidos; los ceros del reporte de librería son placeholders, no coste total cero.\n'
              'El DiGraph colapsa relaciones con iguales extremos; extraction.json conserva todas las evidencias.\n'
              'Manifest SHA-256: manifest.json. Identificadores ambiguos/no definidos: unresolved.json.\n\n' + report)
    if manifest(files) != hashes:
        raise ValueError('Fuentes cambiaron durante generación. Repetir cuando termine documentación.')
    # Export into staging first; preserve the previous publication on export errors.
    with tempfile.TemporaryDirectory(prefix='.staging-', dir=out) as temp:
        stage = Path(temp)
        if not to_json(graph, communities, str(stage / 'graph.json'), community_labels=labels):
            raise ValueError('Falló export JSON')
        if not to_html(graph, communities, str(stage / 'graph.html'), community_labels=labels, node_limit=5000):
            raise ValueError('HTML no generado: reducir corpus o revisar comunidades.')
        previous = out / 'graph.json'
        if previous.exists() and not force and len(json.loads(previous.read_text())['nodes']) > graph.number_of_nodes():
            raise ValueError('Reducción de nodos: revisar eliminaciones y usar build --force si es intencional.')
        (stage / 'GRAPH_REPORT.md').write_text(report, encoding='utf-8')
        dump(stage / 'manifest.json', {'graphifyy_version': version('graphifyy'), 'mode': mode,
                                      'files': hashes, 'host_semantic_sha256': sha(semantic.read_bytes()) if semantic else None})
        dump(stage / 'extraction.json', extraction)
        dump(stage / 'diagnostics.json', diagnostics)
        dump(stage / 'unresolved.json', unresolved)
        for path in stage.iterdir():
            path.replace(out / path.name)
    print(f'{graph.number_of_nodes()} nodos, {graph.number_of_edges()} aristas. {mode}')
    flags = {key: diagnostics.get(key, 0) for key in ('missing_endpoint_edges', 'dangling_endpoint_edges',
             'self_loop_edges', 'directed_same_endpoint_collapsed_edges')}
    print('Diagnóstico: ' + json.dumps(flags) + '; detalle en graphify-out/diagnostics.json')


def query(root, terms=None):
    import networkx as nx
    data = json.loads((root / 'graphify-out/graph.json').read_text())
    vocab = sorted({t.lower() for n in data['nodes'] for t in re.findall(r'[\w-]+', n.get('label', ''))
                    if len(t) >= 2 and any(c.isalpha() for c in t)})
    if terms is None:
        print('\n'.join(vocab))
        return
    selected = [t for t in terms.lower().split() if t in vocab]
    print('Vocabulario seleccionado: ' + json.dumps(selected, ensure_ascii=False))
    if not selected:
        return
    graph = nx.node_link_graph(data, edges='links' if 'links' in data else 'edges')
    ranked = sorted(graph, key=lambda n: sum(t in graph.nodes[n].get('label', '').lower() for t in selected), reverse=True)
    nodes = set()
    for start in ranked[:3]:
        if any(t in graph.nodes[start].get('label', '').lower() for t in selected):
            nodes.add(start)
            for a, b in nx.bfs_edges(graph.to_undirected(), start, depth_limit=2):
                nodes.update((a, b))
                if len(nodes) >= 80:
                    break
    print(json.dumps({'nodes': [dict(id=n, **graph.nodes[n]) for n in sorted(nodes)],
                      'edges': [dict(source=a, target=b, **d) for a, b, d in graph.subgraph(nodes).edges(data=True)]}, ensure_ascii=False, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    sub.add_parser('prepare', help='Inventario/hashes; no construye el grafo')
    sub.add_parser('info', help='Versión y ruta de librería; sin auto-update')
    p = sub.add_parser('build', help='Reconstrucción completa de fuentes actuales')
    p.add_argument('--semantic', type=Path)
    p.add_argument('--force', action='store_true')
    sub.add_parser('vocabulary')
    p = sub.add_parser('query')
    p.add_argument('terms')
    args = parser.parse_args()
    ensure_library()
    if args.command == 'info':
        from importlib.metadata import version
        print(json.dumps({'python': sys.executable, 'version': version('graphifyy'),
                          'package': str(Path(importlib.util.find_spec('graphify').origin).parent)}, indent=2))
    elif args.command == 'prepare':
        out = ROOT / 'graphify-out'
        out.mkdir(exist_ok=True)
        files = manifest(corpus(ROOT))
        dump(out / 'pending-manifest.json', {'files': files, 'status': 'PREPARED_NOT_BUILT'})
        print(f'{len(files)} fuentes; graphify-out/pending-manifest.json. Generación final pendiente.')
    elif args.command == 'build':
        build(ROOT, args.semantic, args.force)
    else:
        query(ROOT, args.terms if args.command == 'query' else None)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, OSError) as exc:
        raise SystemExit(f'ERROR: {exc}')
