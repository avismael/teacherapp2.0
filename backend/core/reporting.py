"""Datos y exportaciones comunes de reportes académicos."""

from __future__ import annotations

import csv
import io
import os
import unicodedata
from collections import Counter
from datetime import date, datetime
from decimal import ROUND_HALF_UP, Decimal
from urllib.parse import quote
from xml.sax.saxutils import escape

from django.http import HttpResponse
from django.utils import timezone
from openpyxl import Workbook
from openpyxl.drawing.image import Image as XLImage
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from reportlab.graphics.shapes import Drawing, Line, Rect, String
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas as canvas_module
from reportlab.platypus import (
    HRFlowable,
    Image,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from core.models import (
    AttendanceEntry,
    AttendanceJustification,
    AttendanceSession,
    Enrollment,
    ReportSettings,
)
from core.roster_order import ordered_section_roster

DEFAULT_BLOCKS = [
    "header",
    "logo",
    "summary",
    "roster",
    "details",
    "text",
    "spacer",
    "divider",
    "page_break",
    "signatures",
    "footer",
]
STRUCTURAL_BLOCKS = {"header", "logo", "summary", "roster", "details", "signatures", "footer"}
REPEATABLE_BLOCKS = {"text", "spacer", "divider", "page_break"}
BLOCK_LABELS = {
    "header": "Encabezado",
    "logo": "Logotipo institucional",
    "summary": "Resumen estadístico",
    "roster": "Nómina / tabla principal",
    "details": "Detalle adicional",
    "text": "Texto libre",
    "spacer": "Espacio vertical",
    "divider": "Separador",
    "page_break": "Salto de página",
    "signatures": "Firmas",
    "footer": "Pie de página",
}
DEFAULT_SETTINGS = {
    "institution_name": "TeacherApp",
    "allowed_orientations": ["portrait", "landscape"],
    "accent_color": "#176b63",
    "center_code": "",
    "department": "",
    "municipality": "",
    "district": "",
}


def institution_logo_path():
    settings = ReportSettings.objects.filter(pk=1).first()
    if not settings or not settings.logo:
        return None
    path = settings.logo.path
    return path if os.path.exists(path) else None


def get_report_settings():
    settings, _ = ReportSettings.objects.get_or_create(
        pk=1,
        defaults={
            "institution_name": DEFAULT_SETTINGS["institution_name"],
            "allowed_orientations": DEFAULT_SETTINGS["allowed_orientations"],
            "accent_color": DEFAULT_SETTINGS["accent_color"],
        },
    )
    orientations = settings.allowed_orientations or DEFAULT_SETTINGS["allowed_orientations"]
    return {
        "institution_name": settings.institution_name or DEFAULT_SETTINGS["institution_name"],
        "allowed_orientations": [
            orientation for orientation in orientations if orientation in {"portrait", "landscape"}
        ]
        or DEFAULT_SETTINGS["allowed_orientations"],
        "accent_color": settings.accent_color or DEFAULT_SETTINGS["accent_color"],
        "center_code": settings.center_code or "",
        "department": settings.department or "",
        "municipality": settings.municipality or "",
        "district": settings.district or "",
    }


def element_id(base, used):
    candidate = str(base) if base else "block"
    counter = 2
    while candidate in used:
        candidate = f"{base}-{counter}"
        counter += 1
    used.add(candidate)
    return candidate


def normalize_template_config(config, settings=None):
    settings = settings or get_report_settings()
    config = config if isinstance(config, dict) else {}
    allowed = list(BLOCK_LABELS)
    raw_blocks = config.get("blocks")
    if not isinstance(raw_blocks, list):
        raw_blocks = allowed
    blocks = []
    used_ids = set()
    structural_seen = set()
    for index, item in enumerate(raw_blocks):
        if isinstance(item, str):
            block_type = item
            props = {}
        elif isinstance(item, dict):
            block_type = item.get("type") or item.get("block")
            props = item
        else:
            continue
        if block_type not in allowed or block_type not in BLOCK_LABELS:
            continue
        if block_type in STRUCTURAL_BLOCKS and block_type in structural_seen:
            continue
        block = {
            "id": element_id(props.get("id") or f"{block_type}-{index + 1}", used_ids),
            "type": block_type,
        }
        if block_type == "text":
            block["content"] = str(props.get("content", ""))[:2000]
            block["align"] = (
                props.get("align") if props.get("align") in {"left", "center", "right"} else "left"
            )
            block["size"] = max(8, min(24, int(props.get("size", 10))))
        elif block_type == "spacer":
            block["height"] = max(4, min(60, int(props.get("height", 10))))
        elif block_type == "divider":
            block["style"] = (
                props.get("style")
                if props.get("style") in {"solid", "dashed", "dotted"}
                else "solid"
            )
        blocks.append(block)
        if block_type in STRUCTURAL_BLOCKS:
            structural_seen.add(block_type)

    present = {block["type"] for block in blocks}
    for required in ("header",):
        if required in present:
            continue
        block = {"id": element_id(f"{required}-required", used_ids), "type": required}
        if required == "text":
            block.update({"content": "", "align": "left", "size": 10})
        elif required == "spacer":
            block["height"] = 10
        elif required == "divider":
            block["style"] = "solid"
        blocks.append(block)
        present.add(required)
    if not blocks:
        blocks = [{"id": "header-required", "type": "header"}]
    orientation = config.get("orientation", "portrait")
    if orientation not in settings["allowed_orientations"]:
        orientation = settings["allowed_orientations"][0]
    result = {
        "title": str(config.get("title", ""))[:160],
        "subtitle": str(config.get("subtitle", ""))[:240],
        "institution_name": settings["institution_name"],
        "accent_color": settings["accent_color"],
        "orientation": orientation,
        "blocks": blocks,
        "show_gender": bool(config.get("show_gender", True)),
        "show_justifications": bool(config.get("show_justifications", True)),
    }
    if "document" in config:
        result["document"] = config["document"]
    return result


def block_types(config):
    return [block.get("type") for block in config.get("blocks", []) if isinstance(block, dict)]


def block_text(config):
    return "\n".join(
        block.get("content", "")
        for block in config.get("blocks", [])
        if isinstance(block, dict) and block.get("type") == "text"
    ).strip()


def percent(value):
    if value is None:
        return None
    return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def attendance_report(
    section,
    *,
    date_from=None,
    date_to=None,
    shift=None,
    enrollment_id=None,
    include_withdrawn=False,
):
    enrollments = Enrollment.objects.filter(section=section).select_related("student")
    if not include_withdrawn:
        enrollments = enrollments.filter(status=Enrollment.STATUS_ACTIVE)
    if enrollment_id:
        enrollments = enrollments.filter(pk=enrollment_id)
    enrollments = list(ordered_section_roster(enrollments))

    sessions = AttendanceSession.objects.filter(section=section).order_by("date", "shift")
    if date_from:
        sessions = sessions.filter(date__gte=date_from)
    if date_to:
        sessions = sessions.filter(date__lte=date_to)
    if shift:
        sessions = sessions.filter(shift=shift)
    sessions = list(sessions)

    entries = {
        (entry.session_id, entry.enrollment_id): entry.status
        for entry in AttendanceEntry.objects.filter(
            session__in=sessions, enrollment_id__in=[item.pk for item in enrollments]
        )
    }
    justifications = {
        (item.session_id, item.enrollment_id): item
        for item in AttendanceJustification.objects.filter(
            session__in=sessions, enrollment_id__in=[item.pk for item in enrollments]
        )
    }

    status_keys = ["present", "absent", "permission", "escape", "pending"]
    students = []
    aggregate = {key: 0 for key in status_keys}
    aggregate_gender = {key: {"male": 0, "female": 0, "unspecified": 0} for key in status_keys}
    session_rows = [
        {
            "id": session.pk,
            "date": session.date.isoformat(),
            "shift": session.shift,
            "shift_label": session.get_shift_display(),
        }
        for session in sessions
    ]

    for enrollment in enrollments:
        gender = enrollment.student.gender or "unspecified"
        counts = {key: 0 for key in status_keys}
        validated = 0
        pending_justification = 0
        details = []
        for session in sessions:
            status = entries.get((session.pk, enrollment.pk), "pending")
            counts[status] += 1
            aggregate[status] += 1
            aggregate_gender[status][gender] += 1
            justification = justifications.get((session.pk, enrollment.pk))
            if status == "permission":
                if (
                    justification
                    and justification.status == AttendanceJustification.STATUS_VALIDATED
                ):
                    validated += 1
                else:
                    pending_justification += 1
            details.append(
                {
                    "session": session.pk,
                    "date": session.date.isoformat(),
                    "shift": session.shift,
                    "shift_label": session.get_shift_display(),
                    "status": status,
                    "status_label": {
                        "present": "Presente",
                        "absent": "Ausente",
                        "permission": "Permiso",
                        "escape": "Escape",
                        "pending": "Pendiente",
                    }[status],
                    "justification_status": (
                        justification.get_status_display()
                        if justification
                        else ("Pendiente de justificar" if status == "permission" else None)
                    ),
                }
            )
        denominator = counts["present"] + counts["absent"] + counts["escape"]
        percentage = (
            percent(Decimal(counts["present"]) * Decimal("100") / Decimal(denominator))
            if denominator
            else None
        )
        students.append(
            {
                "enrollment": enrollment.pk,
                "student_name": enrollment.student.full_name,
                "student_nie": enrollment.student.nie,
                "student_gender": gender,
                "gender_label": enrollment.student.get_gender_display(),
                "enrollment_status": enrollment.status,
                "counts": counts,
                "validated_permissions": validated,
                "pending_permissions": pending_justification,
                "attendance_percentage": percentage,
                "preliminary": counts["pending"] > 0 or pending_justification > 0,
                "details": details,
            }
        )

    denominator = aggregate["present"] + aggregate["absent"] + aggregate["escape"]
    percentage = (
        percent(Decimal(aggregate["present"]) * Decimal("100") / Decimal(denominator))
        if denominator
        else None
    )
    register = {
        "section": {
            "id": section.pk,
            "name": str(section),
            "academic_year_name": section.academic_year.name,
        },
        "filters": {
            "date_from": date_from.isoformat() if date_from else None,
            "date_to": date_to.isoformat() if date_to else None,
            "shift": shift,
            "include_withdrawn": include_withdrawn,
        },
        "sessions": session_rows,
        "summary": {
            "total_students": len(students),
            "total_sessions": len(sessions),
            "counts": aggregate,
            "by_gender": aggregate_gender,
            "attendance_percentage": percentage,
            "preliminary": any(item["preliminary"] for item in students),
            "validated_permissions": sum(item["validated_permissions"] for item in students),
            "pending_permissions": sum(item["pending_permissions"] for item in students),
        },
        "students": students,
        "generated_at": timezone.now().isoformat(),
    }
    if enrollment_id:
        selected = students[0] if students else None
        register["kind"] = "attendance_individual"
        register["student"] = selected
    else:
        register["kind"] = "attendance_section"
    return register


def notes_report(*, section=None, assignment=None, enrollment_id=None):
    from core.api import build_assignment_report, build_section_report
    from core.models import GradingRule

    rule = GradingRule.current()
    if rule is None:
        raise ValueError("La regla de calificación no está configurada.")
    if assignment is not None:
        data = build_assignment_report(assignment, rule)
        data["kind"] = "notes_individual" if enrollment_id else "notes_section"
        if enrollment_id:
            data["students"] = [
                item for item in data["students"] if item["enrollment"] == enrollment_id
            ]
        data["section"] = {
            "id": assignment.section_id,
            "name": assignment.section.__str__(),
            "academic_year_name": assignment.academic_year.name,
        }
        data["rule_version"] = rule.version
        data["passing_grade"] = str(rule.passing_grade)
    else:
        data = build_section_report(
            section, list(section.assignments.select_related("subject")), rule
        )
        data["kind"] = "notes_individual" if enrollment_id else "notes_section"
        if enrollment_id:
            data["students"] = [
                item for item in data["students"] if item["enrollment"] == enrollment_id
            ]
            data.update(_student_subject_rows(section, enrollment_id, rule))
        data["rule_version"] = rule.version
        data["passing_grade"] = str(rule.passing_grade)
    data["generated_at"] = timezone.now().isoformat()
    return data


def _student_subject_rows(section, enrollment_id, rule):
    """Filas por asignatura del estudiante: períodos como columnas y PF al cierre."""
    from core.api import build_assignment_report
    from core.models import Enrollment, Subject

    enrollment = Enrollment.objects.select_related("student").filter(pk=enrollment_id).first()
    rows = []
    approved = 0
    pending = False
    assignments = (
        section.assignments.select_related("subject")
        .filter(subject__kind=Subject.KIND_REGULAR)
        .order_by("subject__name")
    )
    for assignment in assignments:
        report = build_assignment_report(assignment, rule)
        student = next(
            (item for item in report["students"] if item["enrollment"] == enrollment_id),
            None,
        )
        period_names = {item["id"]: item["name"] for item in report["periods"]}
        periods = [
            {"name": period_names.get(period["period_id"], ""), "total": period["total"]}
            for period in (student["periods"] if student else [])
        ]
        final = student["final"] if student else None
        passed = student["passed"] if student else None
        if final is None:
            pending = True
        elif passed:
            approved += 1
        rows.append(
            {
                "id": assignment.pk,
                "subject_name": assignment.subject.name,
                "group": f"{section.grade} {section.name}".strip(),
                "periods": periods,
                "final": final,
                "passed": passed,
            }
        )
    total = len(rows)
    return {
        "student": {
            "student_name": enrollment.student.full_name if enrollment else "",
            "student_nie": enrollment.student.nie if enrollment else "",
            "group": f"{section.grade} {section.name}".strip(),
        },
        "subject_rows": rows,
        "cycle": {
            "result": (
                "PENDIENTE"
                if pending or total == 0
                else ("APROBADO" if approved == total else "REPROBADO")
            ),
            "approved": approved,
            "total": total,
        },
    }


def _title(report):
    if report["kind"].startswith("notes"):
        if report.get("assignment"):
            assignment = report["assignment"]
            return f"Notas · {assignment['subject_name']} · {assignment['section_name']}"
        return f"Notas · {report['section']['name']}"
    if report["kind"] == "attendance_individual" and report.get("student"):
        return f"Asistencia · {report['student']['student_name']}"
    return f"Asistencia · {report['section']['name']}"


def _context_lines(report):
    lines = []
    if report.get("section"):
        lines.append(
            f"Sección: {report['section']['name']} · {report['section']['academic_year_name']}"
        )
    if report.get("assignment"):
        lines.append(f"Materia: {report['assignment']['subject_name']}")
    if report["kind"] == "attendance_section":
        filters = report["filters"]
        lines.append(
            "Periodo: " + (f"{filters['date_from'] or 'inicio'} a {filters['date_to'] or 'hoy'}")
        )
        lines.append(f"Turno: {filters['shift'] or 'Ambos'}")
    if report["kind"] == "attendance_individual" and report.get("student"):
        student = report["student"]
        lines.append(f"Estudiante: {student['student_name']} · NIE {student['student_nie']}")
    return lines


def markdown_report(report, config):
    config = normalize_template_config(config)
    if config.get("document"):
        from core.report_documents import resolve_document

        def literal(value):
            text = escape("—" if value is None else str(value))
            return "".join(f"\\{c}" if c in r"\*`_|[]#" else c for c in text)

        lines = []
        for node in resolve_document(config["document"], report, config):
            if node["type"] == "paragraph":
                prefix = {"title": "# ", "heading": "## "}.get(node.get("style"), "")
                parts = []
                for run in node["runs"]:
                    text = literal(run["text"])
                    for mark, token in (("bold", "**"), ("italic", "*")):
                        if mark in run["marks"]:
                            text = f"{token}{text}{token}"
                    parts.append(text)
                lines.extend([prefix + "".join(parts), ""])
            elif node["type"] == "table" and node["headers"]:
                table = [node["headers"], ["---"] * len(node["headers"]), *node["rows"]]
                lines.extend(
                    "| " + " | ".join(literal(cell).replace("\n", " ") for cell in row) + " |"
                    for row in table
                )
                lines.append("")
            elif node["type"] == "signature":
                lines.extend(["Firma y sello: ____________________________", ""])
            elif node["type"] in {"divider", "page_break"}:
                lines.extend(["---", ""])
        return "\n".join(lines).strip() + "\n"
    lines = [f"# {config['title'] or _title(report)}", "", config["institution_name"], ""]
    for block in config["blocks"]:
        block_type = block["type"]
        if block_type == "header":
            lines.extend(_context_lines(report))
            lines.append("")
        elif block_type == "logo":
            lines.extend(["> Logotipo institucional", ""])
        elif block_type == "summary":
            if report["kind"].startswith("notes"):
                lines.append(f"Regla de calificación: v{report.get('rule_version', '')}")
                generated = datetime.fromisoformat(report["generated_at"])
                lines.append(f"Generado: {generated.strftime('%Y-%m-%d %H:%M')}")
            else:
                summary = report["summary"]
                lines.append(f"Total estudiantes: {summary['total_students']}")
                lines.append(f"Jornadas: {summary['total_sessions']}")
                percentage = (
                    summary["attendance_percentage"]
                    if summary["attendance_percentage"] is not None
                    else "Sin datos suficientes"
                )
                lines.append(f"Asistencia: {percentage}%")
                if summary["preliminary"]:
                    lines.append("Resultado preliminar: existen permisos o jornadas pendientes.")
            lines.append("")
        elif block_type == "roster":
            if report["kind"].startswith("notes"):
                lines.extend(_markdown_notes(report))
            else:
                lines.extend(_markdown_attendance(report, config))
        elif block_type == "details" and report["kind"] == "attendance_individual":
            lines.extend(_markdown_attendance_details(report))
        elif block_type == "text":
            content = block.get("content", "").strip()
            if content:
                lines.extend([content, ""])
        elif block_type == "spacer":
            lines.append("")
        elif block_type == "divider":
            lines.extend(["---", ""])
        elif block_type == "page_break":
            lines.extend(['<div style="page-break-after: always;"></div>', ""])
        elif block_type == "signatures":
            lines.extend(["", "____________________________", "Firma del docente", ""])
        elif block_type == "footer":
            lines.extend(["", f"Generado por {config['institution_name']}."])
    return "\n".join(lines).strip() + "\n"


def _markdown_notes(report):
    if "periods" in report:
        if report["kind"] == "notes_individual":
            student = report["students"][0] if report["students"] else None
            if not student:
                return ["No hay datos para el estudiante seleccionado."]
            lines = [f"## {student['student_name']} · NIE {student['student_nie']}"]
            for index, period in enumerate(student["periods"]):
                lines.append(
                    f"- {report['periods'][index]['name']}: "
                    f"{period['total'] if period['total'] is not None else '0.00'}"
                )
            lines.append(
                f"- PF: {student['final'] if student['final'] is not None else 'Pendiente'}"
            )
            return lines
        periods = report["periods"]
        lines = [
            "| NIE | Estudiante | "
            + " | ".join(item["name"] for item in periods)
            + " | PF | Estado |"
        ]
        lines.append("|" + "---|" * (len(periods) + 4))
        for student in report["students"]:
            values = {item["period_id"]: item["total"] for item in student["periods"]}
            state = (
                "Pendiente"
                if student["passed"] is None
                else ("Aprobado" if student["passed"] else "Reprobado")
            )
            lines.append(
                f"| {student['student_nie']} | {student['student_name']} | "
                + " | ".join(
                    "0.00" if values[item["id"]] is None else str(values[item["id"]])
                    for item in periods
                )
                + f" | {student['final'] if student['final'] is not None else '—'} | {state} |"
            )
        return lines

    assignments = report.get("assignments", [])
    if report["kind"] == "notes_individual" and report.get("subject_rows"):
        student = report.get("student") or {}
        names = []
        for row in report["subject_rows"]:
            for item in row.get("periods", []):
                if item["name"] and item["name"] not in names:
                    names.append(item["name"])
        lines = [
            f"## {student.get('student_name', '')} · NIE {student.get('student_nie', '')}",
            "| Asignatura | " + " | ".join(names) + " | PF |",
            "|" + "---|" * (len(names) + 2),
        ]
        for row in report["subject_rows"]:
            by_name = {item["name"]: item.get("total") for item in row.get("periods", [])}
            lines.append(
                f"| {row['subject_name']} | "
                + " | ".join(
                    "0.00" if by_name.get(name) is None else str(by_name[name]) for name in names
                )
                + f" | {row['final'] if row['final'] is not None else '—'} |"
            )
        cycle = report.get("cycle") or {}
        lines.append("")
        lines.append(
            f"Resultado de ciclo: {cycle.get('result', 'PENDIENTE')} · "
            f"Materias aprobadas: {cycle.get('approved', 0)}/{cycle.get('total', 0)}"
        )
        return lines
    if report["kind"] == "notes_individual":
        student = report["students"][0] if report["students"] else None
        if not student:
            return ["No hay datos para el estudiante seleccionado."]
        lines = [f"## {student['student_name']} · NIE {student['student_nie']}"]
        for assignment in assignments:
            final = student["finals"].get(str(assignment["id"]))
            lines.append(
                f"- {assignment['subject_name']}: {final if final is not None else 'Pendiente'}"
            )
        return lines
    lines = [
        "| NIE | Estudiante | "
        + " | ".join(item["subject_name"] for item in assignments)
        + " | Estado |"
    ]
    lines.append("|" + "---|" * (len(assignments) + 3))
    for student in report["students"]:
        values = [student["finals"].get(str(item["id"])) for item in assignments]
        state = "Pendiente" if any(value is None for value in values) else "Con notas"
        lines.append(
            f"| {student['student_nie']} | {student['student_name']} | "
            + " | ".join("—" if value is None else str(value) for value in values)
            + f" | {state} |"
        )
    for mod in report.get("modular_assignments", []):
        modules = mod["modules"]
        lines.append("")
        lines.append(f"### {mod['subject_name']} (módulos)")
        lines.append("| NIE | Estudiante | " + " | ".join(m["name"] for m in modules) + " |")
        lines.append("|" + "---|" * (len(modules) + 2))
        for student in report["students"]:
            student_modules = student.get("modules", {}).get(str(mod["id"]), {})
            values = [student_modules.get(str(m["id"])) for m in modules]
            lines.append(
                f"| {student['student_nie']} | {student['student_name']} | "
                + " | ".join("—" if v is None else str(v) for v in values)
                + " |"
            )
    return lines


def _markdown_attendance(report, config):
    if report["kind"] == "attendance_individual":
        return _markdown_attendance_student(report["student"])
    lines = [
        "| NIE | Estudiante | Presente | Ausente | Permiso | Escape | Pendiente | Asistencia |"
    ]
    lines.append("|" + "---|" * 8)
    for student in report["students"]:
        percentage = (
            student["attendance_percentage"]
            if student["attendance_percentage"] is not None
            else "—"
        )
        lines.append(
            f"| {student['student_nie']} | {student['student_name']} | "
            f"{student['counts']['present']} | {student['counts']['absent']} | "
            f"{student['counts']['permission']} | {student['counts']['escape']} | "
            f"{student['counts']['pending']} | {percentage} |"
        )
    return lines


def _markdown_attendance_student(student):
    if not student:
        return ["No hay datos para el estudiante seleccionado."]
    percentage = (
        student["attendance_percentage"] if student["attendance_percentage"] is not None else "—"
    )
    return [
        f"## {student['student_name']} · NIE {student['student_nie']}",
        f"Asistencia: {percentage}%",
    ]


def _markdown_attendance_details(report):
    student = report.get("student")
    if not student:
        return []
    lines = ["", "| Fecha | Turno | Estado | Justificación |", "|---|---|---|---|"]
    for item in student["details"]:
        justification = item["justification_status"] or "—"
        lines.append(
            f"| {item['date']} | {item['shift_label']} | {item['status_label']} | {justification} |"
        )
    return lines


def _notes_rows(report):
    if report.get("subject_rows"):
        names = []
        for row in report["subject_rows"]:
            for item in row.get("periods", []):
                if item["name"] and item["name"] not in names:
                    names.append(item["name"])
        headers = ["Asignatura", *names, "PF"]
        rows = []
        for row in report["subject_rows"]:
            by_name = {item["name"]: item.get("total") for item in row.get("periods", [])}
            rows.append(
                [
                    row["subject_name"],
                    *[
                        by_name.get(name) if by_name.get(name) is not None else Decimal("0.00")
                        for name in names
                    ],
                    row["final"],
                ]
            )
        return headers, rows
    if "periods" in report:
        if report["kind"] == "notes_individual":
            student = report["students"][0] if report["students"] else None
            if not student:
                return [], []
            headers = ["Período", "Subtotal", "Recuperación", "Total", "Pendiente"]
            rows = []
            for index, period in enumerate(student["periods"]):
                rows.append(
                    [
                        report["periods"][index]["name"],
                        period["raw"],
                        period["recovery"],
                        period["total"] if period["total"] is not None else Decimal("0.00"),
                        "Sí" if period["pending"] else "No",
                    ]
                )
            return headers, rows
        periods = report["periods"]
        headers = ["NIE", "Estudiante", *[item["name"] for item in periods], "PF", "Estado"]
        rows = []
        for student in report["students"]:
            values = {item["period_id"]: item["total"] for item in student["periods"]}
            state = (
                "Pendiente"
                if student["passed"] is None
                else ("Aprobado" if student["passed"] else "Reprobado")
            )
            rows.append(
                [
                    student["student_nie"],
                    student["student_name"],
                    *[
                        values[item["id"]] if values[item["id"]] is not None else Decimal("0.00")
                        for item in periods
                    ],
                    student["final"],
                    state,
                ]
            )
        return headers, rows

    assignments = report.get("assignments", [])
    if report["kind"] == "notes_individual":
        student = report["students"][0] if report["students"] else None
        if not student:
            return [], []
        headers = ["Materia", "PF"]
        rows = [
            [assignment["subject_name"], student["finals"].get(str(assignment["id"]))]
            for assignment in assignments
        ]
        return headers, rows
    headers = ["NIE", "Estudiante", *[item["subject_name"] for item in assignments], "Estado"]
    rows = []
    for student in report["students"]:
        values = [student["finals"].get(str(item["id"])) for item in assignments]
        state = "Pendiente" if any(value is None for value in values) else "Con notas"
        rows.append([student["student_nie"], student["student_name"], *values, state])
    return headers, rows


def _modular_blocks(report):
    """Bloques modulares de un informe de sección: una tabla por materia modular."""
    blocks = []
    for mod in report.get("modular_assignments", []):
        modules = mod["modules"]
        rows = []
        for student in report["students"]:
            student_modules = student.get("modules", {}).get(str(mod["id"]), {})
            rows.append(
                [
                    student["student_nie"],
                    student["student_name"],
                    *[student_modules.get(str(m["id"])) for m in modules],
                ]
            )
        blocks.append(
            {
                "subject_name": mod["subject_name"],
                "modules": modules,
                "rows": rows,
            }
        )
    return blocks


def _attendance_rows(report):
    if report["kind"] == "attendance_individual":
        student = report.get("student")
        if not student:
            return [], []
        headers = ["Fecha", "Turno", "Estado", "Justificación"]
        rows = [
            [
                item["date"],
                item["shift_label"],
                item["status_label"],
                item["justification_status"] or "—",
            ]
            for item in student["details"]
        ]
        return headers, rows
    headers = [
        "NIE",
        "Estudiante",
        "Presente",
        "Ausente",
        "Permiso",
        "Escape",
        "Pendiente",
        "Asistencia %",
    ]
    rows = []
    for student in report["students"]:
        rows.append(
            [
                student["student_nie"],
                student["student_name"],
                student["counts"]["present"],
                student["counts"]["absent"],
                student["counts"]["permission"],
                student["counts"]["escape"],
                student["counts"]["pending"],
                student["attendance_percentage"],
            ]
        )
    return headers, rows


def export_markdown(report, config):
    return markdown_report(report, config).encode("utf-8")


def export_csv(report):
    headers, rows = (
        _notes_rows(report) if report["kind"].startswith("notes") else _attendance_rows(report)
    )
    stream = io.StringIO()
    writer = csv.writer(stream)
    writer.writerow(headers)
    writer.writerows([["" if value is None else value for value in row] for row in rows])
    return stream.getvalue().encode("utf-8")


def export_xlsx(report, config):
    config = normalize_template_config(config)
    workbook = Workbook()
    summary = workbook.active
    summary.title = "Resumen"
    types = block_types(config)
    row = 1
    logo = institution_logo_path()
    if logo and "logo" in types:
        image = XLImage(logo)
        image.width = 110
        image.height = 55
        summary.add_image(image, "A1")
        row = 4
    summary.cell(row=row, column=1, value=config["institution_name"])
    row += 1
    summary.cell(row=row, column=1, value=config["title"] or _title(report))
    row += 1
    if "header" in types:
        for line in _context_lines(report):
            summary.cell(row=row, column=1, value=line)
            row += 1
    for block in config["blocks"]:
        if block["type"] == "text" and block.get("content"):
            summary.cell(row=row, column=1, value=block["content"])
            row += 1
    if "summary" in types and not report["kind"].startswith("notes"):
        data = report["summary"]
        summary.cell(row=row, column=1, value="Total estudiantes")
        summary.cell(row=row, column=2, value=data["total_students"])
        row += 1
        summary.cell(row=row, column=1, value="Jornadas")
        summary.cell(row=row, column=2, value=data["total_sessions"])
        row += 1
        summary.cell(row=row, column=1, value="Asistencia %")
        summary.cell(
            row=row,
            column=2,
            value=(
                data["attendance_percentage"]
                if data["attendance_percentage"] is not None
                else "Sin datos suficientes"
            ),
        )
        row += 1
        summary.cell(row=row, column=1, value="Resultado preliminar")
        summary.cell(row=row, column=2, value="Sí" if data["preliminary"] else "No")
        row += 1
    if "signatures" in types:
        summary.cell(row=row + 1, column=1, value="____________________________")
        summary.cell(row=row + 2, column=1, value="Firma del docente")
        row += 3
    if "footer" in types:
        summary.cell(row=row, column=1, value=f"Generado por {config['institution_name']}.")
    summary.column_dimensions["A"].width = 40
    summary.column_dimensions["B"].width = 28

    data_sheet = workbook.create_sheet("Datos")
    headers, rows = (
        _notes_rows(report) if report["kind"].startswith("notes") else _attendance_rows(report)
    )
    data_sheet.append(headers)
    for data_row in rows:
        data_sheet.append(["" if value is None else value for value in data_row])
    for cell in data_sheet[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill("solid", fgColor=config["accent_color"].lstrip("#"))
    for data_row in data_sheet.iter_rows(min_row=2):
        for cell in data_row:
            cell.alignment = Alignment(vertical="top", wrap_text=True)
        if (
            data_row
            and data_row[0].value is not None
            and isinstance(data_row[0].value, str)
            and data_row[0].value.isdigit()
        ):
            data_row[0].number_format = "@"
    data_sheet.freeze_panes = "A2"
    data_sheet.auto_filter.ref = data_sheet.dimensions
    for column in data_sheet.columns:
        data_sheet.column_dimensions[get_column_letter(column[0].column)].width = 18
    blocks = _modular_blocks(report)
    if blocks:
        modular_sheet = workbook.create_sheet("Módulos")
        for block in blocks:
            modular_sheet.append([block["subject_name"]])
            modular_sheet.append(["NIE", "Estudiante", *[m["name"] for m in block["modules"]]])
            for row in block["rows"]:
                modular_sheet.append(["" if v is None else v for v in row])
            modular_sheet.append([])
    stream = io.BytesIO()
    workbook.save(stream)
    return stream.getvalue()


def _pdf_styles(accent):
    styles = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "ReportTitle",
            parent=styles["Title"],
            fontSize=18,
            leading=22,
            textColor=colors.HexColor(accent),
            alignment=TA_LEFT,
            spaceAfter=8,
        ),
        "heading": ParagraphStyle(
            "ReportHeading",
            parent=styles["Heading2"],
            fontSize=11,
            leading=14,
            textColor=colors.HexColor(accent),
            spaceBefore=8,
            spaceAfter=4,
        ),
        "body": ParagraphStyle("ReportBody", parent=styles["BodyText"], fontSize=9, leading=13),
        "small": ParagraphStyle("ReportSmall", parent=styles["BodyText"], fontSize=8, leading=10),
    }


