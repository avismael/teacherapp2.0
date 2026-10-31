from django.db import migrations


def merge_duplicate_plans(apps, schema_editor):
    """Unifica programas del mismo docente/materia/grado/año.

    Conserva el más antiguo como programa único y traslada sus contenidos,
    progreso, orden de tablero e historial (que cuelgan de los nodos).
    """
    ContentPlan = apps.get_model("core", "ContentPlan")
    ContentNode = apps.get_model("core", "ContentNode")
    groups = {}
    for plan in ContentPlan.objects.order_by("id"):
        groups.setdefault(
            (plan.owner_id, plan.subject_id, plan.academic_year_id, plan.grade), []
        ).append(plan)
    for plans in groups.values():
        if len(plans) < 2:
            continue
        canonical = plans[0]
        for duplicate in plans[1:]:
            ContentNode.objects.filter(plan=duplicate).update(plan=canonical)
            duplicate.delete()


def noop(apps, schema_editor):
    pass


class Migration(migrations.Migration):
    dependencies = [
        ("core", "0008_contentboardorder"),
    ]

    operations = [
        migrations.RunPython(merge_duplicate_plans, noop),
    ]
