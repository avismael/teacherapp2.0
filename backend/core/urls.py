from django.urls import include, path
from rest_framework.routers import DefaultRouter

from core import api, views
from core.conduct import ConductCardView, ConductEventViewSet, ConductMonthlyView
from core.curriculum import ContentPlanViewSet
from core.dashboard import DashboardView
from core.deletion import DeletionAuditViewSet
from core.journal import JournalEntryViewSet
from core.kanban import KanbanViewSet
from core.report_views import (
    AttendanceJustificationViewSet,
    ReportDataView,
    ReportExportView,
    ReportSettingsLogoView,
    ReportSettingsView,
    ReportTemplateViewSet,
)

router = DefaultRouter()
router.register("journal-entries", JournalEntryViewSet, basename="journal-entry")
router.register("deletion-audit", DeletionAuditViewSet, basename="deletion-audit")
router.register("kanban-tasks", KanbanViewSet, basename="kanban-task")
router.register("content-plans", ContentPlanViewSet, basename="content-plan")
router.register("conduct-events", ConductEventViewSet, basename="conduct-event")
router.register("academic-years", api.AcademicYearViewSet, basename="academic-year")
router.register("academic-periods", api.AcademicPeriodViewSet, basename="academic-period")
router.register("sections", api.SectionViewSet, basename="section")
router.register("subjects", api.SubjectViewSet, basename="subject")
router.register("students", api.StudentViewSet, basename="student")
router.register("enrollments", api.EnrollmentViewSet, basename="enrollment")
router.register("assignments", api.AssignmentViewSet, basename="assignment")
router.register("teachers", api.TeacherViewSet, basename="teacher")
router.register("attendance-sessions", api.AttendanceSessionViewSet, basename="attendance-session")
router.register("periods", api.PeriodViewSet, basename="period")
router.register("evaluations", api.EvaluationViewSet, basename="evaluation")
router.register("grades", api.GradeViewSet, basename="grade")
router.register("rubrics", api.RubricViewSet, basename="rubric")
router.register("rubric-evaluations", api.RubricEvaluationViewSet, basename="rubric-evaluation")
router.register("recoveries", api.RecoveryViewSet, basename="recovery")
router.register(
    "attendance-justifications", AttendanceJustificationViewSet, basename="attendance-justification"
)
router.register("report-templates", ReportTemplateViewSet, basename="report-template")

urlpatterns = [
    path("health/", views.health, name="health"),
    path("ready/", views.ready, name="ready"),
    path("overview/", views.overview, name="overview"),
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path(
        "conduct/students/<int:student_id>/card/",
        ConductCardView.as_view(),
        name="conduct-card",
    ),
    path(
        "conduct/students/<int:student_id>/card/export/",
        ConductCardView.as_view(export=True),
        name="conduct-card-export",
    ),
    path(
        "conduct/sections/<int:section_id>/monthly/",
        ConductMonthlyView.as_view(),
        name="conduct-monthly",
    ),
    path(
        "conduct/sections/<int:section_id>/monthly/export/",
        ConductMonthlyView.as_view(export=True),
        name="conduct-monthly-export",
    ),
    path("reports/", ReportDataView.as_view(), name="report-data"),
    path("reports/export/", ReportExportView.as_view(), name="report-export"),
    path("teacher-profile/", api.TeacherProfileView.as_view(), name="teacher-profile"),
    path(
        "teachers/<int:pk>/profile/",
        api.TeacherProfileForDirectorView.as_view(),
        name="teacher-profile-director",
    ),
    path("report-settings/", ReportSettingsView.as_view(), name="report-settings"),
    path("report-settings/logo/", ReportSettingsLogoView.as_view(), name="report-settings-logo"),
    path("auth/csrf/", api.CsrfView.as_view(), name="auth-csrf"),
    path("auth/session/", api.SessionView.as_view(), name="auth-session"),
    path("auth/login/", api.LoginView.as_view(), name="auth-login"),
    path("auth/logout/", api.LogoutView.as_view(), name="auth-logout"),
    path("", include(router.urls)),
]
