FROM ghcr.io/astral-sh/uv:0.12.24 AS uv

FROM python:3.14-slim-bookworm AS base
COPY --from=uv /uv /uvx /bin/
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 \
    UV_PROJECT_ENVIRONMENT=/opt/venv PATH="/opt/venv/bin:$PATH"
WORKDIR /app
COPY backend/pyproject.toml backend/uv.lock ./

FROM base AS development
RUN uv sync --locked --no-install-project
COPY backend/ ./
EXPOSE 8000
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]

FROM base AS production
RUN uv sync --locked --no-dev --no-install-project \
    && useradd --uid 10001 --create-home teacherapp \
    && mkdir -p /app/staticfiles /app/private-media \
    && chown -R teacherapp:teacherapp /app
COPY --chown=teacherapp:teacherapp backend/ ./
USER teacherapp
EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "2", "--access-logfile", "-", "--error-logfile", "-"]
