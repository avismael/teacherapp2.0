from datetime import datetime

from django.utils import timezone

FIELD_BLOCKS = {
    "institution": "header",
    "section": "header",
    "school_year": "header",
    "subject": "header",
    "issued_on": "header",
    "student": "header",
    "student_nie": "header",
    "attendance_rate": "summary",
    "passing_grade": "summary",
    "grades": "roster",
    "attendance": "roster",
    "logo": "logo",
    "signature": "signatures",
    "divider": "divider",
    "space": "spacer",
    "footer": "footer",
    "page_break": "page_break",
}
INLINE_FIELDS = frozenset(FIELD_BLOCKS) - {
    "grades",
    "attendance",
    "logo",
    "signature",
    "divider",
    "space",
    "footer",
    "page_break",
}


def validate_document(document, kind, allowed_blocks, required_blocks):
    def require(condition):
        if not condition:
            raise ValueError("Revisa la estructura y los campos del documento.")

    def validate_field(field, *, inline=False):
        require(isinstance(field, str) and field in FIELD_BLOCKS)
        require(not inline or field in INLINE_FIELDS)
        require(FIELD_BLOCKS[field] in allowed_blocks)
        if field in {"student", "student_nie"}:
            require(kind.endswith("individual"))
        if field in {"grades", "subject", "passing_grade"}:
            require(kind.startswith("notes"))
        if field in {"attendance", "attendance_rate"}:
            require(kind.startswith("attendance"))
        used.add(FIELD_BLOCKS[field])

    require(isinstance(document, dict) and document.keys() == {"version", "content"})
    require(type(document["version"]) is int and document["version"] == 1)
    nodes = document["content"]
    require(isinstance(nodes, list) and 0 < len(nodes) <= 200)
    used = set()
    characters = 0
    for node in nodes:
        require(isinstance(node, dict))
        if node.get("type") == "field":
            require(node.keys() == {"type", "field"})
            validate_field(node["field"])
            continue
        require(
            node.get("type") == "paragraph"
            and node.keys()
            <= {
                "type",
                "style",
                "align",
                "runs",
            }
        )
        require(node.get("style", "body") in ("body", "title", "heading", "small"))
        require(node.get("align", "left") in ("left", "center", "right"))
        runs = node.get("runs")
        require(isinstance(runs, list) and len(runs) <= 100)
        for run in runs:
            require(isinstance(run, dict) and run.keys() <= {"text", "field", "marks"})
            require(("text" in run) != ("field" in run))
            if "text" in run:
                require(isinstance(run["text"], str))
                if run["text"].strip():
                    used.add("text")
                characters += len(run["text"])
            else:
                validate_field(run["field"], inline=True)
            marks = run.get("marks", [])
            require(isinstance(marks, list) and len(marks) <= 3)
            require(all(mark in ("bold", "italic", "underline") for mark in marks))
    require(characters <= 16000)
    if {"text"} & used:
        require("text" in allowed_blocks)
    missing = set(required_blocks) - used
    if missing:
        # Institutional requirements must be explicit in the document, not appended silently.
        raise ValueError("Incluye los elementos obligatorios definidos por Dirección.")
    return document


def resolve_document(document, report, config):
    from core.reporting import _academic_note_rows, _attendance_rows

    section = report.get("section") or {}
    student = report.get("student") or (
        next(iter(report.get("students", [])), {}) if report["kind"].endswith("individual") else {}
    )
    generated_at = report.get("generated_at")
    rate = (report.get("summary") or {}).get("attendance_percentage")
    values = {
        "institution": config["institution_name"],
        "section": section.get("name"),
        "school_year": section.get("academic_year_name"),
        "subject": (report.get("assignment") or {}).get("subject_name"),
        "issued_on": timezone.localtime(datetime.fromisoformat(generated_at)).strftime("%d/%m/%Y")
        if generated_at
        else None,
        "student": student.get("student_name"),
        "student_nie": student.get("student_nie"),
        "attendance_rate": f"{rate}%" if rate is not None else None,
        "passing_grade": report.get("passing_grade"),
        "footer": f"Generado por {config['institution_name']}.",
    }

    def resolve_run(run):
        text = run["text"] if "text" in run else values.get(run["field"])
        return {"text": "—" if text is None else str(text), "marks": run.get("marks", [])}

    resolved = []
    for node in document["content"]:
        if node["type"] == "paragraph":
            resolved.append({**node, "runs": [resolve_run(run) for run in node["runs"]]})
            continue
        field = node["field"]
        if field in values:
            resolved.append({"type": "paragraph", "runs": [resolve_run({"field": field})]})
        elif field in {"grades", "attendance"}:
            headers, rows = (_academic_note_rows if field == "grades" else _attendance_rows)(report)
            if field == "grades":
                rows = [
                    [
                        value
                        if value is not None
                        else ("—" if headers[index] == "Recuperación" else "Pendiente")
                        for index, value in enumerate(row)
                    ]
                    for row in rows
                ]
            resolved.append({"type": "table", "headers": headers, "rows": rows})
        else:
            resolved.append({"type": field})
    return resolved
