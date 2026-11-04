import os
from datetime import date, timedelta
from io import BytesIO

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.files.base import ContentFile
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone
from PIL import Image, ImageDraw

from core.models import (
    AcademicYear,
    Assignment,
    AttendanceEntry,
    AttendanceJustification,
    AttendanceSession,
    ContentNode,
    ContentPlan,
    ContentProgress,
    Enrollment,
    Evaluation,
    Grade,
    KanbanBoard,
    KanbanTask,
    Period,
    ReportSettings,
    ReportTemplate,
    Section,
    Student,
    Subject,
)
from core.permissions import (
    ROLE_DIRECTOR,
    ROLE_SECRETARY,
    ROLE_SUBDIRECTOR,
    ROLE_TEACHER,
)
from core.reporting import normalize_template_config

User = get_user_model()

# Contraseña demo fija SOLO para desarrollo (DEBUG=true).
DEFAULT_DEMO_PASSWORD = "demo2026"


DEMO_USERS = [
    ("direccion", "Dirección", "Demo", (ROLE_DIRECTOR,), True),
    ("subdireccion", "Subdirección", "Demo", (ROLE_SUBDIRECTOR,), True),
    ("secretaria", "Registro", "Académico Demo", (ROLE_SECRETARY,), True),
    ("docente.a", "Docente", "Grupo A", (ROLE_TEACHER,), True),
    ("docente.b", "Docente", "Grupo B", (ROLE_TEACHER,), True),
    ("inactivo", "Cuenta", "Inactiva", (ROLE_TEACHER,), False),
]

STUDENTS = [
    ("910000001", "Ana", "Martínez", Student.GENDER_FEMALE, "A"),
    ("910000002", "Luis", "Ramírez", Student.GENDER_MALE, "A"),
    ("910000003", "Camila", "Torres", Student.GENDER_FEMALE, "A"),
    ("910000004", "Diego", "Flores", Student.GENDER_MALE, "A"),
    ("910000005", "Valeria", "Gómez", Student.GENDER_FEMALE, "A"),
    ("910000006", "Carla", "Hernández", Student.GENDER_FEMALE, "B"),
    ("910000007", "José", "Pérez", Student.GENDER_MALE, "B"),
    ("910000008", "Marta", "Rivas", Student.GENDER_FEMALE, "B"),
    ("910000009", "Pedro", "Soto", Student.GENDER_MALE, "B"),
    ("910000010", "Elena", "Campos", Student.GENDER_FEMALE, "C"),
    ("910000011", "Marcos", "Díaz", Student.GENDER_MALE, "C"),
    ("910000012", "Sofía", "Reyes", Student.GENDER_FEMALE, "C"),
    ("910000013", "Andrés", "Molina", Student.GENDER_MALE, "C"),
]

SUBJECTS = ["Matemática", "Lengua", "Ciencias Naturales", "Estudios Sociales"]


def image_file(label, color, size=(480, 160)):
    image = Image.new("RGB", size, color)
    draw = ImageDraw.Draw(image)
    draw.text((24, 24), label, fill="white")
    draw.text((24, 58), "Datos sintéticos de desarrollo", fill="#e8f3f1")
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    return ContentFile(buffer.getvalue(), name=f"demo-{label.lower().replace(' ', '-')}.png")


