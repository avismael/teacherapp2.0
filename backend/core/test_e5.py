import json
from datetime import date
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.urls import reverse

from core.models import (
    AcademicYear,
    Assignment,
    AttendanceSession,
    ClosureAudit,
    Enrollment,
    Evaluation,
    Grade,
    Period,
    Recovery,
    Rubric,
    RubricCriterion,
    RubricEvaluation,
    RubricLevel,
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


class E5Base(TestCase):
    @classmethod
    def setUpTestData(cls):
        for name in ROLE_NAMES:
            Group.objects.create(name=name)
        cls.year = AcademicYear.objects.create(
            name="2026 E5", start_date=date(2026, 1, 1), end_date=date(2026, 12, 31)
        )
        cls.section_a = Section.objects.create(academic_year=cls.year, grade="1°", name="A")
        cls.section_b = Section.objects.create(academic_year=cls.year, grade="1°", name="B")
        cls.math = Subject.objects.create(name="Matemática E5")
        cls.science = Subject.objects.create(name="Ciencias E5")
        cls.language = Subject.objects.create(name="Lengua E5")
        cls.modular = Subject.objects.create(name="Taller Modular E5", kind=Subject.KIND_MODULAR)
        cls.teacher_a = cls.make_user("docente.e5.a", ROLE_TEACHER)
        cls.teacher_b = cls.make_user("docente.e5.b", ROLE_TEACHER)
        cls.director = cls.make_user("direccion.e5", ROLE_DIRECTOR)
        cls.subdirector = cls.make_user("subdireccion.e5", ROLE_SUBDIRECTOR)
        cls.secretary = cls.make_user("secretaria.e5", ROLE_SECRETARY)
        cls.assignment_a = Assignment.objects.create(
            teacher=cls.teacher_a, subject=cls.math, section=cls.section_a
        )
        cls.assignment_b = Assignment.objects.create(
            teacher=cls.teacher_b, subject=cls.math, section=cls.section_b
        )
        cls.modular_assignment = Assignment.objects.create(
            teacher=cls.teacher_a, subject=cls.modular, section=cls.section_a
        )
        cls.enroll_a = cls.make_enrollment("940000001", "Ana", "Álvarez", cls.section_a)
        cls.enroll_a2 = cls.make_enrollment("940000002", "Beto", "Benítez", cls.section_a)
        cls.enroll_b = cls.make_enrollment("940000003", "Carla", "Castro", cls.section_b)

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

    def make_period(self, assignment=None, name="Trimestre 1"):
        return Period.objects.create(assignment=assignment or self.assignment_a, name=name)

    def make_evaluation(self, period, name="Examen", weight="100.00"):
        return Evaluation.objects.create(period=period, name=name, weight=Decimal(weight))

    def active_enrollments(self, assignment=None):
        return list(
            Enrollment.objects.filter(
                section=(assignment or self.assignment_a).section,
                status=Enrollment.STATUS_ACTIVE,
            )
        )

    def set_grade(self, evaluation, enrollment, value):
        return Grade.objects.create(
            evaluation=evaluation, enrollment=enrollment, value=Decimal(value)
        )

    def fill_grades(self, period, value="8.00"):
        for evaluation in period.evaluations.all():
            for enrollment in self.active_enrollments(period.assignment):
                self.set_grade(evaluation, enrollment, value)

    def post_close(self, period, user=None):
        self.client.logout()
        self.login((user or self.teacher_a).username)
        return self.client.post(reverse("period-close", args=[period.pk]))

    def post_reopen(self, period, reason=None, user=None):
        self.client.logout()
        self.login((user or self.teacher_a).username)
        payload = {} if reason is None else {"reason": reason}
        return self.client.post(
            reverse("period-reopen", args=[period.pk]),
            data=json.dumps(payload),
            content_type="application/json",
        )


class ClosureTests(E5Base):
    def test_close_complete_period_records_audit_and_fields(self):
        period = self.make_period()
        self.make_evaluation(period, "Examen", "100.00")
        self.fill_grades(period)
        response = self.post_close(period)
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertTrue(data["closed"])
        self.assertIsNotNone(data["closed_at"])
        self.assertEqual(data["closed_by"], self.teacher_a.pk)
        self.assertEqual(data["closed_by_name"], self.teacher_a.get_username())
        self.assertEqual(len(data["closure_audit"]), 1)
        self.assertEqual(data["closure_audit"][0]["action"], "closed")
        self.assertEqual(data["closure_audit"][0]["reason"], "")
        period.refresh_from_db()
        self.assertTrue(period.closed)
        self.assertEqual(ClosureAudit.objects.filter(period=period).count(), 1)

        self.client.logout()
        self.login(self.teacher_a.username)
        detail = self.client.get(reverse("period-detail", args=[period.pk]))
        self.assertEqual(detail.status_code, 200)
        self.assertTrue(detail.json()["closed"])
        self.assertEqual(detail.json()["closure_audit"][0]["action"], "closed")

    def test_close_without_evaluations_rejected(self):
        period = self.make_period()
        response = self.post_close(period)
        self.assertEqual(response.status_code, 400, response.content)
        data = response.json()
        self.assertEqual(data["code"], "closure_incomplete")
        self.assertFalse(data["has_evaluations"])
        self.assertFalse(data["weights_complete"])
        self.assertEqual(data["evaluation_count"], 0)
        period.refresh_from_db()
        self.assertFalse(period.closed)
        self.assertFalse(ClosureAudit.objects.filter(period=period).exists())

    def test_close_with_weights_not_100_rejected(self):
        period = self.make_period()
        self.make_evaluation(period, "Parcial", "60.00")
        self.fill_grades(period)
        response = self.post_close(period)
        self.assertEqual(response.status_code, 400, response.content)
        data = response.json()
        self.assertEqual(data["code"], "closure_incomplete")
        self.assertTrue(data["has_evaluations"])
        self.assertFalse(data["weights_complete"])
        self.assertEqual(float(data["weight_total"]), 60.0)
        period.refresh_from_db()
        self.assertFalse(period.closed)

    def test_close_with_pending_grades_rejected(self):
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        self.set_grade(evaluation, self.enroll_a, "8.00")
        response = self.post_close(period)
        self.assertEqual(response.status_code, 400, response.content)
        data = response.json()
        self.assertEqual(data["code"], "closure_incomplete")
        self.assertTrue(data["weights_complete"])
        self.assertEqual(len(data["pending_grades"]), 1)
        self.assertEqual(data["pending_grades"][0]["enrollment"], self.enroll_a2.pk)
        self.assertEqual(data["pending_grades"][0]["student_name"], "Beto Benítez")
        self.assertEqual(data["pending_grades"][0]["evaluation"], evaluation.pk)
        period.refresh_from_db()
        self.assertFalse(period.closed)

    def test_new_period_in_same_assignment_is_not_blocked_by_closure(self):
        period = self.make_period(assignment=self.modular_assignment)
        self.make_evaluation(period)
        self.fill_grades(period)
        self.assertEqual(self.post_close(period).status_code, 200)
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("period-list"),
            data=json.dumps({"assignment": self.modular_assignment.pk, "name": "Mod.2"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        self.assertFalse(response.json()["closed"])

    def test_close_is_idempotent_without_duplicate_audit(self):
        period = self.make_period()
        self.make_evaluation(period)
        self.fill_grades(period)
        self.assertEqual(self.post_close(period).status_code, 200)
        response = self.post_close(period)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertTrue(response.json()["closed"])
        self.assertEqual(ClosureAudit.objects.filter(period=period, action="closed").count(), 1)


class ReopenTests(E5Base):
    def setUp(self):
        super().setUp()
        self.period = self.make_period()
        self.evaluation = self.make_evaluation(self.period)
        self.fill_grades(self.period)
        self.assertEqual(self.post_close(self.period).status_code, 200)

    def test_reopen_requires_reason(self):
        response = self.post_reopen(self.period)
        self.assertEqual(response.status_code, 400, response.content)
        self.assertEqual(response.json()["code"], "reopen_reason_required")
        self.period.refresh_from_db()
        self.assertTrue(self.period.closed)
        self.assertFalse(
            ClosureAudit.objects.filter(period=self.period, action="reopened").exists()
        )

    def test_reopen_blank_reason_rejected(self):
        response = self.post_reopen(self.period, reason="   ")
        self.assertEqual(response.status_code, 400, response.content)
        self.assertEqual(response.json()["code"], "reopen_reason_required")

    def test_reopen_with_reason_unblocks_writes_and_audits(self):
        response = self.post_reopen(self.period, reason="Corrección solicitada")
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertFalse(data["closed"])
        self.assertIsNone(data["closed_at"])
        self.assertIsNone(data["closed_by"])
        self.assertIsNone(data["closed_by_name"])
        audit = data["closure_audit"][-1]
        self.assertEqual(audit["action"], "reopened")
        self.assertEqual(audit["reason"], "Corrección solicitada")
        self.assertEqual(audit["actor_name"], self.teacher_a.get_username())

        self.client.logout()
        self.login(self.teacher_a.username)
        bulk = self.client.post(
            reverse("grade-bulk"),
            data=json.dumps(
                {
                    "period": self.period.pk,
                    "version": 1,
                    "grades": [
                        {
                            "enrollment": self.enroll_a.pk,
                            "evaluation": self.evaluation.pk,
                            "value": "9.00",
                        }
                    ],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(bulk.status_code, 200, bulk.content)

    def test_director_can_reopen_any_assignment(self):
        response = self.post_reopen(
            self.period, reason="Revisión de coordinación", user=self.director
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertFalse(response.json()["closed"])

    def test_secretary_cannot_close_or_reopen(self):
        self.client.logout()
        self.login(self.secretary.username)
        close = self.client.post(reverse("period-close", args=[self.period.pk]))
        self.assertEqual(close.status_code, 403)
        reopen = self.client.post(
            reverse("period-reopen", args=[self.period.pk]),
            data=json.dumps({"reason": "Intento"}),
            content_type="application/json",
        )
        self.assertEqual(reopen.status_code, 403)
        self.period.refresh_from_db()
        self.assertTrue(self.period.closed)

    def test_teacher_cannot_close_or_reopen_foreign_period(self):
        foreign = self.make_period(self.assignment_b, "Ajeno")
        self.make_evaluation(foreign)
        self.fill_grades(foreign)
        response = self.post_close(foreign, user=self.teacher_a)
        self.assertEqual(response.status_code, 404)
        foreign.closed = True
        foreign.save(update_fields=["closed"])
        response = self.post_reopen(foreign, reason="Ajeno", user=self.teacher_a)
        self.assertEqual(response.status_code, 404)


class ClosureAuditTests(E5Base):
    def test_close_reopen_close_keeps_ordered_audit_trail(self):
        period = self.make_period()
        self.make_evaluation(period)
        self.fill_grades(period)
        self.assertEqual(self.post_close(period).status_code, 200)
        self.assertEqual(self.post_reopen(period, reason="Corregir nota").status_code, 200)
        self.assertEqual(self.post_close(period).status_code, 200)

        audit = list(ClosureAudit.objects.filter(period=period))
        self.assertEqual([item.action for item in audit], ["closed", "reopened", "closed"])
        self.assertEqual([item.actor for item in audit], [self.teacher_a] * 3)
        self.assertEqual(audit[1].reason, "Corregir nota")

        self.client.logout()
        self.login(self.director.username)
        response = self.client.get(reverse("period-detail", args=[period.pk]))
        self.assertEqual(response.status_code, 200)
        actions = [item["action"] for item in response.json()["closure_audit"]]
        self.assertEqual(actions, ["closed", "reopened", "closed"])

    def test_closure_audit_action_constraint(self):
        period = self.make_period()
        with self.assertRaises(IntegrityError), transaction.atomic():
            ClosureAudit.objects.create(period=period, action="invalid", actor=self.teacher_a)


class ClosedWriteBlockTests(E5Base):
    def setUp(self):
        super().setUp()
        self.period = self.make_period()
        self.eval_rubric = self.make_evaluation(self.period, "Con rúbrica", "40.00")
        self.eval_plain = self.make_evaluation(self.period, "Sin rúbrica", "30.00")
        self.eval_other = self.make_evaluation(self.period, "Otra", "30.00")
        self.fill_grades(self.period)
        self.rubric = Rubric.objects.create(evaluation=self.eval_rubric, version=1)
        criterion = RubricCriterion.objects.create(
            rubric=self.rubric, name="Único", weight=Decimal("100.00")
        )
        self.level = RubricLevel.objects.create(
            criterion=criterion, name="Alto", points=Decimal("10.00")
        )
        self.recovery = Recovery.objects.create(
            period=self.period, enrollment=self.enroll_a, value=Decimal("5.00")
        )
        response = self.post_close(self.period)
        self.assertEqual(response.status_code, 200, response.content)

    def bulk_payload(self, enrollment=None, evaluation=None, value="9.00"):
        return {
            "period": self.period.pk,
            "version": self.period.version,
            "grades": [
                {
                    "enrollment": (enrollment or self.enroll_a).pk,
                    "evaluation": (evaluation or self.eval_plain).pk,
                    "value": value,
                }
            ],
        }

    def test_grade_bulk_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("grade-bulk"),
            data=json.dumps(self.bulk_payload()),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")
        self.assertEqual(
            Grade.objects.get(evaluation=self.eval_plain, enrollment=self.enroll_a).value,
            Decimal("8.00"),
        )

    def test_recovery_post_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("recovery-list"),
            data=json.dumps(
                {"period": self.period.pk, "enrollment": self.enroll_a2.pk, "value": "6.00"}
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")

    def test_recovery_patch_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.patch(
            reverse("recovery-detail", args=[self.recovery.pk]),
            data=json.dumps({"value": "4.00"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")
        self.recovery.refresh_from_db()
        self.assertEqual(self.recovery.value, Decimal("5.00"))

    def test_rubric_post_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("rubric-list"),
            data=json.dumps(
                {
                    "evaluation": self.eval_plain.pk,
                    "criteria": [
                        {
                            "name": "Único",
                            "weight": "100.00",
                            "levels": [{"name": "Alto", "points": "10.00"}],
                        }
                    ],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")

    def test_rubric_put_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.put(
            reverse("rubric-detail", args=[self.rubric.pk]),
            data=json.dumps(
                {
                    "evaluation": self.eval_rubric.pk,
                    "criteria": [
                        {
                            "name": "Cambiado",
                            "weight": "100.00",
                            "levels": [{"name": "Alto", "points": "10.00"}],
                        }
                    ],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")
        self.rubric.refresh_from_db()
        self.assertEqual(self.rubric.version, 1)

    def test_rubric_evaluation_post_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        criterion = self.rubric.criteria.get()
        response = self.client.post(
            reverse("rubric-evaluation-list"),
            data=json.dumps(
                {
                    "evaluation": self.eval_rubric.pk,
                    "enrollment": self.enroll_a.pk,
                    "selections": [{"criterion": criterion.pk, "level": self.level.pk}],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")
        self.assertFalse(
            RubricEvaluation.objects.filter(
                evaluation=self.eval_rubric, enrollment=self.enroll_a
            ).exists()
        )

    def test_evaluation_post_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("evaluation-list"),
            data=json.dumps({"period": self.period.pk, "name": "Nueva", "weight": "0.01"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")

    def test_evaluation_patch_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.patch(
            reverse("evaluation-detail", args=[self.eval_plain.pk]),
            data=json.dumps({"name": "Renombrada"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")
        self.eval_plain.refresh_from_db()
        self.assertEqual(self.eval_plain.name, "Sin rúbrica")

    def test_period_patch_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.patch(
            reverse("period-detail", args=[self.period.pk]),
            data=json.dumps({"name": "Renombrado"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")
        self.period.refresh_from_db()
        self.assertEqual(self.period.name, "Trimestre 1")

    def test_import_grades_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        csv_content = f"NIE,nota\n{self.enroll_a.student.nie},9.00\n"
        response = self.client.post(
            reverse("evaluation-import-grades", args=[self.eval_plain.pk]),
            {"file": SimpleUploadedFile("notas.csv", csv_content.encode("utf-8"))},
            format="multipart",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")

    def test_import_rubric_blocked(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        csv_content = "criterio,peso,nivel,puntos,descripcion\nÚnico,100,Alto,10,\n"
        response = self.client.post(
            reverse("evaluation-import-rubric", args=[self.eval_plain.pk]),
            {"file": SimpleUploadedFile("rubrica.csv", csv_content.encode("utf-8"))},
            format="multipart",
        )
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "period_closed")

    def test_reads_are_still_allowed(self):
        self.client.logout()
        self.login(self.secretary.username)
        self.assertEqual(
            self.client.get(reverse("period-detail", args=[self.period.pk])).status_code, 200
        )
        self.assertEqual(self.client.get(reverse("evaluation-list")).status_code, 200)
        self.assertEqual(self.client.get(reverse("grade-list")).status_code, 200)
        report = self.client.get(reverse("assignment-report", args=[self.assignment_a.pk]))
        self.assertEqual(report.status_code, 200, report.content)
        self.assertTrue(report.json()["periods"][0]["closed"])

    def test_attendance_is_not_blocked_by_period_closure(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("attendance-session-list"),
            data=json.dumps(
                {
                    "assignment": self.assignment_a.pk,
                    "date": "2026-10-15",
                    "shift": "morning",
                    "entries": [],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(AttendanceSession.objects.count(), 1)

    def test_other_open_period_can_still_be_written(self):
        other = self.make_period(name="Trimestre 2")
        other_evaluation = self.make_evaluation(other, "Examen", "100.00")
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("grade-bulk"),
            data=json.dumps(
                {
                    "period": other.pk,
                    "version": other.version,
                    "grades": [
                        {
                            "enrollment": self.enroll_a.pk,
                            "evaluation": other_evaluation.pk,
                            "value": "7.00",
                        }
                    ],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200, response.content)


class ReportTests(E5Base):
    def setUp(self):
        super().setUp()
        self.period1 = self.make_period(name="Trimestre 1")
        self.period2 = self.make_period(name="Trimestre 2")
        self.eval1 = self.make_evaluation(self.period1, "Examen 1", "100.00")
        self.eval2 = self.make_evaluation(self.period2, "Examen 2", "100.00")
        self.set_grade(self.eval1, self.enroll_a, "8.00")
        self.set_grade(self.eval1, self.enroll_a2, "7.00")
        self.set_grade(self.eval2, self.enroll_a, "5.00")
        Recovery.objects.create(
            period=self.period2, enrollment=self.enroll_a, value=Decimal("8.00")
        )
        self.assertEqual(self.post_close(self.period1).status_code, 200)

    def report(self, user=None):
        self.client.logout()
        self.login((user or self.teacher_a).username)
        return self.client.get(reverse("assignment-report", args=[self.assignment_a.pk]))

    def student(self, data, enrollment=None):
        return next(
            item
            for item in data["students"]
            if item["enrollment"] == (enrollment or self.enroll_a).pk
        )

    def test_report_structure_and_recovery_applied(self):
        response = self.report()
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertEqual(data["rule_version"], 1)
        self.assertEqual(
            data["assignment"],
            {
                "id": self.assignment_a.pk,
                "subject_name": "Matemática E5",
                "section_name": "1° A (2026 E5)",
                "academic_year_name": "2026 E5",
                "is_modular": False,
            },
        )
        self.assertFalse(data["is_modular"])
        self.assertEqual(
            [(period["name"], period["closed"], period["complete"]) for period in data["periods"]],
            [("Trimestre 1", True, True), ("Trimestre 2", False, True)],
        )

        ana = self.student(data)
        self.assertEqual(ana["final"], 7.0)
        self.assertTrue(ana["passed"])
        first, second = ana["periods"]
        self.assertEqual(first["period_id"], self.period1.pk)
        self.assertEqual(first["raw"], 8.0)
        self.assertIsNone(first["recovery"])
        self.assertEqual(first["total"], 8.0)
        self.assertFalse(first["pending"])
        self.assertEqual(second["period_id"], self.period2.pk)
        self.assertEqual(second["raw"], 5.0)
        self.assertEqual(second["recovery"], 6.0)
        self.assertEqual(second["total"], 6.0)
        self.assertFalse(second["pending"])

    def test_pending_period_is_explicit_and_counts_as_zero_in_pf(self):
        data = self.report().json()
        beto = self.student(data, self.enroll_a2)
        second = beto["periods"][1]
        self.assertIsNone(second["raw"])
        self.assertIsNone(second["recovery"])
        self.assertIsNone(second["total"])
        self.assertTrue(second["pending"])
        self.assertEqual(beto["final"], 3.5)
        self.assertFalse(beto["passed"])

    def test_modular_assignment_reports_no_pf(self):
        module = self.make_period(assignment=self.modular_assignment, name="Mod.3.6")
        evaluation = self.make_evaluation(module, "Actividad", "100.00")
        for enrollment in self.active_enrollments(self.modular_assignment):
            self.set_grade(evaluation, enrollment, "8.50")
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.get(reverse("assignment-report", args=[self.modular_assignment.pk]))
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertTrue(data["is_modular"])
        self.assertTrue(data["assignment"]["is_modular"])
        student = data["students"][0]
        self.assertIsNone(student["final"])
        self.assertIsNone(student["passed"])
        self.assertEqual(student["periods"][0]["total"], 8.5)

    def test_report_reconciles_with_results_endpoint(self):
        report_data = self.report().json()
        results = self.client.get(reverse("assignment-results", args=[self.assignment_a.pk]))
        self.assertEqual(results.status_code, 200, results.content)
        results_data = results.json()
        self.assertEqual(
            [period["complete"] for period in results_data["periods"]],
            [period["complete"] for period in report_data["periods"]],
        )
        for report_student in report_data["students"]:
            result_student = next(
                item
                for item in results_data["students"]
                if item["enrollment"] == report_student["enrollment"]
            )
            self.assertEqual(report_student["final"], result_student["final"])
            self.assertEqual(report_student["passed"], result_student["passed"])
            totals = {str(item["period_id"]): item["total"] for item in report_student["periods"]}
            self.assertEqual(totals, result_student["period_totals"])

    def test_report_csv_matches_contract(self):
        response = self.client.get(reverse("assignment-report-export", args=[self.assignment_a.pk]))
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response["Content-Type"], "text/csv; charset=utf-8")
        lines = response.content.decode("utf-8").splitlines()
        self.assertEqual(
            lines[0],
            "NIE,estudiante,Trimestre 1,Trimestre 2,PF,estado",
        )
        self.assertIn(f"{self.enroll_a.student.nie},Ana Álvarez,8.00,6.00,7.00,Aprobado", lines)
        self.assertIn(f"{self.enroll_a2.student.nie},Beto Benítez,7.00,0.00,3.50,Reprobado", lines)

    def test_report_csv_mitigates_formulas(self):
        self.enroll_a.student.first_name = "=Ana"
        self.enroll_a.student.save(update_fields=["first_name"])
        response = self.client.get(reverse("assignment-report-export", args=[self.assignment_a.pk]))
        content = response.content.decode("utf-8")
        self.assertIn("'=Ana Álvarez", content)

    def test_teacher_foreign_report_is_404(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.get(reverse("assignment-report", args=[self.assignment_b.pk]))
        self.assertEqual(response.status_code, 404)
        export = self.client.get(reverse("assignment-report-export", args=[self.assignment_b.pk]))
        self.assertEqual(export.status_code, 404)

    def test_anonymous_report_is_401(self):
        self.client.logout()
        self.assertEqual(
            self.client.get(reverse("assignment-report", args=[self.assignment_a.pk])).status_code,
            401,
        )


class SectionReportTests(E5Base):
    def setUp(self):
        super().setUp()
        self.assignment_a2 = Assignment.objects.create(
            teacher=self.teacher_a, subject=self.science, section=self.section_a
        )
        self.assignment_a3 = Assignment.objects.create(
            teacher=self.teacher_b, subject=self.language, section=self.section_a
        )
        self.math_period = self.make_period(self.assignment_a, "Trimestre 1")
        self.math_eval = self.make_evaluation(self.math_period, "Examen", "100.00")
        self.science_period = self.make_period(self.assignment_a2, "Trimestre 1")
        self.science_eval = self.make_evaluation(self.science_period, "Examen", "100.00")
        self.language_period = self.make_period(self.assignment_a3, "Trimestre 1")
        self.language_eval = self.make_evaluation(self.language_period, "Examen", "100.00")
        self.set_grade(self.math_eval, self.enroll_a, "8.00")
        self.set_grade(self.math_eval, self.enroll_a2, "7.00")
        self.set_grade(self.science_eval, self.enroll_a, "6.00")
        self.set_grade(self.language_eval, self.enroll_a, "9.00")
        self.set_grade(self.language_eval, self.enroll_a2, "9.00")

    def section_report(self, user=None, section=None):
        self.client.logout()
        self.login((user or self.teacher_a).username)
        return self.client.get(reverse("section-report", args=[(section or self.section_a).pk]))

    def test_matrix_and_pending(self):
        response = self.section_report()
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertEqual(
            data["section"],
            {"id": self.section_a.pk, "name": "1° A", "academic_year_name": "2026 E5"},
        )
        self.assertEqual(
            data["assignments"],
            [
                {"id": self.assignment_a2.pk, "subject_name": "Ciencias E5"},
                {"id": self.assignment_a.pk, "subject_name": "Matemática E5"},
            ],
        )
        ana = next(item for item in data["students"] if item["enrollment"] == self.enroll_a.pk)
        beto = next(item for item in data["students"] if item["enrollment"] == self.enroll_a2.pk)
        self.assertEqual(
            ana["finals"], {str(self.assignment_a2.pk): 6.0, str(self.assignment_a.pk): 8.0}
        )
        self.assertEqual(ana["pending_assignments"], [])
        self.assertFalse(ana["pending"])
        self.assertEqual(
            beto["finals"], {str(self.assignment_a2.pk): 0.0, str(self.assignment_a.pk): 7.0}
        )
        self.assertEqual(beto["pending_assignments"], [str(self.assignment_a2.pk)])
        self.assertTrue(beto["pending"])

    def test_teacher_only_sees_own_assignments(self):
        data = self.section_report().json()
        assignment_ids = {item["id"] for item in data["assignments"]}
        self.assertEqual(assignment_ids, {self.assignment_a.pk, self.assignment_a2.pk})
        ana = next(item for item in data["students"] if item["enrollment"] == self.enroll_a.pk)
        self.assertNotIn(str(self.assignment_a3.pk), ana["finals"])

    def test_secretary_sees_all_assignments(self):
        data = self.section_report(user=self.secretary).json()
        assignment_ids = {item["id"] for item in data["assignments"]}
        self.assertEqual(
            assignment_ids, {self.assignment_a.pk, self.assignment_a2.pk, self.assignment_a3.pk}
        )

    def test_teacher_foreign_section_is_404(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.get(reverse("section-report", args=[self.section_b.pk]))
        self.assertEqual(response.status_code, 404)
        export = self.client.get(reverse("section-report-export", args=[self.section_b.pk]))
        self.assertEqual(export.status_code, 404)

    def test_section_csv_matrix(self):
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.get(reverse("section-report-export", args=[self.section_a.pk]))
        self.assertEqual(response.status_code, 200, response.content)
        lines = response.content.decode("utf-8").splitlines()
        self.assertEqual(lines[0], "NIE,estudiante,Ciencias E5,Matemática E5,estado")
        self.assertIn(f"{self.enroll_a.student.nie},Ana Álvarez,6.00,8.00,Aprobado", lines)
        self.assertIn(f"{self.enroll_a2.student.nie},Beto Benítez,0.00,7.00,Reprobado", lines)

    def test_section_csv_mitigates_formulas(self):
        self.enroll_a2.student.first_name = "@Beto"
        self.enroll_a2.student.save(update_fields=["first_name"])
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.get(reverse("section-report-export", args=[self.section_a.pk]))
        content = response.content.decode("utf-8")
        self.assertIn("'@Beto Benítez", content)

    def test_modular_subjects_appear_in_section_report(self):
        module = self.make_period(assignment=self.modular_assignment, name="Mod.3.6")
        evaluation = self.make_evaluation(module, "Actividad", "100.00")
        self.set_grade(evaluation, self.enroll_a, "8.50")
        response = self.section_report()
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertEqual(
            [item["subject_name"] for item in data["modular_assignments"]],
            ["Taller Modular E5"],
        )
        self.assertEqual(
            data["modular_assignments"][0]["modules"], [{"id": module.pk, "name": "Mod.3.6"}]
        )
        ana = next(item for item in data["students"] if item["enrollment"] == self.enroll_a.pk)
        self.assertEqual(
            ana["modules"],
            {str(self.modular_assignment.pk): {str(module.pk): 8.5}},
        )