def _pdf_table(headers, rows, styles, available_width, accent):
    cell_style = styles["small"]
    data = [
        [Paragraph(str(item) if item is not None else "—", cell_style) for item in row]
        for row in [headers, *rows]
    ]
    if not data:
        return None
    column_width = available_width / max(len(headers), 1)
    table = Table(data, colWidths=[column_width] * len(headers), repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(accent)),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#d6e0e6")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f6f9fa")]),
                ("LEFTPADDING", (0, 0), (-1, -1), 3),
                ("RIGHTPADDING", (0, 0), (-1, -1), 3),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ]
        )
    )
    return table


def _academic_accent_uses_dark_ink(accent):
    color = colors.HexColor(accent)
    channels = (color.red, color.green, color.blue)
    linear = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in channels]
    luminance = sum(v * weight for v, weight in zip(linear, (0.2126, 0.7152, 0.0722), strict=True))
    return (1.05 / (luminance + 0.05)) < 4.5


def _academic_note_rows(report):
    headers, rows = _notes_rows(report)
    if not rows:
        return headers, rows
    individual = report["kind"] == "notes_individual"
    if "periods" not in report:
        assignments = report.get("assignments", [])
        totals = Counter(item["subject_name"] for item in assignments)
        labels = [
            f"{item['subject_name']} ({item['id']})"
            if totals[item["subject_name"]] > 1
            else item["subject_name"]
            for item in assignments
        ]
        if individual:
            rows = [[label, *row[1:]] for label, row in zip(labels, rows, strict=True)]
        else:
            headers = [*headers[:2], *labels, headers[-1]]
    return headers, rows


