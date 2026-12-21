from django.db import migrations


def backfill_academic_periods(apps, schema_editor):
    """Convierte los períodos existentes en períodos del calendario institucional.

    Todas las materias previas son regulares (el default de `Subject.kind`), así que
    cada nombre de período por año lectivo pasa a ser un `AcademicPeriod` y los
    `Period` existentes se enlazan a él. Los módulos se crearán de cero por el
    docente a partir de ahora.
    """
    Period = apps.get_model("core", "Period")
    AcademicPeriod = apps.get_model("core", "AcademicPeriod")

    groups = {}
    for period in Period.objects.select_related(
        "assignment__section__academic_year"
    ).order_by("assignment__section__academic_year_id", "name", "id"):
        year_id = period.assignment.section.academic_year_id
        groups.setdefault((year_id, period.name), []).append(period.pk)

    for (year_id, name), period_ids in groups.items():
        academic_period, _ = AcademicPeriod.objects.get_or_create(
            academic_year_id=year_id,
            name=name,
            defaults={"order": 0},
        )
        Period.objects.filter(pk__in=period_ids).update(academic_period=academic_period)


def reverse_backfill(apps, schema_editor):
    Period = apps.get_model("core", "Period")
    Period.objects.update(academic_period=None)


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0022_subject_kind_academicperiod_period_academic_period_and_more"),
    ]

    operations = [
        migrations.RunPython(backfill_academic_periods, reverse_backfill),
    ]
