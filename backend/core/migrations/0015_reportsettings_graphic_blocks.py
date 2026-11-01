from django.db import migrations

NEW_BLOCKS = ["logo", "text", "spacer", "divider", "page_break"]


def add_graphic_blocks(apps, schema_editor):
    ReportSettings = apps.get_model("core", "ReportSettings")
    for settings in ReportSettings.objects.all():
        if not settings.allowed_blocks:
            continue
        allowed = list(settings.allowed_blocks)
        changed = False
        for block in NEW_BLOCKS:
            if block not in allowed:
                allowed.append(block)
                changed = True
        if changed:
            settings.allowed_blocks = allowed
            settings.save(update_fields=["allowed_blocks"])


class Migration(migrations.Migration):
    dependencies = [("core", "0014_reportsettings_logo")]
    operations = [migrations.RunPython(add_graphic_blocks, migrations.RunPython.noop)]
