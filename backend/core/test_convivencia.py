from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import TestCase
from rest_framework.test import APIClient

from core.conduct import can_access_section
from core.models import (
    AcademicYear,
    Assignment,
    ConductEvent,
    Enrollment,
    Section,
    Student,
    Subject,
)
from core.permissions import ROLE_DIRECTOR, ROLE_SECRETARY, ROLE_SUBDIRECTOR, ROLE_TEACHER

User = get_user_model()
BASE = "/api/conduct-events/"


class ConductBase(TestCase):
    @classmethod
    def setUpTestData(cls):
        roles = {}
        for name in (ROLE_TEACHER, ROLE_DIRECTOR, ROLE_SUBDIRECTOR, ROLE_SECRETARY):
            roles[name] = Group.objects.create(name=name)
        cls.teacher = User.objects.create_user(username="conduct-teacher", password="x")
        cls.other_teacher = User.objects.create_user(username="conduct-other", password="x")
        cls.director = User.objects.create_user(username="conduct-director", password="x")
        cls.subdirector = User.objects.create_user(username="conduct-subdirector", password="x")
        cls.secretary = User.objects.create_user(username="conduct-secretary", password="x")
        for user, role in (
            (cls.teacher, ROLE_TEACHER),
            (cls.other_teacher, ROLE_TEACHER),
            (cls.director, ROLE_DIRECTOR),
            (cls.subdirector, ROLE_SUBDIRECTOR),
            (cls.secretary, ROLE_SECRETARY),
        ):
            user.groups.add(roles[role])
        cls.year = AcademicYear.objects.create(name="2040")
        cls.subject = Subject.objects.create(name="Convivencia")
        cls.section = Section.objects.create(
            academic_year=cls.year, grade="1°", name="A", shift="morning", lead_teacher=cls.teacher
        )
        cls.other_section = Section.objects.create(
            academic_year=cls.year,
            grade="1°",
            name="B",
            shift="afternoon",
            lead_teacher=cls.other_teacher,
        )
        Assignment.objects.create(teacher=cls.teacher, subject=cls.subject, section=cls.section)
        Assignment.objects.create(
            teacher=cls.other_teacher, subject=cls.subject, section=cls.other_section
        )
        cls.student = Student.objects.create(
            nie="C-001", first_name="Ana", last_name="Convivencia", gender="female"
        )
        cls.male = Student.objects.create(
            nie="C-002", first_name="Luis", last_name="Convivencia", gender="male"
        )
        Enrollment.objects.create(student=cls.student, section=cls.section)
        Enrollment.objects.create(student=cls.male, section=cls.section)

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.teacher)

    def create(self, **overrides):
        data = {
            "student": self.student.pk,
            "section": self.section.pk,
            "event_date": "2040-03-02",
            "event_type": "demerit",
            "code": "A",
            "description": "Observación sintética",
            "student_acknowledged": True,
        }
        data.update(overrides)
        return self.client.post(BASE, data, format="json")

    def test_teacher_creates_reads_and_events_are_scoped(self):
        response = self.create()
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["recorded_by"], self.teacher.pk)
        self.assertEqual(response.data["code_label"], "No saludar al entrar o salir del aula")
        listed = self.client.get(BASE, {"student": self.student.pk})
        self.assertEqual(listed.data["count"], 1)
        self.client.force_authenticate(self.other_teacher)
        self.assertEqual(self.client.get(BASE).data["count"], 0)
        self.assertEqual(self.client.get(f"{BASE}{response.data['id']}/").status_code, 404)
        self.client.force_authenticate(self.director)
        self.assertEqual(self.client.get(BASE).data["count"], 1)

    def test_secretary_and_anonymous_are_denied(self):
        self.client.force_authenticate(self.secretary)
        self.assertEqual(self.client.get(BASE).status_code, 403)
        self.assertEqual(self.create().status_code, 403)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(BASE).status_code, 401)

    def test_section_access_does_not_confuse_assignment_id_with_section_id(self):
        section = Section.objects.create(academic_year=self.year, grade="2°", name="C")
        decoy = Section.objects.create(academic_year=self.year, grade="2°", name="D")
        Assignment.objects.create(teacher=self.other_teacher, subject=self.subject, section=decoy)
        Assignment.objects.create(teacher=self.teacher, subject=self.subject, section=section)
        self.assertTrue(can_access_section(self.teacher, section.pk))
        self.assertFalse(can_access_section(self.teacher, decoy.pk))

    def test_codes_context_and_active_enrollment(self):
        self.assertEqual(self.create(code="D").status_code, 201)
        self.assertEqual(self.create(event_type="recognition", code="C").status_code, 400)
        self.assertEqual(self.create(event_type="redemption", code="D").status_code, 400)
        self.assertEqual(self.create(section=self.other_section.pk).status_code, 400)
        Enrollment.objects.filter(student=self.student).update(status="withdrawn")
        self.assertEqual(self.create().status_code, 400)

    def test_void_and_correct_are_auditable(self):
        created = self.create().data
        void = self.client.post(
            f"{BASE}{created['id']}/void/", {"reason": "Duplicado"}, format="json"
        )
        self.assertEqual(void.status_code, 200)
        self.assertEqual(void.data["status"], "voided")
        self.assertEqual(void.data["void_reason"], "Duplicado")
        old = ConductEvent.objects.get(pk=created["id"])
        corrected = self.client.post(
            f"{BASE}{created['id']}/correct/",
            {
                "student": self.student.pk,
                "section": self.section.pk,
                "event_date": "2040-03-03",
                "event_type": "demerit",
                "code": "B",
                "reason": "Corrección",
            },
            format="json",
        )
        self.assertEqual(corrected.status_code, 400)
        second = self.create().data
        corrected = self.client.post(
            f"{BASE}{second['id']}/correct/",
            {
                "student": self.student.pk,
                "section": self.section.pk,
                "event_date": "2040-03-04",
                "event_type": "demerit",
                "code": "B",
                "reason": "Corrección",
            },
            format="json",
        )
        self.assertEqual(corrected.status_code, 201, corrected.data)
        self.assertEqual(corrected.data["replaces"], second["id"])
        self.assertEqual(ConductEvent.objects.get(pk=second["id"]).status, "voided")
        self.assertEqual(ConductEvent.objects.get(pk=second["id"]).void_reason, "Corrección")
        self.assertEqual(old.status, "voided")

    def test_teacher_can_only_void_own_events_but_direction_can_void_any(self):
        event = self.create().data
        self.client.force_authenticate(self.other_teacher)
        self.assertEqual(
            self.client.post(
                f"{BASE}{event['id']}/void/", {"reason": "x"}, format="json"
            ).status_code,
            404,
        )
        self.client.force_authenticate(self.director)
        response = self.client.post(
            f"{BASE}{event['id']}/void/", {"reason": "Dirección"}, format="json"
        )
        self.assertEqual(response.status_code, 200)

    def test_monthly_payload_and_card_pdf(self):
        self.create()
        self.create(
            student=self.male.pk, event_type="redemption", code="B", event_date="2040-04-01"
        )
        self.create(
            student=self.male.pk, event_type="recognition", code="A", event_date="2040-05-01"
        )
        monthly = self.client.get(
            f"/api/conduct/sections/{self.section.pk}/monthly/",
            {"academic_year": self.year.pk},
        )
        self.assertEqual(monthly.status_code, 200, monthly.data)
        self.assertEqual(monthly.data["section"]["lead_teacher_name"], "conduct-teacher")
        self.assertEqual(monthly.data["months"][2]["demerits"]["total"], 1)
        self.assertEqual(monthly.data["months"][3]["redemptions"]["by_code"]["B"], 1)
        self.assertEqual(monthly.data["totals"]["recognitions"]["total"], 1)
        card = self.client.get(
            f"/api/conduct/students/{self.student.pk}/card/",
            {"academic_year": self.year.pk, "section": self.section.pk},
        )
        self.assertEqual(card.status_code, 200, card.data)
        self.assertEqual(card.data["totals"]["demerits"], 1)
        pdf = self.client.get(
            f"/api/conduct/students/{self.student.pk}/card/export/",
            {"academic_year": self.year.pk, "section": self.section.pk},
        )
        self.assertEqual(pdf.status_code, 200)
        self.assertEqual(pdf["Content-Type"], "application/pdf")
        self.assertEqual(pdf["Cache-Control"], "private, no-store")
        self.assertIn("Cookie", pdf["Vary"])
        self.assertIn(b"/Title (Convivencia 001)", pdf.content)

    def test_monthly_missing_lead_blocks_pdf(self):
        self.section.lead_teacher = None
        self.section.save(update_fields=["lead_teacher"])
        response = self.client.get(
            f"/api/conduct/sections/{self.section.pk}/monthly/export/",
            {"academic_year": self.year.pk},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("orientador", response.data["detail"])

    def test_fifteen_demerits_warns_but_does_not_change_promotion(self):
        for index in range(15):
            response = self.create(event_date=f"2040-06-{(index % 9) + 1:02d}")
            self.assertEqual(response.status_code, 201)
        card = self.client.get(
            f"/api/conduct/students/{self.student.pk}/card/",
            {"academic_year": self.year.pk, "section": self.section.pk},
        )
        self.assertIn("15", card.data["warning"])
        self.assertEqual(card.data["student"]["name"], "Ana Convivencia")
        self.assertFalse(hasattr(card.data["student"], "promoted"))
