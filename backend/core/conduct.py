"""Convivencia escolar: instrumentos 001 (tarjeta) y 002 (consolidado por sección)."""

from __future__ import annotations

from django.contrib.auth import get_user_model
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import mixins, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from rest_framework.views import APIView

from core.models import (
    AcademicYear,
    Assignment,
    ConductEvent,
    Enrollment,
    Section,
    Student,
)
from core.pagination import StandardPagination
from core.permissions import ROLE_DIRECTOR, ROLE_SUBDIRECTOR, ROLE_TEACHER, user_roles

User = get_user_model()
CODES = {
    "demerit": ["A", "B", "C", "D"],
    "redemption": ["A", "B", "C"],
    "recognition": ["A", "B"],
}
CODE_LABELS = {
    "demerit": dict(ConductEvent.DEMERIT_CODES),
    "redemption": dict(ConductEvent.REDEMPTION_CODES),
    "recognition": dict(ConductEvent.RECOGNITION_CODES),
}


class ConductPermission(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated or not request.user.is_active:
            return False
        return bool(user_roles(request.user) & {ROLE_TEACHER, ROLE_DIRECTOR, ROLE_SUBDIRECTOR})


def is_coordination(user):
    return bool(user_roles(user) & {ROLE_DIRECTOR, ROLE_SUBDIRECTOR})


def teacher_section_ids(user):
    return Assignment.objects.filter(teacher=user).values_list("section_id", flat=True)


def can_access_section(user, section_id):
    if is_coordination(user):
        return True
    return (
        ROLE_TEACHER in user_roles(user)
        and teacher_section_ids(user).filter(section_id=section_id).exists()
    )


def accessible_sections(user):
    queryset = Section.objects.select_related("academic_year", "lead_teacher")
    if is_coordination(user):
        return queryset
    if ROLE_TEACHER in user_roles(user):
        return queryset.filter(pk__in=teacher_section_ids(user))
    return queryset.none()


def code_label(event_type, code):
    return CODE_LABELS.get(event_type, {}).get(code, code)


class ConductEventSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    student_nie = serializers.CharField(source="student.nie", read_only=True)
    student_gender = serializers.CharField(source="student.gender", read_only=True)
    section_name = serializers.CharField(source="section.__str__", read_only=True)
    section_shift = serializers.CharField(source="section.get_shift_display", read_only=True)
    recorded_by_name = serializers.SerializerMethodField()
    redemption_responsible_name = serializers.SerializerMethodField()
    voided_by_name = serializers.SerializerMethodField()
    code_label = serializers.SerializerMethodField()

    class Meta:
        model = ConductEvent
        fields = (
            "id",
            "student",
            "student_name",
            "student_nie",
            "student_gender",
            "section",
            "section_name",
            "section_shift",
            "academic_year",
            "event_date",
            "event_type",
            "code",
            "code_label",
            "description",
            "recorded_by",
            "recorded_by_name",
            "redemption_responsible",
            "redemption_responsible_name",
            "student_acknowledged",
            "status",
            "void_reason",
            "voided_by_name",
            "voided_at",
            "replaces",
            "created_at",
        )

    def get_recorded_by_name(self, obj):
        return obj.recorded_by.get_full_name() or obj.recorded_by.get_username()

    def get_redemption_responsible_name(self, obj):
        if not obj.redemption_responsible:
            return ""
        return (
            obj.redemption_responsible.get_full_name() or obj.redemption_responsible.get_username()
        )

    def get_voided_by_name(self, obj):
        if not obj.voided_by:
            return ""
        return obj.voided_by.get_full_name() or obj.voided_by.get_username()

    def get_code_label(self, obj):
        return code_label(obj.event_type, obj.code)


class ConductCreateSerializer(serializers.Serializer):
    student = serializers.PrimaryKeyRelatedField(queryset=Student.objects.all())
    section = serializers.PrimaryKeyRelatedField(queryset=Section.objects.all())
    event_date = serializers.DateField()
    event_type = serializers.ChoiceField(choices=ConductEvent.EVENT_TYPES)
    code = serializers.CharField(max_length=1)
    description = serializers.CharField(max_length=2000, allow_blank=True, required=False)
    redemption_responsible = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(is_active=True, groups__name=ROLE_TEACHER),
        allow_null=True,
        required=False,
    )
    student_acknowledged = serializers.BooleanField(required=False, default=False)

    def validate(self, attrs):
        if attrs["code"] not in CODES[attrs["event_type"]]:
            raise serializers.ValidationError({"code": "El código no corresponde al tipo."})
        if attrs["event_type"] != "redemption" and attrs.get("redemption_responsible"):
            raise serializers.ValidationError(
                {"redemption_responsible": "Solo aplica a una redención."}
            )
        if not Enrollment.objects.filter(
            student=attrs["student"], section=attrs["section"], status="active"
        ).exists():
            raise serializers.ValidationError(
                {"student": "El estudiante no tiene matrícula activa en la sección."}
            )
        return attrs


