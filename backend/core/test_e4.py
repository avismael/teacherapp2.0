import json
from datetime import date
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import IntegrityError, transaction
from django.test import SimpleTestCase, TestCase
from django.urls import reverse

from core import grading
from core.models import (
    AcademicYear,
    Assignment,
    Enrollment,
    Evaluation,
    Grade,
    Period,
    Recovery,
    Rubric,
    RubricEvaluation,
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


class GradingE4CalculationTests(SimpleTestCase):
    def test_rubric_score_weighted_sum(self):
        self.assertEqual(
            grading.rubric_score([(Decimal("50"), Decimal("8")), (Decimal("50"), Decimal("9"))]),
            Decimal("8.50"),
        )
        self.assertEqual(grading.rubric_score([(Decimal("100"), Decimal("0"))]), Decimal("0.00"))
        self.assertIsNone(grading.rubric_score([]))

    def test_rubric_score_rounds_half_up(self):
        # 5.55 * 50 / 100 = 2.775 -> 2.78 (mitad hacia arriba)
        self.assertEqual(grading.rubric_score([(Decimal("50"), Decimal("5.55"))]), Decimal("2.78"))
        # 5.54 * 50 / 100 = 2.77 -> 2.77
        self.assertEqual(grading.rubric_score([(Decimal("50"), Decimal("5.54"))]), Decimal("2.77"))

    def test_apply_recovery_null_safe(self):
        self.assertIsNone(grading.apply_recovery(None, Decimal("5.00")))
        self.assertEqual(grading.apply_recovery(Decimal("5.50"), None), Decimal("5.50"))

    def test_apply_recovery_caps_at_six_and_replaces_only_if_higher(self):
        self.assertEqual(grading.apply_recovery(Decimal("5.50"), Decimal("8.00")), Decimal("6.00"))
        self.assertEqual(grading.apply_recovery(Decimal("5.50"), Decimal("5.00")), Decimal("5.50"))
        self.assertEqual(grading.apply_recovery(Decimal("5.50"), Decimal("5.60")), Decimal("5.60"))
        # No elegible: subtotal >= passing
        self.assertEqual(grading.apply_recovery(Decimal("6.00"), Decimal("9.00")), Decimal("6.00"))
        self.assertEqual(grading.apply_recovery(Decimal("7.00"), Decimal("9.00")), Decimal("7.00"))


class E4Base(TestCase):
    @classmethod
    def setUpTestData(cls):
        for name in ROLE_NAMES:
            Group.objects.create(name=name)
        cls.year = AcademicYear.objects.create(
            name="2026 E4", start_date=date(2026, 1, 1), end_date=date(2026, 12, 31)
        )
        cls.section_a = Section.objects.create(academic_year=cls.year, grade="1°", name="A")
        cls.section_b = Section.objects.create(academic_year=cls.year, grade="1°", name="B")
        cls.subject = Subject.objects.create(name="Matemática E4")
        cls.teacher_a = cls.make_user("docente.e4.a", ROLE_TEACHER)
        cls.teacher_b = cls.make_user("docente.e4.b", ROLE_TEACHER)
        cls.director = cls.make_user("direccion.e4", ROLE_DIRECTOR)
        cls.subdirector = cls.make_user("subdireccion.e4", ROLE_SUBDIRECTOR)
        cls.secretary = cls.make_user("secretaria.e4", ROLE_SECRETARY)
        cls.assignment_a = Assignment.objects.create(
            teacher=cls.teacher_a, subject=cls.subject, section=cls.section_a
        )
        cls.assignment_b = Assignment.objects.create(
            teacher=cls.teacher_b, subject=cls.subject, section=cls.section_b
        )
        cls.enroll_a = cls.make_enrollment("930000001", "Ana", "Álvarez", cls.section_a)
        cls.enroll_a2 = cls.make_enrollment("930000002", "Beto", "Benítez", cls.section_a)
        cls.enroll_b = cls.make_enrollment("930000003", "Carla", "Castro", cls.section_b)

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

    def rubric_payload(self, evaluation, criteria=None):
        return {
            "evaluation": evaluation.pk,
            "criteria": criteria
            or [
                {
                    "name": "Presentación",
                    "weight": "50.00",
                    "levels": [
                        {"name": "Excelente", "description": "Completo", "points": "10.00"},
                        {"name": "Pobre", "description": "", "points": "2.00"},
                    ],
                },
                {
                    "name": "Contenido",
                    "weight": "50.00",
                    "levels": [
                        {"name": "Excelente", "points": "10.00"},
                        {"name": "Pobre", "points": "0.00"},
                    ],
                },
            ],
        }


class RubricEndpointTests(E4Base):
    def setUp(self):
        super().setUp()
        self.period = self.make_period()
        self.evaluation = self.make_evaluation(self.period)

    def post_rubric(self, user, evaluation=None, payload=None):
        self.client.logout()
        self.login(user.username)
        return self.client.post(
            reverse("rubric-list"),
            data=json.dumps(payload or self.rubric_payload(evaluation or self.evaluation)),
            content_type="application/json",
        )

    def test_teacher_creates_rubric_version_1(self):
        response = self.post_rubric(self.teacher_a)
        self.assertEqual(response.status_code, 201, response.content)
        data = response.json()
        self.assertEqual(data["version"], 1)
        self.assertEqual(len(data["criteria"]), 2)
        self.assertEqual(data["criteria"][0]["weight"], 50.0)
        self.assertEqual(len(data["criteria"][0]["levels"]), 2)

    def test_weights_must_sum_100(self):
        payload = self.rubric_payload(self.evaluation)
        payload["criteria"][0]["weight"] = "40.00"
        response = self.post_rubric(self.teacher_a, payload=payload)
        self.assertEqual(response.status_code, 400)
        self.assertIn("criteria", response.json())

    def test_duplicate_criterion_names_rejected(self):
        payload = self.rubric_payload(self.evaluation)
        payload["criteria"][1]["name"] = "Presentación"
        response = self.post_rubric(self.teacher_a, payload=payload)
        self.assertEqual(response.status_code, 400)

    def test_points_out_of_range_rejected(self):
        payload = self.rubric_payload(self.evaluation)
        payload["criteria"][0]["levels"][0]["points"] = "10.01"
        response = self.post_rubric(self.teacher_a, payload=payload)
        self.assertEqual(response.status_code, 400)

    def test_get_returns_empty_when_no_rubric(self):
        self.login(self.teacher_a.username)
        response = self.client.get(reverse("rubric-list"), {"evaluation": self.evaluation.pk})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [])

    def test_teacher_foreign_rubric_write_is_404(self):
        other_period = self.make_period(self.assignment_b, "Ajeno")
        other_evaluation = self.make_evaluation(other_period, "Otro")
        response = self.post_rubric(self.teacher_a, evaluation=other_evaluation)
        self.assertEqual(response.status_code, 404)

    def test_secretary_reads_but_cannot_write(self):
        self.post_rubric(self.teacher_a)
        self.login(self.secretary.username)
        self.assertEqual(self.client.get(reverse("rubric-list")).status_code, 200)
        response = self.client.post(
            reverse("rubric-list"),
            data=json.dumps(self.rubric_payload(self.evaluation)),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 403)

    def test_put_replaces_and_increments_version(self):
        created = self.post_rubric(self.teacher_a)
        rubric_id = created.json()["id"]
        payload = self.rubric_payload(
            self.evaluation,
            criteria=[
                {
                    "name": "Solo",
                    "weight": "100.00",
                    "levels": [{"name": "Único", "points": "10.00"}],
                }
            ],
        )
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.put(
            reverse("rubric-detail", args=[rubric_id]),
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertEqual(data["version"], 2)
        self.assertEqual([c["name"] for c in data["criteria"]], ["Solo"])
        self.assertEqual(Rubric.objects.get(pk=rubric_id).version, 2)


class RubricEvaluationTests(E4Base):
    def setUp(self):
        super().setUp()
        self.period = self.make_period()
        self.evaluation = self.make_evaluation(self.period)
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("rubric-list"),
            data=json.dumps(self.rubric_payload(self.evaluation)),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        self.rubric = Rubric.objects.get(evaluation=self.evaluation)
        self.criteria = {c.name: c for c in self.rubric.criteria.all()}

    def level(self, criterion_name, level_name):
        return self.criteria[criterion_name].levels.get(name=level_name)

    def evaluate(self, selections):
        self.client.logout()
        self.login(self.teacher_a.username)
        return self.client.post(
            reverse("rubric-evaluation-list"),
            data=json.dumps(
                {
                    "evaluation": self.evaluation.pk,
                    "enrollment": self.enroll_a.pk,
                    "selections": selections,
                }
            ),
            content_type="application/json",
        )

    def test_post_computes_score_and_updates_grade(self):
        selections = [
            {
                "criterion": self.criteria["Presentación"].pk,
                "level": self.level("Presentación", "Excelente").pk,
            },
            {
                "criterion": self.criteria["Contenido"].pk,
                "level": self.level("Contenido", "Excelente").pk,
            },
        ]
        response = self.evaluate(selections)
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        # 10*50/100 + 10*50/100 = 10.00
        self.assertEqual(data["score"], 10.0)
        self.assertEqual(data["rubric_version"], 1)
        self.assertEqual(len(data["selections"]), 2)
        grade = Grade.objects.get(evaluation=self.evaluation, enrollment=self.enroll_a)
        self.assertEqual(grade.value, Decimal("10.00"))

    def test_score_uses_level_points(self):
        selections = [
            {
                "criterion": self.criteria["Presentación"].pk,
                "level": self.level("Presentación", "Pobre").pk,
            },
            {
                "criterion": self.criteria["Contenido"].pk,
                "level": self.level("Contenido", "Excelente").pk,
            },
        ]
        response = self.evaluate(selections)
        self.assertEqual(response.status_code, 200, response.content)
        # 2*50/100 + 10*50/100 = 6.00
        self.assertEqual(response.json()["score"], 6.0)

    def test_must_choose_exactly_one_level_per_criterion(self):
        selections = [
            {
                "criterion": self.criteria["Presentación"].pk,
                "level": self.level("Presentación", "Excelente").pk,
            },
        ]
        response = self.evaluate(selections)
        self.assertEqual(response.status_code, 400)

    def test_reevaluate_overwrites(self):
        selections = [
            {
                "criterion": self.criteria["Presentación"].pk,
                "level": self.level("Presentación", "Excelente").pk,
            },
            {
                "criterion": self.criteria["Contenido"].pk,
                "level": self.level("Contenido", "Excelente").pk,
            },
        ]
        self.assertEqual(self.evaluate(selections).status_code, 200)
        selections[0]["level"] = self.level("Presentación", "Pobre").pk
        response = self.evaluate(selections)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["score"], 6.0)
        self.assertEqual(RubricEvaluation.objects.filter(evaluation=self.evaluation).count(), 1)

    def test_enrollment_must_be_active_in_section(self):
        selections = [
            {
                "criterion": self.criteria["Presentación"].pk,
                "level": self.level("Presentación", "Excelente").pk,
            },
            {
                "criterion": self.criteria["Contenido"].pk,
                "level": self.level("Contenido", "Excelente").pk,
            },
        ]
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("rubric-evaluation-list"),
            data=json.dumps(
                {
                    "evaluation": self.evaluation.pk,
                    "enrollment": self.enroll_b.pk,
                    "selections": selections,
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)

    def test_get_lists_by_evaluation(self):
        self.evaluate(
            [
                {
                    "criterion": self.criteria["Presentación"].pk,
                    "level": self.level("Presentación", "Excelente").pk,
                },
                {
                    "criterion": self.criteria["Contenido"].pk,
                    "level": self.level("Contenido", "Excelente").pk,
                },
            ]
        )
        self.client.logout()
        self.login(self.director.username)
        response = self.client.get(
            reverse("rubric-evaluation-list"), {"evaluation": self.evaluation.pk}
        )
        self.assertEqual(response.status_code, 200)
        results = response.json()["results"]
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["student_nie"], self.enroll_a.student.nie)


