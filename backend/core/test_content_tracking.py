from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.db import close_old_connections, connection
from django.test import TestCase, TransactionTestCase
from rest_framework.test import APIClient

from core.models import (
    AcademicYear,
    Assignment,
    ContentFollowUp,
    ContentNode,
    ContentPlan,
    ContentProgress,
    KanbanBoard,
    KanbanTask,
    Section,
    Subject,
)


class ContentTrackingTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        group, _ = Group.objects.get_or_create(name="teacher")
        director, _ = Group.objects.get_or_create(name="director")
        cls.owner = get_user_model().objects.create_user(username="planner")
        cls.other = get_user_model().objects.create_user(username="other")
        cls.director = get_user_model().objects.create_user(username="coordinator")
        cls.owner.groups.add(group)
        cls.other.groups.add(group)
        cls.director.groups.add(director)
        cls.year = AcademicYear.objects.create(name="2028")
        cls.subject = Subject.objects.create(name="Álgebra")
        cls.a = Assignment.objects.create(
            teacher=cls.owner,
            subject=cls.subject,
            section=Section.objects.create(academic_year=cls.year, grade="1", name="A"),
        )
        cls.b = Assignment.objects.create(
            teacher=cls.owner,
            subject=cls.subject,
            section=Section.objects.create(academic_year=cls.year, grade="1", name="B"),
        )
        cls.foreign = Assignment.objects.create(
            teacher=cls.other,
            subject=cls.subject,
            section=Section.objects.create(academic_year=cls.year, grade="1", name="C"),
        )

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.url = "/api/content-plans/"
        self.plan = self.client.post(
            self.url, {"assignment": self.a.pk, "title": "Programa"}, format="json"
        ).json()

    def write(self, path, data, method="post"):
        payload = {"version": self.plan["version"], **data}
        response = getattr(self.client, method)(
            f"{self.url}{self.plan['id']}/{path}", payload, format="json"
        )
        if response.status_code < 300:
            self.plan = response.json()
        return response

    def add(self, title, kind, parent=None):
        response = self.write("nodes/", {"title": title, "kind": kind, "parent": parent})
        self.assertEqual(response.status_code, 200, response.content)
        return next(n["id"] for n in self.plan["nodes"] if n["title"] == title)

    def tree(self):
        unit = self.add("Unidad", "unit")
        topic = self.add("Ecuaciones", "topic", unit)
        sub1 = self.add("Sencillas", "subtopic", topic)
        sub2 = self.add("Fracciones", "subtopic", topic)
        return unit, topic, sub1, sub2

    def follow(self, node, assignment=None, **data):
        return self.write(
            "follow-up/", {"node": node, "assignment": (assignment or self.a).pk, **data}
        )

    def summary(self, node, assignment):
        return next(
            s
            for s in self.plan["summaries"]
            if s["node"] == node and s["assignment"] == assignment.pk
        )

    def test_plan_shared_without_duplicating_nodes_and_section_progress_independent(self):
        unit, topic, sub1, sub2 = self.tree()
        self.assertEqual(
            self.follow(sub1, status="completed", note="Desarrollado").status_code, 200
        )
        self.assertEqual(self.summary(sub1, self.a)["status"], "completed")
        self.assertEqual(self.summary(sub1, self.b)["status"], "pending")
        self.assertEqual(self.summary(topic, self.a)["status"], "in_progress")
        self.assertEqual(self.summary(unit, self.a)["completed"], 1)
        self.follow(sub2, status="completed")
        self.assertEqual(self.summary(unit, self.a)["status"], "completed")
        self.assertEqual(self.summary(unit, self.b)["status"], "pending")
        self.assertEqual(ContentNode.objects.count(), 4)

    def test_topic_without_subtopics_is_trackable_and_progress_history_has_dates(self):
        unit = self.add("Unidad", "unit")
        topic = self.add("Tema", "topic", unit)
        self.follow(topic, status="in_progress", note="Inicio", next_step="Practicar")
        self.follow(topic, status="completed", note="Terminado")
        row = self.plan["progress"][0]
        self.assertIsNotNone(row["started_on"])
        self.assertIsNotNone(row["finished_on"])
        self.assertEqual(row["next_step"], "Practicar")
        self.assertEqual([e["note"] for e in row["history"]], ["Inicio", "Terminado"])
        self.follow(topic, status="in_progress", note="Retomamos")
        row = self.plan["progress"][0]
        self.assertIsNone(row["finished_on"])
        self.assertEqual(row["history"][-1]["from_status"], "completed")
        self.assertEqual(ContentFollowUp.objects.count(), 3)

    def test_parents_derive_state_and_cannot_be_marked_manually(self):
        unit, topic, _, _ = self.tree()
        self.assertEqual(self.follow(unit, status="completed").status_code, 400)
        self.assertEqual(self.follow(topic, status="completed").status_code, 400)
        self.assertFalse(ContentProgress.objects.exists())

    def test_cannot_silently_convert_tracked_topic_to_parent(self):
        unit = self.add("Unidad", "unit")
        topic = self.add("Tema", "topic", unit)
        self.follow(topic, status="completed")
        response = self.write("nodes/", {"parent": topic, "kind": "subtopic", "title": "Nuevo"})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContentProgress.objects.get().status, "completed")

    def test_order_is_independent_of_progress_and_persists(self):
        unit, topic, sub1, sub2 = self.tree()
        self.follow(sub1, status="completed")
        self.write(f"nodes/{sub2}/", {"direction": "up"}, "patch")
        self.plan = self.client.get(f"{self.url}{self.plan['id']}/").json()
        siblings = [n["id"] for n in self.plan["nodes"] if n["parent"] == topic]
        self.assertEqual(siblings, [sub2, sub1])
        self.assertEqual(self.summary(sub1, self.a)["status"], "completed")

    def test_archive_and_restore_subtree_preserves_history_and_child_archive(self):
        unit, topic, sub1, sub2 = self.tree()
        self.follow(sub1, status="completed", note="Conservar")
        self.write(f"nodes/{sub2}/", {"archived": True}, "patch")
        self.write(f"nodes/{unit}/", {"archived": True}, "patch")
        self.assertTrue(all(n["effective_archived"] for n in self.plan["nodes"]))
        self.assertEqual(self.follow(sub1, note="Oculto").status_code, 400)
        self.write(f"nodes/{unit}/", {"archived": False}, "patch")
        self.assertTrue(
            next(n for n in self.plan["nodes"] if n["id"] == sub2)["effective_archived"]
        )
        self.assertEqual(self.plan["progress"][0]["history"][0]["note"], "Conservar")

    def test_new_section_starts_pending_and_shares_same_structure(self):
        unit = self.add("Unidad", "unit")
        topic = self.add("Tema", "topic", unit)
        self.follow(topic, status="completed")
        c = Assignment.objects.create(
            teacher=self.owner,
            subject=self.subject,
            section=Section.objects.create(academic_year=self.year, grade="1", name="D"),
        )
        data = self.client.get(f"{self.url}{self.plan['id']}/").json()
        self.plan = data
        self.assertEqual(len(data["assignments"]), 3)
        self.assertEqual(self.summary(topic, c)["status"], "pending")
        self.assertEqual(ContentNode.objects.count(), 2)

    def test_context_comes_from_owned_assignment_and_new_context_is_separate(self):
        # Una asignación ajena no permite abrir programa.
        self.assertEqual(
            self.client.post(self.url, {"assignment": self.foreign.pk}, format="json").status_code,
            404,
        )
        # Otro contexto propio crea un programa distinto, no mezcla contenidos.
        other_subject = Subject.objects.create(name="Lengua")
        other = Assignment.objects.create(
            teacher=self.owner,
            subject=other_subject,
            section=Section.objects.create(academic_year=self.year, grade="1", name="LA"),
        )
        response = self.client.post(self.url, {"assignment": other.pk}, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertNotEqual(response.json()["id"], self.plan["id"])
        self.assertEqual(
            self.client.post(self.url, {"assignment": self.a.pk}, format="json").status_code, 200
        )
        self.assertEqual(ContentPlan.objects.count(), 2)

    def test_reassignment_revokes_progress_access(self):
        unit = self.add("Unidad", "unit")
        topic = self.add("Tema", "topic", unit)
        Assignment.objects.filter(pk=self.a.pk).update(teacher=self.other)
        self.assertEqual(self.follow(topic, status="completed").status_code, 404)
        data = self.client.get(f"{self.url}{self.plan['id']}/").json()
        self.assertNotIn(self.a.pk, [a["id"] for a in data["assignments"]])

    def test_owner_isolation_includes_coordination(self):
        for user in [self.other, self.director]:
            self.client.force_authenticate(user)
            self.assertEqual(self.client.get(self.url).json(), [])
            self.assertEqual(self.client.get(f"{self.url}{self.plan['id']}/").status_code, 404)
            self.assertEqual(
                self.write("nodes/", {"kind": "unit", "title": "Ajeno"}).status_code, 404
            )

    def test_conflict_rolls_back_structure_and_progress(self):
        unit = self.add("Unidad", "unit")
        topic = self.add("Tema", "topic", unit)
        version = self.plan["version"]
        self.follow(topic, status="completed")
        response = self.write(
            "follow-up/",
            {"version": version, "node": topic, "assignment": self.a.pk, "status": "pending"},
        )
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()["code"], "content_conflict")
        self.assertEqual(ContentProgress.objects.get().status, "completed")
        self.assertEqual(ContentFollowUp.objects.count(), 1)
        self.assertEqual(
            self.write(
                "nodes/", {"version": version, "kind": "unit", "title": "Vieja"}
            ).status_code,
            409,
        )

    def test_invalid_hierarchy_and_followup_scope(self):
        unit, topic, sub1, _ = self.tree()
        self.assertEqual(
            self.write(
                "nodes/", {"kind": "subtopic", "parent": unit, "title": "Inválido"}
            ).status_code,
            400,
        )
        self.assertEqual(
            self.follow(sub1, assignment=self.foreign, status="completed").status_code, 404
        )
        self.assertEqual(self.follow(sub1, status="bad").status_code, 400)
        self.assertEqual(self.follow(sub1).status_code, 400)

    def test_legacy_tasks_preserved_and_plan_create_retry_does_not_duplicate(self):
        board = KanbanBoard.objects.create(owner=self.owner)
        legacy = KanbanTask.objects.create(board=board, title="Tarea anterior")
        response = self.client.post(
            self.url, {"assignment": self.a.pk, "title": "Programa"}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["id"], self.plan["id"])
        self.assertEqual(ContentPlan.objects.count(), 1)
        legacy.refresh_from_db()
        self.assertEqual(legacy.title, "Tarea anterior")
        self.assertEqual(self.client.delete(f"{self.url}{self.plan['id']}/").status_code, 405)

    def test_node_from_another_plan_and_unlinked_section_cannot_receive_progress(self):
        other_plan = ContentPlan.objects.create(
            owner=self.owner,
            subject=Subject.objects.create(name="Otra materia"),
            academic_year=self.year,
            grade="1",
            title="Otro",
        )
        node = ContentNode.objects.create(plan=other_plan, title="Unidad externa", kind="unit")
        response = self.write("nodes/", {"title": "Tema", "kind": "topic", "parent": node.pk})
        self.assertEqual(response.status_code, 404)
        self.assertEqual(
            self.write(f"nodes/{node.pk}/", {"title": "Cambio"}, "patch").status_code, 404
        )
        own_unlinked = Assignment.objects.create(
            teacher=self.owner,
            subject=self.subject,
            section=Section.objects.create(academic_year=self.year, grade="2", name="Fuera"),
        )
        unit = self.add("Unidad", "unit")
        topic = self.add("Tema", "topic", unit)
        self.assertEqual(
            self.follow(topic, assignment=own_unlinked, status="completed").status_code, 404
        )

    def move(self, node, status="in_progress", position=None, assignment=None):
        data = {"node": node, "assignment": (assignment or self.a).pk, "status": status}
        if position is not None:
            data["position"] = position
        return self.write("move/", data)

    def board_positions(self):
        return {
            (row["node"], row["assignment"]): row["position"] for row in self.plan["board_orders"]
        }

    def test_move_across_columns_changes_status_and_records_history(self):
        unit, topic, sub1, sub2 = self.tree()
        self.assertEqual(self.plan["board_orders"], [])
        response = self.move(sub2, status="in_progress", position=0)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(self.summary(sub2, self.a)["status"], "in_progress")
        self.assertEqual(self.board_positions()[(sub2, self.a.pk)], 0)
        self.assertEqual(ContentFollowUp.objects.get().note, "Movimiento en el tablero.")
        self.assertEqual(self.summary(sub2, self.b)["status"], "pending")

    def test_move_within_column_only_reorders_board_not_curriculum(self):
        unit, topic, sub1, sub2 = self.tree()
        self.move(sub1, status="completed")
        self.move(sub2, status="completed")
        self.move(sub2, status="completed", position=0)
        self.assertEqual(self.board_positions()[(sub2, self.a.pk)], 0)
        self.assertEqual(self.board_positions()[(sub1, self.a.pk)], 1)
        self.assertEqual(ContentNode.objects.get(pk=sub1).position, 0)
        self.assertEqual(ContentNode.objects.get(pk=sub2).position, 1)
        curriculum = [n["id"] for n in self.plan["nodes"] if n["parent"] == topic]
        self.assertEqual(curriculum, [sub1, sub2])

    def test_pending_reorder_does_not_create_progress_row(self):
        unit, topic, sub1, sub2 = self.tree()
        self.move(sub2, status="pending", position=0)
        self.assertFalse(ContentProgress.objects.exists())
        self.assertEqual(self.board_positions()[(sub2, self.a.pk)], 0)

    def test_move_rejects_stale_version_and_invalid_targets(self):
        unit, topic, sub1, sub2 = self.tree()
        stale = self.plan["version"]
        self.move(sub1, status="completed")
        self.assertEqual(
            self.write(
                "move/",
                {"version": stale, "node": sub2, "assignment": self.a.pk, "status": "completed"},
            ).status_code,
            409,
        )
        self.assertEqual(self.move(unit).status_code, 400)
        self.write(f"nodes/{sub1}/", {"archived": True}, "patch")
        self.assertEqual(self.move(sub1).status_code, 400)
        self.assertEqual(self.move(sub2, assignment=self.foreign).status_code, 404)


