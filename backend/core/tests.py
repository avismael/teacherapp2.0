from unittest.mock import patch

from django.db import DatabaseError, OperationalError
from django.test import SimpleTestCase
from django.urls import reverse


class PublicEndpointTests(SimpleTestCase):
    def test_health_is_public_and_does_not_access_database(self):
        response = self.client.get(reverse("health"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["Content-Type"], "application/json")
        self.assertEqual(
            response.json(),
            {"status": "ok", "service": "teacherapp-api", "version": "0.1.0"},
        )

    def test_overview_is_public_and_contains_only_technical_demo_data(self):
        response = self.client.get(reverse("overview"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"name": "teacherapp-api", "stage": "E0", "version": "0.1.0", "demo": True},
        )

    def test_post_is_not_allowed(self):
        for name in ("health", "ready", "overview"):
            with self.subTest(endpoint=name):
                self.assertEqual(self.client.post(reverse(name)).status_code, 405)


class ReadinessTests(SimpleTestCase):
    def assert_readiness(self, response, available):
        state = "ok" if available else "unavailable"
        self.assertEqual(response.status_code, 200 if available else 503)
        self.assertEqual(
            response.json(),
            {
                "status": state,
                "service": "teacherapp-api",
                "version": "0.1.0",
                "database": state,
            },
        )

    @patch("core.views.connection")
    def test_select_one(self, connection):
        cursor = connection.cursor.return_value.__enter__.return_value
        cursor.fetchone.return_value = (1,)
        self.assert_readiness(self.client.get(reverse("ready")), True)
        cursor.execute.assert_called_once_with("SELECT 1")
        cursor.fetchone.assert_called_once_with()

    @patch("core.views.connection")
    def test_connection_failure_is_sanitized(self, connection):
        connection.cursor.side_effect = OperationalError("secret credentials host password")
        self.assert_readiness(self.client.get(reverse("ready")), False)

    @patch("core.views.connection")
    def test_select_failure_is_sanitized(self, connection):
        cursor = connection.cursor.return_value.__enter__.return_value
        cursor.execute.side_effect = DatabaseError("private database details")
        self.assert_readiness(self.client.get(reverse("ready")), False)
        cursor.fetchone.assert_not_called()

    @patch("core.views.connection")
    def test_unexpected_result_is_unavailable(self, connection):
        cursor = connection.cursor.return_value.__enter__.return_value
        cursor.fetchone.return_value = None
        self.assert_readiness(self.client.get(reverse("ready")), False)