def _academic_notes_tables(report, styles, width, accent, *, data=None):
    headers, rows = data if data is not None else _academic_note_rows(report)
    if not rows:
        yield Paragraph("No hay datos para esta selección.", styles["body"])
        return
    individual = report["kind"].endswith("individual")
    header_style = ParagraphStyle(
        "AcademicTableHeader",
        parent=styles["small"],
        fontName="Helvetica-Bold",
        textColor=colors.black if _academic_accent_uses_dark_ink(accent) else colors.white,
    )
    # Repeat student identification when a wide group matrix spans several tables.
    groups = (
        [list(range(len(headers)))]
        if individual or len(headers) <= 8
        else [
            [0, 1, *range(offset, min(offset + 5, len(headers) - 1)), len(headers) - 1]
            for offset in range(2, len(headers) - 1, 5)
        ]
    )
    for columns in groups:
        weights = (
            [3, *([1] * (len(columns) - 1))]
            if individual
            else [1.4, 3, *([1] * (len(columns) - 2))]
        )
        table = Table(
            [
                [Paragraph(escape(str(headers[i])), header_style) for i in columns],
                *[
                    [
                        Paragraph(
                            escape(
                                str(row[i])
                                if row[i] is not None
                                else ("—" if headers[i] == "Recuperación" else "Pendiente")
                            ),
                            styles["small"],
                        )
                        for i in columns
                    ]
                    for row in rows
                ],
            ],
            colWidths=[width * weight / sum(weights) for weight in weights],
            repeatRows=1,
        )
        table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(accent)),
                    (
                        "ROWBACKGROUNDS",
                        (0, 1),
                        (-1, -1),
                        [colors.white, colors.HexColor("#f1f5f7")],
                    ),
                    ("LINEBELOW", (0, 1), (-1, -1), 0.35, colors.HexColor("#d6e0e6")),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ]
            )
        )
        yield table
        yield Spacer(1, 4 * mm)