class ContentRaceTests(TransactionTestCase):
    def test_two_writers_with_same_version_cannot_both_commit(self):
        if connection.vendor != "postgresql":
            self.skipTest("La carrera se verifica contra PostgreSQL real.")
        owner = get_user_model().objects.create_user(username="content-race")
        group, _ = Group.objects.get_or_create(name="teacher")
        owner.groups.add(group)
        year = AcademicYear.objects.create(name="2030")
        subject = Subject.objects.create(name="Carrera")
        section = Section.objects.create(academic_year=year, grade="1", name="A")
        assignment = Assignment.objects.create(teacher=owner, subject=subject, section=section)
        plan = ContentPlan.objects.create(
            owner=owner, subject=subject, academic_year=year, grade="1", title="Carrera"
        )
        unit = ContentNode.objects.create(plan=plan, title="Unidad", kind="unit")
        topic = ContentNode.objects.create(plan=plan, parent=unit, title="Tema", kind="topic")
        barrier = Barrier(2)

        def write(status):
            close_old_connections()
            try:
                client = APIClient()
                client.force_authenticate(owner)
                barrier.wait(timeout=10)
                return client.post(
                    f"/api/content-plans/{plan.pk}/follow-up/",
                    {"version": 1, "node": topic.pk, "assignment": assignment.pk, "status": status},
                    format="json",
                ).status_code
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(write, ["completed", "in_progress"]))
        self.assertEqual(sorted(results), [200, 409])
        self.assertEqual(ContentFollowUp.objects.count(), 1)
        plan.refresh_from_db()
        self.assertEqual(plan.version, 2)
