"""Borrado explícito sin cascadas históricas y auditoría mínima transaccional."""

from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.db.models.deletion import ProtectedError
from django.shortcuts import get_object_or_404
from rest_framework import serializers, viewsets
from rest_framework.exceptions import APIException, NotFound
from rest_framework.response import Response

from core.exceptions import PeriodClosed
from core.models import (
    ContentBoardOrder,
    ContentNode,
    DeletionAudit,
    Evaluation,
    KanbanTask,
    Period,
    Recovery,
    Rubric,
    RubricEvaluation,
)
from core.pagination import StandardPagination
from core.permissions import COORDINATION_ROLES, RolePermission, is_coordination, is_teacher


class CannotDelete(APIException):
    status_code = 409

    def __init__(self, blockers=None):
        super().__init__(
            {
                "code": "cannot_delete",
                "detail": (
                    "No se puede eliminar: el registro está en uso o conserva historial. "
                    "Retira la matrícula, desactiva la cuenta o archiva el contenido."
                ),
                "blockers": blockers or ["Registros relacionados"],
            }
        )


RELATION_LABELS = {
    "enrollment": "Matrículas",
    "assignment": "Asignaciones",
    "section": "Secciones",
    "student": "Estudiantes",
    "attendancesession": "Jornadas de asistencia",
    "attendanceentry": "Registros de asistencia",
    "attendanceaudit": "Auditoría de asistencia",
    "period": "Períodos",
    "evaluation": "Evaluaciones",
    "grade": "Notas",
    "rubric": "Rúbrica",
    "rubricevaluation": "Valoraciones de rúbrica",
    "recovery": "Recuperaciones",
    "closureaudit": "Historial de cierres",
    "contentplan": "Programas de contenidos",
    "contentnode": "Contenidos hijos",
    "contentprogress": "Seguimiento curricular",
    "contentfollowup": "Historial de contenidos",
    "deletionaudit": "Auditoría de eliminaciones",
    "kanbanboard": "Tablero personal",
}


def deletion_blockers(obj):
    blockers = []
    for relation in obj._meta.related_objects:
        model = relation.related_model
        # Solo metadatos internos de un registro vacío; no historia académica.
        if isinstance(obj, Rubric) and model._meta.model_name == "rubriccriterion":
            continue
        if isinstance(obj, ContentNode) and model is ContentBoardOrder:
            continue
        if isinstance(obj, Evaluation) and model is Rubric:
            # Se puede eliminar la definición no valorada junto a evaluación vacía.
            continue
        if model._default_manager.filter(**{relation.field.name: obj}).exists():
            blockers.append(RELATION_LABELS.get(model._meta.model_name, "Registros relacionados"))
    # Una valoración referencia Evaluation (no Rubric); no se debe perder su definición.
    if (
        isinstance(obj, Rubric)
        and RubricEvaluation.objects.filter(evaluation=obj.evaluation).exists()
    ):
        blockers.append("Valoraciones de rúbrica")
    if isinstance(obj, get_user_model()) and (obj.is_staff or obj.is_superuser):
        blockers.append("Cuenta técnica protegida; usa desactivación")
    return sorted(set(blockers))


def safe_delete(obj, actor):
    """El llamador ya valida ámbito y toma bloqueos de padre antes del objeto."""
    blockers = deletion_blockers(obj)
    if blockers:
        raise CannotDelete(blockers)
    try:
        with transaction.atomic():
            # Notas/credenciales/descripciones privadas no se copian al log genérico.
            if not isinstance(obj, (KanbanTask, ContentNode)):
                fields = [
                    "academic_year_id",
                    "section_id",
                    "subject_id",
                    "teacher_id",
                    "student_id",
                    "assignment_id",
                    "period_id",
                    "evaluation_id",
                    "enrollment_id",
                    "status",
                    "name",
                    "weight",
                    "value",
                ]
                snapshot = {
                    field: str(getattr(obj, field)) for field in fields if hasattr(obj, field)
                }
                label = getattr(obj, "name", None) or f"{obj._meta.model_name} #{obj.pk}"
                DeletionAudit.objects.create(
                    entity=obj._meta.model_name,
                    object_id=obj.pk,
                    label=str(label)[:160],
                    actor=actor,
                    snapshot=snapshot,
                )
            if isinstance(obj, ContentNode):
                ContentBoardOrder.objects.filter(node=obj).delete()
            obj.delete()
    except (ProtectedError, IntegrityError) as error:
        # También captura referencias creadas mientras se validaba el borrado.
        raise CannotDelete() from error


class SafeDeleteMixin:
    @transaction.atomic
    def destroy(self, request, *args, **kwargs):
        visible = self.get_object()
        period_id = None
        if isinstance(visible, Period):
            period_id = visible.pk
        elif isinstance(visible, (Evaluation, Recovery)):
            period_id = visible.period_id
        elif isinstance(visible, Rubric):
            period_id = visible.evaluation.period_id
        period = None
        if period_id:
            period = get_object_or_404(Period.objects.select_for_update(), pk=period_id)
            if not (
                is_coordination(request.user)
                or (is_teacher(request.user) and period.assignment.teacher_id == request.user.pk)
            ):
                raise NotFound()
            if period.closed:
                raise PeriodClosed()
        obj = get_object_or_404(type(visible).objects.select_for_update(), pk=visible.pk)
        safe_delete(obj, request.user)
        # La versión protege la cuadrícula de notas: solo cambia al quitar una columna.
        # Recuperación y rúbrica sin valorar no alteran las notas originales.
        if period and isinstance(visible, Evaluation):
            period.version += 1
            period.save(update_fields=["version", "updated_at"])
        return Response(status=204)


class AuditPermission(RolePermission):
    read_roles = COORDINATION_ROLES
    write_roles = ()


class DeletionAuditSerializer(serializers.ModelSerializer):
    actor_name = serializers.SerializerMethodField()

    class Meta:
        model = DeletionAudit
        fields = ["id", "entity", "object_id", "label", "actor_name", "created_at", "snapshot"]

    def get_actor_name(self, obj):
        return obj.actor.get_full_name() or obj.actor.get_username()


class DeletionAuditViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AuditPermission]
    serializer_class = DeletionAuditSerializer
    pagination_class = StandardPagination
    http_method_names = ["get", "head", "options"]

    def get_queryset(self):
        return DeletionAudit.objects.select_related("actor").all()
