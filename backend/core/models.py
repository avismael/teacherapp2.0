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
    name = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Section(models.Model):
    academic_year = models.ForeignKey(
        AcademicYear, on_delete=models.PROTECT, related_name="sections"
    )
    grade = models.CharField(max_length=30)
    name = models.CharField(max_length=50)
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
    nie = models.CharField(max_length=20, unique=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["last_name", "first_name"]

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
