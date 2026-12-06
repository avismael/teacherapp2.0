import csv
import io
import json
from datetime import date

from django.urls import reverse

from core.models import AttendanceEntry, AttendanceSession, Enrollment, Evaluation, Period, Student
from core.test_e1 import E1Base


class SectionRosterOrderTests(E1Base):
    @classmethod
    def setUpTestData(cls):
        super().setUpTestData()
        cls.zulu = cls.enroll("00001", "Zulu")
        cls.bravo = cls.enroll("00099", "Bravo")

    @classmethod
    def enroll(cls, nie, surname):
        student = Student.objects.create(nie=nie, first_name="Example", last_name=surname)
        return Enrollment.objects.create(section=cls.section_a, student=student)

    def save_order(self, mode, ids=None, version=0):
        body = {"mode": mode, "version": version}
        if ids is not None:
            body["enrollments"] = ids
        return self.client.patch(
            f"/api/sections/{self.section_a.pk}/roster-order/",
            json.dumps(body),
            content_type="application/json",
        )

    def roster_ids(self, path):
        response = self.client.get(path)
        self.assertEqual(response.status_code, 200, response.content)
        return [item["id"] for item in response.json()["results"]]

    def test_automatic_order_is_shared_and_deterministic_before_pagination(self):
        self.client.force_login(self.director)
        section_path = f"/api/enrollments/?section={self.section_a.pk}&page_size=1"
        self.assertEqual(self.roster_ids(section_path), [self.bravo.pk])
        result = self.save_order("nie")
        self.assertEqual(result.status_code, 200, result.content)
        self.assertEqual(self.roster_ids(section_path), [self.zulu.pk])
        self.assertEqual(self.roster_ids(f"{section_path}&page=2"), [self.bravo.pk])
        self.client.force_login(self.teacher_a)
        self.assertEqual(
            self.roster_ids(f"/api/assignments/{self.assign_a.pk}/roster/"),
            [self.zulu.pk, self.bravo.pk, self.enroll_a.pk],
        )

    def test_manual_order_is_shared_and_later_enrollees_are_appended(self):
        self.client.force_login(self.director)
        ordered = [self.enroll_a.pk, self.zulu.pk, self.bravo.pk]
        result = self.save_order("manual", ordered)
        self.assertEqual(result.status_code, 200, result.content)
        self.assertEqual(result.json()["version"], 1)
        new = self.enroll("00023", "Aardvark")
        self.assertEqual(
            self.roster_ids(f"/api/enrollments/?section={self.section_a.pk}"),
            [*ordered, new.pk],
        )
        self.assertEqual(
            self.roster_ids(f"/api/assignments/{self.assign_a.pk}/roster/"),
            [*ordered, new.pk],
        )

    def test_section_order_reaches_attendance_results_and_academic_exports(self):
        self.client.force_login(self.director)
        ordered = [self.enroll_a.pk, self.zulu.pk, self.bravo.pk]
        self.assertEqual(self.save_order("manual", ordered).status_code, 200)
        period = Period.objects.create(assignment=self.assign_a, name="Period")
        evaluation = Evaluation.objects.create(period=period, name="Exam", weight=100)
        session = AttendanceSession.objects.create(
            assignment=self.assign_a,
            date=date(2026, 10, 1),
            shift="morning",
            created_by=self.teacher_a,
        )
        AttendanceEntry.objects.create(session=session, enrollment=self.zulu, status="present")
        self.client.force_login(self.teacher_a)
        for name, pk, field in (
            ("assignment-results", self.assign_a.pk, "students"),
            ("section-report", self.section_a.pk, "students"),
            ("attendance-session-detail", session.pk, "entries"),
        ):
            with self.subTest(name=name):
                response = self.client.get(reverse(name, args=[pk]))
                self.assertEqual(response.status_code, 200, response.content)
                self.assertEqual([row["enrollment"] for row in response.json()[field]], ordered)
        response = self.client.post(reverse("evaluation-export-grades", args=[evaluation.pk]))
        self.assertEqual(response.status_code, 200, response.content)
        data = list(csv.reader(io.StringIO(response.content.decode("utf-8-sig"))))
        self.assertEqual(data[0], ["NIE", "nota"])
        self.assertEqual(
            [row[0] for row in data[1:]],
            [self.enroll_a.student.nie, self.zulu.student.nie, self.bravo.student.nie],
        )
        self.zulu.status = Enrollment.STATUS_WITHDRAWN
        self.zulu.save(update_fields=["status"])
        response = self.client.get(reverse("attendance-session-detail", args=[session.pk]))
        self.assertEqual([row["enrollment"] for row in response.json()["entries"]], ordered)

    def test_non_directors_cannot_save_and_invalid_or_stale_saves_do_not_change_order(self):
        ordered = [self.enroll_a.pk, self.zulu.pk, self.bravo.pk]
        for user in (self.secretary, self.subdirector, self.teacher_a):
            self.client.force_login(user)
            self.assertEqual(self.save_order("manual", ordered).status_code, 403)
        self.client.force_login(self.director)
        self.assertEqual(self.save_order("manual", ordered).status_code, 200)
        self.assertEqual(self.save_order("nie").status_code, 409)
        for bad in ([self.enroll_a.pk] * 3, [self.enroll_b.pk, self.zulu.pk, self.bravo.pk]):
            self.assertEqual(self.save_order("manual", bad, version=1).status_code, 400)
        self.assertEqual(self.roster_ids(f"/api/enrollments/?section={self.section_a.pk}"), ordered)
