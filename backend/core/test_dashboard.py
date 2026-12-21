from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import TestCase
from rest_framework.test import APIClient

from core.models import (
    AcademicYear,
    Assignment,
    AttendanceEntry,
    AttendanceSession,
    ContentNode,
    ContentPlan,
    ContentProgress,
    Enrollment,
    Evaluation,
    Grade,
    Period,
    Section,
    Student,
    Subject,
)

User = get_user_model()


class DashboardTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.teacher_group, _ = Group.objects.get_or_create(name="teacher")
        cls.director_group, _ = Group.objects.get_or_create(name="director")
        cls.secretary_group, _ = Group.objects.get_or_create(name="secretary")
        cls.teacher = User.objects.create_user(username="dash.teacher")
        cls.director = User.objects.create_user(username="dash.director")
        cls.secretary = User.objects.create_user(username="dash.secretary")
        cls.no_role = User.objects.create_user(username="dash.none")
        cls.teacher.groups.add(cls.teacher_group)
        cls.director.groups.add(cls.director_group)
        cls.secretary.groups.add(cls.secretary_group)

        cls.year = AcademicYear.objects.create(name="2031")
        cls.section_a = Section.objects.create(academic_year=cls.year, grade="1", name="A")
        cls.section_b = Section.objects.create(academic_year=cls.year, grade="1", name="B")
        cls.subject = Subject.objects.create(name="Matemática")
        cls.assign_a = Assignment.objects.create(
            teacher=cls.teacher, subject=cls.subject, section=cls.section_a
        )
        cls.assign_b = Assignment.objects.create(
            teacher=cls.teacher, subject=cls.subject, section=cls.section_b
        )

        genders_a = ["male", "female", "male"]
        students_a = [
            Student.objects.create(
                nie=f"91000000{i}",
                first_name=f"Ana{i}",
                last_name="Uno",
                gender=genders_a[i - 1],
            )
            for i in range(1, 4)
        ]
        genders_b = ["female", "male"]
        students_b = [
            Student.objects.create(
                nie=f"92000000{i}",
                first_name=f"Beto{i}",
                last_name="Dos",
                gender=genders_b[i - 1],
            )
            for i in range(1, 3)
        ]
        for student in students_a:
            Enrollment.objects.create(student=student, section=cls.section_a)
        for student in students_b:
            Enrollment.objects.create(student=student, section=cls.section_b)

        cls.session_a = AttendanceSession.objects.create(
            assignment=cls.assign_a,
            date="2031-05-10",
            shift="morning",
            created_by=cls.teacher,
        )
        enrollments_a = list(Enrollment.objects.filter(section=cls.section_a).order_by("pk"))
        AttendanceEntry.objects.create(
            session=cls.session_a, enrollment=enrollments_a[0], status="present"
        )
        AttendanceEntry.objects.create(
            session=cls.session_a, enrollment=enrollments_a[1], status="absent"
        )

        cls.plan = ContentPlan.objects.create(
            owner=cls.teacher,
            subject=cls.subject,
            academic_year=cls.year,
            grade="1",
            title="Matemática",
        )
        unit = ContentNode.objects.create(plan=cls.plan, kind="unit", title="Álgebra")
        topic = ContentNode.objects.create(
            plan=cls.plan, parent=unit, kind="topic", title="Ecuaciones"
        )
        cls.leaf_one = ContentNode.objects.create(
            plan=cls.plan, parent=topic, kind="subtopic", title="Sencillas"
        )
        cls.leaf_two = ContentNode.objects.create(
            plan=cls.plan, parent=topic, kind="subtopic", title="Fracciones"
        )
        ContentProgress.objects.create(
            node=cls.leaf_one, assignment=cls.assign_a, status="completed"
        )

        cls.period = Period.objects.create(assignment=cls.assign_a, name="Trimestre 1")
        eval_one = Evaluation.objects.create(period=cls.period, name="Tarea", weight="50.00")
        eval_two = Evaluation.objects.create(period=cls.period, name="Examen", weight="50.00")
        enrollments_a = list(Enrollment.objects.filter(section=cls.section_a).order_by("pk"))
        Grade.objects.create(evaluation=eval_one, enrollment=enrollments_a[0], value="8.00")
        Grade.objects.create(evaluation=eval_two, enrollment=enrollments_a[0], value="9.00")
        Grade.objects.create(evaluation=eval_one, enrollment=enrollments_a[1], value="6.00")

    def setUp(self):
        self.client = APIClient()

    def get(self, user, **params):
        self.client.force_authenticate(user)
        return self.client.get("/api/dashboard/", params)

    def attendance(self, block, section_name):
        return next(row for row in block["attendance"] if row["section_name"] == section_name)

    def test_teacher_dashboard_reconciles_attendance_contents_and_grading(self):
        response = self.get(self.teacher, date="2031-05-10", shift="morning")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["date"], "2031-05-10")
        self.assertEqual(data["shift"], "morning")
        self.assertIsNone(data["coordination"])
        block = data["teacher"]

        row_a = self.attendance(block, "1 A (2031)")
        self.assertTrue(row_a["registered"])
        self.assertFalse(row_a["complete"])
        self.assertEqual(row_a["subjects"], ["Matemática"])
        self.assertEqual(
            row_a["counts"],
            {
                "present": 1,
                "absent": 1,
                "permission": 0,
                "escape": 0,
                "pending": 1,
            },
        )
        self.assertEqual(row_a["total"], 3)
        self.assertEqual(row_a["by_gender"]["present"], {"male": 1, "female": 0, "unspecified": 0})
        self.assertEqual(row_a["by_gender"]["absent"], {"male": 0, "female": 1, "unspecified": 0})
        self.assertEqual(row_a["by_gender"]["pending"], {"male": 1, "female": 0, "unspecified": 0})

        row_b = self.attendance(block, "1 B (2031)")
        self.assertFalse(row_b["registered"])
        self.assertEqual(row_b["counts"]["pending"], 2)
        self.assertEqual(row_b["total"], 2)
        self.assertEqual(row_b["by_gender"]["pending"], {"male": 1, "female": 1, "unspecified": 0})

        contents = block["contents"][0]
        self.assertEqual(contents["subject_name"], "Matemática")
        sections = {row["section_name"]: row for row in contents["sections"]}
        self.assertEqual(sections["1 A (2031)"]["completed"], 1)
        self.assertEqual(sections["1 A (2031)"]["total"], 2)
        self.assertEqual(sections["1 B (2031)"]["completed"], 0)

        self.assertEqual(block["totals"], {"students": 5, "sections": 2})
        self.assertEqual(
            block["gender_totals"]["present"], {"male": 1, "female": 0, "unspecified": 0}
        )
        self.assertEqual(
            block["gender_totals"]["absent"], {"male": 0, "female": 1, "unspecified": 0}
        )
        self.assertEqual(
            block["gender_totals"]["pending"], {"male": 2, "female": 1, "unspecified": 0}
        )

        grading = block["grading"][0]
        self.assertEqual(grading["period_name"], "Trimestre 1")
        self.assertEqual(grading["captured"], 3)
        self.assertEqual(grading["total"], 6)

    def test_grading_counts_only_captured_values_and_reports_missing(self):
        Grade.objects.filter(evaluation__period=self.period).delete()
        evaluation = self.period.evaluations.first()
        enrollments = list(Enrollment.objects.filter(section=self.section_a).order_by("pk"))
        Grade.objects.create(evaluation=evaluation, enrollment=enrollments[0], value="0.00")
        Grade.objects.create(evaluation=evaluation, enrollment=enrollments[1], value=None)
        response = self.get(self.teacher, date="2031-05-10", shift="morning")
        row = response.json()["teacher"]["grading"][0]
        self.assertEqual(row["assignment"], self.assign_a.pk)
        self.assertEqual(row["total"], 6)
        self.assertEqual(row["captured"], 1)
        self.assertEqual(row["missing"], 5)

    def test_closed_and_empty_periods_are_not_pending_work(self):
        empty = Period.objects.create(assignment=self.assign_b, name="Sin evaluaciones")
        closed = Period.objects.create(assignment=self.assign_a, name="Cerrado", closed=True)
        Evaluation.objects.create(period=closed, name="Examen", weight="100.00")
        self.assertNotEqual(empty.pk, closed.pk)
        response = self.get(self.teacher, date="2031-05-10", shift="morning")
        names = [row["period_name"] for row in response.json()["teacher"]["grading"]]
        self.assertEqual(names, ["Trimestre 1"])

    def test_only_loads_one_module_and_rejects_unknown(self):
        self.assertEqual(self.get(self.teacher, only="loquesea").status_code, 400)
        attendance = self.get(self.teacher, date="2031-05-10", shift="morning", only="attendance")
        self.assertEqual(attendance.status_code, 200)
        block = attendance.json()["teacher"]
        self.assertEqual(len(block["attendance"]), 2)
        self.assertEqual(block["contents"], [])
        self.assertEqual(block["grading"], [])
        grading = self.get(self.teacher, only="grading").json()["teacher"]
        self.assertEqual(grading["attendance"], [])
        self.assertEqual(len(grading["grading"]), 1)
        contents = self.get(self.teacher, only="contents").json()["teacher"]
        self.assertEqual(len(contents["contents"]), 1)
        self.assertEqual(contents["attendance"], [])
        self.assertEqual(contents["grading"], [])

    def test_teacher_only_sees_own_assignments(self):
        other = User.objects.create_user(username="dash.other")
        other.groups.add(self.teacher_group)
        section = Section.objects.create(academic_year=self.year, grade="2", name="Z")
        Assignment.objects.create(teacher=other, subject=self.subject, section=section)
        response = self.get(self.teacher, date="2031-05-10", shift="morning")
        names = [row["section_name"] for row in response.json()["teacher"]["attendance"]]
        self.assertEqual(sorted(names), ["1 A (2031)", "1 B (2031)"])

    def test_coordination_dashboard_has_totals_alerts_and_pending_grades(self):
        response = self.get(self.director, date="2031-05-10", shift="morning")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIsNone(data["teacher"])
        block = data["coordination"]
        self.assertEqual(block["totals"]["students"], 5)
        self.assertEqual(block["totals"]["sections"], 2)
        self.assertEqual(block["totals"]["teachers"], 1)
        self.assertEqual(block["totals"]["assignments"], 2)
        self.assertEqual(
            block["gender_totals"]["present"], {"male": 1, "female": 0, "unspecified": 0}
        )
        self.assertEqual(
            block["gender_totals"]["absent"], {"male": 0, "female": 1, "unspecified": 0}
        )
        self.assertEqual(
            block["gender_totals"]["pending"], {"male": 2, "female": 1, "unspecified": 0}
        )
        self.assertEqual(self.attendance(block, "1 A (2031)")["counts"]["present"], 1)
        self.assertFalse(self.attendance(block, "1 B (2031)")["registered"])
        self.assertEqual([alert["section_name"] for alert in block["alerts"]], ["1 B (2031)"])
        self.assertEqual(block["periods"]["open"], 1)
        self.assertEqual(block["periods"]["closed"], 0)
        self.assertEqual(block["periods"]["pending_grades"], 3)
        self.assertEqual(block["periods"]["open_periods"][0]["missing"], 3)

    def test_secretary_gets_coordination_and_different_date_has_no_session(self):
        response = self.get(self.secretary, date="2031-05-11", shift="morning")
        data = response.json()
        self.assertIsNotNone(data["coordination"])
        self.assertIsNone(data["teacher"])
        self.assertFalse(self.attendance(data["coordination"], "1 A (2031)")["registered"])
        self.assertEqual(data["coordination"]["periods"]["pending_grades"], 3)

    def test_multi_role_receives_both_blocks(self):
        self.director.groups.add(self.teacher_group)
        Assignment.objects.create(
            teacher=self.director,
            subject=Subject.objects.create(name="Lengua"),
            section=Section.objects.create(academic_year=self.year, grade="3", name="M"),
        )
        response = self.get(self.director, date="2031-05-10", shift="morning")
        data = response.json()
        self.assertIsNotNone(data["teacher"])
        self.assertIsNotNone(data["coordination"])

    def test_default_shift_and_invalid_params(self):
        response = self.get(self.teacher)
        self.assertEqual(response.status_code, 200)
        self.assertIn(response.json()["shift"], ("morning", "afternoon"))
        self.assertEqual(self.get(self.teacher, date="10-05-2031").status_code, 400)
        self.assertEqual(self.get(self.teacher, shift="night").status_code, 400)

    def test_permissions(self):
        self.client.force_authenticate(self.no_role)
        self.assertEqual(self.client.get("/api/dashboard/").status_code, 403)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get("/api/dashboard/").status_code, 401)
