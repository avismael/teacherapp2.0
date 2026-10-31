"""Planificación compartida y seguimiento privado por asignación/sección."""

from django.contrib.auth import get_user_model
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import serializers, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import APIException
from rest_framework.response import Response

from core.kanban import KanbanPermission
from core.models import (
    Assignment,
    ContentBoardOrder,
    ContentFollowUp,
    ContentNode,
    ContentPlan,
    ContentProgress,
)


class ContentConflict(APIException):
    status_code = 409
    default_code = "content_conflict"
    default_detail = "La planificación cambió en otra sesión. Recarga y revisa antes de guardar."


class PlanInput(serializers.Serializer):
    title = serializers.CharField(max_length=160)
    assignments = serializers.ListField(
        child=serializers.IntegerField(min_value=1), allow_empty=False
    )


class PlanChange(serializers.Serializer):
    version = serializers.IntegerField(min_value=1)
    title = serializers.CharField(max_length=160, required=False)
    assignments = serializers.ListField(
        child=serializers.IntegerField(min_value=1), allow_empty=False, required=False
    )


class NodeInput(serializers.Serializer):
    version = serializers.IntegerField(min_value=1)
    parent = serializers.IntegerField(min_value=1, allow_null=True, required=False)
    kind = serializers.ChoiceField(choices=ContentNode.KIND_CHOICES)
    title = serializers.CharField(max_length=160)
    description = serializers.CharField(max_length=10000, allow_blank=True, required=False)


class NodeChange(serializers.Serializer):
    version = serializers.IntegerField(min_value=1)
    title = serializers.CharField(max_length=160, required=False)
    description = serializers.CharField(max_length=10000, allow_blank=True, required=False)
    archived = serializers.BooleanField(required=False)
    direction = serializers.ChoiceField(choices=["up", "down"], required=False)

    def validate(self, data):
        if "direction" in data and len(data) != 2:
            raise serializers.ValidationError(
                "Ordena o edita el contenido en operaciones separadas."
            )
        return data


class FollowUpInput(serializers.Serializer):
    version = serializers.IntegerField(min_value=1)
    node = serializers.IntegerField(min_value=1)
    assignment = serializers.IntegerField(min_value=1)
    status = serializers.ChoiceField(choices=ContentProgress.STATUS_CHOICES, required=False)
    note = serializers.CharField(max_length=10000, allow_blank=True, required=False)
    next_step = serializers.CharField(max_length=10000, allow_blank=True, required=False)


class MoveInput(serializers.Serializer):
    version = serializers.IntegerField(min_value=1)
    node = serializers.IntegerField(min_value=1)
    assignment = serializers.IntegerField(min_value=1)
    status = serializers.ChoiceField(choices=ContentProgress.STATUS_CHOICES)
    position = serializers.IntegerField(min_value=0, required=False)


def owned_assignments(user):
    # Compartir significa entre las secciones del mismo docente, no entre propietarios.
    return Assignment.objects.filter(teacher=user).select_related(
        "subject", "section__academic_year", "academic_year"
    )


def linked_assignments(plan):
    # Si una asignación cambia de titular/contexto, deja de conceder acceso al avance.
    return owned_assignments(plan.owner).filter(
        content_plans=plan,
        subject=plan.subject,
        academic_year=plan.academic_year,
        section__grade=plan.grade,
        section__academic_year=plan.academic_year,
    )


def validate_assignments(user, ids, plan=None):
    if len(ids) != len(set(ids)):
        raise serializers.ValidationError({"assignments": "No repitas secciones."})
    rows = list(owned_assignments(user).filter(pk__in=ids))
    if len(rows) != len(ids):
        raise serializers.ValidationError({"assignments": "Selecciona solo asignaciones propias."})
    first = rows[0]
    context = (first.subject_id, first.academic_year_id, first.section.grade)
    if any((r.subject_id, r.academic_year_id, r.section.grade) != context for r in rows):
        raise serializers.ValidationError(
            {"assignments": "Todas las secciones deben compartir materia, grado y año."}
        )
    if plan and context != (plan.subject_id, plan.academic_year_id, plan.grade):
        raise serializers.ValidationError(
            {"assignments": "La sección no coincide con esta planificación."}
        )
    return rows


