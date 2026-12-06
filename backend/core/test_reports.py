import json
from datetime import date
from unittest.mock import patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test.client import BOUNDARY, MULTIPART_CONTENT, encode_multipart
from django.urls import reverse

from core.models import (
    Assignment,
    AttendanceEntry,
    AttendanceJustification,
    AttendanceSession,
    ReportTemplate,
)
from core.test_e5 import E5Base


class ReportApiTests(E5Base):
    def test_teacher_section_pdf_preserves_assignment_scope(self):
        Assignment.objects.create(
            teacher=self.teacher_b, subject=self.language, section=self.section_a
        )
        self.login("docente.e5.a")
        with patch("reportlab.rl_config.pageCompression", 0):
            response = self.client.get(
                reverse("section-report-export", args=[self.section_a.pk]),
                {"export_format": "pdf"},
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/pdf")
        self.assertIn(b"tica E5", response.content)
        self.assertNotIn(b"Lengua E5", response.content)

    def test_notes_pdfs_include_academic_heading_and_page_number(self):
        self.login("docente.e5.a")
        for kind in ("notes_section", "notes_individual"):
            with self.subTest(kind=kind), patch("reportlab.rl_config.pageCompression", 0):
                response = self.client.get(
                    reverse("report-export"),
                    {
                        "kind": kind,
                        "assignment": self.assignment_a.pk,
                        "student": self.enroll_a.pk if kind == "notes_individual" else "",
                        "export_format": "pdf",
                    },
                )
                self.assertEqual(response.status_code, 200, response.content)
                self.assertTrue(response.content.startswith(b"%PDF"))
                self.assertIn(b"REGISTRO ACAD", response.content)
                self.assertIn(b"Emitido", response.content)
                self.assertRegex(response.content, rb"P.*gina 1")

    def setUp(self):
        self.session_present = AttendanceSession.objects.create(
            assignment=self.assignment_a,
            date=date(2026, 10, 1),
            shift=AttendanceSession.SHIFT_MORNING,
            created_by=self.teacher_a,
        )
        self.session_absent = AttendanceSession.objects.create(
            assignment=self.assignment_a,
            date=date(2026, 10, 2),
            shift=AttendanceSession.SHIFT_MORNING,
            created_by=self.teacher_a,
        )
        self.session_escape = AttendanceSession.objects.create(
            assignment=self.assignment_a,
            date=date(2026, 10, 3),
            shift=AttendanceSession.SHIFT_MORNING,
            created_by=self.teacher_a,
        )
        self.session_permission = AttendanceSession.objects.create(
            assignment=self.assignment_a,
            date=date(2026, 10, 4),
            shift=AttendanceSession.SHIFT_MORNING,
            created_by=self.teacher_a,
        )
        AttendanceEntry.objects.create(
            session=self.session_present,
            enrollment=self.enroll_a,
            status=AttendanceEntry.STATUS_PRESENT,
        )
        AttendanceEntry.objects.create(
            session=self.session_absent,
            enrollment=self.enroll_a,
            status=AttendanceEntry.STATUS_ABSENT,
        )
        AttendanceEntry.objects.create(
            session=self.session_escape,
            enrollment=self.enroll_a,
            status=AttendanceEntry.STATUS_ESCAPE,
        )
        AttendanceEntry.objects.create(
            session=self.session_permission,
            enrollment=self.enroll_a,
            status=AttendanceEntry.STATUS_PERMISSION,
        )
        self.justification = AttendanceJustification.objects.create(
            session=self.session_permission,
            enrollment=self.enroll_a,
            file=SimpleUploadedFile("justificante.png", b"fake-image", content_type="image/png"),
            note="Cita médica",
            status=AttendanceJustification.STATUS_VALIDATED,
            uploaded_by=self.teacher_a,
            validated_by=self.teacher_a,
        )

    def login(self, username):
        self.client.logout()
        super().login(username)

    def get_report(self, kind, user="docente.e5.a", **params):
        self.login(user)
        return self.client.get(reverse("report-data"), {"kind": kind, **params})

    def test_attendance_section_statistics_and_permissions(self):
        response = self.get_report(
            "attendance_section",
            section=self.section_a.pk,
            date_from="2026-10-01",
            date_to="2026-10-31",
        )
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()["report"]
        ana = next(item for item in data["students"] if item["enrollment"] == self.enroll_a.pk)
        self.assertEqual(
            ana["counts"],
            {"present": 1, "absent": 1, "permission": 1, "escape": 1, "pending": 0},
        )
        self.assertEqual(ana["attendance_percentage"], 33.33)
        self.assertEqual(ana["validated_permissions"], 1)
        self.assertEqual(ana["pending_permissions"], 0)
        self.assertFalse(ana["preliminary"])
        self.assertEqual(data["summary"]["total_sessions"], 4)
        self.assertEqual(data["summary"]["attendance_percentage"], 33.33)

    def test_attendance_individual_and_teacher_scope(self):
        response = self.get_report(
            "attendance_individual",
            section=self.section_a.pk,
            student=self.enroll_a.pk,
        )
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()["report"]
        self.assertEqual(data["student"]["enrollment"], self.enroll_a.pk)
        self.assertEqual(len(data["student"]["details"]), 4)
        foreign = self.get_report(
            "attendance_individual",
            user="docente.e5.b",
            section=self.section_a.pk,
            student=self.enroll_a.pk,
        )
        self.assertEqual(foreign.status_code, 404)

    def test_notes_section_is_hidden_from_teacher_but_available_to_office(self):
        response = self.get_report("notes_section", section=self.section_a.pk)
        self.assertEqual(response.status_code, 403)
        response = self.get_report("notes_section", user="secretaria.e5", section=self.section_a.pk)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["report"]["kind"], "notes_section")
        self.assertIn("assignments", response.json()["report"])

    def test_notes_individual_assignment_and_consolidated_scope(self):
        response = self.get_report(
            "notes_individual",
            assignment=self.assignment_a.pk,
            student=self.enroll_a.pk,
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["report"]["kind"], "notes_individual")
        teacher_consolidated = self.get_report(
            "notes_individual",
            section=self.section_a.pk,
            student=self.enroll_a.pk,
        )
        self.assertEqual(teacher_consolidated.status_code, 403)
        office_consolidated = self.get_report(
            "notes_individual",
            user="secretaria.e5",
            section=self.section_a.pk,
            student=self.enroll_a.pk,
        )
        self.assertEqual(office_consolidated.status_code, 200, office_consolidated.content)

    def test_notes_markdown_uses_pf_and_zero_for_pending_period(self):
        period = self.make_period(self.assignment_a, "Trimestre 1")
        evaluation = self.make_evaluation(period, "Examen", "100.00")
        self.set_grade(evaluation, self.enroll_a, "8.00")
        self.login("docente.e5.a")
        response = self.client.get(
            reverse("report-export"),
            {
                "kind": "notes_section",
                "assignment": self.assignment_a.pk,
                "export_format": "md",
            },
        )
        self.assertEqual(response.status_code, 200, response.content)
        content = response.content.decode("utf-8")
        self.assertIn("| PF | Estado |", content)
        self.assertIn("| 0.00 |", content)

    def test_export_pdf_markdown_and_xlsx(self):
        for export_format, content_type in [
            ("pdf", "application/pdf"),
            ("md", "text/markdown"),
            ("xlsx", "application/vnd.openxmlformats"),
        ]:
            with self.subTest(export_format=export_format):
                self.login("docente.e5.a")
                response = self.client.get(
                    reverse("report-export"),
                    {
                        "kind": "attendance_section",
                        "section": self.section_a.pk,
                        "export_format": export_format,
                    },
                )
                self.assertEqual(response.status_code, 200, response.content)
                self.assertIn(content_type, response["Content-Type"])
                self.assertGreater(len(response.content), 10)

    def test_justification_upload_validation_scope_and_download(self):
        session = AttendanceSession.objects.create(
            assignment=self.assignment_a,
            date=date(2026, 10, 5),
            shift=AttendanceSession.SHIFT_MORNING,
            created_by=self.teacher_a,
        )
        AttendanceEntry.objects.create(
            session=session,
            enrollment=self.enroll_a2,
            status=AttendanceEntry.STATUS_PERMISSION,
        )
        self.login("docente.e5.a")
        response = self.client.post(
            reverse("attendance-justification-list"),
            {
                "session": session.pk,
                "enrollment": self.enroll_a2.pk,
                "note": "Trámite familiar",
                "file": SimpleUploadedFile("permiso.png", b"fake", content_type="image/png"),
            },
        )
        self.assertEqual(response.status_code, 201, response.content)
        justification_id = response.json()["id"]
        self.assertEqual(response.json()["status"], AttendanceJustification.STATUS_UPLOADED)
        validated = self.client.patch(
            reverse("attendance-justification-detail", args=[justification_id]),
            data=json.dumps({"status": AttendanceJustification.STATUS_VALIDATED}),
            content_type="application/json",
        )
        self.assertEqual(validated.status_code, 200, validated.content)
        self.assertEqual(validated.json()["status"], AttendanceJustification.STATUS_VALIDATED)
        self.assertEqual(validated.json()["validated_by_name"], self.teacher_a.get_full_name())
        file_response = self.client.get(
            reverse("attendance-justification-file", args=[justification_id])
        )
        self.assertEqual(file_response.status_code, 200)
        self.assertEqual(b"".join(file_response.streaming_content), b"fake")

        self.login("docente.e5.b")
        foreign = self.client.get(
            reverse("attendance-justification-detail", args=[justification_id])
        )
        self.assertEqual(foreign.status_code, 404)

    def test_report_settings_and_templates_are_permissioned(self):
        self.login("docente.e5.a")
        self.assertEqual(self.client.get(reverse("report-settings")).status_code, 200)
        self.assertEqual(
            self.client.patch(
                reverse("report-settings"),
                data=json.dumps({"accent_color": "#000000"}),
                content_type="application/json",
            ).status_code,
            403,
        )
        self.login("direccion.e5")
        settings = self.client.patch(
            reverse("report-settings"),
            data=json.dumps(
                {
                    "allowed_blocks": ["header", "summary"],
                    "required_blocks": ["header"],
                    "allowed_orientations": ["portrait"],
                    "accent_color": "#123456",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(settings.status_code, 200, settings.content)
        self.assertEqual(settings.json()["settings"]["allowed_blocks"], ["header", "summary"])

        self.login("docente.e5.a")
        teacher_template = self.client.post(
            reverse("report-template-list"),
            data=json.dumps(
                {
                    "name": "Mi asistencia",
                    "kind": "attendance_section",
                    "config": {"blocks": ["header", "footer"], "orientation": "landscape"},
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(teacher_template.status_code, 201, teacher_template.content)
        self.assertEqual(
            [block["type"] for block in teacher_template.json()["config"]["blocks"]], ["header"]
        )
        self.assertEqual(teacher_template.json()["config"]["orientation"], "portrait")
        institutional = self.client.post(
            reverse("report-template-list"),
            data=json.dumps(
                {
                    "name": "Institucional",
                    "kind": "attendance_section",
                    "is_institutional": True,
                    "config": {},
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(institutional.status_code, 400)

        self.login("direccion.e5")
        created = self.client.post(
            reverse("report-template-list"),
            data=json.dumps(
                {
                    "name": "Institucional",
                    "kind": "attendance_section",
                    "is_institutional": True,
                    "config": {},
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(created.status_code, 201, created.content)
        self.assertTrue(created.json()["is_institutional"])
        self.assertTrue(ReportTemplate.objects.filter(is_institutional=True).exists())

    def test_permission_status_is_preliminary_without_validation(self):
        self.justification.delete()
        response = self.get_report(
            "attendance_section",
            section=self.section_a.pk,
        )
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()["report"]
        self.assertEqual(data["summary"]["pending_permissions"], 1)
        self.assertTrue(data["summary"]["preliminary"])
        ana = next(item for item in data["students"] if item["enrollment"] == self.enroll_a.pk)
        self.assertEqual(ana["pending_permissions"], 1)
        self.assertTrue(ana["preliminary"])

    def test_custom_graphic_blocks_and_institutional_logo(self):
        from io import BytesIO

        from PIL import Image

        image_buffer = BytesIO()
        Image.new("RGB", (16, 16), "white").save(image_buffer, format="PNG")
        image_buffer.seek(0)
        logo = SimpleUploadedFile("logo.png", image_buffer.getvalue(), content_type="image/png")
        self.login("direccion.e5")
        settings_response = self.client.patch(
            reverse("report-settings"),
            data=json.dumps(
                {
                    "institution_name": "Centro de prueba",
                    "allowed_blocks": [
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
                    ],
                    "required_blocks": ["header"],
                    "allowed_orientations": ["portrait", "landscape"],
                    "accent_color": "#123456",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(settings_response.status_code, 200, settings_response.content)
        logo_response = self.client.patch(
            reverse("report-settings"),
            data=encode_multipart(BOUNDARY, {"logo": logo}),
            content_type=MULTIPART_CONTENT,
        )
        self.assertEqual(logo_response.status_code, 200, logo_response.content)
        self.assertIsNotNone(logo_response.json()["logo_url"])
        logo_response = self.client.get(reverse("report-settings-logo"))
        self.assertEqual(logo_response.status_code, 200)
        self.assertEqual(b"".join(logo_response.streaming_content)[:8], b"\x89PNG\r\n\x1a\n")

        created = self.client.post(
            reverse("report-template-list"),
            data=json.dumps(
                {
                    "name": "Plantilla gráfica",
                    "kind": "attendance_section",
                    "is_institutional": True,
                    "config": {
                        "orientation": "landscape",
                        "blocks": [
                            {"type": "logo"},
                            {"type": "text", "content": "Observación libre", "size": 12},
                            {"type": "divider", "style": "dashed"},
                            {"type": "page_break"},
                            {"type": "header"},
                            {"type": "roster"},
                        ],
                    },
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(created.status_code, 201, created.content)
        template_id = created.json()["id"]
        self.assertEqual(
            [block["type"] for block in created.json()["config"]["blocks"]],
            ["logo", "text", "divider", "page_break", "header", "roster"],
        )

        self.login("docente.e5.a")
        export = self.client.get(
            reverse("report-export"),
            {
                "kind": "attendance_section",
                "section": self.section_a.pk,
                "template": template_id,
                "export_format": "md",
            },
        )
        self.assertEqual(export.status_code, 200, export.content)
        self.assertIn(b"Observaci\xc3\xb3n libre", export.content)
        self.assertIn(b"page-break-after", export.content)
        self.assertIn(b"Logotipo institucional", export.content)
        for export_format, content_type in [
            ("pdf", "application/pdf"),
            ("xlsx", "application/vnd.openxmlformats"),
        ]:
            with self.subTest(format=export_format):
                response = self.client.get(
                    reverse("report-export"),
                    {
                        "kind": "attendance_section",
                        "section": self.section_a.pk,
                        "template": template_id,
                        "export_format": export_format,
                    },
                )
                self.assertEqual(response.status_code, 200, response.content)
                self.assertIn(content_type, response["Content-Type"])

    def test_old_string_blocks_are_normalized(self):
        template = ReportTemplate.objects.create(
            owner=self.teacher_a,
            name="Antigua",
            kind="attendance_section",
            config={"blocks": ["header", "summary", "details"]},
        )
        self.login("docente.e5.a")
        response = self.client.get(reverse("report-template-detail", args=[template.pk]))
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(
            [block["type"] for block in response.json()["config"]["blocks"]],
            ["header", "summary", "details"],
        )
