#!/usr/bin/env python3
"""Smoke HTTP de E0/E1 tras arrancar Compose prod; no escribe datos ni simula TLS."""

import argparse
import json
import re
from urllib.error import HTTPError
from urllib.parse import urljoin
from urllib.request import HTTPRedirectHandler, Request, build_opener


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:8080/")
    args = parser.parse_args()
    opener = build_opener(NoRedirect)

    def get(path, expected=200, headers=None):
        request = Request(urljoin(args.base_url, path), headers=headers or {})
        try:
            response = opener.open(request, timeout=10)
        except HTTPError as error:
            response = error
        with response:
            status, result_headers, body = response.code, response.headers, response.read()
        if status != expected:
            raise AssertionError(f"{path}: HTTP {status}, esperado {expected}")
        return result_headers, body

    _, html = get("/")
    assert b"TeacherApp" in html, "No se sirve la interfaz TeacherApp"
    for path in ("/healthz", "/admin/login/", "/static/admin/css/base.css"):
        get(path)
    for path in ("/api/health/", "/api/ready/"):
        _, body = get(path)
        assert json.loads(body)["status"] == "ok", path

    session_headers, session_body = get("/api/auth/session/")
    session = json.loads(session_body)
    assert session["authenticated"] is False, "Sesión anónima inesperada"
    assert "csrftoken" in session_headers.get("Set-Cookie", ""), "Falta cookie CSRF"
    get("/api/students/", expected=401)
    request = Request(
        urljoin(args.base_url, "/api/auth/login/"),
        data=json.dumps({"username": "nadie", "password": "sin-token"}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        response = opener.open(request, timeout=10)
    except HTTPError as error:
        response = error
    with response:
        status, body = response.code, response.read()
    assert status == 403, f"/api/auth/login/: HTTP {status}, esperado 403 sin CSRF"
    assert json.loads(body)["code"] == "csrf_failed", body
    assets = re.findall(rb'(?:src|href)="(/assets/[^\"]+)"', html)
    assert assets, "No se encontraron assets compilados"
    for asset in assets:
        headers, _ = get(asset.decode())
        assert "immutable" in headers.get("Cache-Control", ""), asset
    get("/assets/e0-missing-probe.js", expected=404)
    for path in ("/admin", "/api"):
        for headers in ({}, {"X-Forwarded-Proto": "https"}):
            response_headers, _ = get(path, expected=308, headers=headers)
            assert response_headers["Location"] == path + "/", response_headers["Location"]
    get("/api/health/", expected=400, headers={"Host": "e0-untrusted.invalid"})
    print(
        "PASS: interfaz, assets, admin, readiness, sesión anónima, CSRF, "
        "permiso anónimo, redirects relativos y Host rechazado."
    )
    print("No acredita TLS, login válido, datos privados ni despliegue Dokploy.")


if __name__ == "__main__":
    main()
