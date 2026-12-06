"""Author-only journal. No administrative permission or deletion inheritance."""

from django.db import transaction
from django.http import Http404
from django.shortcuts import get_object_or_404
from django.utils.cache import patch_vary_headers
from rest_framework import mixins, serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import APIException
from rest_framework.permissions import BasePermission
from rest_framework.response import Response

from core.models import Assignment, ContentNode, Enrollment, JournalEntry, JournalEntryRevision
from core.pagination import StandardPagination
from core.permissions import ROLE_TEACHER, user_roles

PRIVACY_NOTICE = (
    "La versión con identidad oculta no anonimiza el texto libre. Revise nombres, detalles "
    "y contexto antes de compartir. Acceso exclusivo del autor."
)
EDITABLE = ("entry_date", "content", "measure", "follow_up")


class JournalPermission(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user.is_authenticated
            and request.user.is_active
            and ROLE_TEACHER in user_roles(request.user)
        )


class StrictSerializer(serializers.Serializer):
    def to_internal_value(self, data):
        if not isinstance(data, dict):
            raise serializers.ValidationError("Se esperaba un objeto.")
        unknown = set(data) - set(self.fields)
        if unknown:
            raise serializers.ValidationError({key: "Campo no permitido." for key in unknown})
        return super().to_internal_value(data)


class JournalWrite(StrictSerializer):
    entry_date = serializers.DateField()
    content = serializers.CharField(max_length=10000)
    measure = serializers.CharField(max_length=10000, allow_blank=True, required=False)
    follow_up = serializers.CharField(max_length=10000, allow_blank=True, required=False)


class JournalCreate(JournalWrite):
    entry_type = serializers.ChoiceField(choices=["diary", "anecdotal"])
    assignment = serializers.IntegerField(min_value=1)
    student = serializers.IntegerField(min_value=1, allow_null=True, required=False)
    content_node = serializers.IntegerField(min_value=1, allow_null=True, required=False)


class JournalPatch(JournalWrite):
    version = serializers.IntegerField(min_value=1)
    entry_date = serializers.DateField(required=False)
    content = serializers.CharField(max_length=10000, required=False)


class JournalVersion(StrictSerializer):
    version = serializers.IntegerField(min_value=1)


class JournalFilters(StrictSerializer):
    entry_type = serializers.ChoiceField(choices=["diary", "anecdotal"], required=False)
    assignment = serializers.IntegerField(min_value=1, required=False)
    student = serializers.IntegerField(min_value=1, required=False)
    academic_year = serializers.IntegerField(min_value=1, required=False)
    archived = serializers.ChoiceField(choices=["true", "false"], required=False)
    date_from = serializers.DateField(required=False)
    date_to = serializers.DateField(required=False)
    page = serializers.IntegerField(min_value=1, required=False)
    page_size = serializers.IntegerField(min_value=1, max_value=100, required=False)

    def validate(self, attrs):
        if (
            attrs.get("date_from")
            and attrs.get("date_to")
            and attrs["date_from"] > attrs["date_to"]
        ):
            raise serializers.ValidationError({"date_to": "El rango de fechas es inválido."})
        return attrs


class IdentityFilter(StrictSerializer):
    identity = serializers.ChoiceField(
        choices=["identified", "pseudonymized"], default="pseudonymized"
    )


class EntryExportFilter(IdentityFilter):
    version = serializers.IntegerField(min_value=1)


def validated(serializer, data):
    instance = serializer(data=data)
    instance.is_valid(raise_exception=True)
    return instance.validated_data


def query_data(request):
    if any(len(request.query_params.getlist(key)) != 1 for key in request.query_params):
        raise serializers.ValidationError("No se permiten filtros repetidos.")
    return request.query_params.dict()


class JournalSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source="assignment.subject.name", read_only=True)
    section_name = serializers.CharField(source="assignment.section.name", read_only=True)
    academic_year_name = serializers.CharField(source="academic_year.name", read_only=True)
    student_name = serializers.SerializerMethodField()
    student_nie = serializers.SerializerMethodField()
    content_node_title = serializers.SerializerMethodField()
    visibility = serializers.SerializerMethodField()

    class Meta:
        model = JournalEntry
        fields = (
            "id",
            "entry_type",
            "assignment",
            "academic_year",
            "student",
            "content_node",
            *EDITABLE,
            "archived",
            "version",
            "created_at",
            "updated_at",
            "subject_name",
            "section_name",
            "academic_year_name",
            "student_name",
            "student_nie",
            "content_node_title",
            "visibility",
        )

    def get_student_name(self, obj):
        return obj.student.full_name if obj.student else ""

    def get_student_nie(self, obj):
        return obj.student.nie if obj.student else ""

    def get_content_node_title(self, obj):
        return obj.content_node.title if obj.content_node else ""

    def get_visibility(self, obj):
        return "author_only"


class JournalRevisionSerializer(serializers.ModelSerializer):
    actor_name = serializers.SerializerMethodField()

    class Meta:
        model = JournalEntryRevision
        fields = ("id", "version", "action", "actor_name", "created_at", *EDITABLE, "archived")

    def get_actor_name(self, obj):
        return obj.actor.get_full_name() or obj.actor.get_username()


def snapshot(entry, actor, action_name):
    JournalEntryRevision.objects.create(
        entry=entry,
        actor=actor,
        action=action_name,
        version=entry.version,
        archived=entry.archived,
        **{key: getattr(entry, key) for key in EDITABLE},
    )


