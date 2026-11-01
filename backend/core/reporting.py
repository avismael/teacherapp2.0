"""Datos y exportaciones comunes de reportes académicos."""

from __future__ import annotations

import csv
import io
from datetime import date, datetime
from decimal import ROUND_HALF_UP, Decimal

from django.http import HttpResponse
from django.utils import timezone
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from core.models import (
    AttendanceEntry,
    AttendanceJustification,
    AttendanceSession,
    Enrollment,
    ReportSettings,
)

DEFAULT_BLOCKS = ["header", "summary", "roster", "details", "signatures", "footer"]
BLOCK_LABELS = {
    "header": "Encabezado",
    "summary": "Resumen estadístico",
    "roster": "Nómina / tabla principal",
    "details": "Detalle adicional",
    "signatures": "Firmas",
    "footer": "Pie de página",
}
DEFAULT_SETTINGS = {
    "institution_name": "TeacherApp",
    "allowed_blocks": DEFAULT_BLOCKS,
    "required_blocks": ["header"],
    "allowed_orientations": ["portrait", "landscape"],
    "accent_color": "#176b63",
}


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
    }


def normalize_template_config(config, settings=None):
    settings = settings or get_report_settings()
    config = config if isinstance(config, dict) else {}
    allowed = settings["allowed_blocks"]
    blocks = [block for block in config.get("blocks", allowed) if block in allowed]
    for block in settings["required_blocks"]:
        if block not in blocks:
            blocks.append(block)
    if not blocks:
        blocks = [block for block in settings["required_blocks"]] or ["header"]
    orientation = config.get("orientation", "portrait")
    if orientation not in settings["allowed_orientations"]:
        orientation = settings["allowed_orientations"][0]
    return {
        "title": str(config.get("title", ""))[:160],
        "subtitle": str(config.get("subtitle", ""))[:240],
        "institution_name": settings["institution_name"],
        "accent_color": settings["accent_color"],
        "orientation": orientation,
        "blocks": blocks,
        "show_gender": bool(config.get("show_gender", True)),
        "show_justifications": bool(config.get("show_justifications", True)),
    }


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
    enrollments = list(enrollments.order_by("student__last_name", "student__first_name"))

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
    lines = [f"# {config['title'] or _title(report)}", "", config["institution_name"], ""]
    if "header" in config["blocks"]:
        lines.extend(_context_lines(report))
        lines.append("")
    if "summary" in config["blocks"]:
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
    if "roster" in config["blocks"]:
        if report["kind"].startswith("notes"):
            lines.extend(_markdown_notes(report))
        else:
            lines.extend(_markdown_attendance(report, config))
    if "details" in config["blocks"] and report["kind"] == "attendance_individual":
        lines.extend(_markdown_attendance_details(report))
    if "signatures" in config["blocks"]:
        lines.extend(["", "____________________________", "Firma del docente", ""])
    if "footer" in config["blocks"]:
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
                    f"{period['total'] if period['total'] is not None else 'Pendiente'}"
                )
            lines.append(
                f"- Final: {student['final'] if student['final'] is not None else 'Pendiente'}"
            )
            return lines
        periods = report["periods"]
        lines = [
            "| NIE | Estudiante | "
            + " | ".join(item["name"] for item in periods)
            + " | Final | Estado |"
        ]
        lines.append("|" + "---|" * (len(periods) + 4))
        for student in report["students"]:
            values = {item["period_id"]: item["total"] for item in student["periods"]}
            state = (
                "Pendiente"
                if student["final"] is None
                else ("Aprobado" if student["passed"] else "Reprobado")
            )
            lines.append(
                f"| {student['student_nie']} | {student['student_name']} | "
                + " | ".join(
                    "—" if values[item["id"]] is None else str(values[item["id"]])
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
                        period["total"],
                        "Sí" if period["pending"] else "No",
                    ]
                )
            return headers, rows
        periods = report["periods"]
        headers = ["NIE", "Estudiante", *[item["name"] for item in periods], "Final", "Estado"]
        rows = []
        for student in report["students"]:
            values = {item["period_id"]: item["total"] for item in student["periods"]}
            state = (
                "Pendiente"
                if student["final"] is None
                else ("Aprobado" if student["passed"] else "Reprobado")
            )
            rows.append(
                [
                    student["student_nie"],
                    student["student_name"],
                    *[values[item["id"]] for item in periods],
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
        headers = ["Materia", "Nota final"]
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
    summary.append([config["institution_name"]])
    summary.append([config["title"] or _title(report)])
    for line in _context_lines(report):
        summary.append([line])
    if not report["kind"].startswith("notes"):
        data = report["summary"]
        summary.append([])
        summary.append(["Total estudiantes", data["total_students"]])
        summary.append(["Jornadas", data["total_sessions"]])
        summary.append(
            [
                "Asistencia %",
                data["attendance_percentage"]
                if data["attendance_percentage"] is not None
                else "Sin datos suficientes",
            ]
        )
        summary.append(["Resultado preliminar", "Sí" if data["preliminary"] else "No"])
    summary.column_dimensions["A"].width = 32
    summary.column_dimensions["B"].width = 28

    data_sheet = workbook.create_sheet("Datos")
    headers, rows = (
        _notes_rows(report) if report["kind"].startswith("notes") else _attendance_rows(report)
    )
    data_sheet.append(headers)
    for row in rows:
        data_sheet.append(["" if value is None else value for value in row])
    for cell in data_sheet[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill("solid", fgColor=config["accent_color"].lstrip("#"))
    for row in data_sheet.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = Alignment(vertical="top", wrap_text=True)
        if (
            row
            and row[0].value is not None
            and isinstance(row[0].value, str)
            and row[0].value.isdigit()
        ):
            row[0].number_format = "@"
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


def export_pdf(report, config):
    config = normalize_template_config(config)
    styles = _pdf_styles(config["accent_color"])
    orientation = landscape(A4) if config["orientation"] == "landscape" else A4
    buffer = io.BytesIO()
    document = SimpleDocTemplate(
        buffer,
        pagesize=orientation,
        leftMargin=14 * mm,
        rightMargin=14 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
    )
    story = [
        Paragraph(config["institution_name"], styles["body"]),
        Paragraph(config["title"] or _title(report), styles["title"]),
    ]
    if "header" in config["blocks"]:
        for line in _context_lines(report):
            story.append(Paragraph(line, styles["body"]))
        story.append(Spacer(1, 5 * mm))
    if "summary" in config["blocks"]:
        if not report["kind"].startswith("notes"):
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
                        "Resultado preliminar: hay permisos o jornadas pendientes de justificar.",
                        styles["small"],
                    )
                )
            story.append(Spacer(1, 4 * mm))
    if "roster" in config["blocks"]:
        headers, rows = (
            _notes_rows(report) if report["kind"].startswith("notes") else _attendance_rows(report)
        )
        table = _pdf_table(headers, rows, styles, orientation[0] - 28 * mm, config["accent_color"])
        if table:
            story.append(table)
    if "signatures" in config["blocks"]:
        story.extend(
            [
                Spacer(1, 12 * mm),
                Paragraph("____________________________", styles["body"]),
                Paragraph("Firma", styles["small"]),
            ]
        )
    if "footer" in config["blocks"]:
        story.extend(
            [
                Spacer(1, 4 * mm),
                Paragraph(f"Generado por {config['institution_name']}.", styles["small"]),
            ]
        )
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
