from unittest.mock import patch

from django.urls import reverse

from core.test_e5 import E5Base


def sample_document():
    return {
        "version": 1,
        "content": [
            {"type": "field", "field": "section"},
            {
                "type": "paragraph",
                "style": "title",
                "align": "center",
                "runs": [{"text": "Informe de aula", "marks": ["bold"]}],
            },
            {"type": "field", "field": "grades"},
        ],
    }


class ReportDocumentTests(E5Base):
    def save_document(self, document, kind="notes_section"):
        return self.client.post(
            reverse("report-template-list"),
            {"kind": kind, "name": "Documento", "config": {"document": document}},
            content_type="application/json",
        )

    def test_saves_document_and_resolves_preview_and_pdf_in_document_order(self):
        self.login(self.teacher_a.username)
        document = sample_document()
        saved = self.save_document(document)
        self.assertEqual(saved.status_code, 201)
        self.assertEqual(saved.json()["config"]["document"], document)
        params = {
            "kind": "notes_section",
            "assignment": self.assignment_a.pk,
            "template": saved.json()["id"],
        }
        preview = self.client.get(reverse("report-data"), params)
        self.assertEqual(preview.status_code, 200)
        self.assertEqual(
            [row["type"] for row in preview.json()["document"]],
            ["paragraph", "paragraph", "table"],
        )
        self.assertEqual(preview.json()["document"][1]["runs"][0]["text"], "Informe de aula")
        with patch("reportlab.rl_config.pageCompression", 0):
            pdf = self.client.get(reverse("report-export"), {**params, "export_format": "pdf"})
        self.assertEqual(pdf.status_code, 200)
        self.assertLess(pdf.content.index(b"Informe de aula"), pdf.content.index(b"Estudiante"))
        self.assertIn(b"gina 1", pdf.content)

    def test_attendance_document_uses_its_own_fields_and_resolves_tables(self):
        self.login(self.teacher_a.username)
        document = {
            "version": 1,
            "content": [
                {"type": "field", "field": "institution"},
                {"type": "field", "field": "attendance_rate"},
                {"type": "field", "field": "attendance"},
            ],
        }
        saved = self.save_document(document, kind="attendance_section")
        self.assertEqual(saved.status_code, 201, saved.content)
        response = self.client.get(
            reverse("report-data"),
            {
                "kind": "attendance_section",
                "section": self.section_a.pk,
                "template": saved.json()["id"],
            },
        )
        self.assertEqual(response.status_code, 200, response.content)
        nodes = response.json()["document"]
        self.assertEqual([node["type"] for node in nodes], ["paragraph", "paragraph", "table"])
        rate = nodes[1]["runs"][0]["text"]
        self.assertTrue(rate == "—" or rate.endswith("%"))
        self.assertTrue(nodes[2]["rows"])

    def test_only_teachers_and_direction_create_personal_templates(self):
        document = sample_document()
        for username, expected in (
            ("secretaria.e5", 403),
            ("subdireccion.e5", 403),
            ("docente.e5.a", 201),
            ("direccion.e5", 201),
        ):
            with self.subTest(username=username):
                self.login(username)
                response = self.save_document(
                    {
                        **document,
                        "content": [
                            {"type": "field", "field": "section"},
                        ],
                    }
                )
                self.assertEqual(response.status_code, expected, response.content)

    def test_rejects_unsafe_nodes_unknown_fields_and_other_versions(self):
        self.login(self.teacher_a.username)
        for node in (
            {"type": "html", "html": "<script>bad</script>"},
            {"type": "field", "field": "student_nie"},
            {"type": "field", "field": "../../users"},
        ):
            document = sample_document()
            document["content"].append(node)
            self.assertEqual(self.save_document(document).status_code, 400)
        self.assertEqual(self.save_document({"version": 2, "content": []}).status_code, 400)
