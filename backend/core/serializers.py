import re
from datetime import date
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Q
from rest_framework import serializers

from core.deletion import deletion_blockers
from core.grading import validate_grade_value, validate_weight
from core.models import (
    AcademicPeriod,
    AcademicYear,
    Assignment,
    AttendanceAudit,
    AttendanceEntry,
    AttendanceSession,
    ClosureAudit,
    Enrollment,
    Evaluation,
    Grade,
    Period,
    Recovery,
    Rubric,
    RubricCriterion,
    RubricEvaluation,
    RubricLevel,
    Section,
    Student,
    Subject,
    TeacherProfile,
)
from core.permissions import ROLE_TEACHER
from core.roster_order import ordered_section_roster

User = get_user_model()


def clean_date_range(attrs, instance=None):
    start = attrs.get("start_date", getattr(instance, "start_date", None))
    end = attrs.get("end_date", getattr(instance, "end_date", None))
    if start and end and start > end:
        raise serializers.ValidationError(
            {"end_date": "La fecha final no puede ser anterior a la fecha de inicio."}
        )
    return attrs


class AcademicYearSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicYear
        fields = ["id", "name", "start_date", "end_date"]

    def validate(self, attrs):
        return clean_date_range(attrs, self.instance)

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Indica el nombre del año lectivo.")
        return value


class SubjectSerializer(serializers.ModelSerializer):
    kind_label = serializers.CharField(source="get_kind_display", read_only=True)

    class Meta:
        model = Subject
        fields = ["id", "name", "kind", "kind_label"]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Indica el nombre de la materia.")
        return value


class SectionSerializer(serializers.ModelSerializer):
    academic_year_name = serializers.CharField(source="academic_year.name", read_only=True)
    shift_label = serializers.CharField(source="get_shift_display", read_only=True)
    lead_teacher_name = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = [
            "id",
            "name",
            "grade",
            "academic_year",
            "academic_year_name",
            "shift",
            "shift_label",
            "lead_teacher",
            "lead_teacher_name",
        ]
        validators = []

    def get_lead_teacher_name(self, obj):
        if not obj.lead_teacher:
            return ""
        return obj.lead_teacher.get_full_name() or obj.lead_teacher.get_username()

    def update(self, instance, validated_data):
        # Catalog edits must never write the dedicated roster configuration back.
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save(update_fields=validated_data.keys())
        return instance

    def validate(self, attrs):
        year = attrs.get("academic_year", getattr(self.instance, "academic_year", None))
        grade = attrs.get("grade", getattr(self.instance, "grade", None))
        name = attrs.get("name", getattr(self.instance, "name", None))
        if year and grade and name:
            duplicate = Section.objects.filter(academic_year=year, grade=grade, name=name)
            if self.instance:
                duplicate = duplicate.exclude(pk=self.instance.pk)
            if duplicate.exists():
                raise serializers.ValidationError(
                    {"name": "Ya existe una sección con ese grado y nombre en el año."}
                )
        lead = attrs.get("lead_teacher", getattr(self.instance, "lead_teacher", None))
        if lead is not None and (
            not lead.is_active or not lead.groups.filter(name=ROLE_TEACHER).exists()
        ):
            raise serializers.ValidationError(
                {"lead_teacher": "El orientador debe ser un docente activo."}
            )
        if (
            self.instance
            and year is not None
            and (year.pk != self.instance.academic_year_id or grade != self.instance.grade)
            and (self.instance.enrollments.exists() or self.instance.assignments.exists())
        ):
            raise serializers.ValidationError(
                {
                    "academic_year": (
                        "No puedes cambiar el año/grado de una sección "
                        "con matrículas o asignaciones."
                    )
                }
            )
        return attrs


class StudentSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)
    gender_label = serializers.CharField(source="get_gender_display", read_only=True)
    gender = serializers.ChoiceField(choices=Student.GENDER_CHOICES, required=True)
    section_name = serializers.SerializerMethodField()
    academic_year_name = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = [
            "id",
            "nie",
            "first_name",
            "last_name",
            "gender",
            "gender_label",
            "full_name",
            "section_name",
            "academic_year_name",
        ]

    def current_enrollment(self, obj):
        """Matrícula activa más reciente; el listado la precarga para no consultar por fila."""
        enrollments = getattr(obj, "active_enrollments", None)
        if enrollments is None:
            enrollments = list(
                obj.enrollments.filter(status="active").select_related("section", "academic_year")
            )
        if not enrollments:
            return None
        return max(enrollments, key=lambda item: (item.academic_year.name, item.pk))

    def get_section_name(self, obj):
        enrollment = self.current_enrollment(obj)
        return str(enrollment.section) if enrollment else None

    def get_academic_year_name(self, obj):
        enrollment = self.current_enrollment(obj)
        return enrollment.academic_year.name if enrollment else None

    def validate_nie(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Indica el NIE del estudiante.")
        return value

    def validate_gender(self, value):
        if value == Student.GENDER_UNSPECIFIED:
            raise serializers.ValidationError("Selecciona masculino o femenino.")
        return value


class EnrollmentSerializer(serializers.ModelSerializer):
    academic_year = serializers.IntegerField(source="academic_year_id", read_only=True)
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    student_nie = serializers.CharField(source="student.nie", read_only=True)
    student_gender = serializers.CharField(source="student.gender", read_only=True)
    section_name = serializers.CharField(source="section.__str__", read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            "id",
            "student",
            "section",
            "status",
            "academic_year",
            "student_name",
            "student_nie",
            "student_gender",
            "section_name",
        ]
        validators = []

    def update(self, instance, validated_data):
        section = validated_data.get("section")
        student = validated_data.get("student")
        if (section is not None and section.pk != instance.section_id) or (
            student is not None and student.pk != instance.student_id
        ):
            validated_data["roster_position"] = None
        return super().update(instance, validated_data)

    def validate(self, attrs):
        student = attrs.get("student", getattr(self.instance, "student", None))
        section = attrs.get("section", getattr(self.instance, "section", None))
        status = attrs.get("status", getattr(self.instance, "status", Enrollment.STATUS_ACTIVE))
        if student is None or section is None:
            return attrs
        if self.instance and (
            student.pk != self.instance.student_id or section.pk != self.instance.section_id
        ):
            if deletion_blockers(self.instance):
                raise serializers.ValidationError(
                    {
                        "section": (
                            "Tiene historial. Retira esta matrícula y crea otra para trasladar."
                        )
                    }
                )
        if section.academic_year.start_date and section.academic_year.end_date:
            try:
                section.academic_year.clean()
            except DjangoValidationError as error:
                raise serializers.ValidationError({"section": error.messages}) from error
        same_section = Enrollment.objects.filter(student=student, section=section)
        if self.instance:
            same_section = same_section.exclude(pk=self.instance.pk)
        if same_section.exists():
            raise serializers.ValidationError(
                {
                    "section": (
                        "El estudiante ya tiene una matrícula en esta sección; "
                        "edítala en lugar de duplicarla."
                    )
                }
            )
        if status == Enrollment.STATUS_ACTIVE:
            active = Enrollment.objects.filter(
                student=student,
                academic_year=section.academic_year,
                status=Enrollment.STATUS_ACTIVE,
            )
            if self.instance:
                active = active.exclude(pk=self.instance.pk)
            if active.exists():
                raise serializers.ValidationError(
                    {
                        "student": (
                            "El estudiante ya tiene una matrícula activa este año; "
                            "retírala antes de trasladarlo."
                        )
                    }
                )
        return attrs


def validate_teacher_account(teacher):
    if not teacher.is_active:
        raise serializers.ValidationError(
            {"teacher": "Solo se pueden asignar docentes con la cuenta activa."}
        )
    if not teacher.groups.filter(name=ROLE_TEACHER).exists():
        raise serializers.ValidationError(
            {"teacher": "El usuario seleccionado no tiene el rol de docente."}
        )


class AcademicPeriodSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicPeriod
        fields = [
            "id",
            "academic_year",
            "name",
            "start_date",
            "end_date",
            "order",
            "created_at",
            "updated_at",
        ]
        validators = []

    def validate(self, attrs):
        attrs = clean_date_range(attrs, self.instance)
        academic_year = attrs.get("academic_year", getattr(self.instance, "academic_year", None))
        name = attrs.get("name", getattr(self.instance, "name", None))
        if academic_year is not None and name is not None:
            duplicate = AcademicPeriod.objects.filter(academic_year=academic_year, name=name)
            if self.instance is not None:
                duplicate = duplicate.exclude(pk=self.instance.pk)
            if duplicate.exists():
                raise serializers.ValidationError(
                    {"name": "Ya existe un período con ese nombre en el año lectivo."}
                )
        return attrs

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Indica el nombre del período.")
        return value


class AssignmentSerializer(serializers.ModelSerializer):
    teacher_name = serializers.SerializerMethodField()
    subject_name = serializers.CharField(source="subject.name", read_only=True)
    section_name = serializers.CharField(source="section.__str__", read_only=True)
    grade = serializers.CharField(source="section.grade", read_only=True)
    academic_year = serializers.IntegerField(source="academic_year_id", read_only=True)
    academic_year_name = serializers.CharField(source="academic_year.name", read_only=True)

    class Meta:
        model = Assignment
        fields = [
            "id",
            "teacher",
            "subject",
            "section",
            "teacher_name",
            "subject_name",
            "section_name",
            "grade",
            "academic_year",
            "academic_year_name",
        ]
        validators = []

    def get_teacher_name(self, obj):
        return obj.teacher.get_full_name() or obj.teacher.get_username()

    def validate_teacher(self, value):
        validate_teacher_account(value)
        return value

    def validate(self, attrs):
        teacher = attrs.get("teacher", getattr(self.instance, "teacher", None))
        subject = attrs.get("subject", getattr(self.instance, "subject", None))
        section = attrs.get("section", getattr(self.instance, "section", None))
        if (
            self.instance
            and (
                (teacher and teacher.pk != self.instance.teacher_id)
                or (subject and subject.pk != self.instance.subject_id)
                or (section and section.pk != self.instance.section_id)
            )
            and deletion_blockers(self.instance)
        ):
            raise serializers.ValidationError(
                {"section": "La asignación tiene registros. Conserva su contexto y crea otra."}
            )
        if teacher and subject and section:
            duplicate = Assignment.objects.filter(teacher=teacher, subject=subject, section=section)
            if self.instance:
                duplicate = duplicate.exclude(pk=self.instance.pk)
            if duplicate.exists():
                raise serializers.ValidationError(
                    {
                        "teacher": (
                            "Esta asignación ya existe para el docente, la materia y la sección."
                        )
                    }
                )
        return attrs


class TeacherSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    password = serializers.CharField(write_only=True, required=False, allow_blank=False)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "full_name",
            "is_active",
            "password",
        ]
        read_only_fields = ["id", "full_name"]
        extra_kwargs = {"first_name": {"required": True}, "last_name": {"required": True}}

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.get_username()

    def validate(self, attrs):
        if self.instance is None and not attrs.get("password"):
            raise serializers.ValidationError({"password": "Indica una contraseña inicial."})
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User.objects.create_user(password=password, **validated_data)
        group, _ = Group.objects.get_or_create(name=ROLE_TEACHER)
        user.groups.add(group)
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class AttendanceEntryInputSerializer(serializers.Serializer):
    enrollment = serializers.IntegerField(min_value=1)
    status = serializers.ChoiceField(
        choices=AttendanceEntry.STATUS_CHOICES, allow_null=True, required=True
    )


