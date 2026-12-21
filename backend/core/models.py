from decimal import Decimal

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q


class AcademicYear(models.Model):
    name = models.CharField(max_length=50, unique=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-name"]

    def clean(self):
        if self.start_date and self.end_date and self.start_date > self.end_date:
            raise ValidationError(
                {"end_date": "La fecha final no puede ser anterior a la fecha de inicio."}
            )

    def __str__(self):
        return self.name


class Subject(models.Model):
    KIND_REGULAR = "regular"
    KIND_MODULAR = "modular"
    KIND_CHOICES = [
        (KIND_REGULAR, "Regular"),
        (KIND_MODULAR, "Modular"),
    ]

    name = models.CharField(max_length=100, unique=True)
    kind = models.CharField(max_length=10, choices=KIND_CHOICES, default=KIND_REGULAR)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

    @property
    def is_modular(self):
        return self.kind == self.KIND_MODULAR


class AcademicPeriod(models.Model):
    """Calendario institucional de períodos de evaluación (definido por Dirección)."""

    academic_year = models.ForeignKey(
        AcademicYear, on_delete=models.PROTECT, related_name="academic_periods"
    )
    name = models.CharField(max_length=100)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["academic_year_id", "order", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["academic_year", "name"], name="unique_academic_period_year_name"
            ),
        ]

    def clean(self):
        if self.start_date and self.end_date and self.start_date > self.end_date:
            raise ValidationError(
                {"end_date": "La fecha final no puede ser anterior a la fecha de inicio."}
            )

    def __str__(self):
        return f"{self.name} ({self.academic_year})"


class Section(models.Model):
    ROSTER_NAME = "name"
    ROSTER_NIE = "nie"
    ROSTER_MANUAL = "manual"
    ROSTER_ORDER_CHOICES = [
        (ROSTER_NAME, "Apellidos y nombres"),
        (ROSTER_NIE, "NIE"),
        (ROSTER_MANUAL, "Manual"),
    ]
    SHIFT_CHOICES = [
        ("morning", "Matutino"),
        ("afternoon", "Vespertino"),
        ("night", "Nocturno"),
    ]

    academic_year = models.ForeignKey(
        AcademicYear, on_delete=models.PROTECT, related_name="sections"
    )
    grade = models.CharField(max_length=30)
    name = models.CharField(max_length=50)
    shift = models.CharField(max_length=10, choices=SHIFT_CHOICES, default="morning")
    lead_teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="lead_sections",
    )
    roster_order = models.CharField(max_length=8, choices=ROSTER_ORDER_CHOICES, default=ROSTER_NAME)
    roster_order_version = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["academic_year__name", "grade", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["academic_year", "grade", "name"],
                name="unique_section_per_year_grade_name",
            )
        ]

    def __str__(self):
        return f"{self.grade} {self.name} ({self.academic_year})"


class Student(models.Model):
    GENDER_MALE = "male"
    GENDER_FEMALE = "female"
    GENDER_UNSPECIFIED = "unspecified"
    GENDER_CHOICES = [
        (GENDER_MALE, "Masculino"),
        (GENDER_FEMALE, "Femenino"),
        (GENDER_UNSPECIFIED, "No especificado"),
    ]

    nie = models.CharField(max_length=20, unique=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    # «unspecified» solo existe para datos heredados; las altas exigen M/F.
    gender = models.CharField(max_length=20, choices=GENDER_CHOICES, default=GENDER_UNSPECIFIED)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["last_name", "first_name"]
        constraints = [
            models.CheckConstraint(
                condition=Q(gender__in=["male", "female", "unspecified"]),
                name="student_gender_valid",
            )
        ]

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def __str__(self):
        return f"{self.full_name} ({self.nie})"


class Enrollment(models.Model):
    STATUS_ACTIVE = "active"
    STATUS_WITHDRAWN = "withdrawn"
    STATUS_CHOICES = [
        (STATUS_ACTIVE, "Activa"),
        (STATUS_WITHDRAWN, "Retirada"),
    ]

    student = models.ForeignKey(Student, on_delete=models.PROTECT, related_name="enrollments")
    section = models.ForeignKey(Section, on_delete=models.PROTECT, related_name="enrollments")
    academic_year = models.ForeignKey(
        AcademicYear, on_delete=models.PROTECT, related_name="enrollments", editable=False
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_ACTIVE)
    roster_position = models.PositiveIntegerField(null=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["student__last_name", "student__first_name"]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "section"], name="unique_enrollment_student_section"
            ),
            models.UniqueConstraint(
                fields=["student", "academic_year"],
                condition=Q(status="active"),
                name="unique_active_enrollment_per_year",
            ),
            models.CheckConstraint(
                condition=Q(status__in=["active", "withdrawn"]),
                name="enrollment_status_valid",
            ),
        ]

    def save(self, *args, **kwargs):
        # El año siempre procede de la sección; el cliente no puede elegirlo.
        self.academic_year = self.section.academic_year
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.student} en {self.section}"


