from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.exceptions import ValidationError
from django.db import IntegrityError, close_old_connections, connection, transaction
from django.db.models.deletion import ProtectedError
from django.test import TestCase, TransactionTestCase
from reportlab.platypus import Paragraph
from rest_framework.test import APIClient

from core.journal import JournalEntryViewSet
from core.models import (
    AcademicYear,
    Assignment,
    ContentNode,
    ContentPlan,
    DeletionAudit,
    Enrollment,
    JournalEntry,
    JournalEntryRevision,
    Section,
    Student,
    Subject,
)

BASE = "/api/journal-entries/"


def fixtures(cls):
    users = get_user_model()
    group, _ = Group.objects.get_or_create(name="teacher")
    cls.owner = users.objects.create_user(username="journal-owner")
    cls.other = users.objects.create_user(username="journal-other")
    cls.owner.groups.add(group)
    cls.other.groups.add(group)
    cls.year = AcademicYear.objects.create(name="2030")
    cls.subject = Subject.objects.create(name="E7 synthetic subject")
    cls.section = Section.objects.create(academic_year=cls.year, grade="1", name="E7 A")
    cls.section_b = Section.objects.create(academic_year=cls.year, grade="1", name="E7 B")
    cls.assignment = Assignment.objects.create(
        teacher=cls.owner, subject=cls.subject, section=cls.section
    )
    cls.other_assignment = Assignment.objects.create(
        teacher=cls.other, subject=cls.subject, section=cls.section_b
    )
    cls.student = Student.objects.create(
        nie="E7-NIE-PRIVATE", first_name="Synthetic", last_name="PrivateStudent", gender="female"
    )
    cls.enrollment = Enrollment.objects.create(student=cls.student, section=cls.section)
    cls.plan = ContentPlan.objects.create(
        owner=cls.owner, subject=cls.subject, academic_year=cls.year, grade="1", title="E7 plan"
    )
    cls.node = ContentNode.objects.create(plan=cls.plan, title="E7 node", kind="topic")


class JournalTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        fixtures(cls)

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.owner)

    def create(self, **changes):
        data = {
            "entry_type": "anecdotal",
            "assignment": self.assignment.pk,
            "student": self.student.pk,
            "entry_date": "2030-03-01",
            "content": "Synthetic private observation <tag> & details",
            "measure": "Synthetic measure",
            "follow_up": "Synthetic follow-up",
        }
        data.update(changes)
        return self.client.post(BASE, data, format="json")

    def entry(self, **changes):
        response = self.create(**changes)
        self.assertEqual(response.status_code, 201, response.data)
        return response.data

    def portfolio_export(self, **filters):
        filters.setdefault("academic_year", self.year.pk)
        preview = self.client.get(BASE + "portfolio/", filters)
        self.assertEqual(preview.status_code, 200)
        return self.client.get(
            BASE + "portfolio/export/", {**filters, "review_token": preview.data["review_token"]}
        )

    def test_create_schema_and_snapshot(self):
        data = self.entry(content_node=self.node.pk)
        self.assertEqual(data["visibility"], "author_only")
        self.assertNotIn("owner", data)
        self.assertEqual(data["academic_year"], self.year.pk)
        self.assertEqual(data["student_name"], self.student.full_name)
        self.assertEqual(data["content_node_title"], self.node.title)
        history = self.client.get(f"{BASE}{data['id']}/history/")
        self.assertEqual(history.status_code, 200)
        self.assertEqual(history.data[0]["action"], "created")
        self.assertEqual(history.data[0]["content"], data["content"])
        self.assertEqual(history.data[0]["actor_name"], self.owner.username)

    def test_diary_has_no_student(self):
        data = self.entry(entry_type="diary", student=None)
        self.assertEqual(data["student_name"], "")
        self.assertIsNone(data["student"])
        self.assertEqual(self.create(entry_type="diary").status_code, 400)
        self.assertEqual(self.create(student=None).status_code, 400)

    def test_required_and_bounded_fields(self):
        for changes in (
            {"content": ""},
            {"content": " "},
            {"content": "x" * 10001},
            {"measure": "x" * 10001},
            {"follow_up": "x" * 10001},
            {"entry_date": "not-date"},
            {"entry_date": "2030-02-30"},
            {"entry_type": "other"},
            {"student": 0},
        ):
            with self.subTest(changes=list(changes)):
                self.assertEqual(self.create(**changes).status_code, 400)
        self.assertEqual(JournalEntry.objects.count(), 0)
        self.assertEqual(JournalEntryRevision.objects.count(), 0)

    def test_assignment_and_student_context_validation(self):
        self.assertEqual(self.create(assignment=self.other_assignment.pk).status_code, 404)
        student = Student.objects.create(nie="E7-other", first_name="Other", last_name="Student")
        Enrollment.objects.create(student=student, section=self.section_b)
        self.assertEqual(self.create(student=student.pk).status_code, 400)
        self.enrollment.status = "withdrawn"
        self.enrollment.save()
        self.assertEqual(self.create().status_code, 400)

    def test_e6_owner_and_all_context_dimensions(self):
        self.assertEqual(self.create(content_node=self.node.pk).status_code, 201)
        other_year = AcademicYear.objects.create(name="2031")
        other_subject = Subject.objects.create(name="Different E7 subject")
        for field, wrong, original in (
            ("owner", self.other, self.owner),
            ("academic_year", other_year, self.year),
            ("subject", other_subject, self.subject),
            ("grade", "2", "1"),
        ):
            with self.subTest(field=field):
                setattr(self.plan, field, wrong)
                self.plan.save()
                self.assertEqual(self.create(content_node=self.node.pk).status_code, 400)
                setattr(self.plan, field, original)
                self.plan.save()

    def test_forged_create_and_immutable_patch_fields_rejected(self):
        for field in (
            "owner",
            "owner_id",
            "academic_year",
            "version",
            "archived",
            "id",
            "visibility",
        ):
            self.assertEqual(self.create(**{field: self.other.pk}).status_code, 400, field)
        data = self.entry()
        for field in (
            "owner",
            "owner_id",
            "assignment",
            "academic_year",
            "entry_type",
            "student",
            "content_node",
            "archived",
            "unknown",
        ):
            response = self.client.patch(
                f"{BASE}{data['id']}/", {"version": 1, field: None}, format="json"
            )
            self.assertEqual(response.status_code, 400, field)
        self.assertEqual(JournalEntryRevision.objects.count(), 1)

    def test_edit_archive_restore_versions_and_noops(self):
        data = self.entry()
        url = f"{BASE}{data['id']}/"
        self.assertEqual(
            self.client.patch(url, {"content": "edit"}, format="json").status_code, 400
        )
        edit = self.client.patch(
            url, {"version": 1, "content": "edit", "entry_date": "2030-03-02"}, format="json"
        )
        self.assertEqual(edit.status_code, 200)
        self.assertEqual(edit.data["version"], 2)
        stale = self.client.patch(url, {"version": 1, "content": "lost"}, format="json")
        self.assertEqual(stale.status_code, 409)
        self.assertEqual(stale.data["code"], "journal_conflict")
        self.assertEqual(stale.data["current_version"], 2)
        noop = self.client.patch(url, {"version": 2, "content": "edit"}, format="json")
        self.assertEqual(noop.data["version"], 2)
        archived = self.client.post(url + "archive/", {"version": 2}, format="json")
        self.assertTrue(archived.data["archived"])
        self.assertEqual(archived.data["version"], 3)
        self.assertEqual(
            self.client.post(url + "archive/", {"version": 3}, format="json").data["version"], 3
        )
        self.assertEqual(
            self.client.post(url + "restore/", {"version": 2}, format="json").status_code, 409
        )
        restored = self.client.post(url + "restore/", {"version": 3}, format="json")
        self.assertEqual(restored.data["version"], 4)
        history = self.client.get(url + "history/").data
        self.assertEqual(
            [r["action"] for r in history], ["created", "updated", "archived", "restored"]
        )
        self.assertEqual(history[0]["entry_date"], "2030-03-01")
        self.assertEqual(self.client.delete(url).status_code, 405)
        self.assertEqual(DeletionAudit.objects.count(), 0)

    def test_invalid_edit_rolls_back_without_revision(self):
        data = self.entry()
        response = self.client.patch(
            f"{BASE}{data['id']}/",
            {"version": 1, "content": "changed", "entry_date": "invalid"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        entry = JournalEntry.objects.get()
        self.assertEqual(entry.version, 1)
        self.assertEqual(entry.content, data["content"])
        self.assertEqual(entry.revisions.count(), 1)

    def test_snapshot_failure_rolls_back_mutation_and_creation(self):
        data = self.entry()
        with patch("core.journal.snapshot", side_effect=IntegrityError("synthetic failure")):
            with self.assertRaises(IntegrityError):
                self.client.patch(
                    f"{BASE}{data['id']}/", {"version": 1, "content": "changed"}, format="json"
                )
            with self.assertRaises(IntegrityError):
                self.create()
        self.assertEqual(JournalEntry.objects.count(), 1)
        self.assertEqual(JournalEntry.objects.get().version, 1)
        self.assertEqual(JournalEntryRevision.objects.count(), 1)

    def test_other_teacher_and_mixed_roles_cannot_read_or_mutate(self):
        data = self.entry()
        url = f"{BASE}{data['id']}/"
        self.client.force_authenticate(self.other)
        for roles in ([], ["director"], ["secretary"], ["subdirector"]):
            for role in roles:
                group, _ = Group.objects.get_or_create(name=role)
                self.other.groups.add(group)
            self.assertEqual(self.client.get(BASE).data["count"], 0)
            for suffix in ("", "history/", "export/", "export/?identity=identified"):
                self.assertEqual(self.client.get(url + suffix).status_code, 404)
            self.assertEqual(
                self.client.patch(
                    url, {"version": 1, "content": "forged"}, format="json"
                ).status_code,
                404,
            )
            for action in ("archive/", "restore/"):
                self.assertEqual(
                    self.client.post(url + action, {"version": 1}, format="json").status_code, 404
                )
            filtered = self.client.get(
                BASE, {"student": self.student.pk, "assignment": self.assignment.pk}
            )
            self.assertEqual(filtered.data["count"], 0)
            portfolio = self.client.get(
                BASE + "portfolio/", {"academic_year": self.year.pk, "identity": "identified"}
            )
            self.assertEqual(portfolio.data["count"], 0)
            pdf = self.portfolio_export(identity="identified")
            self.assertNotIn(b"PrivateStudent", pdf.content)

    def test_roles_without_teacher_are_forbidden_even_superuser(self):
        data = self.entry()
        user = get_user_model().objects.create_user(
            username="non-teacher", is_staff=True, is_superuser=True
        )
        self.client.force_authenticate(user)
        for role in (None, "director", "subdirector", "secretary"):
            if role:
                group, _ = Group.objects.get_or_create(name=role)
                user.groups.add(group)
            for path in (
                BASE,
                f"{BASE}{data['id']}/",
                f"{BASE}{data['id']}/history/",
                f"{BASE}{data['id']}/export/",
                BASE + "portfolio/",
                BASE + "portfolio/export/",
            ):
                self.assertEqual(
                    self.client.get(path, {"academic_year": self.year.pk}).status_code, 403
                )
            self.assertEqual(self.create().status_code, 403)
        teacher, _ = Group.objects.get_or_create(name="teacher")
        user.groups.add(teacher)
        self.assertEqual(self.client.get(f"{BASE}{data['id']}/").status_code, 404)
        self.assertEqual(self.client.get(BASE).data["count"], 0)

    def test_anonymous_and_inactive_denied(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(BASE).status_code, 401)
        self.owner.is_active = False
        self.owner.save()
        self.client.force_authenticate(self.owner)
        self.assertEqual(self.client.get(BASE).status_code, 403)
        self.assertEqual(self.create().status_code, 403)

    def test_superuser_with_teacher_role_can_only_operate_own_records(self):
        foreign = self.entry()
        self.other.is_staff = True
        self.other.is_superuser = True
        self.other.save()
        self.client.force_authenticate(self.other)
        own = self.entry(assignment=self.other_assignment.pk, entry_type="diary", student=None)
        self.assertEqual(self.client.get(BASE).data["count"], 1)
        self.assertEqual(self.client.get(f"{BASE}{own['id']}/history/").status_code, 200)
        self.assertEqual(self.client.get(f"{BASE}{foreign['id']}/export/").status_code, 404)

    def test_sensitive_content_is_not_logged(self):
        marker = "SYNTHETIC-E7-LOG-CANARY"
        with patch("logging.Logger._log") as log:
            data = self.entry(content=marker)
            url = f"{BASE}{data['id']}/"
            self.client.patch(url, {"version": 1, "content": marker + " edit"}, format="json")
            self.client.patch(url, {"version": 1, "content": marker + " stale"}, format="json")
            self.client.get(url + "history/")
            self.client.get(url + "export/", {"version": 2})
            self.client.force_authenticate(self.other)
            self.client.get(url)
        self.assertNotIn(marker, str(log.call_args_list))

    def test_malformed_detail_ids_return_404_instead_of_500(self):
        for method, suffix in (
            ("patch", ""),
            ("post", "archive/"),
            ("post", "restore/"),
        ):
            with self.subTest(method=method, suffix=suffix):
                response = getattr(self.client, method)(
                    f"{BASE}abc/{suffix}", {"version": 1, "content": "synthetic"}, format="json"
                )
                self.assertEqual(response.status_code, 404, response.data)

    def test_own_history_survives_assignment_reassignment(self):
        data = self.entry()
        self.assignment.teacher = self.other
        self.assignment.save()
        url = f"{BASE}{data['id']}/"
        for suffix in ("", "history/", "export/?version=1"):
            self.assertEqual(self.client.get(url + suffix).status_code, 200)
        self.assertEqual(
            self.client.patch(
                url, {"version": 1, "follow_up": "historical follow-up"}, format="json"
            ).status_code,
            200,
        )
        self.assertEqual(self.create().status_code, 404)
        self.client.force_authenticate(self.other)
        for suffix in ("", "history/", "export/"):
            self.assertEqual(self.client.get(url + suffix).status_code, 404)

    def test_valid_filters_and_pagination(self):
        first = self.entry()
        self.entry(entry_type="diary", student=None, entry_date="2030-04-01")
        self.client.post(f"{BASE}{first['id']}/archive/", {"version": 1}, format="json")
        for filters in (
            {"entry_type": "anecdotal"},
            {"student": self.student.pk},
            {"archived": "true"},
            {"date_to": "2030-03-01"},
            {"date_from": "2030-04-01"},
        ):
            self.assertEqual(self.client.get(BASE, filters).data["count"], 1)
        self.assertEqual(
            self.client.get(
                BASE, {"academic_year": self.year.pk, "assignment": self.assignment.pk}
            ).data["count"],
            2,
        )
        page = self.client.get(BASE, {"page_size": 1})
        self.assertEqual(len(page.data["results"]), 1)
        self.assertIsNotNone(page.data["next"])
        second = self.client.get(BASE, {"page_size": 1, "page": 2})
        self.assertEqual(second.data["results"][0]["entry_type"], "diary")

    def test_invalid_filters_are_400(self):
        for filters in (
            {"academic_year": "bad"},
            {"student": "bad"},
            {"assignment": -1},
            {"entry_type": "bad"},
            {"archived": "yes"},
            {"date_from": "bad"},
            {"date_to": "2030-02-31"},
            {"date_from": "2030-03-02", "date_to": "2030-03-01"},
            {"page": "bad"},
            {"page_size": 0},
            {"page_size": 101},
            {"search": "private"},
        ):
            self.assertEqual(self.client.get(BASE, filters).status_code, 400, filters)
        self.assertEqual(self.client.get(BASE + "?student=1&student=2").status_code, 400)
        for path in ("portfolio/", "portfolio/export/"):
            self.assertEqual(self.client.get(BASE + path).status_code, 400)
            self.assertEqual(
                self.client.get(BASE + path, {"academic_year": "bad"}).status_code, 400
            )
            self.assertEqual(
                self.client.get(
                    BASE + path, {"academic_year": self.year.pk, "identity": "anonymous"}
                ).status_code,
                400,
            )

    def test_portfolio_default_pseudonymization_stable_labels_and_identified(self):
        first = self.entry()
        self.entry()
        student = Student.objects.create(
            nie="E7-second", first_name="Second", last_name="Synthetic"
        )
        Enrollment.objects.create(student=student, section=self.section)
        self.entry(student=student.pk)
        self.entry(entry_type="diary", student=None)
        response = self.client.get(BASE + "portfolio/", {"academic_year": self.year.pk})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["identity"], "pseudonymized")
        self.assertEqual(response.data["counts"], {"diary": 1, "anecdotal": 3})
        rows = response.data["entries"]
        self.assertEqual(
            [r["student_name"] for r in rows], ["Estudiante 1", "Estudiante 1", "Estudiante 2", ""]
        )
        for row in rows:
            for key in ("id", "assignment", "content_node", "student"):
                self.assertIsNone(row[key])
            self.assertEqual(row["student_nie"], "")
            self.assertEqual(row["academic_year"], self.year.pk)
        self.assertEqual(rows[0]["content"], first["content"])
        self.assertIn("no anonimiza", response.data["privacy_notice"])
        identified = self.client.get(
            BASE + "portfolio/",
            {"academic_year": self.year.pk, "identity": "identified", "student": self.student.pk},
        )
        self.assertEqual(identified.data["count"], 2)
        self.assertEqual(identified.data["entries"][0]["student_nie"], self.student.nie)

    def test_portfolio_includes_all_pages_archives_and_only_selected_year(self):
        data = self.entry()
        source = JournalEntry.objects.get(pk=data["id"])
        for index in range(102):
            JournalEntry.objects.create(
                owner=self.owner,
                assignment=self.assignment,
                academic_year=self.year,
                entry_type="diary",
                entry_date="2030-03-01",
                content=f"ROW-{index:03d}",
                archived=True,
            )
        next_year = AcademicYear.objects.create(name="2031")
        JournalEntry.objects.create(
            owner=self.owner,
            assignment=self.assignment,
            academic_year=next_year,
            entry_type="diary",
            entry_date="2031-03-01",
            content="OTHER-YEAR-EXCLUDED",
        )
        source.archived = True
        source.save()
        portfolio = self.client.get(BASE + "portfolio/", {"academic_year": self.year.pk})
        self.assertEqual(portfolio.data["count"], 103)
        self.assertEqual(len(portfolio.data["entries"]), 103)
        pdf = self.portfolio_export()
        self.assertEqual(pdf.status_code, 200)
        self.assertIn(b"ROW-101", pdf.content)
        self.assertNotIn(b"OTHER-YEAR-EXCLUDED", pdf.content)
        self.assertGreater(pdf.content.count(b"/Type /Page\n"), 1)
        last = JournalEntry.objects.filter(academic_year=self.year).order_by("id").last()
        self.client.patch(
            f"{BASE}{last.pk}/",
            {"version": 1, "content": "changed beyond first page"},
            format="json",
        )
        stale = self.client.get(
            BASE + "portfolio/export/",
            {"academic_year": self.year.pk, "review_token": portfolio.data["review_token"]},
        )
        self.assertEqual(stale.status_code, 409)

    def test_pdf_escaping_long_text_headers_and_identity(self):
        data = self.entry(content="<b>literal</b> & " + "W" * 9980)
        url = f"{BASE}{data['id']}/export/"
        with patch("core.journal_exports.Paragraph", wraps=Paragraph) as paragraph:
            response = self.client.get(url, {"version": data["version"]})
        rendered_inputs = "".join(call.args[0] for call in paragraph.call_args_list)
        self.assertIn("&lt;b&gt;literal&lt;/b&gt; &amp;", rendered_inputs)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/pdf")
        self.assertEqual(response["Cache-Control"], "private, no-store")
        self.assertIn("Cookie", response["Vary"])
        self.assertEqual(response["Content-Disposition"], 'attachment; filename="journal.pdf"')
        self.assertNotIn(b"E7-NIE-PRIVATE", response.content)
        self.assertNotIn(b"PrivateStudent", response.content)
        self.assertGreater(response.content.count(b"/Type /Page\n"), 1)
        identified = self.client.get(url, {"identity": "identified", "version": data["version"]})
        self.assertIn(b"E7-NIE-PRIVATE", identified.content)
        self.assertIn(b"PrivateStudent", identified.content)
        self.assertEqual(self.client.get(url, {"identity": "anonymous"}).status_code, 400)

    def test_pdf_portfolio_filters_and_private_metadata(self):
        self.entry(content="INCLUDED-CONTENT")
        self.entry(entry_type="diary", student=None, content="FILTERED-OUT-CONTENT")
        response = self.portfolio_export(student=self.student.pk)
        self.assertEqual(response["Content-Disposition"], 'attachment; filename="portfolio.pdf"')
        self.assertEqual(response["Cache-Control"], "private, no-store")
        self.assertIn("Cookie", response["Vary"])
        self.assertIn(b"INCLUDED-CONTENT", response.content)
        self.assertNotIn(b"FILTERED-OUT-CONTENT", response.content)
        self.assertNotIn(b"PrivateStudent", response.content)
        self.assertNotIn(b"E7-NIE-PRIVATE", response.content)

    def test_entry_export_requires_reviewed_version_in_both_modes(self):
        data = self.entry(content="PRIVATE-REVIEW-CANARY")
        url = f"{BASE}{data['id']}/export/"
        for identity in ("identified", "pseudonymized"):
            for version in (None, "bad", 0, -1, "1.5"):
                params = {"identity": identity}
                if version is not None:
                    params["version"] = version
                with patch("core.journal_exports.journal_pdf") as pdf:
                    response = self.client.get(url, params)
                self.assertEqual(response.status_code, 400)
                pdf.assert_not_called()
            self.assertEqual(
                self.client.get(url, {"identity": identity, "version": 1}).status_code, 200
            )
        self.client.patch(
            f"{BASE}{data['id']}/",
            {"version": 1, "content": "CHANGED-PRIVATE-CANARY"},
            format="json",
        )
        for identity in ("identified", "pseudonymized"):
            with patch("core.journal_exports.journal_pdf") as pdf:
                response = self.client.get(url, {"identity": identity, "version": 1})
            self.assertEqual(response.status_code, 409)
            self.assertEqual(response.data["code"], "journal_conflict")
            self.assertEqual(response.data["current_version"], 2)
            self.assertIn("previsualizar", response.data["detail"])
            self.assertNotIn("PRIVATE", str(response.data))
            pdf.assert_not_called()

    def test_entry_export_uses_one_read_and_the_checked_snapshot(self):
        data = self.entry(content="reviewed snapshot")
        original = JournalEntryViewSet.get_object

        def read_then_change(view):
            entry = original(view)
            JournalEntry.objects.filter(pk=entry.pk).update(version=2, content="unreviewed change")
            return entry

        with patch.object(
            JournalEntryViewSet, "get_object", autospec=True, side_effect=read_then_change
        ) as read:
            response = self.client.get(f"{BASE}{data['id']}/export/", {"version": 1})
        read.assert_called_once()
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"reviewed snapshot", response.content)
        self.assertNotIn(b"unreviewed change", response.content)

    def test_portfolio_review_tokens_valid_deterministic_and_default_identity(self):
        self.entry()
        for identity in (None, "identified", "pseudonymized"):
            filters = {"academic_year": self.year.pk}
            if identity:
                filters["identity"] = identity
            preview = self.client.get(BASE + "portfolio/", filters)
            token = preview.data["review_token"]
            self.assertEqual(len(token), 64)
            self.assertEqual(
                self.client.get(BASE + "portfolio/", filters).data["review_token"], token
            )
            # A token is never an input to its own digest, even if sent to preview.
            self.assertEqual(
                self.client.get(BASE + "portfolio/", {**filters, "review_token": token}).data[
                    "review_token"
                ],
                token,
            )
            response = self.client.get(
                BASE + "portfolio/export/", {**filters, "review_token": token}
            )
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response["Cache-Control"], "private, no-store")
        default = self.client.get(BASE + "portfolio/", {"academic_year": self.year.pk})
        explicit = self.client.get(
            BASE + "portfolio/", {"academic_year": self.year.pk, "identity": "pseudonymized"}
        )
        self.assertEqual(default.data["review_token"], explicit.data["review_token"])

    def test_portfolio_export_requires_token_and_rejects_forgery(self):
        self.entry(content="PRIVATE-REVIEW-CANARY")
        for identity in ("identified", "pseudonymized"):
            filters = {"academic_year": self.year.pk, "identity": identity}
            with patch("core.journal_exports.journal_pdf") as pdf:
                self.assertEqual(
                    self.client.get(BASE + "portfolio/export/", filters).status_code, 400
                )
                forged = self.client.get(
                    BASE + "portfolio/export/", {**filters, "review_token": "0" * 64}
                )
                self.assertEqual(forged.status_code, 409)
                self.assertEqual(forged.data["code"], "journal_portfolio_conflict")
                self.assertIn("previsualizar", forged.data["detail"])
                self.assertNotIn("PRIVATE-REVIEW-CANARY", str(forged.data))
                self.assertNotIn(self.student.nie, str(forged.data))
                pdf.assert_not_called()

    def test_portfolio_tokens_reject_create_edit_archive_mode_and_filter_changes(self):
        for identity in ("identified", "pseudonymized"):
            for change in (
                "create",
                "edit",
                "archive",
                "identity",
                "assignment",
                "student",
                "year",
            ):
                with self.subTest(identity=identity, change=change):
                    data = self.entry(content="PRIVATE-REVIEW-CANARY")
                    filters = {"academic_year": self.year.pk, "identity": identity}
                    preview = self.client.get(BASE + "portfolio/", filters)
                    token = preview.data["review_token"]
                    if change == "create":
                        self.entry()
                    elif change == "edit":
                        self.client.patch(
                            f"{BASE}{data['id']}/",
                            {"version": 1, "content": "UNREVIEWED-PRIVATE"},
                            format="json",
                        )
                    elif change == "archive":
                        self.client.post(
                            f"{BASE}{data['id']}/archive/", {"version": 1}, format="json"
                        )
                    elif change == "identity":
                        filters["identity"] = (
                            "identified" if identity == "pseudonymized" else "pseudonymized"
                        )
                    elif change == "assignment":
                        filters["assignment"] = self.assignment.pk
                    elif change == "student":
                        filters["student"] = self.student.pk
                    else:
                        year, _ = AcademicYear.objects.get_or_create(name="2040")
                        filters["academic_year"] = year.pk
                    with patch("core.journal_exports.journal_pdf") as pdf:
                        response = self.client.get(
                            BASE + "portfolio/export/", {**filters, "review_token": token}
                        )
                    self.assertEqual(response.status_code, 409)
                    self.assertEqual(response.data["code"], "journal_portfolio_conflict")
                    self.assertNotIn("PRIVATE", str(response.data))
                    pdf.assert_not_called()
                    # Re-preview and explicit acknowledgement permits the new snapshot.
                    self.assertEqual(self.portfolio_export(**filters).status_code, 200)

    def test_portfolio_tokens_bind_related_identity_metadata_in_both_modes(self):
        self.entry(content_node=self.node.pk)
        for identity in ("identified", "pseudonymized"):
            for obj, field in (
                (self.student, "first_name"),
                (self.student, "nie"),
                (self.node, "title"),
                (self.subject, "name"),
            ):
                filters = {"academic_year": self.year.pk, "identity": identity}
                token = self.client.get(BASE + "portfolio/", filters).data["review_token"]
                value = getattr(obj, field)
                setattr(obj, field, ("X" if value[0] != "X" else "Y") + value[1:])
                obj.save()
                response = self.client.get(
                    BASE + "portfolio/export/", {**filters, "review_token": token}
                )
                self.assertEqual(response.status_code, 409)

    def test_portfolio_tokens_owner_bound_and_unrelated_changes_do_not_invalidate(self):
        self.entry()
        filters = {"academic_year": self.year.pk}
        token = self.client.get(BASE + "portfolio/", filters).data["review_token"]
        self.client.force_authenticate(self.other)
        self.entry(entry_type="diary", student=None, assignment=self.other_assignment.pk)
        self.assertEqual(
            self.client.get(
                BASE + "portfolio/export/", {**filters, "review_token": token}
            ).status_code,
            409,
        )
        self.client.force_authenticate(self.owner)
        self.assertEqual(
            self.client.get(
                BASE + "portfolio/export/", {**filters, "review_token": token}
            ).status_code,
            200,
        )

    def test_portfolio_review_and_export_use_same_serialized_snapshot(self):
        self.entry(content="reviewed portfolio snapshot")
        filters = {"academic_year": self.year.pk}
        token = self.client.get(BASE + "portfolio/", filters).data["review_token"]
        original = JournalEntryViewSet.get_queryset

        with patch.object(
            JournalEntryViewSet, "get_queryset", autospec=True, side_effect=original
        ) as read:
            response = self.client.get(
                BASE + "portfolio/export/", {**filters, "review_token": token}
            )
        self.assertEqual(response.status_code, 200)
        read.assert_called_once()

    def test_integrity_append_only_and_no_admin_registration(self):
        self.entry(content_node=self.node.pk)
        entry = JournalEntry.objects.get()
        revision = entry.revisions.get()
        for obj in (self.owner, self.assignment, self.year, self.student, self.node, entry):
            with self.assertRaises(ProtectedError), transaction.atomic():
                obj.delete()
        with self.assertRaises(ValidationError):
            revision.content = "tampered"
            revision.save()
        with self.assertRaises(ValidationError):
            revision.delete()
        with self.assertRaises(ValidationError):
            JournalEntryRevision.objects.all().update(content="tampered")
        with self.assertRaises(ValidationError):
            JournalEntryRevision.objects.all().delete()
        with self.assertRaises(IntegrityError), transaction.atomic():
            JournalEntry.objects.filter(pk=entry.pk).update(student=None)
        with self.assertRaises(IntegrityError), transaction.atomic():
            JournalEntryRevision.objects.create(
                entry=entry,
                actor=self.owner,
                version=1,
                action="updated",
                entry_date=entry.entry_date,
                content="duplicate",
                archived=False,
            )
        self.assertNotIn(JournalEntry, admin.site._registry)
        self.assertNotIn(JournalEntryRevision, admin.site._registry)


