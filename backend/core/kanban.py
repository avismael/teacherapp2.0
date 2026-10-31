"""Tableros personales: aislamiento incluso para coordinación y versión por tablero."""

from django.contrib.auth import get_user_model
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import serializers, viewsets
from rest_framework.response import Response

from core.deletion import safe_delete
from core.models import KanbanBoard, KanbanTask
from core.permissions import ROLE_NAMES, RolePermission


class KanbanPermission(RolePermission):
    read_roles = ROLE_NAMES
    write_roles = ROLE_NAMES


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = KanbanTask
        fields = [
            "id",
            "title",
            "description",
            "status",
            "position",
            "archived",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "position", "created_at", "updated_at"]


class TaskChangeSerializer(serializers.Serializer):
    version = serializers.IntegerField(min_value=0)
    title = serializers.CharField(max_length=160, required=False)
    description = serializers.CharField(max_length=10000, allow_blank=True, required=False)
    status = serializers.ChoiceField(choices=KanbanTask.STATUS_CHOICES, required=False)
    archived = serializers.BooleanField(required=False)
    direction = serializers.ChoiceField(choices=["up", "down"], required=False)
    position = serializers.IntegerField(min_value=0, required=False)

    def validate(self, attrs):
        if "direction" in attrs and len(attrs) != 2:
            raise serializers.ValidationError("Ordena o edita la tarea en operaciones separadas.")
        if len(attrs) == 1:
            raise serializers.ValidationError("Indica el cambio que quieres guardar.")
        return attrs


def board_data(board):
    return {
        "version": board.version if board else 0,
        "tasks": TaskSerializer(board.tasks.all(), many=True).data if board else [],
    }


class KanbanViewSet(viewsets.ViewSet):
    permission_classes = [KanbanPermission]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    @transaction.atomic
    def list(self, request):
        # GET no crea datos; un tablero sin tareas comienza en versión cero.
        get_user_model().objects.select_for_update().get(pk=request.user.pk)
        return Response(board_data(KanbanBoard.objects.filter(owner=request.user).first()))

    def retrieve(self, request, pk=None):
        task = get_object_or_404(KanbanTask, pk=pk, board__owner=request.user)
        return Response(TaskSerializer(task).data)

    def create(self, request):
        return self.change(request)

    def partial_update(self, request, pk=None):
        return self.change(request, pk)

    @transaction.atomic
    def destroy(self, request, pk=None):
        get_user_model().objects.select_for_update().get(pk=request.user.pk)
        task = get_object_or_404(KanbanTask, pk=pk, board__owner=request.user)
        version = serializers.IntegerField(min_value=0).run_validation(request.data.get("version"))
        board = task.board
        if version != board.version:
            return Response(
                {
                    "detail": "El tablero cambió. Recarga antes de eliminar.",
                    "code": "kanban_conflict",
                },
                status=409,
            )
        group = (task.status, task.archived)
        safe_delete(task, request.user)
        self.order(list(board.tasks.filter(status=group[0], archived=group[1])))
        board.version += 1
        board.save(update_fields=["version"])
        return Response(board_data(board))

    @transaction.atomic
    def change(self, request, pk=None):
        # Una fila estable serializa también dos primeras creaciones concurrentes.
        get_user_model().objects.select_for_update().get(pk=request.user.pk)
        if pk is not None:
            task = get_object_or_404(KanbanTask, pk=pk, board__owner=request.user)
        serializer = TaskChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        version = data.pop("version")
        board, _ = KanbanBoard.objects.get_or_create(owner=request.user)
        if version != board.version:
            return Response(
                {
                    "detail": "El tablero cambió en otra sesión. Recarga antes de continuar.",
                    "code": "kanban_conflict",
                    "current_version": board.version,
                },
                status=409,
            )
        if pk is None:
            if not data.get("title") or "direction" in data:
                raise serializers.ValidationError({"title": "Escribe el título de la tarea."})
            task = KanbanTask(board=board, **data)
            task.position = board.tasks.filter(status=task.status, archived=task.archived).count()
            task.save()
        else:
            direction = data.pop("direction", None)
            position = data.pop("position", None)
            old_group = (task.status, task.archived)
            for key, value in data.items():
                setattr(task, key, value)
            new_group = (task.status, task.archived)
            task.save()
            if direction:
                siblings = list(board.tasks.filter(status=task.status, archived=task.archived))
                index = next(i for i, row in enumerate(siblings) if row.pk == task.pk)
                target = index + (-1 if direction == "up" else 1)
                if 0 <= target < len(siblings):
                    siblings[index], siblings[target] = siblings[target], siblings[index]
                    self.order(siblings)
            elif position is not None or old_group != new_group:
                destination = list(
                    board.tasks.filter(status=task.status, archived=task.archived).exclude(
                        pk=task.pk
                    )
                )
                index = position if position is not None else len(destination)
                index = max(0, min(index, len(destination)))
                destination.insert(index, task)
                self.order(destination)
                if old_group != new_group:
                    self.order(
                        list(
                            board.tasks.filter(status=old_group[0], archived=old_group[1]).exclude(
                                pk=task.pk
                            )
                        )
                    )
        board.version += 1
        board.save(update_fields=["version"])
        return Response(board_data(board), status=201 if pk is None else 200)

    @staticmethod
    def order(tasks):
        for position, task in enumerate(tasks):
            if task.position != position:
                task.position = position
                task.save(update_fields=["position", "updated_at"])