class Assignment(models.Model):
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="assignments"
    )
    subject = models.ForeignKey(Subject, on_delete=models.PROTECT, related_name="assignments")
    section = models.ForeignKey(Section, on_delete=models.PROTECT, related_name="assignments")
    academic_year = models.ForeignKey(
        AcademicYear, on_delete=models.PROTECT, related_name="assignments", editable=False
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = [
            "section__academic_year__name",
            "section__grade",
            "section__name",
            "subject__name",
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["teacher", "subject", "section"],
                name="unique_assignment_teacher_subject_section",
            )
        ]

    def save(self, *args, **kwargs):
        self.academic_year = self.section.academic_year
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.teacher} · {self.subject} · {self.section}"


class AttendanceSession(models.Model):
    SHIFT_MORNING = "morning"
    SHIFT_AFTERNOON = "afternoon"
    SHIFT_CHOICES = [
        (SHIFT_MORNING, "Mañana"),
        (SHIFT_AFTERNOON, "Tarde"),
    ]

    assignment = models.ForeignKey(
        Assignment, on_delete=models.PROTECT, related_name="attendance_sessions"
    )
    section = models.ForeignKey(
        Section, on_delete=models.PROTECT, related_name="attendance_sessions", editable=False
    )
    date = models.DateField()
    shift = models.CharField(max_length=20, choices=SHIFT_CHOICES)
    version = models.PositiveIntegerField(default=1)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_attendance_sessions",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "shift", "section_id"]
        constraints = [
            models.UniqueConstraint(
                fields=["section", "date", "shift"],
                name="unique_attendance_session_section_date_shift",
            ),
            models.CheckConstraint(
                condition=Q(shift__in=["morning", "afternoon"]),
                name="attendance_session_shift_valid",
            ),
            models.CheckConstraint(condition=Q(version__gte=1), name="attendance_version_positive"),
        ]

    def save(self, *args, **kwargs):
        self.section = self.assignment.section
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.section} · {self.date} · {self.get_shift_display()}"


class AttendanceEntry(models.Model):
    STATUS_PRESENT = "present"
    STATUS_ABSENT = "absent"
    STATUS_PERMISSION = "permission"
    STATUS_ESCAPE = "escape"
    STATUS_CHOICES = [
        (STATUS_PRESENT, "Presente"),
        (STATUS_ABSENT, "Ausente"),
        (STATUS_PERMISSION, "Permiso"),
        (STATUS_ESCAPE, "Escape"),
    ]

    session = models.ForeignKey(
        AttendanceSession, on_delete=models.CASCADE, related_name="attendance_entries"
    )
    enrollment = models.ForeignKey(
        Enrollment, on_delete=models.PROTECT, related_name="attendance_entries"
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["enrollment__student__last_name", "enrollment__student__first_name"]
        constraints = [
            models.UniqueConstraint(
                fields=["session", "enrollment"], name="unique_attendance_entry_enrollment"
            ),
            models.CheckConstraint(
                condition=Q(status__in=["present", "absent", "permission", "escape"]),
                name="attendance_entry_status_valid",
            ),
        ]


class AttendanceAudit(models.Model):
    ACTION_CREATED = "created"
    ACTION_CORRECTED = "corrected"
    ACTION_CHOICES = [
        (ACTION_CREATED, "Creación"),
        (ACTION_CORRECTED, "Corrección"),
    ]

    session = models.ForeignKey(
        AttendanceSession, on_delete=models.CASCADE, related_name="audit_trail"
    )
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    version = models.PositiveIntegerField()
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="attendance_audits"
    )
    changes = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["session", "version"], name="unique_attendance_audit_version"
            ),
            models.CheckConstraint(
                condition=Q(action__in=["created", "corrected"]),
                name="attendance_audit_action_valid",
            ),
            models.CheckConstraint(
                condition=Q(version__gte=1), name="attendance_audit_version_positive"
            ),
        ]


