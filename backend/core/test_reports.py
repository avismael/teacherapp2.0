import json
from datetime import date

from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse

from core.models import (
    AttendanceEntry,
    AttendanceJustification,
    AttendanceSession,
    ReportTemplate,
)
from core.test_e5 import E5Base


class ReportApiTests(E5Base):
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
        self.assertEqual(teacher_template.json()["config"]["blocks"], ["header"])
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
