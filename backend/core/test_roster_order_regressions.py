from unittest.mock import patch

from django.contrib.auth.models import Permission

from core.models import Enrollment, Evaluation, Grade, Period, RubricEvaluation, Student
from core.serializers import SectionSerializer
from core.test_e1 import E1Base


class RosterOrderRegressionTests(E1Base):
    def setUp(self):
        self.client.force_login(self.director)
        self.section_url = f"/api/sections/{self.section_a.pk}/"
        self.order_url = f"{self.section_url}roster-order/"
        self.other = Enrollment.objects.create(
            section=self.section_a,
            student=Student.objects.create(nie="00001", first_name="Test", last_name="Zulu"),
        )

    def save_order(self, mode, **fields):
        return self.client.patch(
            self.order_url,
            {"mode": mode, "version": 0, **fields},
            content_type="application/json",
        )

    def test_catalog_edit_does_not_roll_back_order_save(self):
        validate = SectionSerializer.validate

        def interleave(serializer, attrs):
            result = validate(serializer, attrs)
            self.assertEqual(self.save_order("nie").status_code, 200)
            return result

        with patch.object(SectionSerializer, "validate", interleave):
            response = self.client.patch(
                self.section_url, {"name": "Renamed"}, content_type="application/json"
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["name"], "Renamed")
        saved = self.client.get(self.order_url).json()
        self.assertEqual((saved["mode"], saved["version"]), ("nie", 1))

    def test_catalog_staff_cannot_reset_order_in_admin(self):
        self.assertEqual(self.save_order("nie").status_code, 200)
        staff = self.no_role
        staff.is_staff = True
        staff.save(update_fields=["is_staff"])
        staff.user_permissions.add(Permission.objects.get(codename="change_section"))
        self.client.force_login(staff)
        section = self.section_a
        response = self.client.post(
            f"/admin/core/section/{section.pk}/change/",
            {
                "name": "Renamed",
                "grade": section.grade,
                "shift": section.shift,
                "academic_year": section.academic_year_id,
                "_save": "Save",
                "roster_order": "name",
                "roster_order_version": 0,
            },
        )
        self.assertEqual(response.status_code, 302)
        section.refresh_from_db()
        self.assertEqual(section.name, "Renamed")
        self.assertEqual((section.roster_order, section.roster_order_version), ("nie", 1))

    def test_section_filter_preserves_explicit_ordering(self):
        response = self.client.get(
            "/api/enrollments/",
            {
                "section": self.section_a.pk,
                "ordering": "-student__last_name",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [row["id"] for row in response.json()["results"]],
            [self.other.pk, self.enroll_a.pk],
        )

    def test_scoped_grade_and_rubric_lists_use_saved_order(self):
        expected = [self.other.pk, self.enroll_a.pk]
        self.assertEqual(self.save_order("manual", enrollments=expected).status_code, 200)
        period = Period.objects.create(assignment=self.assign_a, name="Probe")
        evaluation = Evaluation.objects.create(period=period, name="Probe", weight=100)
        for enrollment_id in expected:
            Grade.objects.create(evaluation=evaluation, enrollment_id=enrollment_id, value=7)
            RubricEvaluation.objects.create(
                evaluation=evaluation,
                enrollment_id=enrollment_id,
                rubric_version=1,
                score=7,
            )
        self.client.force_login(self.teacher_a)
        for path in (
            f"/api/grades/?period={period.pk}",
            f"/api/rubric-evaluations/?evaluation={evaluation.pk}",
        ):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(
                    [row["enrollment"] for row in response.json()["results"]], expected
                )