class GradingRule(models.Model):
    """Regla de calificación versionada (singleton). E3 siembra la versión 1."""

    version = models.PositiveIntegerField(default=1)
    scale_min = models.DecimalField(max_digits=4, decimal_places=2, default=Decimal("0.00"))
    scale_max = models.DecimalField(max_digits=4, decimal_places=2, default=Decimal("10.00"))
    decimal_places = models.PositiveSmallIntegerField(default=2)
    passing_grade = models.DecimalField(max_digits=4, decimal_places=2, default=Decimal("6.00"))
    weighting_scheme = models.CharField(max_length=40, default="period_100_equal_average")
    rounding_scheme = models.CharField(max_length=40, default="final_only_half_up")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["version"]
        constraints = [
            models.UniqueConstraint(fields=["version"], name="unique_grading_rule_version"),
            models.CheckConstraint(
                condition=Q(version__gte=1), name="grading_rule_version_positive"
            ),
        ]

    @classmethod
    def current(cls):
        return cls.objects.order_by("-version").first()

    def __str__(self):
        return f"Regla de notas v{self.version}"


class Period(models.Model):
    assignment = models.ForeignKey(Assignment, on_delete=models.PROTECT, related_name="periods")
    academic_period = models.ForeignKey(
        AcademicPeriod,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="periods",
    )
    name = models.CharField(max_length=100)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    version = models.PositiveIntegerField(default=1)
    closed = models.BooleanField(default=False)
    closed_at = models.DateTimeField(null=True, blank=True)
    closed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="closed_periods",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["assignment_id", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["assignment", "name"], name="unique_period_assignment_name"
            ),
            models.CheckConstraint(condition=Q(version__gte=1), name="period_version_positive"),
        ]

    def clean(self):
        if self.start_date and self.end_date and self.start_date > self.end_date:
            raise ValidationError(
                {"end_date": "La fecha final no puede ser anterior a la fecha de inicio."}
            )

    def __str__(self):
        return f"{self.assignment.subject.name} · {self.name}"


class ClosureAudit(models.Model):
    """Auditoría de cierres y reaperturas de un período (E5)."""

    ACTION_CLOSED = "closed"
    ACTION_REOPENED = "reopened"
    ACTION_CHOICES = [
        (ACTION_CLOSED, "Cierre"),
        (ACTION_REOPENED, "Reapertura"),
    ]

    period = models.ForeignKey(Period, on_delete=models.CASCADE, related_name="closure_audit")
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="closure_audits"
    )
    reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]
        constraints = [
            models.CheckConstraint(
                condition=Q(action__in=["closed", "reopened"]),
                name="closure_audit_action_valid",
            ),
        ]

    def __str__(self):
        return f"{self.period} · {self.get_action_display()} · {self.actor}"


class Evaluation(models.Model):
    period = models.ForeignKey(Period, on_delete=models.CASCADE, related_name="evaluations")
    name = models.CharField(max_length=100)
    weight = models.DecimalField(max_digits=5, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["period_id", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["period", "name"], name="unique_evaluation_period_name"
            ),
            models.CheckConstraint(
                condition=Q(weight__gt=0) & Q(weight__lte=100),
                name="evaluation_weight_valid",
            ),
        ]

    def __str__(self):
        return f"{self.period} · {self.name} ({self.weight}%)"


class Grade(models.Model):
    evaluation = models.ForeignKey(Evaluation, on_delete=models.CASCADE, related_name="grades")
    enrollment = models.ForeignKey(Enrollment, on_delete=models.PROTECT, related_name="grades")
    # null = pendiente (sin nota); distinto de cero.
    value = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["enrollment__student__last_name", "enrollment__student__first_name"]
        constraints = [
            models.UniqueConstraint(
                fields=["evaluation", "enrollment"], name="unique_grade_evaluation_enrollment"
            ),
            models.CheckConstraint(
                condition=Q(value__gte=0) & Q(value__lte=10), name="grade_value_scale"
            ),
        ]

    def __str__(self):
        return f"{self.enrollment.student} · {self.evaluation} = {self.value}"