class JournalRaceTests(TransactionTestCase):
    def test_two_writers_same_version_commit_only_once(self):
        self.race(archive=False)

    def test_archive_and_edit_same_version_commit_only_once(self):
        self.race(archive=True)

    def race(self, archive):
        if connection.vendor != "postgresql":
            self.skipTest("Requires PostgreSQL row locking.")
        fixtures(self)
        client = APIClient()
        client.force_authenticate(self.owner)
        response = client.post(
            BASE,
            {
                "entry_type": "diary",
                "assignment": self.assignment.pk,
                "entry_date": "2030-03-01",
                "content": "initial",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        entry_id = response.data["id"]
        barrier = Barrier(2)

        def write(content):
            close_old_connections()
            try:
                client = APIClient()
                client.force_authenticate(self.owner)
                barrier.wait(timeout=10)
                if archive and content == "writer one":
                    return client.post(
                        f"{BASE}{entry_id}/archive/", {"version": 1}, format="json"
                    ).status_code
                return client.patch(
                    f"{BASE}{entry_id}/", {"version": 1, "content": content}, format="json"
                ).status_code
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(write, ["writer one", "writer two"]))
        self.assertEqual(sorted(results), [200, 409])
        entry = JournalEntry.objects.get(pk=entry_id)
        self.assertEqual(entry.version, 2)
        self.assertEqual(entry.revisions.count(), 2)
        self.assertEqual(entry.revisions.get(version=2).content, entry.content)