def node_structure(plan):
    nodes = list(plan.nodes.all())
    children = {}
    for node in nodes:
        children.setdefault(node.parent_id, []).append(node)
    visible = set()

    def visit(parent):
        for node in children.get(parent, []):
            if not node.archived:
                visible.add(node.pk)
                visit(node.pk)

    visit(None)
    trackable = {n.pk for n in nodes if n.kind != "unit" and not children.get(n.pk)}
    return nodes, children, visible, trackable


def visible_trackable_order(plan):
    """Pre-orden curricular de tarjetas seguibles (respaldo del orden de tablero)."""
    nodes, children, visible, trackable = node_structure(plan)
    ordered = []

    def visit(parent):
        for node in sorted(children.get(parent, []), key=lambda n: (n.position, n.id)):
            if node.pk in visible:
                if node.pk in trackable:
                    ordered.append(node)
                visit(node.pk)

    visit(None)
    return ordered


def board_column(plan, assignment, status, positions, exclude=None):
    """Tarjetas de una columna: orden de tablero y, si falta, orden curricular."""
    cards = visible_trackable_order(plan)
    current = {
        row.node_id: row.status
        for row in ContentProgress.objects.filter(node__plan=plan, assignment=assignment)
    }
    curriculum = {node.pk: index for index, node in enumerate(cards)}
    members = [
        node for node in cards if current.get(node.pk, "pending") == status and node.pk != exclude
    ]
    members.sort(
        key=lambda node: (
            positions.get(node.pk) is None,
            positions.get(node.pk, 0),
            curriculum[node.pk],
        )
    )
    return members


def store_column(plan, assignment, members):
    for index, node in enumerate(members):
        ContentBoardOrder.objects.update_or_create(
            node=node, assignment=assignment, defaults={"position": index}
        )


def plan_data(plan):
    assignments = list(linked_assignments(plan))
    nodes, children, visible, trackable = node_structure(plan)
    progress = list(
        ContentProgress.objects.filter(
            node__plan=plan, assignment__in=assignments
        ).prefetch_related("history__actor")
    )
    by_cell = {(p.node_id, p.assignment_id): p for p in progress}
    summaries = []

    def summarize(node, assignment):
        if node.pk in trackable:
            p = by_cell.get((node.pk, assignment.pk))
            states = [p.status if p else "pending"]
        else:
            states = []
            for child in children.get(node.pk, []):
                if child.pk in visible:
                    states.extend(summarize(child, assignment))
        status = "pending"
        if states and all(s == "completed" for s in states):
            status = "completed"
        elif any(s != "pending" for s in states):
            status = "in_progress"
        summaries.append(
            {
                "node": node.pk,
                "assignment": assignment.pk,
                "status": status,
                "completed": states.count("completed"),
                "total": len(states),
            }
        )
        return states

    for assignment in assignments:
        for root in children.get(None, []):
            if root.pk in visible:
                summarize(root, assignment)
    board_orders = [
        {"node": row.node_id, "assignment": row.assignment_id, "position": row.position}
        for row in ContentBoardOrder.objects.filter(node__plan=plan, assignment__in=assignments)
    ]
    return {
        "id": plan.pk,
        "title": plan.title,
        "version": plan.version,
        "subject": plan.subject_id,
        "subject_name": plan.subject.name,
        "academic_year": plan.academic_year_id,
        "academic_year_name": plan.academic_year.name,
        "grade": plan.grade,
        "assignments": [{"id": a.pk, "section_name": str(a.section)} for a in assignments],
        "nodes": [
            {
                "id": n.pk,
                "parent": n.parent_id,
                "kind": n.kind,
                "title": n.title,
                "description": n.description,
                "position": n.position,
                "archived": n.archived,
                "effective_archived": n.pk not in visible,
                "trackable": n.pk in trackable,
            }
            for n in nodes
        ],
        "summaries": summaries,
        "board_orders": board_orders,
        "progress": [
            {
                "node": p.node_id,
                "assignment": p.assignment_id,
                "status": p.status,
                "started_on": p.started_on,
                "finished_on": p.finished_on,
                "next_step": p.next_step,
                "history": [
                    {
                        "id": e.pk,
                        "from_status": e.from_status,
                        "to_status": e.to_status,
                        "note": e.note,
                        "next_step": e.next_step,
                        "created_at": e.created_at,
                        "actor_name": e.actor.get_full_name() or e.actor.get_username(),
                    }
                    for e in p.history.all()
                ],
            }
            for p in progress
        ],
    }


