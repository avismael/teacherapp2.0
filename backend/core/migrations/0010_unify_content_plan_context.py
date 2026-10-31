from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("core", "0009_merge_content_plan_duplicates"),
    ]

    operations = [
        migrations.AlterModelOptions(
            name="contentplan",
            options={"ordering": ["subject__name", "academic_year__name", "grade", "id"]},
        ),
        migrations.RemoveConstraint(
            model_name="contentplan",
            name="unique_owner_content_plan_context_title",
        ),
        migrations.AddConstraint(
            model_name="contentplan",
            constraint=models.UniqueConstraint(
                fields=("owner", "subject", "academic_year", "grade"),
                name="unique_owner_content_plan_context",
            ),
        ),
        migrations.RemoveField(
            model_name="contentplan",
            name="assignments",
        ),
    ]
