import json
from datetime import date
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.db import IntegrityError, transaction
from django.test import SimpleTestCase, TestCase
from django.urls import NoReverseMatch, reverse

from core import grading
from core.models import (
    AcademicYear,
    Assignment,
    Enrollment,
    Evaluation,
    Grade,
    GradingRule,
    Period,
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


class GradingCalculationTests(SimpleTestCase):
    def test_period_total_requires_complete_weights_and_notes(self):
        evaluations = [(1, Decimal("50")), (2, Decimal("50"))]
        self.assertEqual(
            grading.period_total(evaluations, {1: Decimal("8"), 2: Decimal("9")}),
            Decimal("8.5"),
        )
        self.assertIsNone(grading.period_total(evaluations, {1: Decimal("8")}))
        self.assertIsNone(
            grading.period_total(
                [(1, Decimal("60")), (2, Decimal("50"))],
                {1: Decimal("8"), 2: Decimal("9")},
            )
        )
        self.assertIsNone(grading.period_total([], {}))

    def test_assignment_final_averages_and_rounds_half_up(self):
        self.assertEqual(
            grading.assignment_final([Decimal("8.25"), Decimal("8.25")]),
            (Decimal("8.25"), True),
        )
        self.assertEqual(
            grading.assignment_final([Decimal("8.25"), Decimal("8.26")])[0],
            Decimal("8.26"),
        )
        self.assertEqual(grading.assignment_final([Decimal("8.00"), None])[0], Decimal("4.00"))
        self.assertIsNone(grading.assignment_final([]))

    def test_assignment_final_counts_pending_periods_as_zero(self):
        self.assertEqual(
            grading.assignment_final([Decimal("8.00"), None, Decimal("7.00")]),
            (Decimal("5.00"), False),
        )
        self.assertEqual(
            grading.assignment_final([None, None]),
            (Decimal("0.00"), False),
        )
        self.assertIsNone(grading.assignment_final([]))
        self.assertEqual(grading.assignment_final([Decimal("9.00")]), (Decimal("9.00"), True))
        self.assertEqual(
            grading.assignment_final([None, Decimal("5.00"), Decimal("6.00")]),
            (Decimal("3.67"), False),
        )

    def test_passing_exact_600(self):
        self.assertEqual(grading.assignment_final([Decimal("6.00")]), (Decimal("6.00"), True))
        self.assertFalse(grading.assignment_final([Decimal("5.99")])[1])

    def test_validate_grade_value_scale_and_precision(self):
        self.assertIsNone(grading.validate_grade_value(None))
        self.assertIsNone(grading.validate_grade_value(Decimal("10.00")))
        self.assertIsNone(grading.validate_grade_value(Decimal("0.00")))
        self.assertIsNotNone(grading.validate_grade_value(Decimal("10.01")))
        self.assertIsNotNone(grading.validate_grade_value(Decimal("-0.01")))
        self.assertIsNotNone(grading.validate_grade_value(Decimal("8.255")))
        self.assertIsNotNone(grading.validate_grade_value("no-es-numero"))

    def test_validate_weight_range(self):
        self.assertIsNone(grading.validate_weight(Decimal("0.01")))
        self.assertIsNone(grading.validate_weight(Decimal("100")))
        self.assertIsNotNone(grading.validate_weight(Decimal("0")))
        self.assertIsNotNone(grading.validate_weight(Decimal("100.01")))


class E3Base(TestCase):
    @classmethod
    def setUpTestData(cls):
        for name in ROLE_NAMES:
            Group.objects.create(name=name)
        cls.year = AcademicYear.objects.create(
            name="2026 E3", start_date=date(2026, 1, 1), end_date=date(2026, 12, 31)
        )
        cls.section_a = Section.objects.create(academic_year=cls.year, grade="1°", name="A")
        cls.section_b = Section.objects.create(academic_year=cls.year, grade="1°", name="B")
        cls.subject = Subject.objects.create(name="Matemática E3")
        cls.modular_subject = Subject.objects.create(
            name="Taller Modular E3", kind=Subject.KIND_MODULAR
        )
        cls.teacher_a = cls.make_user("docente.e3.a", ROLE_TEACHER)
        cls.teacher_b = cls.make_user("docente.e3.b", ROLE_TEACHER)
        cls.director = cls.make_user("direccion.e3", ROLE_DIRECTOR)
        cls.subdirector = cls.make_user("subdireccion.e3", ROLE_SUBDIRECTOR)
        cls.secretary = cls.make_user("secretaria.e3", ROLE_SECRETARY)
        cls.assignment_a = Assignment.objects.create(
            teacher=cls.teacher_a, subject=cls.subject, section=cls.section_a
        )
        cls.assignment_b = Assignment.objects.create(
            teacher=cls.teacher_b, subject=cls.subject, section=cls.section_b
        )
        cls.modular_assignment_a = Assignment.objects.create(
            teacher=cls.teacher_a, subject=cls.modular_subject, section=cls.section_a
        )
        cls.modular_assignment_b = Assignment.objects.create(
            teacher=cls.teacher_b, subject=cls.modular_subject, section=cls.section_b
        )
        cls.enroll_a = cls.make_enrollment("920000001", "Ana", "Álvarez", cls.section_a)
        cls.enroll_a2 = cls.make_enrollment("920000002", "Beto", "Benítez", cls.section_a)
        cls.enroll_b = cls.make_enrollment("920000003", "Carla", "Castro", cls.section_b)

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

    def make_evaluation(self, period, name="Examen", weight="50.00"):
        return Evaluation.objects.create(period=period, name=name, weight=Decimal(weight))


class PeriodTests(E3Base):
    def test_teacher_creates_module_for_own_assignment(self):
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("period-list"),
            data=json.dumps({"assignment": self.modular_assignment_a.pk, "name": "Mod.1"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        data = response.json()
        self.assertEqual(data["version"], 1)
        self.assertEqual(data["weight_total"], 0.0)
        self.assertFalse(data["complete"])

    def test_regular_subject_rejects_period_creation(self):
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("period-list"),
            data=json.dumps({"assignment": self.assignment_a.pk, "name": "Trimestre 1"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400, response.content)

    def test_teacher_cannot_create_period_for_other_assignment(self):
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("period-list"),
            data=json.dumps({"assignment": self.modular_assignment_b.pk, "name": "Mod.1"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 404)

    def test_teacher_patch_of_foreign_period_is_404(self):
        period = self.make_period(assignment=self.assignment_b, name="Ajeno")
        self.login(self.teacher_a.username)
        response = self.client.patch(
            reverse("period-detail", args=[period.pk]),
            data=json.dumps({"name": "Cambiado"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 404)

    def test_period_name_unique_per_assignment(self):
        self.login(self.director.username)
        payload = {"assignment": self.modular_assignment_a.pk, "name": "Mod.1"}
        first = self.client.post(
            reverse("period-list"), data=json.dumps(payload), content_type="application/json"
        )
        self.assertEqual(first.status_code, 201, first.content)
        duplicate = self.client.post(
            reverse("period-list"), data=json.dumps(payload), content_type="application/json"
        )
        self.assertEqual(duplicate.status_code, 400)

    def test_secretary_reads_but_cannot_create_period(self):
        self.make_period()
        self.login(self.secretary.username)
        self.assertEqual(self.client.get(reverse("period-list")).status_code, 200)
        response = self.client.post(
            reverse("period-list"),
            data=json.dumps({"assignment": self.assignment_a.pk, "name": "X"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 403)

    def test_director_manages_periods_of_any_assignment(self):
        self.login(self.director.username)
        response = self.client.post(
            reverse("period-list"),
            data=json.dumps({"assignment": self.modular_assignment_b.pk, "name": "Mod. B"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)

    def test_academic_period_propagates_to_regular_assignments(self):
        self.login(self.director.username)
        response = self.client.post(
            reverse("academic-period-list"),
            data=json.dumps({"academic_year": self.year.pk, "name": "Período 1", "order": 1}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        data = response.json()
        self.assertEqual(data["propagated_periods"], 2)
        self.assertTrue(
            Period.objects.filter(
                assignment=self.assignment_a, academic_period_id=data["id"]
            ).exists()
        )
        self.assertTrue(
            Period.objects.filter(
                assignment=self.assignment_b, academic_period_id=data["id"]
            ).exists()
        )
        self.assertFalse(
            Period.objects.filter(
                assignment=self.modular_assignment_a, academic_period_id=data["id"]
            ).exists()
        )


class EvaluationTests(E3Base):
    def setUp(self):
        super().setUp()
        self.period = self.make_period()

    def test_create_evaluation_and_weight_sum_limit(self):
        self.login(self.teacher_a.username)
        first = self.client.post(
            reverse("evaluation-list"),
            data=json.dumps({"period": self.period.pk, "name": "Examen 1", "weight": "60.00"}),
            content_type="application/json",
        )
        self.assertEqual(first.status_code, 201, first.content)
        second = self.client.post(
            reverse("evaluation-list"),
            data=json.dumps({"period": self.period.pk, "name": "Examen 2", "weight": "50.00"}),
            content_type="application/json",
        )
        self.assertEqual(second.status_code, 400)
        self.assertIn("weight", second.json())

    def test_weight_out_of_range_rejected(self):
        self.login(self.teacher_a.username)
        for weight in ("0.00", "100.01", "-1.00"):
            with self.subTest(weight=weight):
                response = self.client.post(
                    reverse("evaluation-list"),
                    data=json.dumps({"period": self.period.pk, "name": "E", "weight": weight}),
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 400, response.content)

    def test_evaluation_for_foreign_period_is_404(self):
        self.login(self.teacher_a.username)
        other_period = self.make_period(assignment=self.assignment_b, name="Otro")
        response = self.client.post(
            reverse("evaluation-list"),
            data=json.dumps({"period": other_period.pk, "name": "E", "weight": "50.00"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 404)

    def test_editing_weight_cannot_exceed_100(self):
        self.login(self.teacher_a.username)
        evaluation = self.make_evaluation(self.period, "E1", "60.00")
        self.make_evaluation(self.period, "E2", "30.00")
        response = self.client.patch(
            reverse("evaluation-detail", args=[evaluation.pk]),
            data=json.dumps({"weight": "80.00"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)


class GradeBulkTests(E3Base):
    def setUp(self):
        super().setUp()
        self.period = self.make_period()
        self.e1 = self.make_evaluation(self.period, "Parcial 1", "50.00")
        self.e2 = self.make_evaluation(self.period, "Parcial 2", "50.00")

    def bulk(self, user, version=1, cells=None):
        self.client.logout()
        self.login(user.username)
        return self.client.post(
            reverse("grade-bulk"),
            data=json.dumps(
                {
                    "period": self.period.pk,
                    "version": version,
                    "grades": cells
                    or [
                        {
                            "enrollment": self.enroll_a.pk,
                            "evaluation": self.e1.pk,
                            "value": "8.00",
                        }
                    ],
                }
            ),
            content_type="application/json",
        )

    def test_teacher_sets_grade_and_version_increments(self):
        response = self.bulk(self.teacher_a)
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertEqual(data["version"], 2)
        self.assertEqual(len(data["grades"]), 1)
        self.assertEqual(data["grades"][0]["value"], 8.0)

    def test_null_value_clears_grade_to_pending(self):
        self.bulk(
            self.teacher_a,
            cells=[{"enrollment": self.enroll_a.pk, "evaluation": self.e1.pk, "value": "7.50"}],
        )
        self.assertEqual(Grade.objects.count(), 1)
        response = self.bulk(
            self.teacher_a,
            version=2,
            cells=[{"enrollment": self.enroll_a.pk, "evaluation": self.e1.pk, "value": None}],
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(Grade.objects.count(), 0)
        self.assertEqual(response.json()["version"], 3)

    def test_delta_leaves_unmentioned_cells_intact(self):
        self.bulk(
            self.teacher_a,
            cells=[{"enrollment": self.enroll_a.pk, "evaluation": self.e1.pk, "value": "7.50"}],
        )
        response = self.bulk(
            self.teacher_a,
            version=2,
            cells=[{"enrollment": self.enroll_a.pk, "evaluation": self.e2.pk, "value": "6.00"}],
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(Grade.objects.count(), 2)
        self.assertEqual(Grade.objects.get(evaluation=self.e1).value, Decimal("7.50"))

    def test_stale_version_conflicts_without_overwrite(self):
        self.assertEqual(self.bulk(self.teacher_a).status_code, 200)
        stale = self.bulk(self.director, version=1)
        self.assertEqual(stale.status_code, 409)
        self.assertEqual(stale.json()["code"], "grading_conflict")
        self.assertEqual(stale.json()["current_version"], 2)
        self.assertEqual(
            Grade.objects.get(evaluation=self.e1, enrollment=self.enroll_a).value,
            Decimal("8.00"),
        )

    def test_grade_out_of_scale_or_precision_rejected(self):
        self.login(self.teacher_a.username)
        for value in ("10.01", "-0.01", "8.255"):
            with self.subTest(value=value):
                response = self.client.post(
                    reverse("grade-bulk"),
                    data=json.dumps(
                        {
                            "period": self.period.pk,
                            "version": 1,
                            "grades": [
                                {
                                    "enrollment": self.enroll_a.pk,
                                    "evaluation": self.e1.pk,
                                    "value": value,
                                }
                            ],
                        }
                    ),
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 400, response.content)
        self.assertEqual(Grade.objects.count(), 0)

    def test_enrollment_must_be_active_and_in_section(self):
        response = self.bulk(
            self.teacher_a,
            cells=[{"enrollment": self.enroll_b.pk, "evaluation": self.e1.pk, "value": "8.00"}],
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("grades", response.json())

    def test_evaluation_must_belong_to_period(self):
        other_period = self.make_period(self.assignment_b, "Otro")
        other_eval = self.make_evaluation(other_period, "Otra", "100.00")
        response = self.bulk(
            self.teacher_a,
            cells=[{"enrollment": self.enroll_a.pk, "evaluation": other_eval.pk, "value": "8.00"}],
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("grades", response.json())

    def test_teacher_cannot_bulk_foreign_period(self):
        other_period = self.make_period(self.assignment_b, "Ajeno")
        other_eval = self.make_evaluation(other_period, "E", "100.00")
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("grade-bulk"),
            data=json.dumps(
                {
                    "period": other_period.pk,
                    "version": 1,
                    "grades": [
                        {
                            "enrollment": self.enroll_b.pk,
                            "evaluation": other_eval.pk,
                            "value": "8.00",
                        }
                    ],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 404)

    def test_secretary_cannot_bulk(self):
        self.login(self.secretary.username)
        response = self.client.post(
            reverse("grade-bulk"),
            data=json.dumps(
                {
                    "period": self.period.pk,
                    "version": 1,
                    "grades": [
                        {
                            "enrollment": self.enroll_a.pk,
                            "evaluation": self.e1.pk,
                            "value": "8.00",
                        }
                    ],
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 403)


class ResultsTests(E3Base):
    def setUp(self):
        super().setUp()
        self.period1 = self.make_period(name="Trimestre 1")
        self.period2 = self.make_period(name="Trimestre 2")
        self.e1 = self.make_evaluation(self.period1, "Parcial 1", "100.00")
        self.e2 = self.make_evaluation(self.period2, "Parcial 2", "100.00")

    def grade(self, enrollment, evaluation, value):
        Grade.objects.create(enrollment=enrollment, evaluation=evaluation, value=Decimal(value))

    def results(self, user):
        self.client.logout()
        self.login(user.username)
        return self.client.get(reverse("assignment-results", args=[self.assignment_a.pk]))

    def student(self, data, enrollment):
        return next(item for item in data["students"] if item["enrollment"] == enrollment.pk)

    def test_rule_version_and_complete_periods(self):
        response = self.results(self.director)
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertEqual(data["rule_version"], 1)
        self.assertEqual([period["complete"] for period in data["periods"]], [True, True])

    def test_pending_period_counts_as_zero_in_pf(self):
        self.grade(self.enroll_a, self.e1, "8.00")
        response = self.results(self.teacher_a)
        student = self.student(response.json(), self.enroll_a)
        self.assertEqual(
            student["period_totals"],
            {str(self.period1.pk): 8.0, str(self.period2.pk): None},
        )
        self.assertEqual(student["final"], 4.0)
        self.assertFalse(student["passed"])

    def test_final_averages_periods_and_reports_passed(self):
        self.grade(self.enroll_a, self.e1, "8.00")
        self.grade(self.enroll_a, self.e2, "6.00")
        response = self.results(self.teacher_a)
        student = self.student(response.json(), self.enroll_a)
        self.assertEqual(
            student["period_totals"],
            {str(self.period1.pk): 8.0, str(self.period2.pk): 6.0},
        )
        self.assertEqual(student["final"], 7.0)
        self.assertTrue(student["passed"])

    def test_results_expose_one_pf_that_counts_pending_periods_as_zero(self):
        self.grade(self.enroll_a, self.e1, "8.00")
        pending = self.student(self.results(self.teacher_a).json(), self.enroll_a)
        self.assertEqual(pending["final"], 4.0)
        self.assertFalse(pending["passed"])
        self.assertNotIn("preliminary", pending)
        self.assertNotIn("preliminary_passed", pending)
        self.assertNotIn("state_passed", pending)
        self.grade(self.enroll_a, self.e2, "8.00")
        complete = self.student(self.results(self.teacher_a).json(), self.enroll_a)
        self.assertEqual(complete["final"], 8.0)
        self.assertTrue(complete["passed"])
        self.client.force_login(self.teacher_a)
        Grade.objects.filter(evaluation__in=[self.e1, self.e2]).delete()
        empty = self.student(self.results(self.teacher_a).json(), self.enroll_a)
        self.assertEqual(empty["final"], 0.0)
        self.assertFalse(empty["passed"])

    def test_exact_passing_600(self):
        self.grade(self.enroll_a, self.e1, "6.00")
        self.grade(self.enroll_a, self.e2, "6.00")
        student = self.student(self.results(self.teacher_a).json(), self.enroll_a)
        self.assertEqual(student["final"], 6.0)
        self.assertTrue(student["passed"])

    def test_incomplete_weights_do_not_publish_total(self):
        self.e1.weight = Decimal("60.00")
        self.e1.save(update_fields=["weight"])
        self.grade(self.enroll_a, self.e1, "8.00")
        self.grade(self.enroll_a, self.e2, "6.00")
        data = self.results(self.director).json()
        self.assertFalse(data["periods"][0]["complete"])
        student = self.student(data, self.enroll_a)
        self.assertIsNone(student["period_totals"][str(self.period1.pk)])
        self.assertEqual(student["final"], 3.0)

    def test_teacher_results_404_for_other_assignment(self):
        self.login(self.teacher_a.username)
        response = self.client.get(reverse("assignment-results", args=[self.assignment_b.pk]))
        self.assertEqual(response.status_code, 404)


class IntegrityTests(E3Base):
    def test_period_name_unique_per_assignment(self):
        Period.objects.create(assignment=self.assignment_a, name="T1")
        with self.assertRaises(IntegrityError), transaction.atomic():
            Period.objects.create(assignment=self.assignment_a, name="T1")
        Period.objects.create(assignment=self.assignment_b, name="T1")

    def test_evaluation_name_unique_per_period(self):
        period = self.make_period()
        Evaluation.objects.create(period=period, name="E", weight=Decimal("50"))
        with self.assertRaises(IntegrityError), transaction.atomic():
            Evaluation.objects.create(period=period, name="E", weight=Decimal("50"))

    def test_grade_unique_and_scale_check(self):
        period = self.make_period()
        evaluation = Evaluation.objects.create(period=period, name="E", weight=Decimal("100"))
        Grade.objects.create(evaluation=evaluation, enrollment=self.enroll_a, value=Decimal("8.00"))
        with self.assertRaises(IntegrityError), transaction.atomic():
            Grade.objects.create(
                evaluation=evaluation, enrollment=self.enroll_a, value=Decimal("9.00")
            )
        with self.assertRaises(IntegrityError), transaction.atomic():
            Grade.objects.create(
                evaluation=evaluation, enrollment=self.enroll_a2, value=Decimal("10.01")
            )

    def test_grading_rule_v1_is_seeded(self):
        rule = GradingRule.current()
        self.assertIsNotNone(rule)
        self.assertEqual(rule.version, 1)
        self.assertEqual(rule.scale_min, Decimal("0.00"))
        self.assertEqual(rule.scale_max, Decimal("10.00"))
        self.assertEqual(rule.passing_grade, Decimal("6.00"))
        self.assertEqual(rule.weighting_scheme, "period_100_equal_average")
        self.assertEqual(rule.rounding_scheme, "final_only_half_up")


class GradingRuleApiTests(E3Base):
    def setUp(self):
        self.client.force_login(self.director)

    def test_results_pf_uses_all_created_periods(self):
        period = self.make_period()
        evaluation = self.make_evaluation(period, weight="100")
        Grade.objects.create(evaluation=evaluation, enrollment=self.enroll_a, value=Decimal("9.00"))
        self.client.force_login(self.teacher_a)
        response = self.client.get(reverse("assignment-results", args=[self.assignment_a.pk]))
        self.assertEqual(response.status_code, 200)
        student = next(
            item for item in response.json()["students"] if item["enrollment"] == self.enroll_a.pk
        )
        self.assertEqual(Decimal(student["final"]), Decimal("9.00"))

    def test_grading_rule_endpoint_is_gone(self):
        with self.assertRaises(NoReverseMatch):
            reverse("grading-rule")
