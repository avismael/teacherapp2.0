from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import TestCase
from rest_framework.test import APIClient

from core.models import KanbanBoard, KanbanTask


class KanbanTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        teacher, _ = Group.objects.get_or_create(name="teacher")
        director, _ = Group.objects.get_or_create(name="director")
        cls.a = get_user_model().objects.create_user(username="kanban.a")
        cls.b = get_user_model().objects.create_user(username="kanban.b")
        cls.admin = get_user_model().objects.create_user(username="kanban.director")
        cls.no_role = get_user_model().objects.create_user(username="kanban.no-role")
        cls.a.groups.add(teacher)
        cls.b.groups.add(teacher)
        cls.admin.groups.add(director)

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.a)

    def create(self, title="Preparar clase", version=0):
        return self.client.post(
            "/api/kanban-tasks/", {"title": title, "version": version}, format="json"
        )

    def patch(self, task, version, **changes):
        return self.client.patch(
            f"/api/kanban-tasks/{task}/", {"version": version, **changes}, format="json"
        )

    def test_empty_board_get_has_no_side_effect(self):
        self.assertEqual(self.client.get("/api/kanban-tasks/").json(), {"version": 0, "tasks": []})
        self.assertFalse(KanbanBoard.objects.exists())

    def test_create_edit_move_and_reload(self):
        created = self.create()
        self.assertEqual(created.status_code, 201)
        task = created.json()["tasks"][0]["id"]
        self.assertEqual(
            self.patch(
                task, 1, title="Revisar clase", description="Material", status="done"
            ).status_code,
            200,
        )
        saved = self.client.get("/api/kanban-tasks/").json()
        self.assertEqual(saved["version"], 2)
        self.assertEqual(saved["tasks"][0]["title"], "Revisar clase")
        self.assertEqual(saved["tasks"][0]["status"], "done")
        self.assertEqual(saved["tasks"][0]["description"], "Material")

    def test_order_archive_restore_without_content_loss(self):
        first = self.create("Primera").json()["tasks"][0]["id"]
        second = self.create("Segunda", 1).json()["tasks"][1]["id"]
        ordered = self.patch(second, 2, direction="up").json()
        self.assertEqual([t["id"] for t in ordered["tasks"]], [second, first])
        self.patch(second, 3, archived=True)
        restored = self.patch(second, 4, archived=False).json()
        self.assertEqual([t["id"] for t in restored["tasks"]], [first, second])
        self.assertFalse(restored["tasks"][1]["archived"])
        self.assertEqual(restored["tasks"][1]["title"], "Segunda")

    def test_stale_edit_and_repeated_create_do_not_overwrite_or_duplicate(self):
        task = self.create().json()["tasks"][0]["id"]
        self.assertEqual(self.create(version=0).status_code, 409)
        self.assertEqual(self.patch(task, 0, status="done").status_code, 409)
        self.assertEqual(KanbanTask.objects.count(), 1)
        self.assertEqual(KanbanTask.objects.get().status, "pending")

    def test_other_teacher_and_coordination_cannot_access_personal_task(self):
        task = self.create().json()["tasks"][0]["id"]
        for user in [self.b, self.admin]:
            self.client.force_authenticate(user)
            self.assertEqual(self.client.get("/api/kanban-tasks/").json()["tasks"], [])
            self.assertEqual(self.client.get(f"/api/kanban-tasks/{task}/").status_code, 404)
            self.assertEqual(self.patch(task, 0, title="Ajena").status_code, 404)

    def test_invalid_payload_never_changes_tasks(self):
        for payload in [
            {"version": 0, "title": " "},
            {"title": "Sin versión"},
            {"version": 0, "title": "Estado", "status": "unknown"},
            {"version": 0, "title": "x" * 161},
        ]:
            self.assertEqual(
                self.client.post("/api/kanban-tasks/", payload, format="json").status_code, 400
            )
        self.assertFalse(KanbanTask.objects.exists())

    def test_owner_cannot_be_forged(self):
        self.client.post(
            "/api/kanban-tasks/",
            {"version": 0, "title": "Propia", "owner": self.b.pk},
            format="json",
        )
        self.assertEqual(KanbanTask.objects.get().board.owner_id, self.a.pk)

    def test_no_delete_and_no_role(self):
        task = self.create().json()["tasks"][0]["id"]
        self.assertEqual(self.client.delete(f"/api/kanban-tasks/{task}/").status_code, 405)
        self.client.force_authenticate(self.no_role)
        self.assertEqual(self.client.get("/api/kanban-tasks/").status_code, 403)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get("/api/kanban-tasks/").status_code, 401)