class AttendanceSessionCreateSerializer(serializers.Serializer):
    assignment = serializers.PrimaryKeyRelatedField(queryset=Assignment.objects.all())
    date = serializers.DateField()
    shift = serializers.ChoiceField(choices=AttendanceSession.SHIFT_CHOICES)
    entries = AttendanceEntryInputSerializer(many=True, required=False, default=list)

    def validate_entries(self, value):
        enrollment_ids = [item["enrollment"] for item in value]
        if len(enrollment_ids) != len(set(enrollment_ids)):
            raise serializers.ValidationError("No repitas una matrícula en la misma jornada.")
        return value


class AttendanceSessionCorrectionSerializer(serializers.Serializer):
    version = serializers.IntegerField(min_value=1, required=True)
    entries = AttendanceEntryInputSerializer(many=True, required=True)

    def validate_entries(self, value):
        enrollment_ids = [item["enrollment"] for item in value]
        if len(enrollment_ids) != len(set(enrollment_ids)):
            raise serializers.ValidationError("No repitas una matrícula en la misma corrección.")
        return value


class AttendanceAuditSerializer(serializers.ModelSerializer):
    actor_name = serializers.SerializerMethodField()
    action_label = serializers.CharField(source="get_action_display", read_only=True)

    class Meta:
        model = AttendanceAudit
        fields = [
            "id",
            "action",
            "action_label",
            "version",
            "actor",
            "actor_name",
            "changes",
            "created_at",
        ]

    def get_actor_name(self, obj):
        return obj.actor.get_full_name() or obj.actor.get_username()


