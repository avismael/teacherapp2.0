from django.db import transaction
from django.db.models import Case, When
from django.shortcuts import get_object_or_404
from rest_framework import serializers
from rest_framework.exceptions import APIException

from core.models import Enrollment, Section


def ordered_section_roster(enrollments, *, prefix=""):
    """Order one section's supplied membership without changing its filters."""
    return enrollments.order_by(
        Case(
            When(
                **{f"{prefix}section__roster_order": Section.ROSTER_MANUAL},
                then=f"{prefix}roster_position",
            )
        ).asc(nulls_last=True),
        Case(
            When(
                **{f"{prefix}section__roster_order": Section.ROSTER_NIE},
                then=f"{prefix}student__nie",
            )
        ).asc(nulls_last=True),
        f"{prefix}student__last_name",
        f"{prefix}student__first_name",
        f"{prefix}pk",
        "pk",
    )


class RosterOrderConfigSerializer(serializers.Serializer):
    mode = serializers.ChoiceField(choices=Section.ROSTER_ORDER_CHOICES)
    version = serializers.IntegerField(min_value=0)
    enrollments = serializers.ListField(
        child=serializers.IntegerField(min_value=1),
        required=False,
    )

    def validate(self, data):
        manual = data["mode"] == Section.ROSTER_MANUAL
        if manual != ("enrollments" in data):
            raise serializers.ValidationError(
                {"enrollments": "Envía el orden de las matrículas solo en el modo manual."}
            )
        return data


class RosterOrderConflict(APIException):
    status_code = 409
    default_detail = "Dirección cambió el orden. Recarga la nómina antes de volver a guardar."
    default_code = "stale_roster_order"


def roster_order_config(section):
    rows = ordered_section_roster(
        section.enrollments.filter(status=Enrollment.STATUS_ACTIVE).select_related("student")
    )
    return {
        "mode": section.roster_order,
        "version": section.roster_order_version,
        "students": [
            {"id": row.pk, "name": row.student.full_name, "nie": row.student.nie} for row in rows
        ],
    }


@transaction.atomic
def save_roster_order(section_id, data):
    # Serialize order edits without blocking the foreign key of new enrollments.
    section = get_object_or_404(Section.objects.select_for_update(no_key=True), pk=section_id)
    if data["version"] != section.roster_order_version:
        raise RosterOrderConflict()
    if data["mode"] == Section.ROSTER_MANUAL:
        roster = list(section.enrollments.select_for_update().order_by("pk"))
        active = {row.pk: row for row in roster if row.status == Enrollment.STATUS_ACTIVE}
        ordered_ids = data["enrollments"]
        if len(ordered_ids) != len(active) or set(ordered_ids) != active.keys():
            raise serializers.ValidationError(
                {"enrollments": "Recarga y envía cada matrícula activa de esta sección una vez."}
            )
        for position, enrollment_id in enumerate(ordered_ids, start=1):
            active[enrollment_id].roster_position = position
        changed = list(active.values())
        for row in roster:
            if row.pk not in active and row.roster_position is not None:
                row.roster_position = None
                changed.append(row)
        Enrollment.objects.bulk_update(changed, ["roster_position"], batch_size=250)
    section.roster_order = data["mode"]
    section.roster_order_version += 1
    section.save(update_fields=["roster_order", "roster_order_version"])
    return roster_order_config(section)
