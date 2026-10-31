import os
from datetime import date

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.management.base import BaseCommand, CommandError

from core.models import AcademicYear, Assignment, Enrollment, Section, Student, Subject
from core.permissions import (
    ROLE_DIRECTOR,
    ROLE_SECRETARY,
    ROLE_SUBDIRECTOR,
    ROLE_TEACHER,
)

User = get_user_model()

# Contraseña demo fija SOLO para desarrollo (DEBUG=true). Temporal por decisión del
# usuario para facilitar la prueba; revertir a generación aleatoria antes de producción.
DEFAULT_DEMO_PASSWORD = "demo2026"


DEMO_USERS = [
    ("direccion", "Dirección", "Demo", (ROLE_DIRECTOR,), True),
    ("subdireccion", "Subdirección", "Demo", (ROLE_SUBDIRECTOR,), True),
    ("secretaria", "Registro", "Académico Demo", (ROLE_SECRETARY,), True),
    ("docente.a", "Docente", "Grupo A", (ROLE_TEACHER,), True),
    ("docente.b", "Docente", "Grupo B", (ROLE_TEACHER,), True),
    ("inactivo", "Cuenta", "Inactiva", (ROLE_TEACHER,), False),
]


class Command(BaseCommand):
    help = "Crea datos sintéticos de demostración. Solo funciona con DEBUG=true."

    def add_arguments(self, parser):
        parser.add_argument("--password", help="Contraseña común para las cuentas de demostración.")
        parser.add_argument("--year", help="Nombre del año lectivo (por defecto, 2026).")
        parser.add_argument(
            "--start-date", type=date.fromisoformat, help="Inicio del año (AAAA-MM-DD)."
        )
        parser.add_argument("--end-date", type=date.fromisoformat, help="Fin del año (AAAA-MM-DD).")

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError("seed_demo solo está permitido con DEBUG=true.")
        password = options["password"] or os.environ.get("DEMO_PASSWORD") or DEFAULT_DEMO_PASSWORD
        year_name = options["year"] or "2026"
        start_date = options["start_date"]
        end_date = options["end_date"]
        if bool(start_date) != bool(end_date):
            raise CommandError("Indica --start-date y --end-date juntos.")
        if start_date is None:
            if len(year_name) != 4 or not year_name.isdigit():
                raise CommandError("Un año sin formato AAAA requiere --start-date y --end-date.")
            numeric_year = int(year_name)
            start_date = date(numeric_year, 1, 1)
            end_date = date(numeric_year, 12, 31)
        if start_date > end_date:
            raise CommandError("La fecha final no puede ser anterior a la fecha de inicio.")

        group_names = (ROLE_TEACHER, ROLE_DIRECTOR, ROLE_SUBDIRECTOR, ROLE_SECRETARY)
        groups = {name: Group.objects.get_or_create(name=name)[0] for name in group_names}

        for username, first_name, last_name, roles, is_active in DEMO_USERS:
            user, _ = User.objects.get_or_create(
                username=username,
                defaults={"first_name": first_name, "last_name": last_name},
            )
            user.first_name = first_name
            user.last_name = last_name
            user.is_active = is_active
            user.set_password(password)
            user.save()
            user.groups.set([groups[role] for role in roles])

        year, _ = AcademicYear.objects.get_or_create(name=year_name)
        missing_dates = []
        if year.start_date is None:
            year.start_date = start_date
            missing_dates.append("start_date")
        if year.end_date is None:
            year.end_date = end_date
            missing_dates.append("end_date")
        if missing_dates:
            year.save(update_fields=missing_dates)
        section_a, _ = Section.objects.get_or_create(academic_year=year, grade="1°", name="A")
        section_b, _ = Section.objects.get_or_create(academic_year=year, grade="1°", name="B")
        math, _ = Subject.objects.get_or_create(name="Matemática")
        language, _ = Subject.objects.get_or_create(name="Lengua")

        students = [
            ("900000001", "Ana", "Martínez", Student.GENDER_FEMALE, section_a),
            ("900000002", "Luis", "Ramírez", Student.GENDER_MALE, section_a),
            ("900000003", "Carla", "Hernández", Student.GENDER_FEMALE, section_b),
            ("900000004", "José", "Pérez", Student.GENDER_MALE, section_b),
        ]
        for nie, first_name, last_name, gender, section in students:
            student, _ = Student.objects.update_or_create(
                nie=nie,
                defaults={
                    "first_name": first_name,
                    "last_name": last_name,
                    "gender": gender,
                },
            )
            Enrollment.objects.get_or_create(
                student=student, section=section, defaults={"status": Enrollment.STATUS_ACTIVE}
            )

        docente_a = User.objects.get(username="docente.a")
        docente_b = User.objects.get(username="docente.b")
        Assignment.objects.get_or_create(teacher=docente_a, subject=math, section=section_a)
        Assignment.objects.get_or_create(teacher=docente_b, subject=language, section=section_b)

        self.stdout.write(self.style.SUCCESS("Datos de demostración listos (solo DEBUG)."))
        self.stdout.write(f"Año lectivo: {year.name}")
        self.stdout.write(f"Cuentas: {', '.join(username for username, *_ in DEMO_USERS)}")
        self.stdout.write(f"Contraseña de demostración: {password}")
        self.stdout.write("No usar estas cuentas ni datos fuera de desarrollo.")