class EnrollmentTransferSerializer(serializers.Serializer):
    section = serializers.PrimaryKeyRelatedField(queryset=Section.objects.all())


class AttendanceSessionSerializer(serializers.ModelSerializer):
    section_name = serializers.CharField(source="section.__str__", read_only=True)
    assignment_subject = serializers.CharField(source="assignment.subject.name", read_only=True)
    shift_label = serializers.CharField(source="get_shift_display", read_only=True)
    created_by_name = serializers.SerializerMethodField()
    updated_by_name = serializers.SerializerMethodField()
    entries = serializers.SerializerMethodField()
    audit_trail = AttendanceAuditSerializer(many=True, read_only=True)

    class Meta:
        model = AttendanceSession
        fields = [
            "id",
            "assignment",
            "assignment_subject",
            "section",
            "section_name",
            "date",
            "shift",
            "shift_label",
            "version",
            "entries",
            "created_by",
            "created_by_name",
            "updated_by_name",
            "created_at",
            "updated_at",
            "audit_trail",
        ]

    def get_created_by_name(self, obj):
        return obj.created_by.get_full_name() or obj.created_by.get_username()

    def get_updated_by_name(self, obj):
        audit = list(obj.audit_trail.all())
        actor = audit[-1].actor if audit else obj.created_by
        return actor.get_full_name() or actor.get_username()

    def get_entries(self, obj):
        details = {entry.enrollment_id: entry for entry in obj.attendance_entries.all()}
        enrollments = ordered_section_roster(
            Enrollment.objects.filter(
                Q(section_id=obj.section_id, status=Enrollment.STATUS_ACTIVE) | Q(pk__in=details)
            ).select_related("student")
        )
        return [
            {
                "enrollment": enrollment.pk,
                "student": enrollment.student_id,
                "student_name": enrollment.student.full_name,
                "student_nie": enrollment.student.nie,
                "student_gender": enrollment.student.gender,
                "enrollment_status": enrollment.status,
                "status": details[enrollment.pk].status if enrollment.pk in details else None,
                "status_label": (
                    details[enrollment.pk].get_status_display()
                    if enrollment.pk in details
                    else None
                ),
            }
            for enrollment in enrollments
        ]


class ClosureAuditSerializer(serializers.ModelSerializer):
    actor_name = serializers.SerializerMethodField()

    class Meta:
        model = ClosureAudit
        fields = ["action", "actor_name", "reason", "created_at"]

    def get_actor_name(self, obj):
        return obj.actor.get_full_name() or obj.actor.get_username()


