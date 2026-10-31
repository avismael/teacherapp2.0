#!/usr/bin/env python3
"""Comprueba destinos locales de enlaces Markdown; no valida anchors ni semántica."""

from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
documents = [ROOT / "README.md", ROOT / "AGENTS.md", *sorted((ROOT / "docs").rglob("*.md"))]
failures = []
for document in documents:
    fenced = False
    for number, line in enumerate(document.read_text().splitlines(), 1):
        if line.lstrip().startswith(("```", "~~~")):
            fenced = not fenced
            continue
        if fenced:
            continue
        for target in re.findall(r"\[[^\]]*\]\(([^\s)]+)\)", line):
            parsed = urlsplit(target)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            path = (document.parent / unquote(parsed.path)).resolve()
            if not path.is_relative_to(ROOT) or not path.exists():
                failures.append(f"{document.relative_to(ROOT)}:{number}: {target}")
if failures:
    raise SystemExit("Enlaces inválidos:\n" + "\n".join(failures))
print(f"PASS: enlaces locales de {len(documents)} documentos; anchors no comprobados.")