class JournalConflict(APIException):
    status_code = 409

    def __init__(self, version, detail=None):
        super().__init__(detail or "La entrada cambió. Recargue antes de guardar.")
        self.detail = {
            "code": "journal_conflict",
            "detail": self.detail,
            "current_version": version,
        }


def conceal(entries):
    labels = {}
    for entry in entries:
        student = entry["student"]
        if student is not None:
            labels.setdefault(student, f"Estudiante {len(labels) + 1}")
        entry.update(
            id=None,
            assignment=None,
            content_node=None,
            student=None,
            student_nie="",
            student_name=labels.get(student, ""),
        )
    return entries


class JournalEntryViewSet(
    mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet
):
    permission_classes = [JournalPermission]
    serializer_class = JournalSerializer
    pagination_class = StandardPagination
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        response["Cache-Control"] = "private, no-store"
        patch_vary_headers(response, ["Cookie"])
        return response

    def get_queryset(self):
        return JournalEntry.objects.filter(owner=self.request.user).select_related(
            "assignment__subject", "assignment__section", "academic_year", "student", "content_node"
        )

    def list(self, request, *args, **kwargs):
        filters = validated(JournalFilters, query_data(request))
        queryset = self.get_queryset()
        for key in ("entry_type", "assignment", "student", "academic_year"):
            if key in filters:
                queryset = queryset.filter(**{key: filters[key]})
        if "archived" in filters:
            queryset = queryset.filter(archived=filters["archived"] == "true")
        for key, lookup in (("date_from", "gte"), ("date_to", "lte")):
            if key in filters:
                queryset = queryset.filter(**{f"entry_date__{lookup}": filters[key]})
        page = self.paginate_queryset(queryset)
        return self.get_paginated_response(self.get_serializer(page, many=True).data)

    @transaction.atomic
    def create(self, request):
        data = validated(JournalCreate, request.data)
        assignment = get_object_or_404(
            Assignment.objects.select_for_update().select_related("section"),
            pk=data.pop("assignment"),
            teacher=request.user,
        )
        student = data.pop("student", None)
        if data["entry_type"] == "diary" and student is not None:
            raise serializers.ValidationError({"student": "El diario no lleva estudiante."})
        if data["entry_type"] == "anecdotal":
            if student is None:
                raise serializers.ValidationError(
                    {"student": "El registro anecdótico exige estudiante."}
                )
            enrollment = (
                Enrollment.objects.select_for_update()
                .filter(student_id=student, section=assignment.section, status="active")
                .first()
            )
            if enrollment is None:
                raise serializers.ValidationError(
                    {"student": "Se requiere matrícula activa en la sección."}
                )
        node_id = data.pop("content_node", None)
        if node_id is not None:
            node = ContentNode.objects.filter(
                pk=node_id,
                plan__owner=request.user,
                plan__subject=assignment.subject,
                plan__academic_year=assignment.academic_year,
                plan__grade=assignment.section.grade,
            ).first()
            if node is None:
                raise serializers.ValidationError(
                    {"content_node": "El contenido no pertenece al contexto propio."}
                )
        entry = JournalEntry.objects.create(
            owner=request.user,
            assignment=assignment,
            academic_year=assignment.academic_year,
            student_id=student,
            content_node_id=node_id,
            **data,
        )
        snapshot(entry, request.user, "created")
        return Response(self.get_serializer(entry).data, status=201)

    def locked_entry(self):
        pk = self.kwargs.get("pk")
        if not isinstance(pk, str) or not pk.isdigit():
            raise Http404
        return get_object_or_404(self.get_queryset().select_for_update(of=("self",)), pk=int(pk))

    @transaction.atomic
    def mutate(self, request, archived=None):
        entry = self.locked_entry()
        data = validated(JournalPatch if archived is None else JournalVersion, request.data)
        if data.pop("version") != entry.version:
            raise JournalConflict(entry.version)
        if archived is not None:
            data = {"archived": archived}
        changed = any(getattr(entry, key) != value for key, value in data.items())
        if changed:
            for key, value in data.items():
                setattr(entry, key, value)
            entry.version += 1
            entry.save(update_fields=[*data, "version", "updated_at"])
            action_name = (
                "updated" if archived is None else ("archived" if archived else "restored")
            )
            snapshot(entry, request.user, action_name)
        return Response(self.get_serializer(entry).data)

    def partial_update(self, request, pk=None):
        return self.mutate(request)

    @transaction.atomic
    def destroy(self, request, pk=None):
        """Borra la entrada y todo su historial; solo su autor puede hacerlo (ADR 0007)."""
        entry = self.locked_entry()
        entry.revisions.purge()
        entry.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"])
    def archive(self, request, pk=None):
        return self.mutate(request, archived=True)

    @action(detail=True, methods=["post"])
    def restore(self, request, pk=None):
        return self.mutate(request, archived=False)

    @action(detail=True, methods=["get"])
    def history(self, request, pk=None):
        entry = self.get_object()
        return Response(
            JournalRevisionSerializer(entry.revisions.select_related("actor"), many=True).data
        )

    @action(detail=True, methods=["get"])
    def export(self, request, pk=None):
        from core.journal_exports import journal_pdf

        entry = self.get_object()
        filters = validated(EntryExportFilter, query_data(request))
        if filters["version"] != entry.version:
            raise JournalConflict(
                entry.version,
                "La entrada cambió. Vuelva a previsualizarla y confirme la revisión "
                "del contenido y la identidad antes de descargar.",
            )
        identity = filters["identity"]
        rows = [dict(self.get_serializer(entry).data)]
        if identity == "pseudonymized":
            conceal(rows)
        return journal_pdf(rows, identity, PRIVACY_NOTICE, "journal.pdf")
