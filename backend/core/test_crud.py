import json

from django.contrib.auth.models import Group
from django.urls import reverse

from core.models import (
    Assignment,
    ClosureAudit,
    ContentBoardOrder,
    ContentNode,
    ContentPlan,
    ContentProgress,
    DeletionAudit,
    KanbanBoard,
    KanbanTask,
    Period,
    Recovery,
    Rubric,
    RubricCriterion,
    RubricEvaluation,
    Student,
    Subject,
)
from core.permissions import ROLE_SECRETARY, ROLE_TEACHER
from core.test_e5 import E5Base, User


class SafeCrudTests(E5Base):
    def delete(self, resource, obj, user=None, data=None):
        self.client.force_login(user or self.director)
        return self.client.delete(
            reverse(f"{resource}-detail", args=[obj.pk]),
            data=json.dumps(data or {}),
            content_type="application/json",
        )

    def patch(self, resource, obj, data, user=None):
        self.client.force_login(user or self.director)
        return self.client.patch(
            reverse(f"{resource}-detail", args=[obj.pk]),
            data=json.dumps(data),
            content_type="application/json",
        )

    def assert_blocked(self, response):
        self.assertEqual(response.status_code, 409, response.content)
        self.assertEqual(response.json()["code"], "cannot_delete")
        self.assertTrue(response.json()["blockers"])

    def test_empty_catalogs_assignment_student_and_teacher_delete_with_audit(self):
        subject = Subject.objects.create(name="Vacía")
        assignment = Assignment.objects.create(
            teacher=self.teacher_a, subject=subject, section=self.section_a
        )
        self.assert_blocked(self.delete("subject", subject))
        self.assertEqual(self.delete("assignment", assignment).status_code, 204)
        self.assertEqual(self.delete("subject", subject).status_code, 204)
        student = Student.objects.create(nie="990000001", first_name="Sin", last_name="Matrícula")
        self.assertEqual(self.delete("student", student, self.secretary).status_code, 204)
        teacher = self.make_user("vacio.crud", ROLE_TEACHER)
        self.assertEqual(self.delete("teacher", teacher).status_code, 204)
        self.assertEqual(DeletionAudit.objects.count(), 4)
        self.assertNotIn("password", str(list(DeletionAudit.objects.values("snapshot"))))

    def test_year_section_teacher_student_dependencies_are_preserved(self):
        for resource, obj, user in [
            ("academic-year", self.year, self.director),
            ("section", self.section_a, self.director),
            ("teacher", self.teacher_a, self.director),
            ("student", self.enroll_a.student, self.secretary),
        ]:
            with self.subTest(resource=resource):
                self.assert_blocked(self.delete(resource, obj, user))
        self.assertEqual(DeletionAudit.objects.count(), 0)

    def test_enrollment_empty_delete_but_history_requires_withdrawal(self):
        self.assertEqual(self.delete("enrollment", self.enroll_a2, self.secretary).status_code, 204)
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        self.set_grade(evaluation, self.enroll_a, "5")
        self.assert_blocked(self.delete("enrollment", self.enroll_a, self.secretary))
        response = self.patch("enrollment", self.enroll_a, {"status": "withdrawn"}, self.secretary)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(evaluation.grades.count(), 1)
        self.assertEqual(DeletionAudit.objects.count(), 1)

    def test_empty_period_evaluation_and_unrated_rubric_delete(self):
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        rubric = Rubric.objects.create(evaluation=evaluation)
        RubricCriterion.objects.create(rubric=rubric, name="Criterio", weight=100)
        self.assert_blocked(self.delete("period", period, self.teacher_a))
        self.assertEqual(self.delete("rubric", rubric, self.teacher_a).status_code, 204)
        self.assertEqual(self.delete("evaluation", evaluation, self.teacher_a).status_code, 204)
        self.assertEqual(self.delete("period", period, self.teacher_a).status_code, 204)
        self.assertEqual(DeletionAudit.objects.count(), 3)

    def test_evaluation_with_unused_rubric_can_delete_but_not_rated(self):
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        Rubric.objects.create(evaluation=evaluation)
        RubricEvaluation.objects.create(
            evaluation=evaluation, enrollment=self.enroll_a, rubric_version=1, score=5
        )
        self.assert_blocked(self.delete("evaluation", evaluation, self.teacher_a))
        self.assert_blocked(self.delete("rubric", evaluation.rubric, self.teacher_a))
        self.assertTrue(RubricEvaluation.objects.filter(evaluation=evaluation).exists())
        empty = self.make_evaluation(period, name="Vacía", weight="1")
        Rubric.objects.create(evaluation=empty)
        self.assertEqual(self.delete("evaluation", empty, self.teacher_a).status_code, 204)

    def test_recovery_delete_keeps_original_grade_and_audits_value(self):
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        self.set_grade(evaluation, self.enroll_a, "5")
        recovery = Recovery.objects.create(period=period, enrollment=self.enroll_a, value=6)
        self.assert_blocked(self.delete("evaluation", evaluation, self.teacher_a))
        self.assertEqual(self.delete("recovery", recovery, self.teacher_a).status_code, 204)
        self.assertEqual(evaluation.grades.get().value, 5)
        self.assertEqual(DeletionAudit.objects.get().snapshot["value"], "6.00")

    def test_closed_period_blocks_all_new_delete_routes_without_audit(self):
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        rubric = Rubric.objects.create(evaluation=evaluation)
        recovery = Recovery.objects.create(period=period, enrollment=self.enroll_a, value=6)
        period.closed = True
        period.save()
        for resource, obj in [
            ("period", period),
            ("evaluation", evaluation),
            ("rubric", rubric),
            ("recovery", recovery),
        ]:
            with self.subTest(resource=resource):
                response = self.delete(resource, obj, self.teacher_a)
                self.assertEqual(response.status_code, 409)
                self.assertEqual(response.json()["code"], "period_closed")
        self.assertEqual(DeletionAudit.objects.count(), 0)

    def test_reopened_period_with_closure_history_cannot_be_deleted(self):
        period = self.make_period()
        ClosureAudit.objects.create(
            period=period, actor=self.teacher_a, action="reopened", reason="X"
        )
        self.assert_blocked(self.delete("period", period, self.teacher_a))

    def test_roles_and_multi_role_scope_do_not_allow_deleting_foreign_academics(self):
        period = self.make_period(self.assignment_b)
        self.teacher_a.groups.add(Group.objects.get(name=ROLE_SECRETARY))
        for user, expected in [(self.teacher_a, 404), (self.secretary, 403)]:
            response = self.delete("period", period, user)
            self.assertEqual(response.status_code, expected, response.content)
        self.assertEqual(self.delete("subject", self.science, self.teacher_a).status_code, 403)
        self.assertTrue(Period.objects.filter(pk=period.pk).exists())
        response = self.patch("period", period, {"name": "Ajeno"}, self.teacher_a)
        self.assertEqual(response.status_code, 404, response.content)
        self.client.force_login(self.teacher_a)
        response = self.client.post(reverse("period-close", args=[period.pk]))
        self.assertEqual(response.status_code, 404, response.content)

    def test_identity_edits_cannot_move_history_or_recovery(self):
        period = self.make_period()
        evaluation = self.make_evaluation(period)
        self.set_grade(evaluation, self.enroll_a, "5")
        recovery = Recovery.objects.create(period=period, enrollment=self.enroll_a, value=6)
        cases = [
            ("period", period, {"assignment": self.assignment_b.pk}, self.teacher_a),
            (
                "evaluation",
                evaluation,
                {"period": self.make_period(name="Otro").pk},
                self.teacher_a,
            ),
            ("recovery", recovery, {"enrollment": self.enroll_a2.pk}, self.teacher_a),
            ("recovery", recovery, {"period": self.make_period(name="Tercero").pk}, self.teacher_a),
            ("assignment", self.assignment_a, {"teacher": self.teacher_b.pk}, self.director),
            ("enrollment", self.enroll_a, {"section": self.section_b.pk}, self.secretary),
            ("section", self.section_a, {"grade": "2°"}, self.director),
        ]
        for resource, obj, data, user in cases:
            with self.subTest(resource=resource, data=data):
                response = self.patch(resource, obj, data, user)
                self.assertEqual(response.status_code, 400, response.content)

    def test_teacher_patch_without_password_keeps_hash_and_deactivates(self):
        old_hash = self.teacher_a.password
        response = self.patch(
            "teacher", self.teacher_a, {"first_name": "Nuevo", "is_active": False}
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.teacher_a.refresh_from_db()
        self.assertEqual(self.teacher_a.password, old_hash)
        self.assertFalse(self.teacher_a.is_active)

    def test_audit_is_read_only_and_coordination_only(self):
        subject = Subject.objects.create(name="Temporal")
        self.delete("subject", subject)
        for user, expected in [
            (self.director, 200),
            (self.subdirector, 200),
            (self.secretary, 403),
            (self.teacher_a, 403),
        ]:
            self.client.force_login(user)
            self.assertEqual(self.client.get(reverse("deletion-audit-list")).status_code, expected)
        self.client.force_login(self.director)
        self.assertEqual(
            self.client.delete(
                reverse(
                    "deletion-audit-detail",
                    args=[
                        DeletionAudit.objects.get().pk,
                    ],
                )
            ).status_code,
            403,
        )

    def test_kanban_delete_is_private_versioned_compacts_and_has_no_shared_audit(self):
        board = KanbanBoard.objects.create(owner=self.teacher_a, version=3)
        task = KanbanTask.objects.create(board=board, title="Privada")
        other = KanbanTask.objects.create(board=board, title="Siguiente", position=1)
        self.assertEqual(
            self.delete("kanban-task", task, self.director, {"version": 3}).status_code, 404
        )
        self.assertEqual(
            self.delete("kanban-task", task, self.teacher_a, {"version": 2}).status_code, 409
        )
        response = self.delete("kanban-task", task, self.teacher_a, {"version": 3})
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["version"], 4)
        other.refresh_from_db()
        self.assertEqual(other.position, 0)
        self.assertEqual(DeletionAudit.objects.count(), 0)

    def test_content_delete_only_empty_node_and_never_private_history(self):
        plan = ContentPlan.objects.create(
            owner=self.teacher_a, subject=self.math, academic_year=self.year, grade="1°", title="P"
        )
        unit = ContentNode.objects.create(plan=plan, kind="unit", title="Unidad")
        topic = ContentNode.objects.create(plan=plan, parent=unit, kind="topic", title="Tema")
        ContentBoardOrder.objects.create(node=topic, assignment=self.assignment_a)
        self.client.force_login(self.teacher_a)

        def remove(node, version=1):
            return self.client.delete(
                f"/api/content-plans/{plan.pk}/nodes/{node.pk}/",
                json.dumps({"version": version}),
                content_type="application/json",
            )

        self.assert_blocked(remove(unit))
        progress = ContentProgress.objects.create(node=topic, assignment=self.assignment_a)
        self.assert_blocked(remove(topic))
        progress.delete()
        response = remove(topic)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["version"], 2)
        self.assertFalse(ContentBoardOrder.objects.exists())
        self.assertEqual(remove(unit).status_code, 409)
        self.assertEqual(remove(unit, 2).status_code, 200)
        self.assertEqual(DeletionAudit.objects.count(), 0)

    def test_technical_account_and_anonymous_delete_are_denied(self):
        technical = User.objects.create_user(username="technical", is_staff=True)
        technical.groups.add(self.teacher_a.groups.first())
        self.assert_blocked(self.delete("teacher", technical))
        self.client.logout()
        self.assertEqual(
            self.client.delete(reverse("subject-detail", args=[self.math.pk])).status_code, 401
        )