class PeriodSerializer(serializers.ModelSerializer):
    weight_total = serializers.SerializerMethodField()
    complete = serializers.SerializerMethodField()
    closed_by_name = serializers.SerializerMethodField()
    closure_audit = ClosureAuditSerializer(many=True, read_only=True)
    academic_period_name = serializers.CharField(
        source="academic_period.name", read_only=True, default=None
    )

    class Meta:
        model = Period
        fields = [
            "id",
            "assignment",
            "academic_period",
            "academic_period_name",
            "name",
            "start_date",
            "end_date",
            "version",
            "weight_total",
            "complete",
            "closed",
            "closed_at",
            "closed_by",
            "closed_by_name",
            "closure_audit",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "academic_period",
            "version",
            "closed",
            "closed_at",
            "closed_by",
            "closure_audit",
        ]
        validators = []

    def get_weight_total(self, obj):
        return sum(
            (Decimal(evaluation.weight) for evaluation in obj.evaluations.all()), Decimal("0.00")
        )

    def get_complete(self, obj):
        return self.get_weight_total(obj) == Decimal("100.00")

    def get_closed_by_name(self, obj):
        if obj.closed_by is None:
            return None
        return obj.closed_by.get_full_name() or obj.closed_by.get_username()

    def validate(self, attrs):
        attrs = clean_date_range(attrs, self.instance)
        assignment = attrs.get("assignment", getattr(self.instance, "assignment", None))
        name = attrs.get("name", getattr(self.instance, "name", None))
        if assignment is not None and name is not None:
            duplicate = Period.objects.filter(assignment=assignment, name=name)
            if self.instance is not None:
                duplicate = duplicate.exclude(pk=self.instance.pk)
            if duplicate.exists():
                raise serializers.ValidationError(
                    {"name": "Ya existe un período con ese nombre en la asignación."}
                )
        return attrs

    def validate_assignment(self, value):
        if self.instance is not None and self.instance.assignment_id != value.pk:
            raise serializers.ValidationError("No se puede cambiar la asignación de un período.")
        if not value.subject.is_modular:
            raise serializers.ValidationError(
                "Los períodos de las materias regulares los define el calendario institucional."
            )
        return value

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Indica el nombre del período.")
        return value


class EvaluationSerializer(serializers.ModelSerializer):
    weight = serializers.DecimalField(max_digits=5, decimal_places=2, coerce_to_string=False)

    class Meta:
        model = Evaluation
        fields = ["id", "period", "name", "weight", "created_at", "updated_at"]
        validators = []

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Indica el nombre de la evaluación.")
        return value

    def validate_weight(self, value):
        error = validate_weight(value)
        if error:
            raise serializers.ValidationError(error)
        return value

    def validate(self, attrs):
        period = attrs.get("period", getattr(self.instance, "period", None))
        if self.instance and period and period.pk != self.instance.period_id:
            raise serializers.ValidationError(
                {"period": "No se puede trasladar una evaluación de período."}
            )
        name = attrs.get("name", getattr(self.instance, "name", None))
        if period and name:
            duplicates = Evaluation.objects.filter(period=period, name=name)
            if self.instance:
                duplicates = duplicates.exclude(pk=self.instance.pk)
            if duplicates.exists():
                raise serializers.ValidationError(
                    {"name": "Ya existe esa evaluación en el período."}
                )
        weight = attrs.get("weight", getattr(self.instance, "weight", None))
        if period is not None and weight is not None:
            others = period.evaluations.all()
            if self.instance is not None:
                others = others.exclude(pk=self.instance.pk)
            total = sum((Decimal(item.weight) for item in others), Decimal("0")) + Decimal(weight)
            if total > Decimal("100"):
                raise serializers.ValidationError(
                    {"weight": "La suma de pesos del período no puede superar 100."}
                )
        return attrs


class GradeSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="enrollment.student.full_name", read_only=True)
    student_nie = serializers.CharField(source="enrollment.student.nie", read_only=True)
    value = serializers.DecimalField(
        max_digits=4, decimal_places=2, coerce_to_string=False, allow_null=True
    )

    class Meta:
        model = Grade
        fields = [
            "id",
            "evaluation",
            "enrollment",
            "value",
            "student_name",
            "student_nie",
            "created_at",
            "updated_at",
        ]
        validators = []


class GradeCellSerializer(serializers.Serializer):
    enrollment = serializers.IntegerField(min_value=1)
    evaluation = serializers.IntegerField(min_value=1)
    value = serializers.DecimalField(max_digits=4, decimal_places=2, allow_null=True)

    def validate_value(self, value):
        error = validate_grade_value(value)
        if error:
            raise serializers.ValidationError(error)
        return value


