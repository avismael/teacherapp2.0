import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("core", "0015_reportsettings_graphic_blocks"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="JournalEntry",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "entry_type",
                    models.CharField(
                        choices=[("diary", "Diario"), ("anecdotal", "Anecdótico")], max_length=10
                    ),
                ),
                ("entry_date", models.DateField()),
                ("content", models.TextField(max_length=10000)),
                ("measure", models.TextField(blank=True, max_length=10000)),
                ("follow_up", models.TextField(blank=True, max_length=10000)),
                ("archived", models.BooleanField(default=False)),
                ("version", models.PositiveIntegerField(default=1)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "academic_year",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT, to="core.academicyear"
                    ),
                ),
                (
                    "assignment",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT, to="core.assignment"
                    ),
                ),
                (
                    "content_node",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        to="core.contentnode",
                    ),
                ),
                (
                    "owner",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT, to=settings.AUTH_USER_MODEL
                    ),
                ),
                (
                    "student",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        to="core.student",
                    ),
                ),
            ],
            options={
                "ordering": ["entry_date", "id"],
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(
                            models.Q(("entry_type", "diary"), ("student__isnull", True)),
                            models.Q(("entry_type", "anecdotal"), ("student__isnull", False)),
                            _connector="OR",
                        ),
                        name="journal_type_student_valid",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("version__gte", 1)), name="journal_version_positive"
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="JournalEntryRevision",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("version", models.PositiveIntegerField()),
                (
                    "action",
                    models.CharField(
                        choices=[
                            ("created", "Creación"),
                            ("updated", "Edición"),
                            ("archived", "Archivo"),
                            ("restored", "Restauración"),
                        ],
                        max_length=10,
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("entry_date", models.DateField()),
                ("content", models.TextField()),
                ("measure", models.TextField(blank=True)),
                ("follow_up", models.TextField(blank=True)),
                ("archived", models.BooleanField()),
                (
                    "actor",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT, to=settings.AUTH_USER_MODEL
                    ),
                ),
                (
                    "entry",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="revisions",
                        to="core.journalentry",
                    ),
                ),
            ],
            options={
                "ordering": ["version", "id"],
                "constraints": [
                    models.UniqueConstraint(
                        fields=("entry", "version"), name="unique_journal_revision_version"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("version__gte", 1)),
                        name="journal_revision_version_positive",
                    ),
                ],
            },
        ),
    ]
