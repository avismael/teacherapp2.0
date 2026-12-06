from django.core.files.uploadedfile import SimpleUploadedFile

from core.models import Enrollment, Student
from core.test_e1 import E1Base


class SectionEnrollmentImportTests(E1Base):
    def upload(self, *rows, user=None):
        self.client.force_login(user or self.secretary)
        content = "\n".join(("nie,first_name,last_name,gender", *rows))
        return self.client.post(
            f"/api/sections/{self.section_a.pk}/import-enrollments/",
            {"file": SimpleUploadedFile("enrollments.csv", content.encode())},
        )

    def test_enrolls_existing_student_and_creates_unknown_nie_without_duplicates(self):
        existing = Student.objects.create(nie="00002", first_name="Keep", last_name="Name")
        rows = ("00001,New,Student,F", "00002,Do not,Overwrite,M", "900000001,,,")
        response = self.upload(*rows)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(
            response.json(), {"students_created": 1, "enrolled": 2, "already_enrolled": 1}
        )
        created = Student.objects.get(nie="00001")
        self.assertEqual(created.gender, Student.GENDER_FEMALE)
        existing.refresh_from_db()
        self.assertEqual(existing.first_name, "Keep")
        self.assertEqual(
            Enrollment.objects.filter(section=self.section_a, status="active").count(), 3
        )
        again = self.upload(*rows)
        self.assertEqual(
            again.json(), {"students_created": 0, "enrolled": 0, "already_enrolled": 3}
        )

    def test_other_active_section_rejects_entire_import_without_transfer(self):
        response = self.upload("00001,New,Student,F", "900000002,,,")
        self.assertEqual(response.status_code, 400, response.content)
        self.assertIn("Fila 3", response.json()["detail"])
        self.assertFalse(Student.objects.filter(nie="00001").exists())
        self.enroll_b.refresh_from_db()
        self.assertEqual(self.enroll_b.status, Enrollment.STATUS_ACTIVE)
        self.assertEqual(self.enroll_b.section, self.section_b)

    def test_repeated_nie_in_file_is_rejected_without_writes(self):
        response = self.upload("00001,New,Student,F", "00001,Other,Student,M")
        self.assertEqual(response.status_code, 400, response.content)
        self.assertIn("Fila 3", response.json()["detail"])
        self.assertFalse(Student.objects.filter(nie="00001").exists())

    def test_teacher_cannot_import_even_into_assigned_section(self):
        response = self.upload("00001,New,Student,F", user=self.teacher_a)
        self.assertEqual(response.status_code, 403, response.content)
        self.assertFalse(Student.objects.filter(nie="00001").exists())

    def snapshot(self):
        return tuple(
            list(model.objects.order_by("pk").values_list()) for model in (Student, Enrollment)
        )

    def test_multiple_file_parts_reject_without_writes(self):
        self.client.force_login(self.secretary)
        before = self.snapshot()
        header = b"nie,first_name,last_name,gender\n"
        response = self.client.post(
            f"/api/sections/{self.section_a.pk}/import-enrollments/",
            {
                "file": [
                    SimpleUploadedFile("invalid.csv", header + b"00002,Bad,Row,X\n"),
                    SimpleUploadedFile("valid.csv", header + b"00001,Ada,Example,F\n"),
                ]
            },
        )
        self.assertEqual(response.status_code, 400, response.content)
        self.assertEqual(self.snapshot(), before)

    def test_invalid_gender_on_known_nie_rolls_back_batch(self):
        Student.objects.create(
            nie="00002", first_name="Stored", last_name="Identity", gender="female"
        )
        before = self.snapshot()
        response = self.upload("00001,Ada,Example,F", "00002,Stored,Identity,X")
        self.assertEqual(response.status_code, 400, response.content)
        self.assertIn("Fila 3", response.json()["detail"])
        self.assertEqual(self.snapshot(), before)
