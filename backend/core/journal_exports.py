"""On-demand private PDFs; no persistence, linked IDs, or personal metadata."""

from io import BytesIO
from xml.sax.saxutils import escape

from django.http import HttpResponse
from django.utils.cache import patch_vary_headers
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer


def journal_pdf(entries, identity, notice, filename):
    output = BytesIO()
    styles = getSampleStyleSheet()
    body = styles["BodyText"]
    body.splitLongWords = 1
    story = []

    def text(value, style=body):
        # Bounded flowables also handle a full 10,000-character unbroken word.
        value = str(value)
        for start in range(0, len(value), 1000):
            story.append(
                Paragraph(escape(value[start : start + 1000]).replace("\n", "<br/>"), style)
            )

    text("Diario y anecdótico — Portafolio docente", styles["Title"])
    text("Identificado" if identity == "identified" else "Identidad oculta")
    text(notice)
    for entry in entries:
        story.append(Spacer(1, 12))
        text(
            f"{entry['entry_date']} · {entry['entry_type']} · v{entry['version']}",
            styles["Heading2"],
        )
        text(f"{entry['academic_year_name']} · {entry['subject_name']} · {entry['section_name']}")
        if entry["content_node_title"]:
            text(entry["content_node_title"])
        if entry["student_name"]:
            text(entry["student_name"])
        if identity == "identified" and entry["student_nie"]:
            text(f"NIE: {entry['student_nie']}")
        text(f"Estado: {'Archivado' if entry['archived'] else 'Activo'}")
        for key, label in (
            ("content", "Registro"),
            ("measure", "Medida"),
            ("follow_up", "Seguimiento"),
        ):
            text(label, styles["Heading3"])
            text(entry[key])
    SimpleDocTemplate(
        output, pagesize=A4, title="Portafolio docente", author="", subject="", pageCompression=0
    ).build(story)
    response = HttpResponse(output.getvalue(), content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    response["Cache-Control"] = "private, no-store"
    patch_vary_headers(response, ["Cookie"])
    return response