class ConductCorrectSerializer(ConductCreateSerializer):
    reason = serializers.CharField(max_length=1000)


class VoidSerializer(serializers.Serializer):
    reason = serializers.CharField(max_length=1000)


class ConductEventViewSet(
    mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet
):
    serializer_class = ConductEventSerializer
    permission_classes = [ConductPermission]
    pagination_class = StandardPagination
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        queryset = ConductEvent.objects.select_related(
            "student",
            "section__academic_year",
            "section__lead_teacher",
            "recorded_by",
            "redemption_responsible",
            "voided_by",
        )
        if is_coordination(user):
            return queryset
        if ROLE_TEACHER in user_roles(user):
            return queryset.filter(section_id__in=teacher_section_ids(user))
        return queryset.none()

    def list(self, request):
        queryset = self.get_queryset()
        filters = request.query_params
        for key, field in (
            ("section", "section_id"),
            ("student", "student_id"),
            ("event_type", "event_type"),
            ("academic_year", "academic_year_id"),
            ("status", "status"),
        ):
            value = filters.get(key)
            if value:
                queryset = queryset.filter(**{field: value})
        if not filters.get("status"):
            queryset = queryset.filter(status=ConductEvent.STATUS_ACTIVE)
        month = filters.get("month")
        if month:
            try:
                month_number = int(month)
            except ValueError as exc:
                raise serializers.ValidationError({"month": "Mes inválido."}) from exc
            if not 1 <= month_number <= 12:
                raise serializers.ValidationError({"month": "Mes inválido."})
            queryset = queryset.filter(event_date__month=month_number)
        page = self.paginate_queryset(queryset)
        return self.get_paginated_response(self.serializer_class(page, many=True).data)

    def _create(self, request, data, replaces=None, reason=""):
        section = data["section"]
        if not can_access_section(request.user, section.pk):
            return Response({"detail": "No se encontró la sección."}, status=404)
        if replaces and (
            replaces.student_id != data["student"].pk or replaces.section_id != section.pk
        ):
            raise serializers.ValidationError(
                {"detail": "La corrección debe conservar estudiante y sección."}
            )
        with transaction.atomic():
            if replaces:
                old = get_object_or_404(
                    self.get_queryset().select_for_update(of=("self",)), pk=replaces.pk
                )
                if old.status == ConductEvent.STATUS_VOIDED:
                    raise serializers.ValidationError({"detail": "El evento ya está anulado."})
                old.status = ConductEvent.STATUS_VOIDED
                old.void_reason = reason
                old.voided_by = request.user
                old.voided_at = timezone.now()
                old.save(update_fields=["status", "void_reason", "voided_by", "voided_at"])
            event = ConductEvent.objects.create(
                student=data["student"],
                section=section,
                event_date=data["event_date"],
                event_type=data["event_type"],
                code=data["code"],
                description=data.get("description", ""),
                recorded_by=request.user,
                redemption_responsible=data.get("redemption_responsible"),
                student_acknowledged=data.get("student_acknowledged", False),
                replaces=replaces,
            )
        return Response(self.serializer_class(event).data, status=201)

    def create(self, request):
        serializer = ConductCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return self._create(request, serializer.validated_data)

    @action(detail=True, methods=["post"])
    def void(self, request, pk=None):
        event = get_object_or_404(self.get_queryset(), pk=pk)
        if not is_coordination(request.user) and event.recorded_by_id != request.user.pk:
            return Response({"detail": "No se encontró el evento."}, status=404)
        serializer = VoidSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if event.status == ConductEvent.STATUS_VOIDED:
            return Response({"detail": "El evento ya está anulado."}, status=400)
        event.status = ConductEvent.STATUS_VOIDED
        event.void_reason = serializer.validated_data["reason"]
        event.voided_by = request.user
        from django.utils import timezone

        event.voided_at = timezone.now()
        event.save(update_fields=["status", "void_reason", "voided_by", "voided_at"])
        return Response(self.serializer_class(event).data)

    @action(detail=True, methods=["post"])
    def correct(self, request, pk=None):
        old = get_object_or_404(self.get_queryset(), pk=pk)
        if not is_coordination(request.user) and old.recorded_by_id != request.user.pk:
            return Response({"detail": "No se encontró el evento."}, status=404)
        serializer = ConductCorrectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        reason = data.pop("reason")
        if old.student_id != data["student"].pk or old.section_id != data["section"].pk:
            raise serializers.ValidationError(
                {"detail": "La corrección debe conservar estudiante y sección."}
            )
        return self._create(request, data, replaces=old, reason=reason)


