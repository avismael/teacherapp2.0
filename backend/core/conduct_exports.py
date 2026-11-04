"""PDFs oficiales de convivencia, generados bajo demanda y sin caché compartida."""

from io import BytesIO
from xml.sax.saxutils import escape

from django.http import HttpResponse
from django.utils.cache import patch_vary_headers
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def _text(value, style):
    return Paragraph(escape(str(value or "")).replace("\n", "<br/>"), style)


def _header(settings, styles):
    center = settings.get("institution_name") or "Centro educativo"
    return [
        _text(center, styles["Title"]),
        _text(
            "Código C.E.: {} · Departamento: {} · Municipio: {} · Distrito: {}".format(
                settings.get("center_code") or "________",
                settings.get("department") or "________",
                settings.get("municipality") or "________",
                settings.get("district") or "________",
            ),
            styles["BodyText"],
        ),
    ]


def _response(output, filename):
    response = HttpResponse(output.getvalue(), content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    response["Cache-Control"] = "private, no-store"
    patch_vary_headers(response, ["Cookie"])
    return response


def card_pdf(data, settings):
    output = BytesIO()
    styles = getSampleStyleSheet()
    body = styles["BodyText"]
    small = styles["BodyText"]
    story = _header(settings, styles)
    story.append(
        _text("Instrumento No. 001 — Tarjeta de Deméritos del Estudiante", styles["Heading2"])
    )
    story.append(_text("Datos del estudiante", styles["Heading3"]))
    student = data["student"]
    section = data["section"]
    story.append(
        _text(
            "Nombre: {} · NIE: {} · Sexo: {} · Grado/Sección: {} · Turno: {}".format(
                student["name"],
                student["nie"],
                student["gender_label"],
                section["name"],
                section["shift"],
            ),
            body,
        )
    )
    story.append(Spacer(1, 6))
    rows = [["Fecha", "Tipo", "Código", "Detalle", "Registra", "Responsable redención"]]
    for item in data["events"]:
        rows.append(
            [
                item["event_date"],
                item["event_type"],
                item["code"],
                item["description"] or item["code_label"],
                item["recorded_by_name"],
                item["redemption_responsible_name"] or "",
            ]
        )
    if len(rows) == 1:
        rows.append(["—", "Sin eventos activos", "", "", "", ""])
    table = Table(
        rows, repeatRows=1, colWidths=[20 * mm, 22 * mm, 16 * mm, 65 * mm, 30 * mm, 30 * mm]
    )
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e8f2f8")),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.grey),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 7),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    story.append(table)
    story.append(Spacer(1, 8))
    story.append(
        _text(
            "Totales — Deméritos: {} · Redenciones: {} · Reconocimientos: {}".format(
                data["totals"]["demerits"],
                data["totals"]["redemptions"],
                data["totals"]["recognitions"],
            ),
            body,
        )
    )
    if data.get("warning"):
        story.append(_text(data["warning"], body))
    story.append(Spacer(1, 18))
    story.append(_text("Nombre y firma de quien registra: ______________________________", small))
    story.append(_text("Nombre y firma del responsable de redención: __________________", small))
    story.append(_text("Firma del estudiante: ________________________________________", small))
    story.append(_text("Nombre, firma y sello del Director del C.E.: __________________", small))
    SimpleDocTemplate(output, pagesize=A4, title="Convivencia 001", author="", subject="").build(
        story
    )
    return _response(output, "convivencia-001.pdf")


def monthly_pdf(data, settings):
    output = BytesIO()
    styles = getSampleStyleSheet()
    body = styles["BodyText"]
    story = _header(settings, styles)
    story.append(
        _text("Instrumento No. 002 — Registro Consolidado de Convivencia", styles["Heading2"])
    )
    section = data["section"]
    story.append(
        _text(
            "Docente orientador: {} · Año: {} · Grado/Sección: {} · Turno: {}".format(
                section["lead_teacher_name"] or "________________",
                section["academic_year_name"],
                section["name"],
                section["shift"],
            ),
            body,
        )
    )
    header = [
        "Mes",
        "Mat. F",
        "Mat. M",
        "Mat. T",
        "Dem. F",
        "Dem. M",
        "Dem. T",
        "D A",
        "D B",
        "D C",
        "D D",
        "D T",
        "Red. F",
        "Red. M",
        "Red. T",
        "R A",
        "R B",
        "R C",
        "R T",
        "Rec. F",
        "Rec. M",
        "Rec. T",
    ]
    month_names = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov"]
    rows = [header]
    for row in data["months"]:
        dem = row["demerits"]
        red = row["redemptions"]
        rec = row["recognitions"]
        rows.append(
            [
                month_names[row["month"] - 1],
                row["enrollment"]["female"],
                row["enrollment"]["male"],
                row["enrollment"]["total"],
                dem["female"],
                dem["male"],
                dem["total"],
                dem["by_code"]["A"],
                dem["by_code"]["B"],
                dem["by_code"]["C"],
                dem["by_code"]["D"],
                dem["total"],
                red["female"],
                red["male"],
                red["total"],
                red["by_code"]["A"],
                red["by_code"]["B"],
                red["by_code"]["C"],
                red["total"],
                rec["female"],
                rec["male"],
                rec["total"],
            ]
        )
    total = data["totals"]
    rows.append(
        [
            "Total",
            "",
            "",
            "",
            total["demerits"]["female"],
            total["demerits"]["male"],
            total["demerits"]["total"],
            total["demerits"]["by_code"]["A"],
            total["demerits"]["by_code"]["B"],
            total["demerits"]["by_code"]["C"],
            total["demerits"]["by_code"]["D"],
            total["demerits"]["total"],
            total["redemptions"]["female"],
            total["redemptions"]["male"],
            total["redemptions"]["total"],
            total["redemptions"]["by_code"]["A"],
            total["redemptions"]["by_code"]["B"],
            total["redemptions"]["by_code"]["C"],
            total["redemptions"]["total"],
            total["recognitions"]["female"],
            total["recognitions"]["male"],
            total["recognitions"]["total"],
        ]
    )
    table = Table(rows, repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e8f2f8")),
                ("GRID", (0, 0), (-1, -1), 0.25, colors.grey),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 5.5),
                ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
                ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#f2f2f2")),
            ]
        )
    )
    story.append(table)
    story.append(Spacer(1, 8))
    if data.get("warning"):
        story.append(_text(data["warning"], body))
    story.append(Spacer(1, 18))
    story.append(
        _text("Nombre, firma y sello del Director del C.E.: ______________________________", body)
    )
    SimpleDocTemplate(
        output, pagesize=landscape(A4), title="Convivencia 002", author="", subject=""
    ).build(story)
    return _response(output, "convivencia-002.pdf")
