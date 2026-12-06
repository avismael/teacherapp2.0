"""Datos y exportaciones comunes de reportes académicos."""

from __future__ import annotations

import csv
import io
import os
from collections import Counter
from datetime import date, datetime
from decimal import ROUND_HALF_UP, Decimal
from xml.sax.saxutils import escape

from django.http import HttpResponse
from django.utils import timezone
from openpyxl import Workbook
from openpyxl.drawing.image import Image as XLImage
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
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
    "allowed_blocks": DEFAULT_BLOCKS,
    "required_blocks": ["header"],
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
            "allowed_blocks": DEFAULT_SETTINGS["allowed_blocks"],
            "required_blocks": DEFAULT_SETTINGS["required_blocks"],
            "allowed_orientations": DEFAULT_SETTINGS["allowed_orientations"],
            "accent_color": DEFAULT_SETTINGS["accent_color"],
        },
    )
    allowed = settings.allowed_blocks or DEFAULT_SETTINGS["allowed_blocks"]
    orientations = settings.allowed_orientations or DEFAULT_SETTINGS["allowed_orientations"]
    return {
        "institution_name": settings.institution_name or DEFAULT_SETTINGS["institution_name"],
        "allowed_blocks": [block for block in allowed if block in BLOCK_LABELS],
        "required_blocks": [
            block for block in (settings.required_blocks or []) if block in allowed
        ],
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
    allowed = settings["allowed_blocks"]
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
    for required in settings["required_blocks"]:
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
        data["rule_version"] = rule.version
        data["passing_grade"] = str(rule.passing_grade)
    data["generated_at"] = timezone.now().isoformat()
    return data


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


def export_pdf(report, config):
    config = normalize_template_config(config)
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
    response["Content-Disposition"] = f'attachment; filename="{base_name}.{export_format}"'
    return response


def parse_date(value):
    if not value:
        return None
    return date.fromisoformat(value) if isinstance(value, str) else value
