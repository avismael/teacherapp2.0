from django.contrib import admin

from core.models import (
    AcademicYear,
    Assignment,
    Enrollment,
    Evaluation,
    Grade,
    GradingRule,
    Period,
    Section,
    Student,
    Subject,
)


@admin.register(AcademicYear)
class AcademicYearAdmin(admin.ModelAdmin):
    list_display = ["name", "start_date", "end_date"]
    search_fields = ["name"]


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ["name"]
    search_fields = ["name"]


@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ["grade", "name", "academic_year"]
    list_filter = ["academic_year"]
    search_fields = ["grade", "name"]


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
    list_display = ["name", "assignment", "start_date", "end_date", "version"]
    list_filter = ["assignment__academic_year"]
    search_fields = ["name", "assignment__subject__name"]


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