def card_payload(section, student, year):
    events = list(
        ConductEvent.objects.filter(
            student=student, academic_year=year, status=ConductEvent.STATUS_ACTIVE
        )
        .select_related("recorded_by", "redemption_responsible")
        .order_by("event_date", "id")
    )
    totals = {
        "demerits": sum(item.event_type == "demerit" for item in events),
        "redemptions": sum(item.event_type == "redemption" for item in events),
        "recognitions": sum(item.event_type == "recognition" for item in events),
    }
    return {
        "student": {
            "id": student.pk,
            "name": student.full_name,
            "nie": student.nie,
            "gender": student.gender,
            "gender_label": student.get_gender_display(),
        },
        "section": {
            "id": section.pk,
            "name": str(section),
            "grade": section.grade,
            "name_short": section.name,
            "shift": section.get_shift_display(),
            "lead_teacher_name": (
                section.lead_teacher.get_full_name() or section.lead_teacher.get_username()
                if section.lead_teacher
                else ""
            ),
            "academic_year_name": section.academic_year.name,
        },
        "academic_year": year.pk,
        "events": ConductEventSerializer(events, many=True).data,
        "totals": totals,
        "warning": "Se requiere revisión de Dirección: 15 o más deméritos."
        if totals["demerits"] >= 15
        else "",
    }


def _add_sex(bucket, student):
    if student.gender == Student.GENDER_FEMALE:
        bucket["female"] += 1
    elif student.gender == Student.GENDER_MALE:
        bucket["male"] += 1
    bucket["total"] += 1


