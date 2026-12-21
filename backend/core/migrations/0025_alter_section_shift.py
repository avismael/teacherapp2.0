from django.db import migrations, models


def night_to_both(apps, schema_editor):
    Section = apps.get_model("core", "Section")
    Section.objects.filter(shift="night").update(shift="both")


def both_to_night(apps, schema_editor):
    Section = apps.get_model("core", "Section")
    Section.objects.filter(shift="both").update(shift="night")


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0024_merge_20261221_1411"),
    ]

    operations = [
        migrations.AlterField(
            model_name="section",
            name="shift",
            field=models.CharField(
                choices=[
                    ("morning", "Matutino"),
                    ("afternoon", "Vespertino"),
                    ("both", "Ambos"),
                ],
                default="morning",
                max_length=10,
            ),
        ),
        migrations.RunPython(night_to_both, both_to_night),
    ]