class Command(BaseCommand):
    help = "Crea datos sintéticos de demostración. Solo funciona con DEBUG=true."

    def add_arguments(self, parser):
        parser.add_argument("--password", help="Contraseña común para las cuentas de demostración.")
        parser.add_argument("--year", help="Nombre del año lectivo (por defecto, 2026).")
        parser.add_argument(
            "--start-date", type=date.fromisoformat, help="Inicio del año (AAAA-MM-DD)."
        )
        parser.add_argument("--end-date", type=date.fromisoformat, help="Fin del año (AAAA-MM-DD).")
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Elimina los datos actuales de la base y recrea la demostración completa.",
        )

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError("seed_demo solo está permitido con DEBUG=true.")
        if options["reset"]:
            call_command("flush", interactive=False, verbosity=0)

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

        users = {}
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
            users[username] = user

        year, _ = AcademicYear.objects.get_or_create(name=year_name)
        year.start_date = start_date
        year.end_date = end_date
        year.save(update_fields=["start_date", "end_date"])

        sections = {}
        for suffix, grade, name in (("A", "1°", "A"), ("B", "1°", "B"), ("C", "2°", "A")):
            section, _ = Section.objects.get_or_create(academic_year=year, grade=grade, name=name)
            sections[suffix] = section
        sections["A"].lead_teacher = users["docente.a"]
        sections["B"].lead_teacher = users["docente.b"]
        sections["C"].lead_teacher = users["docente.a"]
        for section in sections.values():
            section.shift = "morning"
            section.save(update_fields=["lead_teacher", "shift"])

        subjects = {name: Subject.objects.get_or_create(name=name)[0] for name in SUBJECTS}

        enrollments = []
        for nie, first_name, last_name, gender, suffix in STUDENTS:
            student, _ = Student.objects.update_or_create(
                nie=nie,
                defaults={"first_name": first_name, "last_name": last_name, "gender": gender},
            )
            enrollment, _ = Enrollment.objects.update_or_create(
                student=student,
                section=sections[suffix],
                defaults={"status": Enrollment.STATUS_ACTIVE},
            )
            enrollments.append(enrollment)

        teaching = [
            ("docente.a", "Matemática", "A"),
            ("docente.a", "Ciencias Naturales", "A"),
            ("docente.a", "Matemática", "C"),
            ("docente.b", "Lengua", "A"),
            ("docente.b", "Lengua", "B"),
            ("docente.b", "Estudios Sociales", "B"),
            ("docente.b", "Estudios Sociales", "C"),
        ]
        assignments = []
        for username, subject_name, suffix in teaching:
            assignment, _ = Assignment.objects.get_or_create(
                teacher=users[username],
                subject=subjects[subject_name],
                section=sections[suffix],
            )
            assignments.append(assignment)

        self._seed_grades(assignments)
        self._seed_attendance(sections, assignments, users)
        self._seed_contents(year, subjects, assignments, users)
        self._seed_kanban(users)
        self._seed_reports(users)

        self.stdout.write(self.style.SUCCESS("Datos de demostración renovados (solo DEBUG)."))
        self.stdout.write("Año lectivo: 2026 · Secciones: 1° A, 1° B, 2° A")
        self.stdout.write("Cuentas: " + ", ".join(username for username, *_ in DEMO_USERS))
        self.stdout.write(f"Contraseña de demostración: {password}")
        self.stdout.write("Incluye notas, asistencia, justificante, contenidos, tareas y reportes.")
        self.stdout.write("No usar estas cuentas ni datos fuera de desarrollo.")

    def _seed_grades(self, assignments):
        for assignment in assignments:
            enrollments = list(
                assignment.section.enrollments.filter(
                    status=Enrollment.STATUS_ACTIVE
                ).select_related("student")
            )
            first, _ = Period.objects.update_or_create(
                assignment=assignment,
                name="Trimestre 1",
                defaults={"start_date": date(2026, 2, 1), "end_date": date(2026, 5, 31)},
            )
            second, _ = Period.objects.update_or_create(
                assignment=assignment,
                name="Trimestre 2",
                defaults={"start_date": date(2026, 6, 1), "end_date": date(2026, 9, 30)},
            )
            exams = [
                (first, "Tarea 1", "40.00"),
                (first, "Examen", "60.00"),
                (second, "Proyecto", "100.00"),
            ]
            values = [8.5, 7.2, 6.8, 9.1, 5.8, 7.9, 6.2, 8.0, 4.9]
            for index, (period, name, weight) in enumerate(exams):
                evaluation, _ = Evaluation.objects.update_or_create(
                    period=period, name=name, defaults={"weight": weight}
                )
                for student_index, enrollment in enumerate(enrollments):
                    if index == 2 and student_index == len(enrollments) - 1:
                        Grade.objects.filter(evaluation=evaluation, enrollment=enrollment).delete()
                        continue
                    Grade.objects.update_or_create(
                        evaluation=evaluation,
                        enrollment=enrollment,
                        defaults={
                            "value": values[(student_index + index) % len(values)],
                        },
                    )

    def _seed_attendance(self, sections, assignments, users):
        today = timezone.localdate()
        by_section = {}
        for assignment in assignments:
            by_section.setdefault(assignment.section_id, assignment)
        for section in sections.values():
            assignment = by_section.get(section.pk)
            if assignment is None:
                continue
            for day_offset in (2, 1, 0):
                session, _ = AttendanceSession.objects.update_or_create(
                    section=section,
                    date=today - timedelta(days=day_offset),
                    shift=AttendanceSession.SHIFT_MORNING,
                    defaults={
                        "assignment": assignment,
                        "created_by": users["docente.a"],
                    },
                )
                session.attendance_entries.all().delete()
                enrollments = list(
                    section.enrollments.filter(status=Enrollment.STATUS_ACTIVE).select_related(
                        "student"
                    )
                )
                statuses = [
                    AttendanceEntry.STATUS_PRESENT,
                    AttendanceEntry.STATUS_PRESENT,
                    AttendanceEntry.STATUS_ABSENT,
                    AttendanceEntry.STATUS_PERMISSION,
                    AttendanceEntry.STATUS_ESCAPE,
                ]
                for index, enrollment in enumerate(enrollments):
                    if index == len(enrollments) - 1 and day_offset == 0:
                        continue
                    status = statuses[(index + day_offset) % len(statuses)]
                    AttendanceEntry.objects.create(
                        session=session, enrollment=enrollment, status=status
                    )
                    if status == AttendanceEntry.STATUS_PERMISSION and day_offset == 0:
                        justification, _ = AttendanceJustification.objects.update_or_create(
                            session=session,
                            enrollment=enrollment,
                            defaults={
                                "note": "Cita médica documentada",
                                "status": AttendanceJustification.STATUS_VALIDATED,
                                "uploaded_by": users["docente.a"],
                                "validated_by": users["docente.a"],
                            },
                        )
                        if not justification.file:
                            justification.file.save(
                                "justificante-demo.png",
                                image_file("Justificante", "#74551c"),
                                save=True,
                            )

    def _seed_contents(self, year, subjects, assignments, users):
        plans = [
            ("docente.a", "Matemática", "1°", "Matemática · 1°"),
            ("docente.b", "Lengua", "1°", "Lengua · 1°"),
        ]
        for username, subject_name, grade, title in plans:
            plan, _ = ContentPlan.objects.get_or_create(
                owner=users[username],
                subject=subjects[subject_name],
                academic_year=year,
                grade=grade,
                defaults={"title": title},
            )
            unit, _ = ContentNode.objects.get_or_create(
                plan=plan,
                parent=None,
                kind="unit",
                title=f"Unidad 1 · {subject_name}",
                defaults={"description": "Contenidos introductorios", "position": 0},
            )
            topic, _ = ContentNode.objects.get_or_create(
                plan=plan,
                parent=unit,
                kind="topic",
                title="Conceptos esenciales",
                defaults={"description": "Exploración y práctica guiada", "position": 0},
            )
            ContentNode.objects.get_or_create(
                plan=plan,
                parent=topic,
                kind="subtopic",
                title="Actividad de cierre",
                defaults={"description": "Aplicación en clase", "position": 0},
            )
            linked = [
                item
                for item in assignments
                if item.teacher_id == users[username].pk and item.section.grade == grade
            ]
            for index, assignment in enumerate(linked):
                ContentProgress.objects.update_or_create(
                    node=topic,
                    assignment=assignment,
                    defaults={
                        "status": "in_progress" if index == 0 else "pending",
                        "started_on": date(2026, 10, 20) if index == 0 else None,
                        "next_step": "Completar ejercicios y revisar dudas" if index == 0 else "",
                    },
                )

    def _seed_kanban(self, users):
        examples = {
            "docente.a": [
                ("Preparar material de fracciones", "pending", "Imprimir guía y ejercicios"),
                ("Revisar tareas del grupo A", "in_progress", "Corregir 5 entregas"),
                ("Enviar notas del trimestre", "done", "Notas cargadas"),
            ],
            "docente.b": [
                ("Planear lectura del viernes", "pending", "Elegir texto y preguntas"),
                ("Actualizar seguimiento de Lengua", "in_progress", "Revisar avance por sección"),
            ],
        }
        for username, tasks in examples.items():
            board, _ = KanbanBoard.objects.get_or_create(owner=users[username])
            for position, (title, status, description) in enumerate(tasks):
                task, _ = KanbanTask.objects.get_or_create(
                    board=board,
                    title=title,
                    defaults={
                        "status": status,
                        "description": description,
                        "position": position,
                    },
                )
                task.status = status
                task.description = description
                task.position = position
                task.save(update_fields=["status", "description", "position"])
            board.version = max(board.version, 1)
            board.save(update_fields=["version"])

    def _seed_reports(self, users):
        settings_obj, _ = ReportSettings.objects.get_or_create(pk=1)
        settings_obj.institution_name = "Colegio Demo"
        settings_obj.allowed_blocks = [
            "header",
            "logo",
            "summary",
            "roster",
            "details",
            "text",
            "spacer",
            "divider",
            "page_break",
            "signatures",
            "footer",
        ]
        settings_obj.required_blocks = ["header"]
        settings_obj.allowed_orientations = ["portrait", "landscape"]
        settings_obj.accent_color = "#176b63"
        settings_obj.updated_by = users["direccion"]
        settings_obj.save()
        if not settings_obj.logo:
            settings_obj.logo.save(
                "logotipo-demo.png",
                image_file("Colegio Demo", "#176b63"),
                save=True,
            )

        director = users["direccion"]
        for kind, title in [
            ("notes_section", "Notas institucionales"),
            ("attendance_section", "Asistencia institucional"),
            ("notes_individual", "Boleta individual"),
            ("attendance_individual", "Asistencia individual"),
        ]:
            config = normalize_template_config(
                {
                    "title": title,
                    "blocks": [
                        "header",
                        "logo",
                        "summary",
                        "roster",
                        "text",
                        "signatures",
                        "footer",
                    ],
                }
            )
            ReportTemplate.objects.update_or_create(
                owner=director,
                kind=kind,
                name=f"{title} · Demo",
                defaults={"is_institutional": True, "config": config},
            )