def _document_pdf_story(report, config, styles, width):
    from core.report_documents import resolve_document

    alignments = {"left": TA_LEFT, "center": TA_CENTER, "right": TA_RIGHT}
    for node in resolve_document(config["document"], report, config):
        kind = node["type"]
        if kind == "paragraph":
            parts = []
            for run in node["runs"]:
                text = escape(run["text"]).replace("\n", "<br/>")
                for mark, tag in (("bold", "b"), ("italic", "i"), ("underline", "u")):
                    if mark in run["marks"]:
                        text = f"<{tag}>{text}</{tag}>"
                parts.append(text)
            style = ParagraphStyle(
                "DocumentParagraph",
                parent=styles[node.get("style", "body")],
                alignment=alignments[node.get("align", "left")],
                spaceAfter=5,
            )
            yield Paragraph("".join(parts) or "&#160;", style)
        elif kind == "table":
            yield from _academic_notes_tables(
                report, styles, width, config["accent_color"], data=(node["headers"], node["rows"])
            )
        elif kind == "logo":
            if logo := institution_logo_path():
                yield Image(logo, width=35 * mm, height=18 * mm, kind="proportional")
        elif kind == "signature":
            yield Spacer(1, 12 * mm)
            yield Paragraph("____________________________<br/>Firma y sello", styles["body"])
        elif kind == "page_break":
            yield PageBreak()
        elif kind == "divider":
            yield HRFlowable(width="100%", thickness=0.6, color=colors.HexColor("#cbd6df"))
        elif kind == "space":
            yield Spacer(1, 6 * mm)


NAVY = colors.HexColor("#16263D")
AMBER = colors.HexColor("#B45309")
SERIF = "Times-Roman"
SERIF_BOLD = "Times-Bold"
SANS = "Helvetica"
SANS_BOLD = "Helvetica-Bold"


def _static_footer(canvas, doc, institution):
    """Pie con institución a la izquierda y paginación a la derecha."""
    width, _ = doc.pagesize
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#D7DEE7"))
    canvas.setLineWidth(0.6)
    canvas.line(16 * mm, 12 * mm, width - 16 * mm, 12 * mm)
    canvas.setFont(SANS, 7.5)
    canvas.setFillColor(colors.HexColor("#5B6B7C"))
    canvas.drawString(16 * mm, 8 * mm, f"Generado por {institution}")
    canvas.drawRightString(
        width - 16 * mm, 8 * mm, f"Página {doc.page} de {getattr(doc, 'total_pages', doc.page)}"
    )
    canvas.restoreState()