class RubricVersioningTests(E4Base):
    def test_editing_rubric_does_not_recalculate_prior_evaluation(self):
        self.login(self.teacher_a.username)
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        response = self.client.post(
            reverse("rubric-list"),
            data=json.dumps(self.rubric_payload(evaluation)),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        rubric = Rubric.objects.get(evaluation=evaluation)
        criteria = {c.name: c for c in rubric.criteria.all()}
        selections = [
            {
                "criterion": criteria["Presentación"].pk,
                "level": criteria["Presentación"].levels.get(name="Excelente").pk,
            },
            {
                "criterion": criteria["Contenido"].pk,
                "level": criteria["Contenido"].levels.get(name="Excelente").pk,
            },
        ]
        self.client.post(
            reverse("rubric-evaluation-list"),
            data=json.dumps(
                {
                    "evaluation": evaluation.pk,
                    "enrollment": self.enroll_a.pk,
                    "selections": selections,
                }
            ),
            content_type="application/json",
        )
        before = RubricEvaluation.objects.get(evaluation=evaluation, enrollment=self.enroll_a)
        self.assertEqual(before.rubric_version, 1)
        self.assertEqual(before.score, Decimal("10.00"))

        # Editar la rúbrica (reemplazo versionado)
        payload = self.rubric_payload(
            evaluation,
            criteria=[
                {
                    "name": "Único",
                    "weight": "100.00",
                    "levels": [{"name": "Único", "points": "0.00"}],
                }
            ],
        )
        response = self.client.put(
            reverse("rubric-detail", args=[rubric.pk]),
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["version"], 2)

        after = RubricEvaluation.objects.get(evaluation=evaluation, enrollment=self.enroll_a)
        self.assertEqual(after.rubric_version, 1)
        self.assertEqual(after.score, Decimal("10.00"))
        self.assertEqual(after.snapshot["rubric_version"], 1)
        self.assertEqual(len(after.snapshot["criteria"]), 2)


class RecoveryTests(E4Base):
    def setUp(self):
        super().setUp()
        self.period = self.make_period()
        self.evaluation = self.make_evaluation(self.period, "Examen", "100.00")

    def grade(self, enrollment, value):
        Grade.objects.create(
            evaluation=self.evaluation, enrollment=enrollment, value=Decimal(value)
        )

    def post_recovery(self, user, value, enrollment=None):
        self.client.logout()
        self.login(user.username)
        return self.client.post(
            reverse("recovery-list"),
            data=json.dumps(
                {
                    "period": self.period.pk,
                    "enrollment": (enrollment or self.enroll_a).pk,
                    "value": value,
                }
            ),
            content_type="application/json",
        )

    def test_recovery_caps_value_at_six(self):
        self.grade(self.enroll_a, "5.00")
        response = self.post_recovery(self.teacher_a, "8.00")
        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(response.json()["value"], 6.0)
        self.assertEqual(Recovery.objects.get(period=self.period).value, Decimal("6.00"))

    def test_recovery_not_eligible_when_subtotal_above_six(self):
        self.grade(self.enroll_a, "7.00")
        response = self.post_recovery(self.teacher_a, "6.00")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "recovery_not_eligible")

    def test_recovery_not_eligible_when_incomplete(self):
        self.grade(self.enroll_a, "5.00")
        self.evaluation.weight = Decimal("60.00")
        self.evaluation.save(update_fields=["weight"])
        response = self.post_recovery(self.teacher_a, "6.00")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "recovery_not_eligible")

    def test_retry_preserves_last_value(self):
        self.grade(self.enroll_a, "5.00")
        self.assertEqual(self.post_recovery(self.teacher_a, "5.50").status_code, 201)
        recovery = Recovery.objects.get(period=self.period, enrollment=self.enroll_a)
        self.client.logout()
        self.login(self.teacher_a.username)
        patch = self.client.patch(
            reverse("recovery-detail", args=[recovery.pk]),
            data=json.dumps({"value": "4.00"}),
            content_type="application/json",
        )
        self.assertEqual(patch.status_code, 200, patch.content)
        self.assertEqual(patch.json()["value"], 4.0)
        self.assertEqual(Recovery.objects.get(pk=recovery.pk).value, Decimal("4.00"))

    def test_recovery_applied_in_results_and_original_preserved(self):
        self.grade(self.enroll_a, "5.00")
        self.post_recovery(self.teacher_a, "6.00")
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.get(reverse("assignment-results", args=[self.assignment_a.pk]))
        self.assertEqual(response.status_code, 200, response.content)
        student = next(
            item for item in response.json()["students"] if item["enrollment"] == self.enroll_a.pk
        )
        self.assertEqual(student["period_totals"], {str(self.period.pk): 6.0})
        self.assertEqual(student["recoveries"], {str(self.period.pk): 6.0})
        self.assertEqual(student["final"], 6.0)
        self.assertTrue(student["passed"])
        # La nota original no se borra
        self.assertEqual(
            Grade.objects.get(evaluation=self.evaluation, enrollment=self.enroll_a).value,
            Decimal("5.00"),
        )

    def test_recovery_lower_than_subtotal_does_not_raise_it(self):
        self.grade(self.enroll_a, "5.00")
        self.post_recovery(self.teacher_a, "4.00")
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.get(reverse("assignment-results", args=[self.assignment_a.pk]))
        student = next(
            item for item in response.json()["students"] if item["enrollment"] == self.enroll_a.pk
        )
        self.assertEqual(student["period_totals"], {str(self.period.pk): 5.0})

    def test_teacher_foreign_recovery_is_404(self):
        other_period = self.make_period(self.assignment_b, "Ajeno")
        other_eval = self.make_evaluation(other_period, "Otra", "100.00")
        Grade.objects.create(evaluation=other_eval, enrollment=self.enroll_b, value=Decimal("5.00"))
        self.client.logout()
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("recovery-list"),
            data=json.dumps(
                {"period": other_period.pk, "enrollment": self.enroll_b.pk, "value": "6.00"}
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 404)

    def test_secretary_cannot_write_recovery(self):
        self.grade(self.enroll_a, "5.00")
        response = self.post_recovery(self.secretary, "6.00")
        self.assertEqual(response.status_code, 403)

    def test_director_can_manage_recovery(self):
        self.grade(self.enroll_a, "5.00")
        response = self.post_recovery(self.director, "6.00")
        self.assertEqual(response.status_code, 201, response.content)