class Rubric(models.Model):
    """Rúbrica versionada asociada a una evaluación (E4)."""

    evaluation = models.OneToOneField(Evaluation, on_delete=models.CASCADE, related_name="rubric")
    version = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["evaluation_id"]
        constraints = [
            models.CheckConstraint(condition=Q(version__gte=1), name="rubric_version_positive"),
        ]

    def __str__(self):
        return f"Rúbrica de {self.evaluation} (v{self.version})"


class RubricCriterion(models.Model):
    rubric = models.ForeignKey(Rubric, on_delete=models.CASCADE, related_name="criteria")
    name = models.CharField(max_length=100)
    weight = models.DecimalField(max_digits=5, decimal_places=2)

    class Meta:
        ordering = ["id"]
        constraints = [
            models.UniqueConstraint(fields=["rubric", "name"], name="unique_rubric_criterion_name"),
            models.CheckConstraint(
                condition=Q(weight__gt=0) & Q(weight__lte=100),
                name="rubric_criterion_weight_valid",
            ),
        ]

    def __str__(self):
        return f"{self.rubric} · {self.name} ({self.weight}%)"


class RubricLevel(models.Model):
    criterion = models.ForeignKey(RubricCriterion, on_delete=models.CASCADE, related_name="levels")
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    points = models.DecimalField(max_digits=4, decimal_places=2)

    class Meta:
        ordering = ["id"]
        constraints = [
            models.UniqueConstraint(fields=["criterion", "name"], name="unique_rubric_level_name"),
            models.CheckConstraint(
                condition=Q(points__gte=0) & Q(points__lte=10),
                name="rubric_level_points_valid",
            ),
        ]

    def __str__(self):
        return f"{self.criterion} · {self.name} ({self.points})"


class RubricEvaluation(models.Model):
    """Valoración de una evaluación por rúbrica, con instantánea versionada."""

    evaluation = models.ForeignKey(
        Evaluation, on_delete=models.CASCADE, related_name="rubric_evaluations"
    )
    enrollment = models.ForeignKey(
        Enrollment, on_delete=models.PROTECT, related_name="rubric_evaluations"
    )
    rubric_version = models.PositiveIntegerField()
    snapshot = models.JSONField(default=dict)
    score = models.DecimalField(max_digits=4, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["enrollment__student__last_name", "enrollment__student__first_name"]
        constraints = [
            models.UniqueConstraint(
                fields=["evaluation", "enrollment"],
                name="unique_rubric_evaluation_enrollment",
            ),
            models.CheckConstraint(
                condition=Q(rubric_version__gte=1), name="rubric_evaluation_version_positive"
            ),
            models.CheckConstraint(
                condition=Q(score__gte=0) & Q(score__lte=10),
                name="rubric_evaluation_score_scale",
            ),
        ]

    def __str__(self):
        return (
            f"{self.enrollment.student} · {self.evaluation} = {self.score} (v{self.rubric_version})"
        )


class Recovery(models.Model):
    """Recuperación por período y matrícula; valor topado a 6.0 en save."""

    period = models.ForeignKey(Period, on_delete=models.CASCADE, related_name="recoveries")
    enrollment = models.ForeignKey(Enrollment, on_delete=models.PROTECT, related_name="recoveries")
    value = models.DecimalField(max_digits=4, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["enrollment__student__last_name", "enrollment__student__first_name"]
        constraints = [
            models.UniqueConstraint(
                fields=["period", "enrollment"], name="unique_recovery_period_enrollment"
            ),
            models.CheckConstraint(
                condition=Q(value__gte=0) & Q(value__lte=6), name="recovery_value_top"
            ),
        ]

    def save(self, *args, **kwargs):
        self.value = min(Decimal(self.value), Decimal("6.00"))
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.enrollment.student} · {self.period} = {self.value}"


class KanbanBoard(models.Model):
    owner = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="kanban_board"
    )
    version = models.PositiveIntegerField(default=0)


