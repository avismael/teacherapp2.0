from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import TestCase
from rest_framework.test import APIClient

from core.models import AcademicYear, Assignment, Enrollment, Section, Student, Subject

User = get_user_model()


class TeacherProfileTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        for role in ("teacher", "director", "secretary"):
            Group.objects.get_or_create(name=role)
        cls.teacher = User.objects.create_user(
            username="perfil.docente", first_name="Ana", last_name="Pérez"
        )
        cls.teacher.groups.add(Group.objects.get(name="teacher"))
        cls.other_teacher = User.objects.create_user(username="perfil.otro")
        cls.other_teacher.groups.add(Group.objects.get(name="teacher"))
        cls.director = User.objects.create_user(username="perfil.director")
        cls.director.groups.add(Group.objects.get(name="director"))
        cls.secretary = User.objects.create_user(username="perfil.secretaria")
        cls.secretary.groups.add(Group.objects.get(name="secretary"))

        year = AcademicYear.objects.create(name="2026")
        subject = Subject.objects.create(name="Matemática")
        section = Section.objects.create(academic_year=year, grade="1°", name="A")
        cls.assignment = Assignment.objects.create(
            teacher=cls.teacher, subject=subject, section=section
        )
        student = Student.objects.create(
            nie="900000001", first_name="Luis", last_name="Ramírez", gender="male"
        )
        Enrollment.objects.create(student=student, section=section)

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.teacher)

    def payload(self, **changes):
        data = {
            "first_name": "Ana",
            "last_name": "Pérez",
            "mineduc_start_date": "2015-02-01",
            "position": "Docente de matemática",
            "nip": "123456",
            "dui": "01234567-8",
            "sex": "female",
            "marital_status": "single",
            "nationality": "Salvadoreña",
            "birth_date": "1990-05-01",
            "birth_department": "San Salvador",
            "mobile_phone": "7777-1234",
            "address": "Colonia Escalón",
            "municipality": "San Salvador Centro",
        }
        data.update(changes)
        return data

    def test_teacher_completes_and_updates_own_profile(self):
        response = self.client.patch("/api/teacher-profile/", self.payload(), format="json")
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["dui"], "01234567-8")
        self.assertEqual(response.json()["full_name"], "Ana Pérez")

        changed = self.client.patch(
            "/api/teacher-profile/", {"position": "Coordinadora"}, format="json"
        )
        self.assertEqual(changed.status_code, 200)
        self.assertEqual(changed.json()["position"], "Coordinadora")
        self.assertEqual(changed.json()["dui"], "01234567-8")

    def test_names_live_in_the_user(self):
        self.client.patch(
            "/api/teacher-profile/", self.payload(first_name="Ana María"), format="json"
        )
        self.teacher.refresh_from_db()
        self.assertEqual(self.teacher.first_name, "Ana María")

    def test_dui_nip_phone_and_future_dates_are_validated(self):
        for field, value, message in (
            ("dui", "123", "formato 12345678-9"),
            ("nip", "12ab", "solo números"),
            ("mobile_phone", "12", "teléfono válido"),
            ("birth_date", "2999-01-01", "no puede ser futura"),
            ("mineduc_start_date", "2999-01-01", "no puede ser futura"),
        ):
            with self.subTest(field=field):
                response = self.client.patch(
                    "/api/teacher-profile/", self.payload(**{field: value}), format="json"
                )
                self.assertEqual(response.status_code, 400)
                self.assertIn(message, str(response.json()[field]))

    def test_director_reads_the_record_with_assignments_and_cannot_edit(self):
        self.client.patch("/api/teacher-profile/", self.payload(), format="json")
        self.client.force_authenticate(self.director)
        response = self.client.get(f"/api/teachers/{self.teacher.pk}/profile/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["dui"], "01234567-8")
        self.assertEqual(data["assignments"][0]["subject_name"], "Matemática")
        blocked = self.client.patch(
            f"/api/teachers/{self.teacher.pk}/profile/", {"dui": "00000000-0"}, format="json"
        )
        self.assertEqual(blocked.status_code, 405)

    def test_teachers_and_registry_cannot_read_another_record(self):
        for user in (self.other_teacher, self.secretary):
            with self.subTest(user=user.username):
                self.client.force_authenticate(user)
                response = self.client.get(f"/api/teachers/{self.teacher.pk}/profile/")
                self.assertEqual(response.status_code, 403)

    def test_anonymous_is_rejected(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get("/api/teacher-profile/").status_code, 401)
