from datetime import UTC, datetime
from unittest.mock import patch

from django.urls import reverse

from core.models import Assignment
from core.test_e5 import E5Base


class AcademicPDFRegressionTests(E5Base):
    def notes_pdf(self, **params):
        with patch("reportlab.rl_config.pageCompression", 0):
            response = self.client.get(reverse("report-export"), {"export_format": "pdf", **params})
        self.assertEqual(response.status_code, 200)
        return response.content

    def test_issue_date_uses_school_day(self):
        self.login(self.teacher_a.username)
        with patch("django.utils.timezone.now", return_value=datetime(2026, 12, 5, 2, tzinfo=UTC)):
            pdf = self.notes_pdf(kind="notes_section", assignment=self.assignment_a.pk)
        self.assertIn(b"Emitido el 04/12/2026", pdf)

    def test_white_accent_uses_a_dark_ink_for_academic_headings(self):
        self.make_period()
        self.login(self.director.username)
        response = self.client.patch(
            reverse("report-settings"),
            {"accent_color": "#FFFFFF"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        with patch("reportlab.rl_config.pageCompression", 0):
            response = self.client.get(
                reverse("section-report-export", args=[self.section_a.pk]),
                {"export_format": "pdf"},
            )
        self.assertEqual(response.status_code, 200)
        # El diseno institucional fija la tinta azul oscuro aunque el acento sea blanco.
        self.assertIn(b".086275 .14902 .239216 rg", response.content)

    def test_section_pdf_disambiguates_duplicate_subject_like_csv(self):
        other = Assignment.objects.create(
            teacher=self.teacher_b, subject=self.math, section=self.section_a
        )
        self.login(self.director.username)
        with patch("reportlab.rl_config.pageCompression", 0):
            response = self.client.get(
                reverse("section-report-export", args=[self.section_a.pk]),
                {"export_format": "pdf"},
            )
        self.assertEqual(response.status_code, 200)
        for assignment in (self.assignment_a, other):
            self.assertIn(rf"\({assignment.pk}\)".encode(), response.content)
