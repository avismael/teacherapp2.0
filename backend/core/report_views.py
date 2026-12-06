"""API de reportes, justificantes y plantillas."""

from __future__ import annotations

import mimetypes
import re
from datetime import date

from django.contrib.auth import get_user_model
from django.db.models import Q
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework import serializers, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from core.models import (
    Assignment,
    AttendanceEntry,
    AttendanceJustification,
    Enrollment,
    ReportSettings,
    ReportTemplate,
    Section,
)
from core.permissions import (
    ROLE_DIRECTOR,
    can_read_coordination_data,
    is_teacher,
    user_roles,
)
from core.reporting import (
    BLOCK_LABELS,
    attendance_report,
    get_report_settings,
    normalize_template_config,
    notes_report,
    report_download,
)

User = get_user_model()
REPORT_KINDS = {choice[0] for choice in ReportTemplate.KIND_CHOICES}
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")
COLOR_PATTERN = re.compile(r"^#[0-9a-fA-F]{6}$")


def truthy(value):
    return str(value or "").lower() in {"1", "true", "yes", "si", "sí"}


def parse_date(value, label):
    if not value:
        return None
    if not DATE_PATTERN.match(value):
        raise serializers.ValidationError({label: "Usa el formato AAAA-MM-DD."})
    try:
        return date.fromisoformat(value)
    except ValueError as error:
        raise serializers.ValidationError({label: "Fecha inválida."}) from error


def attendance_scope(request, section):
    if can_read_coordination_data(request.user):
        return True
    return is_teacher(request.user) and section.assignments.filter(teacher=request.user).exists()


def assignment_scope(request, assignment):
    if can_read_coordination_data(request.user):
        return True
    return is_teacher(request.user) and assignment.teacher_id == request.user.pk


def selected_template(request, kind):
    settings = get_report_settings()
    template_id = request.query_params.get("template")
    if template_id:
        template = get_object_or_404(
            accessible_templates(request.user).filter(kind=kind), pk=template_id
        )
        if "document" in template.config:
            from core.report_documents import validate_document

            try:
                validate_document(
                    template.config["document"],
                    kind,
                    settings["allowed_blocks"],
                    settings["required_blocks"],
                )
            except ValueError as error:
                raise serializers.ValidationError(
                    {"template": "Ajusta la plantilla a la configuración institucional vigente."}
                ) from error
        return template, normalize_template_config(template.config, settings)
    return None, normalize_template_config({}, settings)


def accessible_templates(user):
    if ROLE_DIRECTOR in user_roles(user) or is_teacher(user):
        return ReportTemplate.objects.filter(Q(is_institutional=True) | Q(owner=user)).distinct()
    if can_read_coordination_data(user):
        return ReportTemplate.objects.filter(is_institutional=True)
    return ReportTemplate.objects.none()


class IsDirector(BasePermission):
    def has_permission(self, request, view):
        return ROLE_DIRECTOR in user_roles(request.user)


class AttendanceJustificationSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="enrollment.student.full_name", read_only=True)
    student_nie = serializers.CharField(source="enrollment.student.nie", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    uploaded_by_name = serializers.SerializerMethodField()
    validated_by_name = serializers.SerializerMethodField()
    file_name = serializers.SerializerMethodField()

    class Meta:
        model = AttendanceJustification
        fields = [
            "id",
            "session",
            "enrollment",
            "student_name",
            "student_nie",
            "status",
            "status_label",
            "note",
            "file",
            "file_name",
            "uploaded_by_name",
            "validated_by_name",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "status",
            "uploaded_by_name",
            "validated_by_name",
            "created_at",
            "updated_at",
        ]
        extra_kwargs = {"file": {"write_only": True, "required": True}}

    def get_uploaded_by_name(self, obj):
        return obj.uploaded_by.get_full_name() if obj.uploaded_by else None

    def get_validated_by_name(self, obj):
        return obj.validated_by.get_full_name() if obj.validated_by else None

    def get_file_name(self, obj):
        return obj.file.name.rsplit("/", 1)[-1] if obj.file else None

    def validate_file(self, value):
        content_type = getattr(value, "content_type", "")
        if value and not content_type.startswith("image/"):
            raise serializers.ValidationError("Adjunta una imagen del justificante.")
        return value

    def validate(self, attrs):
        session = attrs.get("session", self.instance.session if self.instance else None)
        enrollment = attrs.get("enrollment", self.instance.enrollment if self.instance else None)
        if session and enrollment and enrollment.section_id != session.section_id:
            raise serializers.ValidationError(
                {"enrollment": "La matrícula no pertenece a la sección de la jornada."}
            )
        if self.instance is None and not attrs.get("file"):
            raise serializers.ValidationError({"file": "Adjunta la imagen del justificante."})
        return attrs


class JustificationUpdateSerializer(serializers.Serializer):
    note = serializers.CharField(required=False, allow_blank=True)
    status = serializers.ChoiceField(
        choices=[AttendanceJustification.STATUS_UPLOADED, AttendanceJustification.STATUS_VALIDATED],
        required=False,
    )


class AttendanceJustificationViewSet(viewsets.GenericViewSet):
    serializer_class = AttendanceJustificationSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        queryset = AttendanceJustification.objects.select_related(
            "enrollment__student", "session__section", "uploaded_by", "validated_by"
        )
        user = self.request.user
        if can_read_coordination_data(user):
            pass
        elif is_teacher(user):
            queryset = queryset.filter(session__section__assignments__teacher=user).distinct()
        else:
            return queryset.none()
        session_id = self.request.query_params.get("session")
        if session_id:
            queryset = queryset.filter(session_id=session_id)
        return queryset

    def list(self, request):
        return Response(self.get_serializer(self.get_queryset(), many=True).data)

    def retrieve(self, request, pk=None):
        return Response(self.get_serializer(self.get_object()).data)

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        session = data["session"]
        enrollment = data["enrollment"]
        if not attendance_scope(request, session.section):
            return Response({"detail": "No se encontró la jornada."}, status=404)
        entry = AttendanceEntry.objects.filter(
            session=session, enrollment=enrollment, status=AttendanceEntry.STATUS_PERMISSION
        ).first()
        if entry is None:
            return Response(
                {"detail": "Solo se justifican permisos registrados en la jornada."},
                status=400,
            )
        if AttendanceJustification.objects.filter(session=session, enrollment=enrollment).exists():
            return Response(
                {"detail": "Esta jornada ya tiene un justificante. Edita el existente."},
                status=400,
            )
        justification = AttendanceJustification.objects.create(
            session=session,
            enrollment=enrollment,
            file=data["file"],
            note=data.get("note", ""),
            status=AttendanceJustification.STATUS_UPLOADED,
            uploaded_by=request.user,
        )
        return Response(self.get_serializer(justification).data, status=201)

    def partial_update(self, request, pk=None):
        justification = self.get_object()
        if not attendance_scope(request, justification.session.section):
            return Response({"detail": "No se encontró el justificante."}, status=404)
        serializer = JustificationUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if "note" in data:
            justification.note = data["note"]
        if "status" in data:
            justification.status = data["status"]
            if data["status"] == AttendanceJustification.STATUS_VALIDATED:
                justification.validated_by = request.user
            else:
                justification.validated_by = None
        justification.save()
        return Response(self.get_serializer(justification).data)

    @action(detail=True, methods=["get"])
    def file(self, request, pk=None):
        justification = self.get_object()
        if not attendance_scope(request, justification.session.section) or not justification.file:
            return Response({"detail": "No se encontró el archivo."}, status=404)
        return FileResponse(
            justification.file.open("rb"),
            as_attachment=True,
            filename=justification.file.name.rsplit("/", 1)[-1],
        )


class ReportSettingsSerializer(serializers.ModelSerializer):
    logo = serializers.ImageField(required=False, allow_null=True, write_only=True)
    remove_logo = serializers.BooleanField(required=False, write_only=True, default=False)
    logo_url = serializers.SerializerMethodField()

    class Meta:
        model = ReportSettings
        fields = [
            "institution_name",
            "center_code",
            "department",
            "municipality",
            "district",
            "allowed_blocks",
            "required_blocks",
            "allowed_orientations",
            "accent_color",
            "logo",
            "remove_logo",
            "logo_url",
            "updated_at",
        ]
        read_only_fields = ["updated_at", "logo_url"]

    def get_logo_url(self, obj):
        return "/api/report-settings/logo/" if obj.logo else None

    def update(self, instance, validated_data):
        remove_logo = validated_data.pop("remove_logo", False)
        if remove_logo:
            instance.logo.delete(save=False)
            instance.logo = ""
        return super().update(instance, validated_data)

    def validate_allowed_blocks(self, value):
        if not isinstance(value, list) or any(block not in BLOCK_LABELS for block in value):
            raise serializers.ValidationError("Incluye bloques de reporte válidos.")
        return value

    def validate_required_blocks(self, value):
        allowed = self.initial_data.get("allowed_blocks", get_report_settings()["allowed_blocks"])
        if not isinstance(value, list) or any(block not in allowed for block in value):
            raise serializers.ValidationError("Los bloques obligatorios deben estar permitidos.")
        return value

    def validate_allowed_orientations(self, value):
        if (
            not isinstance(value, list)
            or not value
            or any(item not in {"portrait", "landscape"} for item in value)
        ):
            raise serializers.ValidationError("Incluye orientaciones válidas.")
        return value

    def validate_accent_color(self, value):
        if not COLOR_PATTERN.match(value or ""):
            raise serializers.ValidationError("Usa un color hexadecimal de seis dígitos.")
        return value


def settings_payload():
    instance = ReportSettings.objects.filter(pk=1).first()
    logo_url = None
    if instance and instance.logo:
        logo_url = f"/api/report-settings/logo/?v={int(instance.updated_at.timestamp())}"
    return {
        "settings": get_report_settings(),
        "blocks": BLOCK_LABELS,
        "logo_url": logo_url,
    }


class ReportSettingsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(settings_payload())

    def patch(self, request):
        if ROLE_DIRECTOR not in user_roles(request.user):
            return Response(
                {"detail": "Solo Dirección configura las opciones institucionales."}, status=403
            )
        instance, _ = ReportSettings.objects.get_or_create(pk=1)
        serializer = ReportSettingsSerializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save(updated_by=request.user)
        return Response(settings_payload())


class ReportSettingsLogoView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        instance = ReportSettings.objects.filter(pk=1).first()
        if not instance or not instance.logo:
            return Response({"detail": "No hay logotipo institucional."}, status=404)
        content_type = mimetypes.guess_type(instance.logo.name)[0] or "application/octet-stream"
        return FileResponse(
            instance.logo.open("rb"),
            content_type=content_type,
            filename=instance.logo.name.rsplit("/", 1)[-1],
            as_attachment=False,
        )


class ReportTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReportTemplate
        fields = [
            "id",
            "name",
            "kind",
            "is_institutional",
            "config",
            "version",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["version", "created_at", "updated_at"]

    def validate_kind(self, value):
        if value not in REPORT_KINDS:
            raise serializers.ValidationError("Tipo de reporte inválido.")
        return value

    def validate(self, attrs):
        request = self.context["request"]
        settings = get_report_settings()
        institutional = attrs.get(
            "is_institutional", self.instance.is_institutional if self.instance else False
        )
        if institutional and ROLE_DIRECTOR not in user_roles(request.user):
            raise serializers.ValidationError(
                {"is_institutional": "Solo Dirección publica plantillas institucionales."}
            )
        config = attrs.get("config", self.instance.config if self.instance else {})
        if isinstance(config, dict) and "document" in config:
            from core.report_documents import validate_document

            kind = attrs.get("kind", self.instance.kind if self.instance else "")
            try:
                validate_document(
                    config["document"],
                    kind,
                    settings["allowed_blocks"],
                    settings["required_blocks"],
                )
            except ValueError as error:
                raise serializers.ValidationError({"config": str(error)}) from error
        attrs["config"] = normalize_template_config(config, settings)
        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["config"] = normalize_template_config(instance.config)
        return data


class ReportTemplateViewSet(viewsets.ModelViewSet):
    serializer_class = ReportTemplateSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        queryset = accessible_templates(self.request.user)
        kind = self.request.query_params.get("kind")
        if kind:
            queryset = queryset.filter(kind=kind)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        if not (is_teacher(user) or ROLE_DIRECTOR in user_roles(user)):
            raise PermissionDenied("Solo docentes y Dirección crean plantillas personales.")
        serializer.save(owner=user)

    def _can_edit(self, instance):
        user = self.request.user
        if instance.is_institutional:
            return ROLE_DIRECTOR in user_roles(user)
        return instance.owner_id == user.pk

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        if not self._can_edit(instance):
            return Response({"detail": "No puedes editar esta plantilla."}, status=403)
        return super().partial_update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if not self._can_edit(instance):
            return Response({"detail": "No puedes eliminar esta plantilla."}, status=403)
        return super().destroy(request, *args, **kwargs)


def report_kind(request):
    kind = request.query_params.get("kind")
    if kind not in REPORT_KINDS:
        raise serializers.ValidationError({"kind": "Tipo de reporte inválido."})
    return kind


def report_payload(request):
    kind = report_kind(request)
    include_withdrawn = truthy(request.query_params.get("include_withdrawn"))
    assignment = None
    section = None
    enrollment = None
    if kind.startswith("notes"):
        assignment_id = request.query_params.get("assignment")
        section_id = request.query_params.get("section")
        enrollment_id = request.query_params.get("student")
        if kind in {"notes_section", "notes_individual"} and assignment_id:
            assignment = get_object_or_404(
                Assignment.objects.select_related("section__academic_year", "subject", "teacher"),
                pk=assignment_id,
            )
            if not assignment_scope(request, assignment):
                return None, Response({"detail": "No se encontró la asignación."}, status=404)
            section = assignment.section
        elif section_id:
            section = get_object_or_404(
                Section.objects.select_related("academic_year"), pk=section_id
            )
            if is_teacher(request.user) and not can_read_coordination_data(request.user):
                return None, Response(
                    {"detail": "El consolidado de sección no está disponible para docentes."},
                    status=403,
                )
            if not attendance_scope(request, section):
                return None, Response({"detail": "No se encontró la sección."}, status=404)
        else:
            return None, Response({"detail": "Indica una asignación o sección."}, status=400)
        if enrollment_id:
            enrollment = get_object_or_404(
                Enrollment.objects.select_related("student"), pk=enrollment_id, section=section
            )
        elif kind == "notes_individual":
            return None, Response({"detail": "Selecciona un estudiante."}, status=400)
        if kind == "notes_section":
            if assignment:
                return (
                    notes_report(assignment=assignment),
                    None,
                )
            return notes_report(section=section), None
        if assignment:
            return notes_report(assignment=assignment, enrollment_id=enrollment.pk), None
        return notes_report(section=section, enrollment_id=enrollment.pk), None

    section_id = request.query_params.get("section")
    if not section_id:
        return None, Response({"detail": "Indica la sección."}, status=400)
    section = get_object_or_404(Section.objects.select_related("academic_year"), pk=section_id)
    if not attendance_scope(request, section):
        return None, Response({"detail": "No se encontró la sección."}, status=404)
    enrollment_id = request.query_params.get("student")
    if kind == "attendance_individual" and not enrollment_id:
        return None, Response({"detail": "Selecciona un estudiante."}, status=400)
    enrollment = None
    if enrollment_id:
        enrollment = get_object_or_404(
            Enrollment.objects.select_related("student"), pk=enrollment_id, section=section
        )
    date_from = parse_date(request.query_params.get("date_from"), "date_from")
    date_to = parse_date(request.query_params.get("date_to"), "date_to")
    if date_from and date_to and date_from > date_to:
        return None, Response({"detail": "El rango de fechas está invertido."}, status=400)
    shift = request.query_params.get("shift") or None
    if shift not in {None, "morning", "afternoon"}:
        return None, Response({"detail": "Turno inválido."}, status=400)
    return (
        attendance_report(
            section,
            date_from=date_from,
            date_to=date_to,
            shift=shift,
            enrollment_id=enrollment.pk if enrollment else None,
            include_withdrawn=include_withdrawn,
        ),
        None,
    )


class ReportDataView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        kind = report_kind(request)
        report, error = report_payload(request)
        if error:
            return error
        template, config = selected_template(request, kind)
        payload = {
            "report": report,
            "config": config,
            "template": ReportTemplateSerializer(template).data if template else None,
            "templates": ReportTemplateSerializer(
                accessible_templates(request.user).filter(kind=kind), many=True
            ).data,
        }
        if config.get("document"):
            from core.report_documents import resolve_document

            payload["document"] = resolve_document(config["document"], report, config)
            if any(node["type"] == "logo" for node in payload["document"]):
                payload["document_logo_url"] = settings_payload()["logo_url"]
        return Response(payload)


class ReportExportView(APIView):
    permission_classes = [IsAuthenticated]
    FORMATS = {"pdf", "xlsx", "md", "csv"}

    def get(self, request):
        export_format = request.query_params.get("export_format", "pdf")
        if export_format not in self.FORMATS:
            return Response({"detail": "Formato no soportado."}, status=400)
        kind = report_kind(request)
        report, error = report_payload(request)
        if error:
            return error
        _, config = selected_template(request, kind)
        base_name = f"{kind}-{report.get('section', {}).get('id', 'reporte')}"
        return report_download(report, config, export_format, base_name)