class CSVTests(E4Base):
    def setUp(self):
        super().setUp()
        self.period = self.make_period()
        self.evaluation = self.make_evaluation(self.period, "Examen", "100.00")

    def export_grades(self, user):
        self.client.logout()
        self.login(user.username)
        return self.client.post(reverse("evaluation-export-grades", args=[self.evaluation.pk]))

    def import_grades(self, user, content):
        self.client.logout()
        self.login(user.username)
        return self.client.post(
            reverse("evaluation-import-grades", args=[self.evaluation.pk]),
            {"file": SimpleUploadedFile("notas.csv", content.encode("utf-8"))},
            format="multipart",
        )

    def test_export_grades_pending_and_valued(self):
        Grade.objects.create(
            evaluation=self.evaluation, enrollment=self.enroll_a, value=Decimal("8.50")
        )
        response = self.export_grades(self.teacher_a)
        self.assertEqual(response.status_code, 200)
        content = response.content.decode("utf-8")
        self.assertIn("NIE,nota", content)
        self.assertIn(f"{self.enroll_a.student.nie},8.50", content)
        self.assertIn(f"{self.enroll_a2.student.nie},", content)

    def test_import_grades_applies_atomically(self):
        nie_a = self.enroll_a.student.nie
        nie_a2 = self.enroll_a2.student.nie
        csv_content = f"NIE,nota\n{nie_a},8.50\n{nie_a2},\n"
        response = self.import_grades(self.teacher_a, csv_content)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["imported"], 2)
        self.assertEqual(
            Grade.objects.get(evaluation=self.evaluation, enrollment=self.enroll_a).value,
            Decimal("8.50"),
        )
        self.assertFalse(
            Grade.objects.filter(evaluation=self.evaluation, enrollment=self.enroll_a2).exists()
        )

    def test_import_grades_invalid_row_aborts_all(self):
        nie_a = self.enroll_a.student.nie
        nie_a2 = self.enroll_a2.student.nie
        csv_content = f"NIE,nota\n{nie_a},8.50\n{nie_a2},10.01\n"
        response = self.import_grades(self.teacher_a, csv_content)
        self.assertEqual(response.status_code, 400, response.content)
        self.assertIn("errors", response.json())
        self.assertEqual(Grade.objects.count(), 0)

    def test_import_grades_duplicate_nie_rejected(self):
        nie_a = self.enroll_a.student.nie
        csv_content = f"NIE,nota\n{nie_a},8.00\n{nie_a},9.00\n"
        response = self.import_grades(self.teacher_a, csv_content)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Grade.objects.count(), 0)

    def test_import_grades_foreign_nie_rejected(self):
        nie_b = self.enroll_b.student.nie
        csv_content = f"NIE,nota\n{nie_b},8.00\n"
        response = self.import_grades(self.teacher_a, csv_content)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Grade.objects.count(), 0)

    def test_export_rubric_mitigates_formulas(self):
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("rubric-list"),
            data=json.dumps(
                self.rubric_payload(
                    self.evaluation,
                    criteria=[
                        {
                            "name": "=Inyección",
                            "weight": "100.00",
                            "levels": [
                                {"name": "+Nivel", "description": "@riesgo", "points": "10.00"}
                            ],
                        }
                    ],
                )
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        export = self.client.post(reverse("evaluation-export-rubric", args=[self.evaluation.pk]))
        self.assertEqual(export.status_code, 200)
        content = export.content.decode("utf-8")
        self.assertIn("'=Inyección", content)
        self.assertIn("'+Nivel", content)
        self.assertIn("'@riesgo", content)

    def test_import_rubric_replaces_and_increments_version(self):
        self.login(self.teacher_a.username)
        response = self.client.post(
            reverse("rubric-list"),
            data=json.dumps(self.rubric_payload(self.evaluation)),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        rubric = Rubric.objects.get(evaluation=self.evaluation)
        self.assertEqual(rubric.version, 1)

        csv_content = (
            "criterio,peso,nivel,puntos,descripcion\n"
            "Contenido,60,Alto,10,Completo\n"
            "Contenido,60,Bajo,0,\n"
            "Forma,40,Alto,10,\n"
            "Forma,40,Bajo,0,\n"
        )
        response = self.client.post(
            reverse("evaluation-import-rubric", args=[self.evaluation.pk]),
            {"file": SimpleUploadedFile("rubrica.csv", csv_content.encode("utf-8"))},
            format="multipart",
        )
        self.assertEqual(response.status_code, 200, response.content)
        data = response.json()
        self.assertEqual(data["version"], 2)
        self.assertEqual({c["name"] for c in data["criteria"]}, {"Contenido", "Forma"})
        self.assertEqual(Rubric.objects.get(evaluation=self.evaluation).version, 2)

    def test_import_rubric_invalid_weights_aborts(self):
        self.login(self.teacher_a.username)
        self.client.post(
            reverse("rubric-list"),
            data=json.dumps(self.rubric_payload(self.evaluation)),
            content_type="application/json",
        )
        rubric = Rubric.objects.get(evaluation=self.evaluation)
        csv_content = "criterio,peso,nivel,puntos,descripcion\nContenido,60,Alto,10,Completo\n"
        response = self.client.post(
            reverse("evaluation-import-rubric", args=[self.evaluation.pk]),
            {"file": SimpleUploadedFile("rubrica.csv", csv_content.encode("utf-8"))},
            format="multipart",
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Rubric.objects.get(evaluation=self.evaluation).version, 1)
        self.assertEqual(rubric.criteria.count(), 2)


class E4IntegrityTests(E4Base):
    def test_recovery_unique_per_period_enrollment(self):
        period = self.make_period()
        Recovery.objects.create(period=period, enrollment=self.enroll_a, value=Decimal("5.00"))
        with self.assertRaises(IntegrityError), transaction.atomic():
            Recovery.objects.create(period=period, enrollment=self.enroll_a, value=Decimal("6.00"))

    def test_recovery_save_caps_value(self):
        period = self.make_period()
        recovery = Recovery.objects.create(
            period=period, enrollment=self.enroll_a, value=Decimal("9.00")
        )
        self.assertEqual(recovery.value, Decimal("6.00"))

    def test_rubric_criterion_weight_and_level_points_checks(self):
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        rubric = Rubric.objects.create(evaluation=evaluation)
        with self.assertRaises(IntegrityError), transaction.atomic():
            rubric.criteria.create(name="Peso inválido", weight=Decimal("0.00"))
        criterion = rubric.criteria.create(name="Válido", weight=Decimal("100.00"))
        with self.assertRaises(IntegrityError), transaction.atomic():
            criterion.levels.create(name="Fuera de escala", points=Decimal("10.01"))

    def test_rubric_one_to_one_per_evaluation(self):
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        Rubric.objects.create(evaluation=evaluation)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Rubric.objects.create(evaluation=evaluation)
