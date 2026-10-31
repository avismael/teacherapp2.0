#!/usr/bin/env python3
"""Vista previa E0 sin Docker; SQLite explícito, solo datos sintéticos locales."""

import os
from pathlib import Path
import signal
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]


def main():
    local = ROOT / ".local"
    local.mkdir(exist_ok=True)
    env = {
        **os.environ,
        "DEBUG": "true",
        "SECRET_KEY": "e0-local-preview-not-for-production",
        "DATABASE_URL": "sqlite:///" + str(local / "e0.sqlite3"),
        "ALLOWED_HOSTS": "127.0.0.1,localhost",
        "CSRF_TRUSTED_ORIGINS": "http://localhost:5173,http://127.0.0.1:5173",
        "API_PROXY_TARGET": "http://127.0.0.1:8000",
        "TRUST_PROXY_HEADERS": "false",
    }
    backend = ["uv", "run", "--locked", "--project", "backend", "python", "backend/manage.py"]
    subprocess.run([*backend, "migrate", "--noinput"], cwd=ROOT, env=env, check=True)
    children = []

    def stop(signum=None, frame=None):
        for child in children:
            if child.poll() is None:
                os.killpg(child.pid, signal.SIGTERM)
        for child in children:
            try:
                child.wait(timeout=10)
            except subprocess.TimeoutExpired:
                os.killpg(child.pid, signal.SIGKILL)
        if signum:
            raise SystemExit(0)

    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)
    try:
        for command in (
            [*backend, "runserver", "127.0.0.1:8000"],
            ["npm", "--prefix", "frontend", "run", "dev", "--", "--host", "127.0.0.1"],
        ):
            children.append(subprocess.Popen(command, cwd=ROOT, env=env, start_new_session=True))
        print("Vista previa E0: http://localhost:5173 — Ctrl+C para detener.", flush=True)
        while all(child.poll() is None for child in children):
            time.sleep(0.5)
        return 1
    finally:
        stop()


if __name__ == "__main__":
    sys.exit(main())