class KanbanTask(models.Model):
    STATUS_CHOICES = [("pending", "Pendiente"), ("in_progress", "En curso"), ("done", "Hecho")]
    board = models.ForeignKey(KanbanBoard, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    position = models.PositiveIntegerField(default=0)
    archived = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["position", "id"]
        constraints = [
            models.CheckConstraint(
                condition=Q(status__in=["pending", "in_progress", "done"]),
                name="kanban_task_status_valid",
            )
        ]


class JournalEntry(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    entry_type = models.CharField(
        max_length=10, choices=[("diary", "Diario"), ("anecdotal", "Anecdótico")]
    )
    assignment = models.ForeignKey(Assignment, on_delete=models.PROTECT)
    academic_year = models.ForeignKey(AcademicYear, on_delete=models.PROTECT)
    student = models.ForeignKey(Student, null=True, blank=True, on_delete=models.PROTECT)
    content_node = models.ForeignKey("ContentNode", null=True, blank=True, on_delete=models.PROTECT)
    entry_date = models.DateField()
    content = models.TextField(max_length=10000)
    measure = models.TextField(max_length=10000, blank=True)
    follow_up = models.TextField(max_length=10000, blank=True)
    archived = models.BooleanField(default=False)
    version = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["entry_date", "id"]
        constraints = [
            models.CheckConstraint(
                condition=Q(entry_type="diary", student__isnull=True)
                | Q(entry_type="anecdotal", student__isnull=False),
                name="journal_type_student_valid",
            ),
            models.CheckConstraint(condition=Q(version__gte=1), name="journal_version_positive"),
        ]


class JournalRevisionQuerySet(models.QuerySet):
    def update(self, **kwargs):
        raise ValidationError("Las revisiones son inmutables.")

    def delete(self):
        raise ValidationError("Las revisiones son inmutables.")

    def purge(self):
        """Única vía de destrucción: la entrada la borra su propio autor (ADR 0007)."""
        return super().delete()


class JournalEntryRevision(models.Model):
    entry = models.ForeignKey(JournalEntry, on_delete=models.PROTECT, related_name="revisions")
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    version = models.PositiveIntegerField()
    action = models.CharField(
        max_length=10,
        choices=[
            ("created", "Creación"),
            ("updated", "Edición"),
            ("archived", "Archivo"),
            ("restored", "Restauración"),
        ],
    )
    created_at = models.DateTimeField(auto_now_add=True)
    entry_date = models.DateField()
    content = models.TextField()
    measure = models.TextField(blank=True)
    follow_up = models.TextField(blank=True)
    archived = models.BooleanField()

    objects = JournalRevisionQuerySet.as_manager()

    class Meta:
        ordering = ["version", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["entry", "version"], name="unique_journal_revision_version"
            ),
            models.CheckConstraint(
                condition=Q(version__gte=1), name="journal_revision_version_positive"
            ),
        ]

    def save(self, *args, **kwargs):
        if not self._state.adding:
            raise ValidationError("Las revisiones son inmutables.")
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError("Las revisiones son inmutables.")


class ContentPlan(models.Model):
    """Un único programa por docente, materia, grado y año.

    Todas sus secciones comparten contenidos y conservan avance independiente;
    el contexto se deriva de sus asignaciones, no de vínculos manuales.
    """

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    subject = models.ForeignKey(Subject, on_delete=models.PROTECT)
    academic_year = models.ForeignKey(AcademicYear, on_delete=models.PROTECT)
    grade = models.CharField(max_length=30)
    title = models.CharField(max_length=160)
    version = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["subject__name", "academic_year__name", "grade", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["owner", "subject", "academic_year", "grade"],
                name="unique_owner_content_plan_context",
            )
        ]


class ContentNode(models.Model):
    KIND_CHOICES = [("unit", "Unidad"), ("topic", "Tema"), ("subtopic", "Subtema")]
    plan = models.ForeignKey(ContentPlan, on_delete=models.PROTECT, related_name="nodes")
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.PROTECT)
    kind = models.CharField(max_length=12, choices=KIND_CHOICES)
    title = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    position = models.PositiveIntegerField(default=0)
    archived = models.BooleanField(default=False)

    class Meta:
        ordering = ["position", "id"]
        constraints = [
            models.CheckConstraint(
                condition=Q(kind__in=["unit", "topic", "subtopic"]),
                name="content_node_kind_valid",
            )
        ]


