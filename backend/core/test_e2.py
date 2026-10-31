import json
from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.urls import reverse

from core.models import (
    AcademicYear,
    Assignment,
    AttendanceAudit,
    AttendanceEntry,
    AttendanceSession,
    Enrollment,
    Section,
    Student,
    Subject,
)
from core.permissions import (
    ROLE_DIRECTOR,
    ROLE_NAMES,
    ROLE_SECRETARY,
    ROLE_SUBDIRECTOR,
    ROLE_TEACHER,
)

User = get_user_model()
PASSWORD = "ClaveSegura123"


class E2Base(TestCase):
    @classmethod
    def setUpTestData(cls):
        for name in ROLE_NAMES:
            Group.objects.create(name=name)
        today = date.today()
        cls.year = AcademicYear.objects.create(
            name="Año asistencia",
            start_date=today - timedelta(days=30),
            end_date=today + timedelta(days=30),
        )
        cls.section_a = Section.objects.create(academic_year=cls.year, grade="1°", name="A")
        cls.section_b = Section.objects.create(academic_year=cls.year, grade="1°", name="B")
        cls.subject = Subject.objects.create(name="Matemática E2")
        cls.teacher_a = cls.make_user("docente.e2.a", ROLE_TEACHER)
        cls.teacher_b = cls.make_user("docente.e2.b", ROLE_TEACHER)
        cls.director = cls.make_user("direccion.e2", ROLE_DIRECTOR)
        cls.subdirector = cls.make_user("subdireccion.e2", ROLE_SUBDIRECTOR)
        cls.secretary = cls.make_user("secretaria.e2", ROLE_SECRETARY)
        cls.assignment_a = Assignment.objects.create(
            teacher=cls.teacher_a, subject=cls.subject, section=cls.section_a
        )
        cls.assignment_b = Assignment.objects.create(
            teacher=cls.teacher_b, subject=cls.subject, section=cls.section_b
        )
        cls.enrollment_a = cls.make_enrollment("910000001", "Ana", "Alfaro", cls.section_a)
        cls.enrollment_a2 = cls.make_enrollment("910000002", "Beto", "Barrera", cls.section_a)
        cls.enrollment_b = cls.make_enrollment("910000003", "Celia", "Cruz", cls.section_b)
        cls.today = today

    @classmethod
    def make_user(cls, username, role):
        user = User.objects.create_user(username=username, password=PASSWORD)
        user.groups.add(Group.objects.get(name=role))
        return user

    @classmethod
    def make_enrollment(cls, nie, first_name, last_name, section):
        student = Student.objects.create(nie=nie, first_name=first_name, last_name=last_name)
        return Enrollment.objects.create(student=student, section=section)

    def login(self, username):
        response = self.client.post(
            reverse("auth-login"),
            data=json.dumps({"username": username, "password": PASSWORD}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200, response.content)

    def payload(self, **overrides):
        payload = {
            "assignment": self.assignment_a.pk,
            "date": self.today.isoformat(),
            "shift": "morning",
            "entries": [
                {"enrollment": self.enrollment_a.pk, "status": "present"},
                {"enrollment": self.enrollment_a2.pk, "status": None},
            ],
        }
        payload.update(overrides)
        return payload

    def post_session(self, payload=None):
        return self.client.post(
            reverse("attendance-session-list"),
            data=json.dumps(payload or self.payload()),
            content_type="application/json",
        )


class AttendanceCreationTests(E2Base):
    def test_teacher_creates_session_with_pending_entry_and_creation_audit(self):
        self.login(self.teacher_a.username)
        response = self.post_session()
        self.assertEqual(response.status_code, 201, response.content)
        data = response.json()
        self.assertEqual(data["section"], self.section_a.pk)
        self.assertEqual(data["version"], 1)
        statuses = {item["enrollment"]: item["status"] for item in data["entries"]}
        self.assertEqual(statuses[self.enrollment_a.pk], "present")
        self.assertIsNone(statuses[self.enrollment_a2.pk])
        present_entry = next(
            item for item in data["entries"] if item["enrollment"] == self.enrollment_a.pk
        )
        self.assertEqual(present_entry["status_label"], "Presente")
        self.assertEqual(AttendanceEntry.objects.count(), 1)
        self.assertEqual(data["audit_trail"][0]["action"], "created")
        self.assertEqual(data["audit_trail"][0]["actor"], self.teacher_a.pk)

    def test_initial_post_is_idempotent_and_different_content_conflicts(self):
        self.login(self.teacher_a.username)
        first = self.post_session()
        self.assertEqual(first.status_code, 201)
        repeated = self.post_session()
        self.assertEqual(repeated.status_code, 200, repeated.content)
        self.assertEqual(repeated.json()["id"], first.json()["id"])
        self.assertEqual(AttendanceSession.objects.count(), 1)
        self.assertEqual(AttendanceAudit.objects.count(), 1)

        changed = self.post_session(
            self.payload(entries=[{"enrollment": self.enrollment_a.pk, "status": "absent"}])
        )
        self.assertEqual(changed.status_code, 409)
        self.assertEqual(changed.json()["code"], "attendance_conflict")

    def test_assignment_filter_resolves_the_shared_section_scope(self):
        self.login(self.teacher_a.username)
        created = self.post_session()
        self.assertEqual(created.status_code, 201)
        other_subject = Subject.objects.create(name="Lengua E2")
        other_assignment = Assignment.objects.create(
            teacher=self.teacher_a, subject=other_subject, section=self.section_a
        )
        response = self.client.get(
            reverse("attendance-session-list"),
            {"assignment": other_assignment.pk, "date": self.today.isoformat(), "shift": "morning"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [item["id"] for item in response.json()["results"]], [created.json()["id"]]
        )

    def test_scope_date_status_and_enrollment_are_validated(self):
        self.login(self.teacher_a.username)
        cases = [
            (self.payload(assignment=self.assignment_b.pk), "assignment"),
            (
                self.payload(date=(self.year.start_date - timedelta(days=1)).isoformat()),
                "date",
            ),
            (self.payload(date=(date.today() + timedelta(days=1)).isoformat()), "date"),
            (
                self.payload(entries=[{"enrollment": self.enrollment_b.pk, "status": "present"}]),
                "entries",
            ),
            (
                self.payload(entries=[{"enrollment": self.enrollment_a.pk, "status": "late"}]),
                "entries",
            ),
        ]
        for payload, field in cases:
            with self.subTest(field=field, payload=payload):
                response = self.post_session(payload)
                self.assertEqual(response.status_code, 400, response.content)
                self.assertIn(field, response.json())
        self.assertEqual(AttendanceSession.objects.count(), 0)

    def test_missing_year_limits_are_rejected_explicitly(self):
        self.year.start_date = None
        self.year.end_date = None
        self.year.save(update_fields=["start_date", "end_date"])
        self.login(self.teacher_a.username)
        response = self.post_session()
        self.assertEqual(response.status_code, 400)
        self.assertIn("no tiene fechas", response.json()["date"])

    def test_database_constraints_protect_scope_and_status(self):
        session = AttendanceSession.objects.create(
            assignment=self.assignment_a,
            date=self.today,
            shift="morning",
            created_by=self.teacher_a,
        )
        with self.assertRaises(IntegrityError), transaction.atomic():
            AttendanceSession.objects.create(
                assignment=self.assignment_a,
                date=self.today,
                shift="morning",
                created_by=self.teacher_a,
            )
        with self.assertRaises(IntegrityError), transaction.atomic():
            AttendanceEntry.objects.create(
                session=session, enrollment=self.enrollment_a, status="invalid"
            )


class AttendancePermissionAndCorrectionTests(E2Base):
    def setUp(self):
        super().setUp()
        self.session = AttendanceSession.objects.create(
            assignment=self.assignment_a,
            date=self.today,
            shift="morning",
            created_by=self.teacher_a,
        )
        AttendanceEntry.objects.create(
            session=self.session, enrollment=self.enrollment_a, status="present"
        )
        AttendanceAudit.objects.create(
            session=self.session,
            action="created",
            version=1,
            actor=self.teacher_a,
            changes={"entries": []},
        )

    def patch(self, user, version=1, entries=None):
        self.client.logout()
        self.login(user.username)
        return self.client.patch(
            reverse("attendance-session-detail", args=[self.session.pk]),
            data=json.dumps(
                {
                    "version": version,
                    "entries": entries
                    or [{"enrollment": self.enrollment_a.pk, "status": "absent"}],
                }
            ),
            content_type="application/json",
        )

    def test_teacher_is_isolated_by_assigned_section(self):
        self.login(self.teacher_b.username)
        self.assertEqual(self.client.get(reverse("attendance-session-list")).json()["count"], 0)
        self.assertEqual(
            self.client.get(
                reverse("attendance-session-detail", args=[self.session.pk])
            ).status_code,
            404,
        )
        self.assertEqual(
            self.client.patch(
                reverse("attendance-session-detail", args=[self.session.pk]),
                data=json.dumps(
                    {
                        "version": 1,
                        "entries": [{"enrollment": self.enrollment_a.pk, "status": "absent"}],
                    }
                ),
                content_type="application/json",
            ).status_code,
            404,
        )

    def test_teacher_and_coordination_correct_with_versioned_audit(self):
        teacher_response = self.patch(self.teacher_a)
        self.assertEqual(teacher_response.status_code, 200, teacher_response.content)
        self.assertEqual(teacher_response.json()["version"], 2)
        self.assertEqual(teacher_response.json()["audit_trail"][-1]["actor"], self.teacher_a.pk)

        coordination_response = self.patch(
            self.subdirector,
            version=2,
            entries=[{"enrollment": self.enrollment_a.pk, "status": "permission"}],
        )
        self.assertEqual(coordination_response.status_code, 200, coordination_response.content)
        self.assertEqual(coordination_response.json()["version"], 3)
        self.assertEqual(
            coordination_response.json()["audit_trail"][-1]["actor"], self.subdirector.pk
        )

    def test_stale_patch_conflicts_without_overwrite(self):
        self.assertEqual(self.patch(self.teacher_a).status_code, 200)
        stale = self.patch(self.director, version=1)
        self.assertEqual(stale.status_code, 409)
        self.assertEqual(stale.json()["code"], "attendance_conflict")
        self.assertEqual(stale.json()["current_version"], 2)
        self.assertEqual(
            AttendanceEntry.objects.get(session=self.session).status,
            "absent",
        )

    def test_patch_is_full_active_roster_and_omission_returns_to_pending(self):
        self.login(self.teacher_a.username)
        response = self.client.patch(
            reverse("attendance-session-detail", args=[self.session.pk]),
            data=json.dumps({"version": 1, "entries": []}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200, response.content)
        statuses = {item["enrollment"]: item["status"] for item in response.json()["entries"]}
        self.assertIsNone(statuses[self.enrollment_a.pk])
        self.assertFalse(AttendanceEntry.objects.filter(session=self.session).exists())

    def test_secretary_reads_but_cannot_create_or_patch(self):
        self.login(self.secretary.username)
        self.assertEqual(
            self.client.get(
                reverse("attendance-session-detail", args=[self.session.pk])
            ).status_code,
            200,
        )
        self.assertEqual(self.post_session().status_code, 403)
        self.assertEqual(
            self.client.patch(
                reverse("attendance-session-detail", args=[self.session.pk]),
                data=json.dumps(
                    {
                        "version": 1,
                        "entries": [{"enrollment": self.enrollment_a.pk, "status": "absent"}],
                    }
                ),
                content_type="application/json",
            ).status_code,
            403,
        )

    def test_coordination_can_correct_but_not_open_a_session(self):
        self.login(self.director.username)
        response = self.post_session(self.payload(shift="afternoon"))
        self.assertEqual(response.status_code, 403)

    def test_no_delete_route_and_withdrawn_details_remain_in_history(self):
        self.enrollment_a.status = Enrollment.STATUS_WITHDRAWN
        self.enrollment_a.save(update_fields=["status"])
        self.login(self.teacher_a.username)
        data = self.client.get(reverse("attendance-session-detail", args=[self.session.pk])).json()
        historical = {item["enrollment"]: item for item in data["entries"]}
        self.assertEqual(historical[self.enrollment_a.pk]["status"], "present")
        self.assertEqual(
            historical[self.enrollment_a.pk]["enrollment_status"], Enrollment.STATUS_WITHDRAWN
        )
        self.assertEqual(
            self.client.delete(
                reverse("attendance-session-detail", args=[self.session.pk])
            ).status_code,
            405,
        )
        rejected = self.client.patch(
            reverse("attendance-session-detail", args=[self.session.pk]),
            data=json.dumps(
                {
                    "version": 1,
                    "entries": [{"enrollment": self.enrollment_a.pk, "status": "absent"}],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(rejected.status_code, 400)
        self.assertTrue(AttendanceEntry.objects.filter(session=self.session).exists())