def monthly_payload(section, year):
    events = list(
        ConductEvent.objects.filter(
            section=section, academic_year=year, status=ConductEvent.STATUS_ACTIVE
        ).select_related("student")
    )
    enrollments = list(
        Enrollment.objects.filter(section=section, status="active").select_related("student")
    )
    matricula = {"female": 0, "male": 0, "total": len(enrollments)}
    for row in enrollments:
        if row.student.gender == Student.GENDER_FEMALE:
            matricula["female"] += 1
        elif row.student.gender == Student.GENDER_MALE:
            matricula["male"] += 1
    rows = []
    for month in range(1, 12):
        month_events = [item for item in events if item.event_date.month == month]
        row = {
            "month": month,
            "enrollment": dict(matricula),
            "demerits": {
                "female": 0,
                "male": 0,
                "total": 0,
                "by_code": {key: 0 for key in CODES["demerit"]},
            },
            "redemptions": {
                "female": 0,
                "male": 0,
                "total": 0,
                "by_code": {key: 0 for key in CODES["redemption"]},
            },
            "recognitions": {"female": 0, "male": 0, "total": 0},
        }
        for item in month_events:
            if item.event_type == "demerit":
                _add_sex(row["demerits"], item.student)
                row["demerits"]["by_code"][item.code] += 1
            elif item.event_type == "redemption":
                _add_sex(row["redemptions"], item.student)
                row["redemptions"]["by_code"][item.code] += 1
            else:
                _add_sex(row["recognitions"], item.student)
        rows.append(row)
    totals = {
        "demerits": {
            "female": 0,
            "male": 0,
            "total": 0,
            "by_code": {key: 0 for key in CODES["demerit"]},
        },
        "redemptions": {
            "female": 0,
            "male": 0,
            "total": 0,
            "by_code": {key: 0 for key in CODES["redemption"]},
        },
        "recognitions": {"female": 0, "male": 0, "total": 0},
    }
    for row in rows:
        for key in ("demerits", "redemptions", "recognitions"):
            for sex in ("female", "male", "total"):
                totals[key][sex] += row[key][sex]
            if "by_code" in totals[key]:
                for code in totals[key]["by_code"]:
                    totals[key]["by_code"][code] += row[key]["by_code"][code]
    return {
        "section": {
            "id": section.pk,
            "name": str(section),
            "grade": section.grade,
            "section": section.name,
            "shift": section.get_shift_display(),
            "academic_year_name": section.academic_year.name,
            "lead_teacher_name": (
                section.lead_teacher.get_full_name() or section.lead_teacher.get_username()
                if section.lead_teacher
                else ""
            ),
        },
        "academic_year": year.pk,
        "months": rows,
        "totals": totals,
        "warning": (
            "La sección no tiene orientador asignado; no se puede imprimir el 002."
            if not section.lead_teacher
            else ""
        ),
    }


class ConductCardView(APIView):
    permission_classes = [ConductPermission]
    export = False

    def get(self, request, student_id):
        student = get_object_or_404(Student, pk=student_id)
        section_id = request.query_params.get("section")
        year_id = request.query_params.get("academic_year")
        if not section_id or not year_id:
            raise serializers.ValidationError({"detail": "Indica sección y año lectivo."})
        section = get_object_or_404(Section, pk=section_id)
        if not can_access_section(request.user, section.pk):
            return Response({"detail": "No se encontró la sección."}, status=404)
        year = get_object_or_404(AcademicYear, pk=year_id)
        if not Enrollment.objects.filter(
            student=student, section=section, status="active"
        ).exists():
            return Response({"detail": "El estudiante no está activo en la sección."}, status=404)
        data = card_payload(section, student, year)
        if not self.export:
            return Response(data)
        from core.conduct_exports import card_pdf
        from core.reporting import get_report_settings

        return card_pdf(data, get_report_settings())


class ConductMonthlyView(APIView):
    permission_classes = [ConductPermission]
    export = False

    def get(self, request, section_id):
        section = get_object_or_404(
            Section.objects.select_related("academic_year", "lead_teacher"), pk=section_id
        )
        if not can_access_section(request.user, section.pk):
            return Response({"detail": "No se encontró la sección."}, status=404)
        year_id = request.query_params.get("academic_year")
        if not year_id:
            raise serializers.ValidationError({"detail": "Indica el año lectivo."})
        year = get_object_or_404(AcademicYear, pk=year_id)
        data = monthly_payload(section, year)
        if not self.export:
            return Response(data)
        if not section.lead_teacher:
            return Response({"detail": data["warning"]}, status=400)
        from core.conduct_exports import monthly_pdf
        from core.reporting import get_report_settings

        return monthly_pdf(data, get_report_settings())
