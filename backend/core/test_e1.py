import json

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import Client, TestCase
from django.urls import reverse

from core.models import (
    AcademicYear,
    Assignment,
    DeletionAudit,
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


class E1Base(TestCase):
    @classmethod
    def setUpTestData(cls):
        for name in ROLE_NAMES:
            Group.objects.create(name=name)
        cls.year = AcademicYear.objects.create(name="2026")
        cls.section_a = Section.objects.create(academic_year=cls.year, grade="1°", name="A")
        cls.section_b = Section.objects.create(academic_year=cls.year, grade="1°", name="B")
        cls.math = Subject.objects.create(name="Matemática")
        cls.language = Subject.objects.create(name="Lengua")
        cls.student_a = Student.objects.create(
            nie="900000001", first_name="Ana", last_name="Martínez"
        )
        cls.student_b = Student.objects.create(
            nie="900000002", first_name="Luis", last_name="Ramírez"
        )
        cls.enroll_a = Enrollment.objects.create(student=cls.student_a, section=cls.section_a)
        cls.enroll_b = Enrollment.objects.create(student=cls.student_b, section=cls.section_b)
        cls.teacher_a = cls.make_user("docente.a", ROLE_TEACHER)
        cls.teacher_b = cls.make_user("docente.b", ROLE_TEACHER)
        cls.director = cls.make_user("direccion", ROLE_DIRECTOR)
        cls.subdirector = cls.make_user("subdireccion", ROLE_SUBDIRECTOR)
        cls.secretary = cls.make_user("secretaria", ROLE_SECRETARY)
        cls.no_role = cls.make_user("sin.rol", None)
        cls.inactive = cls.make_user("inactivo", ROLE_TEACHER, is_active=False)
        cls.assign_a = Assignment.objects.create(
            teacher=cls.teacher_a, subject=cls.math, section=cls.section_a
        )
        cls.assign_b = Assignment.objects.create(
            teacher=cls.teacher_b, subject=cls.language, section=cls.section_b
        )

    @classmethod
    def make_user(cls, username, role, is_active=True):
        user = User.objects.create_user(
            username=username, password=PASSWORD, first_name=username, is_active=is_active
        )
        if role:
            user.groups.add(Group.objects.get(name=role))
        return user

    def login(self, username):
        response = self.client.post(
            reverse("auth-login"),
            data=json.dumps({"username": username, "password": PASSWORD}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200, response.content)
        return response


class SessionTests(E1Base):
    def test_anonymous_session_is_explicit(self):
        response = self.client.get(reverse("auth-session"))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertFalse(data["authenticated"])
        self.assertIsNone(data["user"])
        self.assertTrue(data["csrfToken"])

    def test_login_logout_flow(self):
        data = self.login("docente.a").json()
        self.assertTrue(data["authenticated"])
        self.assertEqual(data["user"]["roles"], [ROLE_TEACHER])
        self.assertTrue(data["user"]["permissions"]["manage_catalogs"] is False)
        self.assertEqual(self.client.get(reverse("assignment-list")).status_code, 200)

        response = self.client.post(reverse("auth-logout"))
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json()["authenticated"])
        self.assertEqual(self.client.get(reverse("assignment-list")).status_code, 401)

    def test_invalid_and_inactive_credentials_are_rejected(self):
        response = self.client.post(
            reverse("auth-login"),
            data=json.dumps({"username": "docente.a", "password": "incorrecta"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["code"], "invalid_credentials")

        response = self.client.post(
            reverse("auth-login"),
            data=json.dumps({"username": "inactivo", "password": PASSWORD}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 401)

    def test_login_requires_csrf(self):
        client = Client(enforce_csrf_checks=True)
        response = client.post(
            reverse("auth-login"),
            data=json.dumps({"username": "docente.a", "password": PASSWORD}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "csrf_failed")

        token = client.get(reverse("auth-csrf")).json()["csrfToken"]
        response = client.post(
            reverse("auth-login"),
            data=json.dumps({"username": "docente.a", "password": PASSWORD}),
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["authenticated"])

    def test_anonymous_academic_api_is_401(self):
        for name in ("student-list", "enrollment-list", "assignment-list", "teacher-list"):
            with self.subTest(resource=name):
                self.assertEqual(self.client.get(reverse(name)).status_code, 401)


class AssignmentFilterTests(E1Base):
    def test_director_filters_assignments_by_section(self):
        self.login("direccion")
        data = self.client.get(reverse("assignment-list"), {"section": self.section_a.pk}).json()
        self.assertEqual([item["id"] for item in data["results"]], [self.assign_a.pk])
        year = self.client.get(reverse("assignment-list"), {"academic_year": self.year.pk}).json()
        self.assertEqual(
            {item["id"] for item in year["results"]}, {self.assign_a.pk, self.assign_b.pk}
        )

    def test_teacher_filter_keeps_own_scope(self):
        self.login("docente.a")
        data = self.client.get(reverse("assignment-list"), {"section": self.section_b.pk}).json()
        self.assertEqual(data["results"], [])


class TeacherScopeTests(E1Base):
    def test_teacher_only_reads_own_assignment_and_roster(self):
        self.login("docente.a")
        data = self.client.get(reverse("assignment-list")).json()
        self.assertEqual([item["id"] for item in data["results"]], [self.assign_a.pk])

        self.assertEqual(
            self.client.get(reverse("assignment-detail", args=[self.assign_b.pk])).status_code,
            404,
        )
        self.assertEqual(
            self.client.get(reverse("assignment-roster", args=[self.assign_b.pk])).status_code,
            404,
        )

        roster = self.client.get(reverse("assignment-roster", args=[self.assign_a.pk])).json()
        self.assertEqual([item["id"] for item in roster["results"]], [self.enroll_a.pk])
        self.assertEqual(roster["results"][0]["student_nie"], "900000001")

    def test_teacher_reads_only_own_students_and_enrollments(self):
        self.login("docente.a")
        students = self.client.get(reverse("student-list")).json()
        self.assertEqual([item["id"] for item in students["results"]], [self.student_a.pk])
        enrollments = self.client.get(reverse("enrollment-list")).json()
        self.assertEqual([item["id"] for item in enrollments["results"]], [self.enroll_a.pk])

    def test_teacher_cannot_write_catalogs_or_enrollments(self):
        self.login("docente.a")
        self.assertEqual(
            self.client.post(
                reverse("academic-year-list"),
                data=json.dumps({"name": "2027"}),
                content_type="application/json",
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.post(
                reverse("enrollment-list"),
                data=json.dumps(
                    {"student": self.student_a.pk, "section": self.section_b.pk, "status": "active"}
                ),
                content_type="application/json",
            ).status_code,
            403,
        )


class StudentGenderTests(E1Base):
    def test_gender_is_required_and_unspecified_is_rejected(self):
        self.login("secretaria")
        missing = self.client.post(
            reverse("student-list"),
            data=json.dumps({"nie": "900000098", "first_name": "Sin", "last_name": "Género"}),
            content_type="application/json",
        )
        self.assertEqual(missing.status_code, 400)
        unspecified = self.client.post(
            reverse("student-list"),
            data=json.dumps(
                {
                    "nie": "900000097",
                    "first_name": "No",
                    "last_name": "Especificado",
                    "gender": "unspecified",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(unspecified.status_code, 400)

    def test_secretary_corrects_legacy_student_gender(self):
        self.login("secretaria")
        self.assertEqual(self.student_a.gender, "unspecified")
        response = self.client.patch(
            reverse("student-detail", args=[self.student_a.pk]),
            data=json.dumps({"gender": "female"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["gender"], "female")
        self.assertEqual(response.json()["gender_label"], "Femenino")

    def test_roster_exposes_student_gender(self):
        self.login("docente.a")
        response = self.client.get(reverse("assignment-roster", args=[self.assign_a.pk]))
        self.assertEqual(response.status_code, 200)
        self.assertIn("student_gender", response.json()["results"][0])


class AdministrationTests(E1Base):
    def test_secretary_creates_student_and_enrollment_without_duplicates(self):
        self.login("secretaria")
        response = self.client.post(
            reverse("student-list"),
            data=json.dumps(
                {
                    "nie": "900000099",
                    "first_name": "Elena",
                    "last_name": "Ortiz",
                    "gender": "female",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        student_id = response.json()["id"]

        response = self.client.post(
            reverse("enrollment-list"),
            data=json.dumps(
                {"student": student_id, "section": self.section_a.pk, "status": "active"}
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(response.json()["academic_year"], self.year.pk)

        duplicate = self.client.post(
            reverse("enrollment-list"),
            data=json.dumps(
                {"student": student_id, "section": self.section_b.pk, "status": "active"}
            ),
            content_type="application/json",
        )
        self.assertEqual(duplicate.status_code, 400)
        self.assertIn("student", duplicate.json())
        self.assertEqual(
            Enrollment.objects.filter(student_id=student_id, status="active").count(), 1
        )

    def test_secretary_can_read_but_not_manage_catalogs_or_assignments(self):
        self.login("secretaria")
        self.assertEqual(self.client.get(reverse("assignment-list")).status_code, 200)
        self.assertEqual(self.client.get(reverse("teacher-list")).status_code, 200)
        self.assertEqual(
            self.client.post(
                reverse("academic-year-list"),
                data=json.dumps({"name": "2027"}),
                content_type="application/json",
            ).status_code,
            403,
        )
        response = self.client.post(
            reverse("assignment-list"),
            data=json.dumps(
                {
                    "teacher": self.teacher_a.pk,
                    "subject": self.language.pk,
                    "section": self.section_a.pk,
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 403)

    def test_director_manages_assignments_and_rejects_invalid_teacher(self):
        self.login("direccion")
        self.assertEqual(
            self.client.get(reverse("student-list")).status_code,
            200,
        )
        for teacher in (self.inactive, self.no_role):
            with self.subTest(teacher=teacher.username):
                response = self.client.post(
                    reverse("assignment-list"),
                    data=json.dumps(
                        {
                            "teacher": teacher.pk,
                            "subject": self.math.pk,
                            "section": self.section_a.pk,
                        }
                    ),
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 400)
                self.assertIn("teacher", response.json())

        duplicate = self.client.post(
            reverse("assignment-list"),
            data=json.dumps(
                {
                    "teacher": self.teacher_a.pk,
                    "subject": self.math.pk,
                    "section": self.section_a.pk,
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(duplicate.status_code, 400)

        valid = self.client.post(
            reverse("assignment-list"),
            data=json.dumps(
                {
                    "teacher": self.teacher_a.pk,
                    "subject": self.language.pk,
                    "section": self.section_a.pk,
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(valid.status_code, 201, valid.content)
        self.assertEqual(valid.json()["academic_year"], self.year.pk)

    def test_director_can_deactivate_teacher_and_new_assignments_are_blocked(self):
        self.login("direccion")
        response = self.client.patch(
            reverse("teacher-detail", args=[self.teacher_b.pk]),
            data=json.dumps({"is_active": False}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.teacher_b.refresh_from_db()
        self.assertFalse(self.teacher_b.is_active)
        response = self.client.post(
            reverse("assignment-list"),
            data=json.dumps(
                {
                    "teacher": self.teacher_b.pk,
                    "subject": self.math.pk,
                    "section": self.section_b.pk,
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)


class EnrollmentAdministrationTests(E1Base):
    def test_manage_enrollments_permission_follows_institutional_roles(self):
        for username, expected in [
            ("direccion", True),
            ("subdireccion", True),
            ("secretaria", True),
            ("docente.a", False),
        ]:
            with self.subTest(username=username):
                self.client.logout()
                data = self.login(username).json()
                self.assertEqual(data["user"]["permissions"]["manage_enrollments"], expected)

    def test_director_and_subdirector_manage_students_and_enrollments(self):
        for index, user in enumerate((self.director, self.subdirector), start=1):
            with self.subTest(user=user.username):
                self.client.logout()
                self.login(user.username)
                response = self.client.post(
                    reverse("student-list"),
                    data=json.dumps(
                        {
                            "nie": f"92000000{index}",
                            "first_name": "Estudiante",
                            "last_name": f"Permiso {index}",
                            "gender": "female",
                        }
                    ),
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 201, response.content)
                student_id = response.json()["id"]

                response = self.client.patch(
                    reverse("student-detail", args=[student_id]),
                    data=json.dumps({"gender": "male", "first_name": "Corregido"}),
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 200, response.content)
                self.assertEqual(response.json()["gender"], "male")

                response = self.client.post(
                    reverse("enrollment-list"),
                    data=json.dumps(
                        {
                            "student": student_id,
                            "section": self.section_a.pk,
                            "status": "active",
                        }
                    ),
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 201, response.content)
                enrollment_id = response.json()["id"]

                duplicate = self.client.post(
                    reverse("enrollment-list"),
                    data=json.dumps(
                        {
                            "student": student_id,
                            "section": self.section_b.pk,
                            "status": "active",
                        }
                    ),
                    content_type="application/json",
                )
                self.assertEqual(duplicate.status_code, 400)
                self.assertIn("student", duplicate.json())

                withdrawn = self.client.patch(
                    reverse("enrollment-detail", args=[enrollment_id]),
                    data=json.dumps({"status": "withdrawn"}),
                    content_type="application/json",
                )
                self.assertEqual(withdrawn.status_code, 200, withdrawn.content)

                response = self.client.post(
                    reverse("enrollment-list"),
                    data=json.dumps(
                        {
                            "student": student_id,
                            "section": self.section_b.pk,
                            "status": "active",
                        }
                    ),
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 201, response.content)
                second_enrollment_id = response.json()["id"]

                blocked = self.client.delete(reverse("student-detail", args=[student_id]))
                self.assertEqual(blocked.status_code, 409)
                self.assertEqual(blocked.json()["code"], "cannot_delete")

                self.assertEqual(
                    self.client.delete(
                        reverse("enrollment-detail", args=[second_enrollment_id])
                    ).status_code,
                    204,
                )
                self.assertEqual(
                    self.client.delete(
                        reverse("enrollment-detail", args=[enrollment_id])
                    ).status_code,
                    204,
                )
                self.assertEqual(
                    self.client.delete(reverse("student-detail", args=[student_id])).status_code,
                    204,
                )

                audits = DeletionAudit.objects.filter(actor=user)
                self.assertEqual(audits.count(), 3)
                self.assertEqual(
                    set(audits.values_list("entity", flat=True)), {"enrollment", "student"}
                )

    def test_teacher_keeps_read_only_and_cannot_manage_enrollments(self):
        self.login("docente.a")
        self.assertEqual(self.client.get(reverse("student-list")).status_code, 200)
        response = self.client.post(
            reverse("student-list"),
            data=json.dumps(
                {
                    "nie": "920000009",
                    "first_name": "Sin",
                    "last_name": "Permiso",
                    "gender": "male",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 403)


class EnrollmentTransferTests(E1Base):
    def transfer(self, enrollment, section, user=None):
        self.client.force_login(user or self.director)
        return self.client.post(
            reverse("enrollment-transfer", args=[enrollment.pk]),
            data=json.dumps({"section": section.pk}),
            content_type="application/json",
        )

    def test_transfer_is_atomic_and_preserves_history(self):
        response = self.transfer(self.enroll_a, self.section_b)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["previous"]["status"], "withdrawn")
        self.assertEqual(response.json()["enrollment"]["status"], "active")
        self.assertEqual(response.json()["enrollment"]["section"], self.section_b.pk)
        self.enroll_a.refresh_from_db()
        self.assertEqual(self.enroll_a.status, "withdrawn")
        self.assertTrue(
            Enrollment.objects.filter(
                student=self.student_a, section=self.section_b, status="active"
            ).exists()
        )

    def test_transfer_reactivates_existing_withdrawn_destination(self):
        Enrollment.objects.create(
            student=self.student_a,
            section=self.section_b,
            status=Enrollment.STATUS_WITHDRAWN,
        )
        response = self.transfer(self.enroll_a, self.section_b)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["enrollment"]["status"], "active")
        self.assertEqual(
            Enrollment.objects.filter(student=self.student_a, section=self.section_b).count(), 1
        )

    def test_transfer_rejects_same_section_cross_year_inactive_and_teacher(self):
        response = self.transfer(self.enroll_a, self.section_a)
        self.assertEqual(response.status_code, 400)
        other_year = AcademicYear.objects.create(name="2027")
        other_section = Section.objects.create(academic_year=other_year, grade="1°", name="A")
        response = self.transfer(self.enroll_a, other_section)
        self.assertEqual(response.status_code, 400)
        self.enroll_a.status = Enrollment.STATUS_WITHDRAWN
        self.enroll_a.save(update_fields=["status"])
        response = self.transfer(self.enroll_a, self.section_b)
        self.assertEqual(response.status_code, 400)
        response = self.transfer(self.enroll_a, self.section_b, self.teacher_a)
        self.assertEqual(response.status_code, 403)

    def test_secretary_can_transfer_and_filters_are_scoped(self):
        response = self.transfer(self.enroll_a, self.section_b, self.secretary)
        self.assertEqual(response.status_code, 200, response.content)
        self.client.force_login(self.secretary)
        response = self.client.get(
            reverse("enrollment-list"),
            {"student": self.student_a.pk, "academic_year": self.year.pk, "status": "active"},
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(
            [item["section"] for item in response.json()["results"]], [self.section_b.pk]
        )


class EnrollmentVolumeSearchTests(E1Base):
    def test_large_roster_search_is_filtered_in_server(self):
        Student.objects.bulk_create(
            [
                Student(
                    nie=f"99{index:07d}",
                    first_name=f"Estudiante {index}",
                    last_name="Volumen",
                    gender=Student.GENDER_FEMALE if index % 2 else Student.GENDER_MALE,
                )
                for index in range(320)
            ]
        )
        self.login("secretaria")
        response = self.client.get(
            reverse("student-list"), {"search": "990000123", "page_size": 100}
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["count"], 1, response.content)
        self.assertEqual(response.json()["results"][0]["nie"], "990000123")

    def test_large_enrollment_search_is_filtered_in_server_and_scoped(self):
        students = Student.objects.bulk_create(
            [
                Student(
                    nie=f"98{index:07d}",
                    first_name=f"Estudiante {index}",
                    last_name="Matrícula",
                    gender=Student.GENDER_FEMALE if index % 2 else Student.GENDER_MALE,
                )
                for index in range(320)
            ]
        )
        Enrollment.objects.bulk_create(
            [
                Enrollment(student=student, section=self.section_a, academic_year=self.year)
                for student in students
            ]
        )
        outside = Student.objects.create(nie="970000001", first_name="Fuera", last_name="DeSección")
        Enrollment.objects.create(student=outside, section=self.section_b)

        self.login("secretaria")
        response = self.client.get(
            reverse("enrollment-list"),
            {
                "search": "980000123",
                "page_size": 20,
                "section": self.section_a.pk,
                "status": "active",
            },
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["count"], 1, response.content)
        self.assertEqual(response.json()["results"][0]["student_nie"], "980000123")

        self.login("docente.a")
        response = self.client.get(
            reverse("enrollment-list"),
            {"search": "970000001", "page_size": 20, "status": "active"},
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["count"], 0, response.content)