class GradeBulkSerializer(serializers.Serializer):
    period = serializers.IntegerField(min_value=1)
    version = serializers.IntegerField(min_value=1)
    grades = GradeCellSerializer(many=True)

    def validate_grades(self, value):
        if not value:
            raise serializers.ValidationError("Envía al menos una celda de notas.")
        cells = [(item["enrollment"], item["evaluation"]) for item in value]
        if len(cells) != len(set(cells)):
            raise serializers.ValidationError("No repitas una celda de nota en la misma operación.")
        return value


class RubricLevelSerializer(serializers.ModelSerializer):
    points = serializers.DecimalField(max_digits=4, decimal_places=2, coerce_to_string=False)

    class Meta:
        model = RubricLevel
        fields = ["id", "name", "description", "points"]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Indica el nombre del nivel.")
        return value

    def validate_points(self, value):
        error = validate_grade_value(value)
        if error:
            raise serializers.ValidationError(error)
        return value


class RubricCriterionSerializer(serializers.ModelSerializer):
    weight = serializers.DecimalField(max_digits=5, decimal_places=2, coerce_to_string=False)
    levels = RubricLevelSerializer(many=True)

    class Meta:
        model = RubricCriterion
        fields = ["id", "name", "weight", "levels"]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Indica el nombre del criterio.")
        return value

    def validate_weight(self, value):
        error = validate_weight(value)
        if error:
            raise serializers.ValidationError(error)
        return value

    def validate_levels(self, value):
        if not value:
            raise serializers.ValidationError("Cada criterio necesita al menos un nivel.")
        names = [item["name"] for item in value]
        if len(names) != len(set(names)):
            raise serializers.ValidationError("Los nombres de nivel deben ser únicos por criterio.")
        return value


class RubricSerializer(serializers.ModelSerializer):
    criteria = RubricCriterionSerializer(many=True)

    class Meta:
        model = Rubric
        fields = ["id", "evaluation", "version", "criteria"]
        read_only_fields = ["version"]

    def validate_evaluation(self, value):
        if self.instance is not None and self.instance.evaluation_id != value.pk:
            raise serializers.ValidationError("No se puede cambiar la evaluación de una rúbrica.")
        return value

    def validate_criteria(self, value):
        if not value:
            raise serializers.ValidationError("La rúbrica necesita al menos un criterio.")
        names = [item["name"] for item in value]
        if len(names) != len(set(names)):
            raise serializers.ValidationError("Los nombres de criterio deben ser únicos.")
        total = sum((Decimal(item["weight"]) for item in value), Decimal("0"))
        if total != Decimal("100.00"):
            raise serializers.ValidationError(
                "Los pesos de los criterios deben sumar exactamente 100."
            )
        return value

    def create(self, validated_data):
        criteria = validated_data.pop("criteria")
        rubric = Rubric.objects.create(**validated_data)
        self._create_criteria(rubric, criteria)
        return rubric

    def update(self, instance, validated_data):
        criteria = validated_data.pop("criteria")
        instance.criteria.all().delete()
        self._create_criteria(instance, criteria)
        instance.version += 1
        instance.save(update_fields=["version", "updated_at"])
        return instance

    @staticmethod
    def _create_criteria(rubric, criteria):
        for criterion in criteria:
            levels = criterion.pop("levels")
            created = RubricCriterion.objects.create(rubric=rubric, **criterion)
            RubricLevel.objects.bulk_create(
                [RubricLevel(criterion=created, **level) for level in levels]
            )


class RubricEvaluationSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="enrollment.student.full_name", read_only=True)
    student_nie = serializers.CharField(source="enrollment.student.nie", read_only=True)
    score = serializers.DecimalField(max_digits=4, decimal_places=2, coerce_to_string=False)
    selections = serializers.SerializerMethodField()

    class Meta:
        model = RubricEvaluation
        fields = [
            "enrollment",
            "student_name",
            "student_nie",
            "rubric_version",
            "score",
            "selections",
        ]

    def get_selections(self, obj):
        return obj.snapshot.get("criteria", [])