class _NumberedCanvas(canvas_module.Canvas):
    """Canvas que conoce el total de páginas para «Página N de M»."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved = []

    def showPage(self):
        self._saved.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        total = len(self._saved)
        for state in self._saved:
            self.__dict__.update(state)
            self._draw_total(total)
            super().showPage()
        super().save()

    def _draw_total(self, total):
        # El ancho lo aporta el documento; el canvas no expone pagesize.
        pagesize = getattr(self, "pagesize", None) or A4
        width = pagesize[0]
        self.saveState()
        self.setFont(SANS, 7.5)
        self.setFillColor(colors.HexColor("#5B6B7B"))
        self.drawRightString(width - 16 * mm, 8 * mm, f"Página {self._pageNumber} de {total}")
        self.restoreState()


def _authored_bars(values, passing, labels):
    """Barras horizontales por asignatura con eje 0-10 y marca compartida en la nota mínima."""
    row = 24
    top = 18
    height = top + row * len(values) + 6
    drawing = Drawing(470, height)
    left = 110
    width = 300
    # eje y etiquetas 0 · mínimo · 10
    for value in (0, passing, 10):
        x = left + width * (value / 10)
        drawing.add(
            String(
                x - 3,
                height - 10,
                f"{value:.0f}",
                fontName=SANS,
                fontSize=7,
                fillColor=NAVY if value == passing else colors.HexColor("#5B6B7C"),
            )
        )
    marker = left + width * (passing / 10)
    drawing.add(Line(marker, top - row + 6, marker, height - 14, strokeColor=NAVY, strokeWidth=0.8))
    for index, value in enumerate(values):
        y = height - top - row * (index + 1) + 8
        drawing.add(
            String(
                left - 8,
                y + 1,
                labels[index],
                fontName=SANS_BOLD,
                fontSize=8,
                fillColor=NAVY,
                textAnchor="end",
            )
        )
        drawing.add(
            Rect(left, y, width, 10, fillColor=colors.HexColor("#E7EDF3"), strokeColor=None)
        )
        if value is not None:
            drawing.add(
                Rect(
                    left,
                    y,
                    width * (min(value, 10) / 10),
                    10,
                    fillColor=colors.HexColor("#1E6BB8"),
                    strokeColor=None,
                )
            )
    return drawing


def _issued_date(report):
    """Fecha de emisión en hora local del centro (AAAA-MM-DD → DD/MM/AAAA)."""
    raw = report.get("generated_at")
    if not raw:
        return ""
    try:
        value = datetime.fromisoformat(raw)
    except ValueError:
        return raw[:10]
    if timezone.is_aware(value):
        value = timezone.localtime(value)
    return value.strftime("%d/%m/%Y")


def export_section_pdf(report, config, buffer):
    """Informe de calificaciones de una sección: réplica del formato institucional de referencia."""
    config = normalize_template_config(config)
    section = report["section"]
    assignments = report["assignments"]
    students = report["students"]
    passing = float(report.get("passing_grade") or 6)
    institution = config["institution_name"]
    issued = _issued_date(report)

    styles = {
        "kicker": ParagraphStyle(
            "k", fontName=SANS_BOLD, fontSize=7.5, leading=9, textColor=colors.HexColor("#2F6FB5")
        ),
        "institution": ParagraphStyle(
            "i", fontName=SANS_BOLD, fontSize=13, leading=15, textColor=NAVY
        ),
        "year_label": ParagraphStyle(
            "yl",
            fontName=SANS,
            fontSize=7,
            leading=8,
            textColor=colors.HexColor("#5B6B7C"),
            alignment=TA_RIGHT,
        ),
        "year": ParagraphStyle(
            "y", fontName=SANS_BOLD, fontSize=17, leading=19, textColor=NAVY, alignment=TA_RIGHT
        ),
        "title": ParagraphStyle(
            "t", fontName=SERIF_BOLD, fontSize=25, leading=28, textColor=NAVY, spaceBefore=6
        ),
        "sub": ParagraphStyle(
            "s", fontName=SANS, fontSize=8.5, leading=11, textColor=colors.HexColor("#334155")
        ),
        "cell": ParagraphStyle(
            "c", fontName=SANS, fontSize=8, leading=10, textColor=colors.HexColor("#1F2937")
        ),
        "cell_bold": ParagraphStyle(
            "cb", fontName=SANS_BOLD, fontSize=8, leading=10, textColor=NAVY
        ),
        "cell_low": ParagraphStyle(
            "cl", fontName=SANS_BOLD, fontSize=8, leading=10, textColor=AMBER
        ),
        "head": ParagraphStyle(
            "h", fontName=SANS_BOLD, fontSize=7.5, leading=9, textColor=colors.white
        ),
        "legend": ParagraphStyle(
            "lg", fontName=SANS, fontSize=7, leading=9, textColor=colors.HexColor("#5B6B7C")
        ),
        "h2": ParagraphStyle(
            "h2",
            fontName=SERIF_BOLD,
            fontSize=15,
            leading=18,
            textColor=NAVY,
            spaceBefore=10,
            spaceAfter=6,
        ),
        "note": ParagraphStyle(
            "n", fontName=SANS, fontSize=7.5, leading=10, textColor=colors.HexColor("#5B6B7C")
        ),
    }

    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=13 * mm,
        bottomMargin=18 * mm,
    )
    frames = []
    logo = institution_logo_path()
    header_cells = [
        [
            Image(logo, width=20 * mm, height=20 * mm) if logo else "",
            [
                Paragraph(institution, styles["institution"]),
                Paragraph("REGISTRO ACADÉMICO", styles["kicker"]),
            ],
            [
                Paragraph("AÑO LECTIVO", styles["year_label"]),
                Paragraph(report["section"].get("academic_year_name", ""), styles["year"]),
            ],
        ]
    ]
    header = Table(header_cells, colWidths=[24 * mm, 108 * mm, 42 * mm])
    header.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    frames += [header, Spacer(1, 3), _tricolor_rule(), Spacer(1, 10)]
    frames.append(Paragraph(report.get("title") or "Informe de calificaciones", styles["title"]))
    count = len(students)
    frames.append(Spacer(1, 2))
    sub = Table(
        [
            [
                Paragraph(
                    f"<b>Sección</b> {section['name']} &nbsp;|&nbsp; {count} estudiantes",
                    styles["sub"],
                ),
                Paragraph(
                    f"Emitido el {issued}",
                    ParagraphStyle("r", parent=styles["sub"], alignment=TA_RIGHT),
                ),
            ]
        ],
        colWidths=[110 * mm, 64 * mm],
    )
    sub.setStyle(
        TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0)])
    )
    frames.append(sub)
    frames.append(Spacer(1, 8))

    subject_counts = {}
    for assignment in assignments:
        subject_counts[assignment["subject_name"]] = (
            subject_counts.get(assignment["subject_name"], 0) + 1
        )
    labels = {
        assignment["id"]: (
            f"{assignment['subject_name']} ({assignment['id']})"
            if subject_counts[assignment["subject_name"]] > 1
            else assignment["subject_name"]
        )
        for assignment in assignments
    }
    header_row = (
        [Paragraph("NIE", styles["head"]), Paragraph("Estudiante", styles["head"])]
        + [Paragraph(labels[a["id"]], styles["head"]) for a in assignments]
        + [Paragraph("Estado", styles["head"])]
    )
    rows = [header_row]
    for student in students:
        row = [
            Paragraph(str(student["student_nie"]), styles["cell"]),
            Paragraph(student["student_name"], styles["cell_bold"]),
        ]
        pending_ids = set(student.get("pending_assignments") or [])
        for assignment in assignments:
            value = student["finals"].get(str(assignment["id"]))
            star = " *" if str(assignment["id"]) in pending_ids else ""
            if value is None:
                row.append(Paragraph("—", styles["cell"]))
            elif float(value) < passing:
                row.append(Paragraph(f"• {float(value):.2f}{star}", styles["cell_low"]))
            else:
                row.append(Paragraph(f"{float(value):.2f}{star}", styles["cell"]))
        row.append(
            Paragraph("Pendiente" if student.get("pending") else "Con notas", styles["cell"])
        )
        rows.append(row)
    widths = (
        [19 * mm, 45 * mm]
        + [max(18 * mm, 78 * mm / max(len(assignments), 1))] * len(assignments)
        + [22 * mm]
    )
    table = Table(rows, colWidths=widths, repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F2F6FA")]),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("LINEBELOW", (0, 0), (-1, 0), 0.6, NAVY),
            ]
        )
    )
    frames.append(table)
    frames.append(Spacer(1, 5))
    legend = Table(
        [
            [
                Paragraph(
                    '<font color="#B45309">●</font> Por debajo del mínimo &nbsp;·&nbsp; '
                    "* Con períodos pendientes",
                    styles["legend"],
                ),
                Paragraph(
                    f"Nota mínima de aprobación: {passing:.2f}",
                    ParagraphStyle("lr", parent=styles["legend"], alignment=TA_RIGHT),
                ),
            ]
        ],
        colWidths=[124 * mm, 50 * mm],
    )
    legend.setStyle(
        TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0)])
    )
    frames.append(legend)

    modular_assignments = report.get("modular_assignments", [])
    if modular_assignments:
        frames.append(Paragraph("Módulos", styles["h2"]))
        for mod in modular_assignments:
            modules = mod["modules"]
            mod_rows = [
                [Paragraph("NIE", styles["head"]), Paragraph("Estudiante", styles["head"])]
                + [Paragraph(m["name"], styles["head"]) for m in modules]
            ]
            for student in students:
                student_modules = student.get("modules", {}).get(str(mod["id"]), {})
                row = [
                    Paragraph(str(student["student_nie"]), styles["cell"]),
                    Paragraph(student["student_name"], styles["cell_bold"]),
                ]
                for m in modules:
                    value = student_modules.get(str(m["id"]))
                    if value is None:
                        row.append(Paragraph("—", styles["cell"]))
                    elif float(value) < passing:
                        row.append(Paragraph(f"• {float(value):.2f}", styles["cell_low"]))
                    else:
                        row.append(Paragraph(f"{float(value):.2f}", styles["cell"]))
                mod_rows.append(row)
            mod_widths = [19 * mm, 45 * mm] + [max(18 * mm, 78 * mm / max(len(modules), 1))] * len(
                modules
            )
            mod_table = Table(mod_rows, colWidths=mod_widths, repeatRows=1)
            mod_table.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                        (
                            "ROWBACKGROUNDS",
                            (0, 1),
                            (-1, -1),
                            [colors.white, colors.HexColor("#F2F6FA")],
                        ),
                        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                        ("TOPPADDING", (0, 0), (-1, -1), 5),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                        ("LEFTPADDING", (0, 0), (-1, -1), 4),
                        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                    ]
                )
            )
            frames.append(Paragraph(f"<b>{mod['subject_name']}</b>", styles["cell_bold"]))
            frames.append(mod_table)
            frames.append(Spacer(1, 6))

    frames.append(Paragraph("Promedios por asignatura (PF)", styles["h2"]))
    averages, zero_notes = [], []
    for assignment in assignments:
        values = [student["finals"].get(str(assignment["id"])) for student in students]
        numeric = [float(v) for v in values if v is not None]
        average = sum(numeric) / len(numeric) if numeric else None
        averages.append((assignment["id"], assignment["subject_name"], average, passing))
        if any(float(v) == 0 for v in numeric):
            zero_notes.append(assignment["subject_name"])
    frames.append(
        _authored_bars([item[2] for item in averages], passing, [item[1] for item in averages])
    )
    rows = []
    for assignment_id, name, average, _ in averages:
        approved = 0
        for student in students:
            value = student["finals"].get(str(assignment_id))
            if value is not None and float(value) >= passing:
                approved += 1
        if average is None:
            average_text = "Sin datos"
            approved_text = "—"
        else:
            average_text = f"{average:.2f}"
            approved_text = f"{approved} de {count}"
        rows.append(
            [
                Paragraph(name, styles["cell_bold"]),
                Paragraph(average_text, styles["cell_bold"]),
                Paragraph(approved_text, styles["cell"]),
            ]
        )
    summary = Table(
        [
            [
                Paragraph("Asignatura", styles["head"]),
                Paragraph("Promedio", styles["head"]),
                Paragraph(f"Con {passing:.2f} o más", styles["head"]),
            ]
        ]
        + rows,
        colWidths=[70 * mm, 30 * mm, 40 * mm],
    )
    summary.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    frames.append(summary)
    frames.append(Spacer(1, 8))
    for name in zero_notes:
        frames.append(
            Paragraph(f"El promedio de {name} incluye una calificación de 0.00.", styles["note"])
        )
    frames.append(
        Paragraph(
            "Cada valor por asignatura es su promedio final (PF); cada período pendiente "
            "aporta 0.00.",
            styles["note"],
        )
    )
    frames.append(Spacer(1, 36))
    signature = Table(
        [
            [""],
            [
                Paragraph(
                    "<b>Firma y sello</b>",
                    ParagraphStyle(
                        "f", fontName=SANS_BOLD, fontSize=8, alignment=TA_CENTER, textColor=NAVY
                    ),
                )
            ],
        ],
        colWidths=[62 * mm],
        rowHeights=[10 * mm, 6 * mm],
    )
    signature.setStyle(
        TableStyle(
            [
                ("LINEABOVE", (0, 1), (0, 1), 0.8, NAVY),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("TOPPADDING", (0, 1), (0, 1), 3),
            ]
        )
    )
    signature.hAlign = "CENTER"
    frames.append(signature)

    def page_footer(canv, doc):
        width = doc.pagesize[0]
        canv.saveState()
        canv.setStrokeColor(colors.HexColor("#D7DEE7"))
        canv.setLineWidth(0.6)
        canv.line(16 * mm, 12 * mm, width - 16 * mm, 12 * mm)
        canv.setFont(SANS, 7.5)
        canv.setFillColor(colors.HexColor("#5B6B7C"))
        canv.drawString(16 * mm, 8 * mm, f"Generado por {institution}")
        canv.restoreState()

    document.build(
        frames, canvasmaker=_NumberedCanvas, onFirstPage=page_footer, onLaterPages=page_footer
    )
    return buffer


def _tricolor_rule():
    """Línea divisoria con acento azul, blanco y ámbar como en la referencia."""
    from reportlab.platypus import Flowable

    class _Rule(Flowable):
        def wrap(self, aw, ah):
            self.width = aw
            return aw, 4

        def draw(self):
            self.canv.setStrokeColor(colors.HexColor("#1E6BB8"))
            self.canv.setLineWidth(1.6)
            self.canv.line(0, 2, self.width * 0.62, 2)
            self.canv.setStrokeColor(colors.HexColor("#FFFFFF"))
            self.canv.line(self.width * 0.62, 2, self.width * 0.68, 2)
            self.canv.setStrokeColor(colors.HexColor("#E8A33D"))
            self.canv.setLineWidth(1.6)
            self.canv.line(self.width * 0.68, 2, self.width, 2)

    return _Rule()


def _student_subtitle(student):
    return (
        f"<b>{student.get('student_name', '')}</b> &nbsp;|&nbsp; "
        f"NIE {student.get('student_nie', '')}"
    )


def export_student_pdf(report, config, buffer):
    """Boleta consolidada del estudiante: asignaturas en filas y períodos en columnas."""
    config = normalize_template_config(config)
    institution = config["institution_name"]
    section = report.get("section") or {}
    year = section.get("academic_year_name", "")
    student = report.get("student") or {}
    cycle = report.get("cycle") or {}
    rows_data = report.get("subject_rows") or []
    passing = float(report.get("passing_grade") or 6)
    period_names = []
    for row in rows_data:
        for item in row.get("periods", []):
            if item["name"] and item["name"] not in period_names:
                period_names.append(item["name"])

    styles = {
        "kicker": ParagraphStyle(
            "k", fontName=SANS_BOLD, fontSize=7.5, leading=9, textColor=colors.HexColor("#2F6FB5")
        ),
        "institution": ParagraphStyle(
            "i", fontName=SANS_BOLD, fontSize=13, leading=15, textColor=NAVY
        ),
        "year_label": ParagraphStyle(
            "yl",
            fontName=SANS,
            fontSize=7,
            leading=8,
            textColor=colors.HexColor("#5B6B7C"),
            alignment=TA_RIGHT,
        ),
        "year": ParagraphStyle(
            "y", fontName=SANS_BOLD, fontSize=17, leading=19, textColor=NAVY, alignment=TA_RIGHT
        ),
        "label": ParagraphStyle(
            "lb", fontName=SANS_BOLD, fontSize=6.5, leading=8, textColor=colors.HexColor("#7B8794")
        ),
        "student_name": ParagraphStyle(
            "sn", fontName=SANS_BOLD, fontSize=13, leading=15, textColor=colors.HexColor("#1F2937")
        ),
        "student_nie": ParagraphStyle(
            "nie",
            fontName=SANS_BOLD,
            fontSize=15,
            leading=18,
            textColor=colors.HexColor("#3730A3"),
            alignment=TA_RIGHT,
        ),
        "head_right": ParagraphStyle(
            "hr",
            fontName=SANS_BOLD,
            fontSize=6.5,
            leading=8,
            textColor=colors.HexColor("#7B8794"),
            alignment=TA_RIGHT,
        ),
        "head": ParagraphStyle(
            "h",
            fontName=SANS_BOLD,
            fontSize=7.5,
            leading=9,
            textColor=colors.white,
            alignment=TA_CENTER,
        ),
        "head_left": ParagraphStyle(
            "hl", fontName=SANS_BOLD, fontSize=7.5, leading=9, textColor=colors.white
        ),
        "subject": ParagraphStyle(
            "sj", fontName=SANS_BOLD, fontSize=10, leading=12, textColor=colors.HexColor("#1F2937")
        ),
        "subject_sub": ParagraphStyle(
            "ss", fontName=SANS, fontSize=7, leading=9, textColor=colors.HexColor("#7B8794")
        ),
        "num": ParagraphStyle(
            "num",
            fontName=SANS,
            fontSize=10,
            leading=12,
            textColor=colors.HexColor("#1F2937"),
            alignment=TA_CENTER,
        ),
        "final_ok": ParagraphStyle(
            "fo",
            fontName=SANS_BOLD,
            fontSize=10,
            leading=12,
            textColor=colors.HexColor("#1F8A4C"),
            alignment=TA_CENTER,
        ),
        "final_low": ParagraphStyle(
            "fl", fontName=SANS_BOLD, fontSize=10, leading=12, textColor=AMBER, alignment=TA_CENTER
        ),
        "final_none": ParagraphStyle(
            "fn",
            fontName=SANS,
            fontSize=10,
            leading=12,
            textColor=colors.HexColor("#9AA5B1"),
            alignment=TA_CENTER,
        ),
        "cycle_label": ParagraphStyle(
            "cl", fontName=SANS_BOLD, fontSize=6.5, leading=8, textColor=colors.HexColor("#7B8794")
        ),
        "cycle_value": ParagraphStyle(
            "cv", fontName=SANS_BOLD, fontSize=16, leading=19, textColor=colors.HexColor("#1F8A4C")
        ),
        "cycle_low": ParagraphStyle(
            "cw", fontName=SANS_BOLD, fontSize=16, leading=19, textColor=AMBER
        ),
        "cycle_pending": ParagraphStyle(
            "cp", fontName=SANS_BOLD, fontSize=16, leading=19, textColor=colors.HexColor("#5B6B7C")
        ),
        "cycle_right": ParagraphStyle(
            "cr",
            fontName=SANS_BOLD,
            fontSize=14,
            leading=17,
            textColor=colors.HexColor("#1F2937"),
            alignment=TA_RIGHT,
        ),
        "note": ParagraphStyle(
            "n", fontName=SANS, fontSize=7.5, leading=10, textColor=colors.HexColor("#5B6B7C")
        ),
    }
    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=13 * mm,
        bottomMargin=18 * mm,
    )
    story = []
    logo = institution_logo_path()
    header = Table(
        [
            [
                Image(logo, width=20 * mm, height=20 * mm) if logo else "",
                [
                    Paragraph(institution, styles["institution"]),
                    Paragraph("REGISTRO ACADÉMICO", styles["kicker"]),
                ],
                [Paragraph("AÑO LECTIVO", styles["year_label"]), Paragraph(year, styles["year"])],
            ]
        ],
        colWidths=[24 * mm, 108 * mm, 42 * mm],
    )
    header.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    story += [header, Spacer(1, 3), _tricolor_rule(), Spacer(1, 8)]

    card = Table(
        [
            [
                [
                    Paragraph("NOMBRE COMPLETO DEL ESTUDIANTE", styles["label"]),
                    Paragraph(student.get("student_name", "") or "—", styles["student_name"]),
                ],
                [
                    Paragraph("NÚMERO DE IDENTIFICACIÓN (NIE)", styles["head_right"]),
                    Paragraph(student.get("student_nie", "") or "—", styles["student_nie"]),
                ],
            ]
        ],
        colWidths=[112 * mm, 66 * mm],
    )
    card.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F7F9FC")),
                ("BOX", (0, 0), (-1, -1), 0.6, colors.HexColor("#D7DEE7")),
                ("ROUNDEDCORNERS", [4]),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story += [card, Spacer(1, 10)]

    count = len(period_names)
    header_cells = [Paragraph("ASIGNATURA", styles["head_left"])]
    header_cells += [Paragraph(name, styles["head"]) for name in period_names]
    header_cells += [Paragraph("FINAL", styles["head"])]
    table_rows = [header_cells]
    for row in rows_data:
        cells = [
            [
                Paragraph(row["subject_name"], styles["subject"]),
                Paragraph(f"Grupo: {row.get('group', '')}", styles["subject_sub"])
                if row.get("group")
                else "",
            ]
        ]
        by_name = {item["name"]: item.get("total") for item in row.get("periods", [])}
        for name in period_names:
            value = by_name.get(name)
            cells.append(
                Paragraph(
                    f"{float(value):.1f}" if value is not None else "0.0",
                    styles["num"] if value is not None else styles["final_none"],
                )
            )
        final = row.get("final")
        if final is None:
            cells.append(Paragraph("—", styles["final_none"]))
        else:
            style = styles["final_ok"] if float(final) >= passing else styles["final_low"]
            cells.append(Paragraph(f"{float(final):.2f}", style))
        table_rows.append(cells)
    subject_width = 52 * mm
    period_width = (178 * mm - subject_width - 24 * mm) / max(count, 1)
    widths = [subject_width] + [period_width] * count + [24 * mm]
    subjects_table = Table(table_rows, colWidths=widths, repeatRows=1)
    table_style = [
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("LINEBELOW", (0, 0), (-1, 0), 0.6, colors.HexColor("#D7DEE7")),
        ("LINEBELOW", (0, 1), (-1, -1), 0.4, colors.HexColor("#E7EDF3")),
    ]
    for index in range(1, len(table_rows)):
        table_style.append(
            ("BACKGROUND", (count + 1, index), (count + 1, index), colors.HexColor("#E9F7EF"))
        )
    subjects_table.setStyle(TableStyle(table_style))
    story += [subjects_table, Spacer(1, 12)]

    result = cycle.get("result", "PENDIENTE")
    result_style = (
        styles["cycle_value"]
        if result == "APROBADO"
        else styles["cycle_low"]
        if result == "REPROBADO"
        else styles["cycle_pending"]
    )
    approved = cycle.get("approved", 0)
    total = cycle.get("total", len(rows_data))
    summary = Table(
        [
            [
                [
                    Paragraph("RESULTADO DE CICLO", styles["cycle_label"]),
                    Paragraph(result, result_style),
                ],
                [
                    Paragraph("MATERIAS APROBADAS", styles["head_right"]),
                    Paragraph(f"{approved} / {total}", styles["cycle_right"]),
                ],
            ]
        ],
        colWidths=[112 * mm, 66 * mm],
    )
    summary.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.white),
                ("BOX", (0, 0), (-1, -1), 0.8, colors.HexColor("#1F2937")),
                ("ROUNDEDCORNERS", [4]),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story += [summary, Spacer(1, 10)]
    story.append(
        Paragraph(
            f"Nota mínima de aprobación: {passing:.2f} · Cada período pendiente aporta 0.00 al "
            "promedio final (PF).",
            styles["note"],
        )
    )

    def page_footer(canv, doc):
        width = doc.pagesize[0]
        canv.saveState()
        canv.setStrokeColor(colors.HexColor("#D7DEE7"))
        canv.setLineWidth(0.6)
        canv.line(16 * mm, 12 * mm, width - 16 * mm, 12 * mm)
        canv.setFont(SANS, 7.5)
        canv.setFillColor(colors.HexColor("#5B6B7C"))
        canv.drawString(16 * mm, 8 * mm, f"Generado por {institution}")
        canv.restoreState()

    document.build(
        story, canvasmaker=_NumberedCanvas, onFirstPage=page_footer, onLaterPages=page_footer
    )
    return buffer


def export_assignment_pdf(report, config, buffer):
    """Informe por asignatura: matriz de estudiantes x periodos con PF y resumen del grupo."""
    config = normalize_template_config(config)
    institution = config["institution_name"]
    assignment = report.get("assignment") or {}
    section = report.get("section") or {}
    periods = report.get("periods") or []
    students = report.get("students") or []
    is_modular = bool(assignment.get("is_modular"))
    passing = float(report.get("passing_grade") or 6)
    issued = _issued_date(report)

    styles = {
        "kicker": ParagraphStyle(
            "k", fontName=SANS_BOLD, fontSize=7.5, leading=9, textColor=colors.HexColor("#2F6FB5")
        ),
        "institution": ParagraphStyle(
            "i", fontName=SANS_BOLD, fontSize=13, leading=15, textColor=NAVY
        ),
        "year_label": ParagraphStyle(
            "yl",
            fontName=SANS,
            fontSize=7,
            leading=8,
            textColor=colors.HexColor("#5B6B7C"),
            alignment=TA_RIGHT,
        ),
        "year": ParagraphStyle(
            "y", fontName=SANS_BOLD, fontSize=17, leading=19, textColor=NAVY, alignment=TA_RIGHT
        ),
        "title": ParagraphStyle(
            "t", fontName=SERIF_BOLD, fontSize=24, leading=27, textColor=NAVY, spaceBefore=4
        ),
        "sub": ParagraphStyle(
            "s", fontName=SANS, fontSize=8.5, leading=11, textColor=colors.HexColor("#334155")
        ),
        "head": ParagraphStyle(
            "h",
            fontName=SANS_BOLD,
            fontSize=7.5,
            leading=9,
            textColor=colors.white,
            alignment=TA_CENTER,
        ),
        "head_left": ParagraphStyle(
            "hl", fontName=SANS_BOLD, fontSize=7.5, leading=9, textColor=colors.white
        ),
        "cell": ParagraphStyle(
            "c", fontName=SANS, fontSize=8, leading=10, textColor=colors.HexColor("#1F2937")
        ),
        "cell_center": ParagraphStyle(
            "cc",
            fontName=SANS,
            fontSize=8,
            leading=10,
            textColor=colors.HexColor("#1F2937"),
            alignment=TA_CENTER,
        ),
        "cell_bold": ParagraphStyle(
            "cb", fontName=SANS_BOLD, fontSize=8, leading=10, textColor=NAVY
        ),
        "cell_low": ParagraphStyle(
            "cl", fontName=SANS_BOLD, fontSize=8, leading=10, textColor=AMBER, alignment=TA_CENTER
        ),
        "cell_pending": ParagraphStyle(
            "cp",
            fontName=SANS,
            fontSize=8,
            leading=10,
            textColor=colors.HexColor("#9AA5B1"),
            alignment=TA_CENTER,
        ),
        "legend": ParagraphStyle(
            "lg", fontName=SANS, fontSize=7, leading=9, textColor=colors.HexColor("#5B6B7C")
        ),
        "note": ParagraphStyle(
            "n", fontName=SANS, fontSize=7.5, leading=10, textColor=colors.HexColor("#5B6B7C")
        ),
        "stat_label": ParagraphStyle(
            "sl",
            fontName=SANS_BOLD,
            fontSize=6.5,
            leading=8,
            textColor=colors.HexColor("#7B8794"),
            alignment=TA_CENTER,
        ),
        "stat_value": ParagraphStyle(
            "sv", fontName=SANS_BOLD, fontSize=14, leading=17, textColor=NAVY, alignment=TA_CENTER
        ),
    }
    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=13 * mm,
        bottomMargin=18 * mm,
    )
    story = []
    logo = institution_logo_path()
    header = Table(
        [
            [
                Image(logo, width=20 * mm, height=20 * mm) if logo else "",
                [
                    Paragraph(institution, styles["institution"]),
                    Paragraph("REGISTRO ACADÉMICO", styles["kicker"]),
                ],
                [
                    Paragraph("AÑO LECTIVO", styles["year_label"]),
                    Paragraph(
                        assignment.get("academic_year_name", section.get("academic_year_name", "")),
                        styles["year"],
                    ),
                ],
            ]
        ],
        colWidths=[24 * mm, 108 * mm, 42 * mm],
    )
    header.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    story += [header, Spacer(1, 3), _tricolor_rule(), Spacer(1, 10)]
    story.append(Paragraph("Informe de calificaciones", styles["title"]))
    story.append(Spacer(1, 2))
    section_name = section.get("name") or assignment.get("section_name", "")
    subtitle = (
        f"<b>{assignment.get('subject_name', '')}</b> &nbsp;|&nbsp; Sección {section_name} "
        f"&nbsp;|&nbsp; {len(students)} estudiantes"
    )
    sub = Table(
        [
            [
                Paragraph(subtitle, styles["sub"]),
                Paragraph(
                    f"Emitido el {issued}",
                    ParagraphStyle("r", parent=styles["sub"], alignment=TA_RIGHT),
                ),
            ]
        ],
        colWidths=[116 * mm, 62 * mm],
    )
    sub.setStyle(
        TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0)])
    )
    story += [sub, Spacer(1, 8)]

    headers = [Paragraph("NIE", styles["head_left"]), Paragraph("Estudiante", styles["head_left"])]
    headers += [Paragraph(item["name"], styles["head"]) for item in periods]
    if not is_modular:
        headers += [Paragraph("PF", styles["head"]), Paragraph("Estado", styles["head"])]
    rows = [headers]
    for student in students:
        totals = {item["period_id"]: item for item in student.get("periods", [])}
        row = [
            Paragraph(str(student["student_nie"]), styles["cell"]),
            Paragraph(student["student_name"], styles["cell_bold"]),
        ]
        for period in periods:
            entry = totals.get(period["id"], {})
            value = entry.get("total")
            if entry.get("pending") or value is None:
                row.append(Paragraph("0.00 *", styles["cell_pending"]))
            elif float(value) < passing:
                row.append(Paragraph(f"• {float(value):.2f}", styles["cell_low"]))
            else:
                row.append(Paragraph(f"{float(value):.2f}", styles["cell_center"]))
        if not is_modular:
            final = student.get("final")
            if final is None:
                row.append(Paragraph("—", styles["cell_pending"]))
            else:
                star = (
                    " *" if any(item.get("pending") for item in student.get("periods", [])) else ""
                )
                if float(final) < passing:
                    row.append(Paragraph(f"• {float(final):.2f}{star}", styles["cell_low"]))
                else:
                    row.append(Paragraph(f"{float(final):.2f}{star}", styles["cell_bold"]))
            if student.get("passed") is None:
                state = "Pendiente"
            elif student["passed"]:
                state = "Aprobado"
            else:
                state = "Reprobado"
            row.append(Paragraph(state, styles["cell"]))
        rows.append(row)
    n_periods = max(len(periods), 1)
    extra = 0 if is_modular else 40
    period_width = (178 * mm - 19 * mm - 45 * mm - extra * mm) / n_periods
    widths = (
        [19 * mm, 45 * mm]
        + [period_width] * n_periods
        + ([18 * mm, 22 * mm] if not is_modular else [])
    )
    table = Table(rows, colWidths=widths, repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F2F6FA")]),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("LINEBELOW", (0, 0), (-1, 0), 0.6, NAVY),
            ]
        )
    )
    story += [table, Spacer(1, 5)]
    legend = Table(
        [
            [
                Paragraph(
                    '<font color="#B45309">●</font> Por debajo del mínimo &nbsp;·&nbsp; '
                    "* Período pendiente",
                    styles["legend"],
                ),
                Paragraph(
                    f"Nota mínima de aprobación: {passing:.2f}",
                    ParagraphStyle("lr", parent=styles["legend"], alignment=TA_RIGHT),
                ),
            ]
        ],
        colWidths=[118 * mm, 60 * mm],
    )
    legend.setStyle(
        TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0)])
    )
    story += [legend, Spacer(1, 10)]

    if not is_modular:
        finals = [
            float(student["final"]) for student in students if student.get("final") is not None
        ]
        approved = sum(1 for student in students if student.get("passed") is True)
        failed = sum(1 for student in students if student.get("passed") is False)
        pending_students = sum(1 for student in students if student.get("passed") is None)
        stats = [
            (
                "Promedio del grupo (PF)",
                f"{sum(finals) / len(finals):.2f}" if finals else "Sin datos",
            ),
            ("Aprobados", f"{approved} de {len(students)}"),
            ("Reprobados", str(failed)),
            ("Pendientes", str(pending_students)),
        ]
        stat_cells = [
            [Paragraph(label, styles["stat_label"]) for label, _ in stats],
            [Paragraph(value, styles["stat_value"]) for _, value in stats],
        ]
        stat_table = Table(stat_cells, colWidths=[44.5 * mm] * 4)
        stat_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F7F9FC")),
                    ("BOX", (0, 0), (-1, -1), 0.6, colors.HexColor("#D7DEE7")),
                    ("INNERGRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#E7EDF3")),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("TOPPADDING", (0, 0), (-1, -1), 6),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ]
            )
        )
        story += [stat_table, Spacer(1, 8)]
        story.append(
            Paragraph(
                "Cada período pendiente aporta 0.00 al promedio final (PF). "
                "La recuperación se topa a la nota mínima y se aplica al total del período.",
                styles["note"],
            )
        )
    else:
        story.append(
            Paragraph(
                "Materia modular: cada módulo registra su propia nota final; "
                "no hay promedio final (PF).",
                styles["note"],
            )
        )
    story.append(Spacer(1, 30))
    signature = Table(
        [
            [""],
            [
                Paragraph(
                    "<b>Firma y sello</b>",
                    ParagraphStyle(
                        "f", fontName=SANS_BOLD, fontSize=8, alignment=TA_CENTER, textColor=NAVY
                    ),
                )
            ],
        ],
        colWidths=[62 * mm],
        rowHeights=[10 * mm, 6 * mm],
    )
    signature.setStyle(
        TableStyle(
            [
                ("LINEABOVE", (0, 1), (0, 1), 0.8, NAVY),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("TOPPADDING", (0, 1), (0, 1), 3),
            ]
        )
    )
    signature.hAlign = "CENTER"
    story.append(signature)

    def page_footer(canv, doc):
        width = doc.pagesize[0]
        canv.saveState()
        canv.setStrokeColor(colors.HexColor("#D7DEE7"))
        canv.setLineWidth(0.6)
        canv.line(16 * mm, 12 * mm, width - 16 * mm, 12 * mm)
        canv.setFont(SANS, 7.5)
        canv.setFillColor(colors.HexColor("#5B6B7C"))
        canv.drawString(16 * mm, 8 * mm, f"Generado por {institution}")
        canv.restoreState()

    document.build(
        story, canvasmaker=_NumberedCanvas, onFirstPage=page_footer, onLaterPages=page_footer
    )
    return buffer


def export_institutional_pdf(report, config, buffer):
    """Boletas y asistencias con la misma línea visual del informe de sección."""
    config = normalize_template_config(config)
    institution = config["institution_name"]
    section = report.get("section") or {}
    year = section.get("academic_year_name", "")
    notes = report["kind"].startswith("notes")
    if report["kind"] == "notes_individual" and report.get("periods"):
        # El docente define los períodos: van como columnas y el PF cierra la fila.
        entries = (report.get("students") or [{}])[0].get("periods", [])
        totals = {item["period_id"]: item["total"] for item in entries}
        student = (report.get("students") or [{}])[0]
        headers = ["Estudiante", *[period["name"] for period in report["periods"]], "PF", "Estado"]
        state = (
            "Pendiente"
            if student.get("passed") is None
            else ("Aprobado" if student.get("passed") else "Reprobado")
        )
        rows = [
            [
                student.get("student_name", ""),
                *[
                    totals.get(period["id"])
                    if totals.get(period["id"]) is not None
                    else Decimal("0.00")
                    for period in report["periods"]
                ],
                student.get("final"),
                state,
            ]
        ]
    else:
        headers, rows = _notes_rows(report) if notes else _attendance_rows(report)
    title = config["title"] or (
        "Boleta individual de calificaciones"
        if report["kind"] == "notes_individual"
        else "Control de asistencia"
        if report["kind"] == "attendance_section"
        else "Constancia de asistencia"
    )
    if notes and report["kind"] == "notes_individual":
        student = (report.get("students") or [{}])[0]
        subtitle = _student_subtitle(student)
    elif report["kind"] == "attendance_individual":
        student = report.get("student") or {}
        subtitle = _student_subtitle(student)
    else:
        count = len(report.get("students") or [])
        subtitle = f"<b>Sección</b> {section.get('name', '')} &nbsp;|&nbsp; {count} estudiantes"
    issued = _issued_date(report)
    passing = float(report.get("passing_grade") or 6)

    styles = {
        "kicker": ParagraphStyle(
            "k", fontName=SANS_BOLD, fontSize=7.5, leading=9, textColor=colors.HexColor("#2F6FB5")
        ),
        "institution": ParagraphStyle(
            "i", fontName=SANS_BOLD, fontSize=13, leading=15, textColor=NAVY
        ),
        "year_label": ParagraphStyle(
            "yl",
            fontName=SANS,
            fontSize=7,
            leading=8,
            textColor=colors.HexColor("#5B6B7C"),
            alignment=TA_RIGHT,
        ),
        "year": ParagraphStyle(
            "y", fontName=SANS_BOLD, fontSize=17, leading=19, textColor=NAVY, alignment=TA_RIGHT
        ),
        "title": ParagraphStyle(
            "t", fontName=SERIF_BOLD, fontSize=24, leading=27, textColor=NAVY, spaceBefore=4
        ),
        "sub": ParagraphStyle(
            "s", fontName=SANS, fontSize=8.5, leading=11, textColor=colors.HexColor("#334155")
        ),
        "cell": ParagraphStyle(
            "c", fontName=SANS, fontSize=8, leading=10, textColor=colors.HexColor("#1F2937")
        ),
        "cell_bold": ParagraphStyle(
            "cb", fontName=SANS_BOLD, fontSize=8, leading=10, textColor=NAVY
        ),
        "cell_low": ParagraphStyle(
            "cl", fontName=SANS_BOLD, fontSize=8, leading=10, textColor=AMBER
        ),
        "head": ParagraphStyle(
            "h", fontName=SANS_BOLD, fontSize=7.5, leading=9, textColor=colors.white
        ),
        "note": ParagraphStyle(
            "n", fontName=SANS, fontSize=7.5, leading=10, textColor=colors.HexColor("#5B6B7C")
        ),
    }
    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=13 * mm,
        bottomMargin=18 * mm,
    )
    story = []
    logo = institution_logo_path()
    header = Table(
        [
            [
                Image(logo, width=20 * mm, height=20 * mm) if logo else "",
                [
                    Paragraph(institution, styles["institution"]),
                    Paragraph("REGISTRO ACADÉMICO", styles["kicker"]),
                ],
                [Paragraph("AÑO LECTIVO", styles["year_label"]), Paragraph(year, styles["year"])],
            ]
        ],
        colWidths=[24 * mm, 108 * mm, 42 * mm],
    )
    header.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    story += [header, Spacer(1, 3), _tricolor_rule(), Spacer(1, 10)]
    story.append(Paragraph(title, styles["title"]))
    story.append(Spacer(1, 2))
    sub = Table(
        [
            [
                Paragraph(subtitle, styles["sub"]),
                Paragraph(
                    f"Emitido el {issued}",
                    ParagraphStyle("r", parent=styles["sub"], alignment=TA_RIGHT),
                ),
            ]
        ],
        colWidths=[110 * mm, 64 * mm],
    )
    sub.setStyle(
        TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0)])
    )
    story += [sub, Spacer(1, 8)]

    if headers:
        data = [[Paragraph(str(h), styles["head"]) for h in headers]]
        for row in rows:
            cells = []
            for index, value in enumerate(row):
                text = (
                    "—"
                    if value is None or value == ""
                    else (
                        f"{float(value):.2f}"
                        if isinstance(value, (int, float, Decimal)) and index > 1
                        else str(value)
                    )
                )
                style = styles["cell_bold"] if index <= 1 else styles["cell"]
                if (
                    notes
                    and index > 1
                    and isinstance(value, (int, float, Decimal))
                    and float(value) < passing
                    and float(value) > 0
                ):
                    cells.append(Paragraph(f"• {float(value):.2f}", styles["cell_low"]))
                else:
                    cells.append(Paragraph(text, style))
            data.append(cells)
        width = 178 * mm / max(len(headers), 1)
        table = Table(data, colWidths=[width] * len(headers), repeatRows=1)
        table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                    (
                        "ROWBACKGROUNDS",
                        (0, 1),
                        (-1, -1),
                        [colors.white, colors.HexColor("#F2F6FA")],
                    ),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                    ("LEFTPADDING", (0, 0), (-1, -1), 4),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ]
            )
        )
        story += [table, Spacer(1, 6)]
    if notes:
        story.append(
            Paragraph(
                '<font color="#B45309">●</font> Por debajo del mínimo &nbsp;&nbsp;·&nbsp;&nbsp; '
                f"Nota mínima de aprobación: {passing:.2f} &nbsp;&nbsp;·&nbsp;&nbsp; "
                "Cada período pendiente aporta 0.00 al promedio final (PF).",
                styles["note"],
            )
        )
    else:
        summary = report.get("summary") or {}
        percentage = summary.get("attendance_percentage")
        if percentage is not None:
            story.append(
                Paragraph(
                    f"Asistencia del grupo: <b>{percentage}%</b> &nbsp;&nbsp;·&nbsp;&nbsp; "
                    "Permisos fuera del denominador; Escape cuenta como jornada no completada.",
                    styles["note"],
                )
            )
    story.append(Spacer(1, 34))
    signature = Table(
        [
            [""],
            [
                Paragraph(
                    "<b>Firma y sello</b>",
                    ParagraphStyle(
                        "f", fontName=SANS_BOLD, fontSize=8, alignment=TA_CENTER, textColor=NAVY
                    ),
                )
            ],
        ],
        colWidths=[62 * mm],
        rowHeights=[10 * mm, 6 * mm],
    )
    signature.setStyle(
        TableStyle(
            [
                ("LINEABOVE", (0, 1), (0, 1), 0.8, NAVY),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("TOPPADDING", (0, 1), (0, 1), 3),
            ]
        )
    )
    signature.hAlign = "CENTER"
    story.append(signature)

    def page_footer(canv, doc):
        width = doc.pagesize[0]
        canv.saveState()
        canv.setStrokeColor(colors.HexColor("#D7DEE7"))
        canv.setLineWidth(0.6)
        canv.line(16 * mm, 12 * mm, width - 16 * mm, 12 * mm)
        canv.setFont(SANS, 7.5)
        canv.setFillColor(colors.HexColor("#5B6B7C"))
        canv.drawString(16 * mm, 8 * mm, f"Generado por {institution}")
        canv.restoreState()

    document.build(
        story, canvasmaker=_NumberedCanvas, onFirstPage=page_footer, onLaterPages=page_footer
    )
    return buffer


def export_pdf(report, config):
    config = normalize_template_config(config)
    if report["kind"] == "notes_section" and "assignments" in report:
        buffer = io.BytesIO()
        export_section_pdf(report, config, buffer)
        return buffer.getvalue()
    if report["kind"] == "notes_individual" and report.get("subject_rows"):
        buffer = io.BytesIO()
        export_student_pdf(report, config, buffer)
        return buffer.getvalue()
    if report["kind"] == "notes_section" and "periods" in report and "assignments" not in report:
        buffer = io.BytesIO()
        export_assignment_pdf(report, config, buffer)
        return buffer.getvalue()
    if report["kind"] != "notes_section":
        buffer = io.BytesIO()
        export_institutional_pdf(report, config, buffer)
        return buffer.getvalue()
    notes = report["kind"].startswith("notes")
    accent = config["accent_color"]
    heading_ink = "#334155" if notes and _academic_accent_uses_dark_ink(accent) else accent
    styles = _pdf_styles(heading_ink)
    orientation = landscape(A4) if config["orientation"] == "landscape" else A4
    buffer = io.BytesIO()
    individual = report["kind"] == "notes_individual"
    title = config["title"] or (
        "Boleta individual de calificaciones"
        if individual
        else "Informe de calificaciones"
        if notes
        else _title(report)
    )
    document = SimpleDocTemplate(
        buffer,
        pagesize=orientation,
        leftMargin=14 * mm,
        rightMargin=14 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
    )
    if config.get("document"):
        document.title = title
        document.author = config["institution_name"]

        def document_footer(canvas, doc):
            canvas.saveState()
            canvas.setStrokeColor(colors.HexColor("#d6e0e6"))
            canvas.line(14 * mm, 11 * mm, orientation[0] - 14 * mm, 11 * mm)
            canvas.setFont("Helvetica", 8)
            canvas.setFillColor(colors.HexColor("#334155"))
            canvas.drawString(14 * mm, 7 * mm, config["institution_name"])
            canvas.drawRightString(orientation[0] - 14 * mm, 7 * mm, f"Página {doc.page}")
            canvas.restoreState()

        document.build(
            list(_document_pdf_story(report, config, styles, orientation[0] - 31 * mm)),
            onFirstPage=document_footer,
            onLaterPages=document_footer,
        )
        return buffer.getvalue()
    if notes:
        story = [
            Paragraph("REGISTRO ACADÉMICO", styles["heading"]),
            Paragraph(escape(config["institution_name"]), styles["body"]),
            Paragraph(escape(title), styles["title"]),
        ]
        document.title = title
        document.author = config["institution_name"]
    else:
        story = [
            Paragraph(config["institution_name"], styles["body"]),
            Paragraph(title, styles["title"]),
        ]
    alignments = {"left": TA_LEFT, "center": TA_CENTER, "right": TA_RIGHT}
    for block in config["blocks"]:
        block_type = block["type"]
        if block_type == "logo":
            logo = institution_logo_path()
            if logo:
                story.append(Image(logo, width=35 * mm, height=18 * mm, kind="proportional"))
            elif not notes:
                story.append(Paragraph("Logotipo institucional", styles["small"]))
            story.append(Spacer(1, 3 * mm))
        elif block_type == "header":
            lines = _context_lines(report)
            if notes:
                issued = timezone.localtime(datetime.fromisoformat(report["generated_at"]))
                lines = [
                    f"Año lectivo: {report['section']['academic_year_name']}",
                    f"Sección: {report['section']['name']}",
                    *[line for line in lines if line.startswith("Materia:")],
                    f"Emitido: {issued:%d/%m/%Y}",
                ]
                if individual and report["students"]:
                    student = report["students"][0]
                    lines += [
                        f"Estudiante: {student['student_name']}",
                        f"NIE: {student['student_nie']}",
                    ]
            for line in lines:
                story.append(Paragraph(escape(line), styles["body"]))
            story.append(Spacer(1, 5 * mm))
        elif block_type == "summary":
            if notes:
                summary_lines = []
                if not individual:
                    summary_lines.append(f"Estudiantes: {len(report['students'])}")
                elif report["students"] and "final" in report["students"][0]:
                    final = report["students"][0]["final"]
                    summary_lines.append(f"PF: {final if final is not None else 'Pendiente'}")
                if report.get("passing_grade") is not None:
                    summary_lines.append(f"Nota mínima de aprobación: {report['passing_grade']}")
                summary_lines.append("Cada período pendiente aporta 0.00 al PF.")
                story.append(Paragraph("Resumen académico", styles["heading"]))
                story.extend(Paragraph(escape(line), styles["body"]) for line in summary_lines)
                story.append(Spacer(1, 4 * mm))
            else:
                summary = report["summary"]
                story.append(Paragraph("Resumen", styles["heading"]))
                percentage = (
                    summary["attendance_percentage"]
                    if summary["attendance_percentage"] is not None
                    else "Sin datos suficientes"
                )
                story.append(
                    Paragraph(
                        f"Total estudiantes: {summary['total_students']} · "
                        f"Jornadas: {summary['total_sessions']} · "
                        f"Asistencia: {percentage}%",
                        styles["body"],
                    )
                )
                if summary["preliminary"]:
                    story.append(
                        Paragraph(
                            "Resultado preliminar: hay permisos o jornadas "
                            "pendientes de justificar.",
                            styles["small"],
                        )
                    )
                story.append(Spacer(1, 4 * mm))
        elif block_type in {"roster", "details"}:
            if block_type == "details" and report["kind"] != "attendance_individual":
                continue
            if notes:
                story.append(Paragraph("Calificaciones", styles["heading"]))
                story.extend(
                    _academic_notes_tables(
                        report, styles, orientation[0] - 28 * mm, config["accent_color"]
                    )
                )
                continue
            headers, rows = _attendance_rows(report)
            table = _pdf_table(
                headers, rows, styles, orientation[0] - 28 * mm, config["accent_color"]
            )
            if table:
                story.append(table)
                story.append(Spacer(1, 3 * mm))
        elif block_type == "text":
            content = block.get("content", "").strip()
            if content:
                style = ParagraphStyle(
                    "ReportText",
                    parent=styles["body"],
                    fontSize=block.get("size", 10),
                    alignment=alignments.get(block.get("align", "left"), TA_LEFT),
                )
                story.append(Paragraph(escape(content).replace("\n", "<br/>"), style))
                story.append(Spacer(1, 2 * mm))
        elif block_type == "spacer":
            story.append(Spacer(1, block.get("height", 10) * mm))
        elif block_type == "divider":
            dash = {"solid": None, "dashed": [2, 2], "dotted": [1, 2]}.get(
                block.get("style", "solid")
            )
            story.append(
                HRFlowable(
                    width="100%",
                    thickness=0.6,
                    color=colors.HexColor(config["accent_color"]),
                    dash=dash,
                )
            )
            story.append(Spacer(1, 2 * mm))
        elif block_type == "page_break":
            story.append(PageBreak())
        elif block_type == "signatures":
            story.extend(
                [
                    Spacer(1, 12 * mm),
                    Paragraph("____________________________", styles["body"]),
                    Paragraph("Firma y sello" if notes else "Firma", styles["small"]),
                ]
            )
        elif block_type == "footer":
            story.extend(
                [
                    Spacer(1, 4 * mm),
                    Paragraph(
                        escape(f"Generado por {config['institution_name']}.")
                        if notes
                        else f"Generado por {config['institution_name']}.",
                        styles["small"],
                    ),
                ]
            )
    if notes:

        def page_footer(canvas, doc):
            canvas.saveState()
            canvas.setStrokeColor(colors.HexColor("#d6e0e6"))
            canvas.line(14 * mm, 11 * mm, orientation[0] - 14 * mm, 11 * mm)
            canvas.setFont("Helvetica", 8)
            canvas.setFillColor(colors.HexColor("#334155"))
            canvas.drawString(14 * mm, 7 * mm, "Registro académico")
            canvas.drawRightString(orientation[0] - 14 * mm, 7 * mm, f"Página {doc.page}")
            canvas.restoreState()

        document.build(story, onFirstPage=page_footer, onLaterPages=page_footer)
    else:
        document.build(story)
    return buffer.getvalue()


KIND_FILE_LABELS = {
    "notes_section": "Notas de la sección",
    "notes_individual": "Notas individuales",
    "attendance_section": "Asistencia de la sección",
    "attendance_individual": "Asistencia individual",
}


def _safe_filename_part(value):
    text = str(value or "").strip()
    for bad in '\\/:*?"<>|':
        text = text.replace(bad, " ")
    return " ".join(text.split())


def report_download_name(report, export_format):
    """Nombre de archivo legible: NIE-Nombre en informes individuales; sección en grupales."""
    kind = report.get("kind", "")
    label = KIND_FILE_LABELS.get(kind, "Reporte")
    student = report.get("student") or {}
    if not student and kind == "notes_individual":
        student = (report.get("students") or [{}])[0]
    if kind.endswith("individual") and student:
        nie = _safe_filename_part(student.get("student_nie"))
        name = _safe_filename_part(student.get("student_name"))
        subject = _safe_filename_part((report.get("assignment") or {}).get("subject_name"))
        parts = [f"{nie}-{name}" if nie and name else name or nie]
        if subject:
            parts.append(subject)
        return f"{label} - {' - '.join(part for part in parts if part)}"
    section_name = _safe_filename_part((report.get("section") or {}).get("name"))
    if not section_name:
        section_name = _safe_filename_part((report.get("assignment") or {}).get("section_name"))
    return f"{label} - {section_name}" if section_name else label


def report_download(report, config, export_format, base_name):
    format_map = {
        "pdf": ("application/pdf", export_pdf),
        "xlsx": ("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", export_xlsx),
        "md": ("text/markdown; charset=utf-8", export_markdown),
        "csv": ("text/csv; charset=utf-8", None),
    }
    content_type, renderer = format_map[export_format]
    content = export_csv(report) if export_format == "csv" else renderer(report, config)
    response = HttpResponse(content, content_type=content_type)
    ascii_name = unicodedata.normalize("NFKD", base_name).encode("ascii", "ignore").decode()
    response["Content-Disposition"] = (
        f'attachment; filename="{ascii_name}.{export_format}"; '
        f"filename*=UTF-8''{quote(f'{base_name}.{export_format}', safe='')}"
    )
    return response


def parse_date(value):
    if not value:
        return None
    return date.fromisoformat(value) if isinstance(value, str) else value