class ContentPlanViewSet(viewsets.ViewSet):
    permission_classes = [KanbanPermission]
    http_method_names = ["get", "post", "patch", "head", "options"]
    lookup_value_regex = r"\d+"

    def own_plan(self, request, pk):
        return get_object_or_404(
            ContentPlan.objects.select_related("owner", "subject", "academic_year"),
            pk=pk,
            owner=request.user,
        )

    @staticmethod
    def lock_owner(user):
        get_user_model().objects.select_for_update().get(pk=user.pk)

    def changed_plan(self, request, pk, serializer_class):
        self.lock_owner(request.user)
        plan = self.own_plan(request, pk)
        serializer = serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        if data.pop("version") != plan.version:
            raise ContentConflict()
        return plan, data

    @staticmethod
    def finish(plan):
        plan.version += 1
        plan.save(update_fields=["version"])
        return Response(plan_data(plan))

    def list(self, request):
        plans = ContentPlan.objects.filter(owner=request.user).select_related(
            "subject", "academic_year"
        )
        return Response(
            [
                {
                    "id": p.pk,
                    "title": p.title,
                    "subject_name": p.subject.name,
                    "academic_year_name": p.academic_year.name,
                    "grade": p.grade,
                }
                for p in plans
            ]
        )

    @transaction.atomic
    def retrieve(self, request, pk=None):
        self.lock_owner(request.user)
        return Response(plan_data(self.own_plan(request, pk)))

    @transaction.atomic
    def create(self, request):
        self.lock_owner(request.user)
        serializer = PlanInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        rows = validate_assignments(request.user, data["assignments"])
        first = rows[0]
        context = dict(
            owner=request.user,
            subject=first.subject,
            academic_year=first.academic_year,
            grade=first.section.grade,
            title=data["title"],
        )
        if ContentPlan.objects.filter(**context).exists():
            raise serializers.ValidationError(
                {"title": "Ya tienes esa planificación. Abre la existente."}
            )
        plan = ContentPlan.objects.create(**context)
        plan.assignments.set(rows)
        return Response(plan_data(plan), status=201)

    @transaction.atomic
    def partial_update(self, request, pk=None):
        plan, data = self.changed_plan(request, pk, PlanChange)
        if "title" in data:
            if (
                ContentPlan.objects.filter(
                    owner=plan.owner,
                    subject=plan.subject,
                    academic_year=plan.academic_year,
                    grade=plan.grade,
                    title=data["title"],
                )
                .exclude(pk=plan.pk)
                .exists()
            ):
                raise serializers.ValidationError(
                    {"title": "Ya existe una planificación con ese nombre."}
                )
            plan.title = data["title"]
            plan.save(update_fields=["title"])
        if "assignments" in data:
            # Vínculo aditivo: nunca borra seguimiento de una sección existente.
            plan.assignments.add(*validate_assignments(request.user, data["assignments"], plan))
        return self.finish(plan)

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def nodes(self, request, pk=None):
        plan, data = self.changed_plan(request, pk, NodeInput)
        parent_id = data.pop("parent", None)
        parent = get_object_or_404(plan.nodes, pk=parent_id) if parent_id else None
        kind = data["kind"]
        expected = {"unit": None, "topic": "unit", "subtopic": "topic"}[kind]
        if (parent.kind if parent else None) != expected:
            raise serializers.ValidationError(
                {"parent": "Usa la jerarquía Unidad → Tema → Subtema."}
            )
        if parent:
            _, _, visible, _ = node_structure(plan)
            if parent.pk not in visible:
                raise serializers.ValidationError(
                    {"parent": "Restaura el contenido antes de ampliarlo."}
                )
            if ContentProgress.objects.filter(node=parent).exists():
                raise serializers.ValidationError(
                    {
                        "parent": (
                            "Este tema ya tiene seguimiento. Consérvalo y crea otro tema "
                            "para ampliar contenidos."
                        )
                    }
                )
        position = plan.nodes.filter(parent=parent).count()
        ContentNode.objects.create(plan=plan, parent=parent, position=position, **data)
        return self.finish(plan)

    @action(detail=True, methods=["patch"], url_path=r"nodes/(?P<node_id>\d+)")
    @transaction.atomic
    def change_node(self, request, pk=None, node_id=None):
        plan, data = self.changed_plan(request, pk, NodeChange)
        node = get_object_or_404(plan.nodes, pk=node_id)
        direction = data.pop("direction", None)
        if direction:
            siblings = list(plan.nodes.filter(parent_id=node.parent_id))
            index = next(i for i, n in enumerate(siblings) if n.pk == node.pk)
            target = index + (-1 if direction == "up" else 1)
            if 0 <= target < len(siblings):
                siblings[index], siblings[target] = siblings[target], siblings[index]
                for position, sibling in enumerate(siblings):
                    sibling.position = position
                    sibling.save(update_fields=["position"])
        else:
            for key, value in data.items():
                setattr(node, key, value)
            node.save()
        return self.finish(plan)

    @action(detail=True, methods=["post"], url_path="follow-up")
    @transaction.atomic
    def follow_up(self, request, pk=None):
        plan, data = self.changed_plan(request, pk, FollowUpInput)
        node = get_object_or_404(plan.nodes, pk=data["node"])
        assignment = get_object_or_404(linked_assignments(plan), pk=data["assignment"])
        _, _, visible, trackable = node_structure(plan)
        if node.pk not in visible or node.pk not in trackable:
            raise serializers.ValidationError(
                {"node": "Registra avance en un tema sin subtemas o en un subtema activo."}
            )
        progress, _ = ContentProgress.objects.get_or_create(node=node, assignment=assignment)
        before = progress.status
        after = data.get("status", before)
        next_step = data.get("next_step", progress.next_step)
        note = data.get("note", "")
        if after == before and next_step == progress.next_step and not note:
            raise serializers.ValidationError(
                {"detail": "Escribe un seguimiento o cambia el estado/próximo paso."}
            )
        progress.status = after
        if after != "pending" and not progress.started_on:
            progress.started_on = timezone.localdate()
        if after == "completed" and before != "completed":
            progress.finished_on = timezone.localdate()
        elif after != "completed":
            progress.finished_on = None
        progress.next_step = next_step
        progress.save()
        ContentFollowUp.objects.create(
            progress=progress,
            actor=request.user,
            from_status=before,
            to_status=after,
            note=note,
            next_step=next_step,
        )
        return self.finish(plan)

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def move(self, request, pk=None):
        """Arrastre tipo tablero: estado y posición visual, sin alterar el orden curricular."""
        plan, data = self.changed_plan(request, pk, MoveInput)
        node = get_object_or_404(plan.nodes, pk=data["node"])
        assignment = get_object_or_404(linked_assignments(plan), pk=data["assignment"])
        trackable_pks = {item.pk for item in visible_trackable_order(plan)}
        if node.pk not in trackable_pks:
            raise serializers.ValidationError(
                {"node": "Solo puedes mover temas sin subtemas o subtemas activos."}
            )
        positions = {
            row.node_id: row.position
            for row in ContentBoardOrder.objects.filter(node__plan=plan, assignment=assignment)
        }
        progress = ContentProgress.objects.filter(node=node, assignment=assignment).first()
        before = progress.status if progress else "pending"
        after = data["status"]
        destination = board_column(plan, assignment, after, positions, exclude=node.pk)
        index = data.get("position", len(destination))
        index = max(0, min(index, len(destination)))
        destination.insert(index, node)
        source = (
            board_column(plan, assignment, before, positions, exclude=node.pk)
            if before != after
            else None
        )
        if before != after:
            progress, _ = ContentProgress.objects.get_or_create(node=node, assignment=assignment)
            progress.status = after
            if after != "pending" and not progress.started_on:
                progress.started_on = timezone.localdate()
            if after == "completed" and before != "completed":
                progress.finished_on = timezone.localdate()
            elif after != "completed":
                progress.finished_on = None
            progress.save()
            ContentFollowUp.objects.create(
                progress=progress,
                actor=request.user,
                from_status=before,
                to_status=after,
                note="Movimiento en el tablero.",
                next_step=progress.next_step,
            )
        store_column(plan, assignment, destination)
        if source is not None:
            store_column(plan, assignment, source)
        return self.finish(plan)