class ContentProgress(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pendiente"),
        ("in_progress", "En desarrollo"),
        ("completed", "Finalizado"),
    ]
    node = models.ForeignKey(ContentNode, on_delete=models.PROTECT, related_name="progress")
    assignment = models.ForeignKey(Assignment, on_delete=models.PROTECT)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    started_on = models.DateField(null=True, blank=True)
    finished_on = models.DateField(null=True, blank=True)
    next_step = models.TextField(blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["node", "assignment"], name="unique_content_progress_section"
            ),
            models.CheckConstraint(
                condition=Q(status__in=["pending", "in_progress", "completed"]),
                name="content_progress_status_valid",
            ),
        ]


class ContentFollowUp(models.Model):
    progress = models.ForeignKey(ContentProgress, on_delete=models.PROTECT, related_name="history")
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    from_status = models.CharField(max_length=20)
    to_status = models.CharField(max_length=20)
    note = models.TextField(blank=True)
    next_step = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]


class ContentBoardOrder(models.Model):
    """Orden visual del tablero, independiente del orden curricular del nodo."""

    node = models.ForeignKey(ContentNode, on_delete=models.PROTECT, related_name="board_orders")
    assignment = models.ForeignKey(Assignment, on_delete=models.PROTECT)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["node", "assignment"], name="unique_content_board_order"
            )
        ]


class ConductEvent(models.Model):
    """Evento individual de convivencia; se imprime en la tarjeta 001."""

    EVENT_TYPES = [
        ("demerit", "Demérito"),
        ("redemption", "Redención"),
        ("recognition", "Reconocimiento"),
    ]
    DEMERIT_CODES = [
        ("A", "No saludar al entrar o salir del aula"),
        ("B", "Omitir «Por favor» al hacer una petición"),
        ("C", "Omitir «Gracias» al recibir un favor, material o atención"),
        ("D", "Tono grosero o irrespetuoso"),
    ]
    REDEMPTION_CODES = [
        ("A", "Semana completa con saludos y expresiones de cortesía"),
        ("B", "Apoyo voluntario en orden y limpieza escolar"),
        ("C", "Participación en campañas de valores"),
    ]
    RECOGNITION_CODES = [
        ("A", "Diploma"),
        ("B", "Mención en mural escolar"),
    ]
    STATUS_ACTIVE = "active"
    STATUS_VOIDED = "voided"
    STATUS_CHOICES = [(STATUS_ACTIVE, "Activo"), (STATUS_VOIDED, "Anulado")]

    student = models.ForeignKey(Student, on_delete=models.PROTECT, related_name="conduct_events")
    section = models.ForeignKey(Section, on_delete=models.PROTECT, related_name="conduct_events")
    academic_year = models.ForeignKey(
        AcademicYear, on_delete=models.PROTECT, related_name="conduct_events"
    )
    event_date = models.DateField()
    event_type = models.CharField(max_length=20, choices=EVENT_TYPES)
    code = models.CharField(max_length=1)
    description = models.TextField(blank=True)
    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="recorded_conduct_events"
    )
    redemption_responsible = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="responsible_conduct_redemptions",
    )
    student_acknowledged = models.BooleanField(default=False)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default=STATUS_ACTIVE)
    void_reason = models.TextField(blank=True)
    voided_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="voided_conduct_events",
    )
    voided_at = models.DateTimeField(null=True, blank=True)
    replaces = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="replacements",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["event_date", "id"]
        constraints = [
            models.CheckConstraint(
                condition=Q(event_type__in=["demerit", "redemption", "recognition"]),
                name="conduct_event_type_valid",
            ),
            models.CheckConstraint(
                condition=(
                    Q(event_type="demerit", code__in=["A", "B", "C", "D"])
                    | Q(event_type="redemption", code__in=["A", "B", "C"])
                    | Q(event_type="recognition", code__in=["A", "B"])
                ),
                name="conduct_event_code_valid",
            ),
            models.CheckConstraint(
                condition=Q(status__in=["active", "voided"]),
                name="conduct_event_status_valid",
            ),
        ]

    def save(self, *args, **kwargs):
        self.academic_year = self.section.academic_year
        super().save(*args, **kwargs)


class DeletionAudit(models.Model):
    """Referencia mínima que sobrevive al objeto eliminado; nunca copia credenciales."""

    entity = models.CharField(max_length=80)
    object_id = models.PositiveBigIntegerField()
    label = models.CharField(max_length=160)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    snapshot = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]


