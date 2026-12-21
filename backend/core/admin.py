from django.contrib import admin

from core.models import (
    AcademicPeriod,
    AcademicYear,
    Assignment,
    ClosureAudit,
    Enrollment,
    Evaluation,
    Grade,
    GradingRule,
    Period,
    Recovery,
    Rubric,
    RubricCriterion,
    RubricEvaluation,
    RubricLevel,
    Section,
    Student,
    Subject,
)


@admin.register(AcademicYear)
class AcademicYearAdmin(admin.ModelAdmin):
    list_display = ["name", "start_date", "end_date"]
    search_fields = ["name"]


@admin.register(AcademicPeriod)
class AcademicPeriodAdmin(admin.ModelAdmin):
    list_display = ["name", "academic_year", "order", "start_date", "end_date"]
    list_filter = ["academic_year"]
    search_fields = ["name"]


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ["name", "kind"]
    list_filter = ["kind"]
    search_fields = ["name"]


@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ["grade", "name", "academic_year"]
    list_filter = ["academic_year"]
    search_fields = ["grade", "name"]
    exclude = ["roster_order", "roster_order_version"]

    def save_model(self, request, obj, form, change):
        if not change:
            return super().save_model(request, obj, form, change)
        # Preserve order updates that were saved after this form read the row.
        obj.save(update_fields=form.changed_data)


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ["nie", "first_name", "last_name"]
    search_fields = ["nie", "first_name", "last_name"]


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ["student", "section", "academic_year", "status"]
    list_filter = ["status", "academic_year"]
    search_fields = ["student__nie", "student__first_name", "student__last_name"]


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ["teacher", "subject", "section", "academic_year"]
    list_filter = ["academic_year", "subject"]
    search_fields = ["teacher__username", "subject__name", "section__name"]


@admin.register(GradingRule)
class GradingRuleAdmin(admin.ModelAdmin):
    list_display = [
        "version",
        "scale_min",
        "scale_max",
        "decimal_places",
        "passing_grade",
        "weighting_scheme",
        "rounding_scheme",
    ]


@admin.register(Period)
class PeriodAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "assignment",
        "academic_period",
        "start_date",
        "end_date",
        "version",
        "closed",
        "closed_at",
        "closed_by",
    ]
    list_filter = ["assignment__academic_year", "closed"]
    search_fields = ["name", "assignment__subject__name"]


@admin.register(ClosureAudit)
class ClosureAuditAdmin(admin.ModelAdmin):
    list_display = ["period", "action", "actor", "created_at"]
    list_filter = ["action"]
    search_fields = ["period__name", "actor__username"]
    readonly_fields = ["period", "action", "actor", "reason", "created_at"]


@admin.register(Evaluation)
class EvaluationAdmin(admin.ModelAdmin):
    list_display = ["name", "period", "weight"]
    list_filter = ["period__assignment__academic_year"]
    search_fields = ["name", "period__name"]


@admin.register(Grade)
class GradeAdmin(admin.ModelAdmin):
    list_display = ["enrollment", "evaluation", "value"]
    list_filter = ["evaluation__period__assignment__academic_year"]
    search_fields = ["enrollment__student__nie", "enrollment__student__first_name"]


class RubricLevelInline(admin.TabularInline):
    model = RubricLevel
    extra = 1


class RubricCriterionInline(admin.TabularInline):
    model = RubricCriterion
    extra = 1


@admin.register(Rubric)
class RubricAdmin(admin.ModelAdmin):
    list_display = ["evaluation", "version"]
    search_fields = ["evaluation__name"]


@admin.register(RubricCriterion)
class RubricCriterionAdmin(admin.ModelAdmin):
    list_display = ["rubric", "name", "weight"]
    list_filter = ["rubric__evaluation__period__assignment__academic_year"]
    search_fields = ["name"]
    inlines = [RubricLevelInline]


@admin.register(RubricLevel)
class RubricLevelAdmin(admin.ModelAdmin):
    list_display = ["criterion", "name", "points"]
    search_fields = ["name", "criterion__name"]


@admin.register(RubricEvaluation)
class RubricEvaluationAdmin(admin.ModelAdmin):
    list_display = ["enrollment", "evaluation", "score", "rubric_version"]
    list_filter = ["evaluation__period__assignment__academic_year"]
    search_fields = ["enrollment__student__nie", "enrollment__student__first_name"]


@admin.register(Recovery)
class RecoveryAdmin(admin.ModelAdmin):
    list_display = ["enrollment", "period", "value"]
    list_filter = ["period__assignment__academic_year"]
    search_fields = ["enrollment__student__nie", "enrollment__student__first_name"]