class RubricEvaluationSelectionSerializer(serializers.Serializer):
    criterion = serializers.IntegerField(min_value=1)
    level = serializers.IntegerField(min_value=1)


class RubricEvaluationCreateSerializer(serializers.Serializer):
    evaluation = serializers.IntegerField(min_value=1)
    enrollment = serializers.IntegerField(min_value=1)
    selections = RubricEvaluationSelectionSerializer(many=True)

    def validate_selections(self, value):
        if not value:
            raise serializers.ValidationError("Envía al menos una selección de nivel.")
        criteria = [item["criterion"] for item in value]
        if len(criteria) != len(set(criteria)):
            raise serializers.ValidationError("Elige exactamente un nivel por criterio.")
        return value


class RecoverySerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="enrollment.student.full_name", read_only=True)
    student_nie = serializers.CharField(source="enrollment.student.nie", read_only=True)
    value = serializers.DecimalField(max_digits=4, decimal_places=2, coerce_to_string=False)

    class Meta:
        model = Recovery
        fields = [
            "id",
            "period",
            "enrollment",
            "value",
            "student_name",
            "student_nie",
            "updated_at",
        ]
        validators = []

    def validate(self, attrs):
        if self.instance is not None:
            for field in ("period", "enrollment"):
                if field in attrs and attrs[field].pk != getattr(self.instance, f"{field}_id"):
                    raise serializers.ValidationError(
                        {field: "No se puede trasladar una recuperación a otro registro."}
                    )
        return attrs

    def validate_value(self, value):
        error = validate_grade_value(value)
        if error:
            raise serializers.ValidationError(error)
        return value


class TeacherProfileSerializer(serializers.ModelSerializer):
    """Perfil institucional del docente. Nombre y apellidos viven en el usuario."""

    first_name = serializers.CharField(source="user.first_name", max_length=150)
    last_name = serializers.CharField(source="user.last_name", max_length=150)
    full_name = serializers.CharField(source="user.get_full_name", read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    sex_label = serializers.CharField(source="get_sex_display", read_only=True)
    marital_status_label = serializers.CharField(
        source="get_marital_status_display", read_only=True
    )

    class Meta:
        model = TeacherProfile
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "full_name",
            "mineduc_start_date",
            "position",
            "nip",
            "dui",
            "sex",
            "sex_label",
            "marital_status",
            "marital_status_label",
            "nationality",
            "birth_date",
            "birth_department",
            "mobile_phone",
            "address",
            "municipality",
            "updated_at",
        ]
        read_only_fields = ["id", "username", "full_name", "updated_at"]

    def validate_dui(self, value):
        value = (value or "").strip()
        if value and not re.fullmatch(r"\d{8}-\d", value):
            raise serializers.ValidationError("El DUI debe tener el formato 12345678-9.")
        return value

    def validate_nip(self, value):
        value = (value or "").strip()
        if value and not re.fullmatch(r"\d{4,20}", value):
            raise serializers.ValidationError("El NIP debe contener solo números.")
        return value

    def validate_mobile_phone(self, value):
        value = (value or "").strip()
        if value and not re.fullmatch(r"[\d\s-]{7,20}", value):
            raise serializers.ValidationError("Indica un teléfono válido de 7 a 20 dígitos.")
        return value

    def validate_birth_date(self, value):
        if value and value > date.today():
            raise serializers.ValidationError("La fecha de nacimiento no puede ser futura.")
        return value

    def validate_mineduc_start_date(self, value):
        if value and value > date.today():
            raise serializers.ValidationError("La fecha de ingreso no puede ser futura.")
        return value

    def validate_first_name(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Indica el nombre.")
        return value

    def validate_last_name(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Indica los apellidos.")
        return value

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        if user_data:
            user = instance.user
            for field, value in user_data.items():
                setattr(user, field, value)
            user.save(update_fields=list(user_data))
        return super().update(instance, validated_data)