class AttendanceJustification(models.Model):
    """Respaldo documental de un permiso, independiente del estado actual de la jornada."""

    STATUS_PENDING = "pending"
    STATUS_UPLOADED = "uploaded"
    STATUS_VALIDATED = "validated"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pendiente de justificar"),
        (STATUS_UPLOADED, "Pendiente de validación"),
        (STATUS_VALIDATED, "Validado"),
    ]

    session = models.ForeignKey(
        AttendanceSession, on_delete=models.CASCADE, related_name="justifications"
    )
    enrollment = models.ForeignKey(
        Enrollment, on_delete=models.PROTECT, related_name="attendance_justifications"
    )
    file = models.FileField(upload_to="attendance-justifications/%Y/%m/", blank=True)
    note = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="uploaded_attendance_justifications",
    )
    validated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="validated_attendance_justifications",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["session__date", "session__shift", "enrollment__student__last_name"]
        constraints = [
            models.UniqueConstraint(
                fields=["session", "enrollment"], name="unique_attendance_justification"
            ),
            models.CheckConstraint(
                condition=Q(status__in=["pending", "uploaded", "validated"]),
                name="attendance_justification_status_valid",
            ),
        ]


class ReportSettings(models.Model):
    """Opciones institucionales que Dirección habilita para las plantillas docentes."""

    institution_name = models.CharField(max_length=160, default="TeacherApp")
    center_code = models.CharField(max_length=10, blank=True)
    department = models.CharField(max_length=120, blank=True)
    municipality = models.CharField(max_length=120, blank=True)
    district = models.CharField(max_length=120, blank=True)
    allowed_blocks = models.JSONField(default=list)
    required_blocks = models.JSONField(default=list)
    allowed_orientations = models.JSONField(default=list)
    accent_color = models.CharField(max_length=20, default="#176b63")
    logo = models.ImageField(upload_to="report-assets/", blank=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="updated_report_settings",
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "report settings"


class ReportTemplate(models.Model):
    KIND_CHOICES = [
        ("notes_section", "Notas de la sección"),
        ("notes_individual", "Notas individuales"),
        ("attendance_section", "Asistencia de la sección"),
        ("attendance_individual", "Asistencia individual"),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="report_templates"
    )
    name = models.CharField(max_length=120)
    kind = models.CharField(max_length=40, choices=KIND_CHOICES)
    is_institutional = models.BooleanField(default=False)
    config = models.JSONField(default=dict)
    version = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["owner", "kind", "name"], name="unique_report_template_owner_kind_name"
            ),
            models.CheckConstraint(
                condition=Q(
                    kind__in=[
                        "notes_section",
                        "notes_individual",
                        "attendance_section",
                        "attendance_individual",
                    ]
                ),
                name="report_template_kind_valid",
            ),
            models.CheckConstraint(
                condition=Q(version__gte=1), name="report_template_version_positive"
            ),
        ]


class TeacherProfile(models.Model):
    """Datos institucionales del docente; los completa él y los consulta Dirección."""

    SEX_CHOICES = [("female", "Femenino"), ("male", "Masculino")]
    MARITAL_CHOICES = [
        ("single", "Soltero/a"),
        ("married", "Casado/a"),
        ("divorced", "Divorciado/a"),
        ("widowed", "Viudo/a"),
        ("union", "Unión libre"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="teacher_profile"
    )
    mineduc_start_date = models.DateField(null=True, blank=True)
    position = models.CharField(max_length=80, blank=True)
    nip = models.CharField(max_length=20, blank=True)
    dui = models.CharField(max_length=10, blank=True)
    sex = models.CharField(max_length=10, choices=SEX_CHOICES, blank=True)
    marital_status = models.CharField(max_length=12, choices=MARITAL_CHOICES, blank=True)
    nationality = models.CharField(max_length=60, blank=True)
    birth_date = models.DateField(null=True, blank=True)
    birth_department = models.CharField(max_length=60, blank=True)
    mobile_phone = models.CharField(max_length=20, blank=True)
    address = models.CharField(max_length=200, blank=True)
    municipality = models.CharField(max_length=80, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=Q(sex__in=["", "female", "male"]), name="teacher_profile_sex_valid"
            ),
        ]
