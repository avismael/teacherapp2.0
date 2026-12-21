import csv
import io
import unicodedata
from decimal import Decimal
from urllib.parse import quote

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.db import transaction
from django.db.models import Prefetch
from django.http import HttpResponse
from django.middleware.csrf import get_token, rotate_token
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from core.deletion import SafeDeleteMixin
from core.enrollment_import import import_section_enrollments
from core.exceptions import PeriodClosed
from core.grading import (
    DEFAULT_PASSING_GRADE,
    apply_recovery,
    assignment_final,
    period_total,
    rubric_score,
    validate_grade_value,
    validate_weight,
)
from core.models import (
    AcademicPeriod,
    AcademicYear,
    Assignment,
    AttendanceAudit,
    AttendanceEntry,
    AttendanceSession,
    ClosureAudit,
    Enrollment,
    Evaluation,
    Grade,
    GradingRule,
    Period,
    Recovery,
    Rubric,
    RubricEvaluation,
    RubricLevel,
    Section,
    Student,
    Subject,
    TeacherProfile,
)
from core.pagination import StandardPagination
from core.permissions import (
    ROLE_TEACHER,
    AssignmentPermission,
    AttendancePermission,
    CatalogPermission,
    EnrollmentPermission,
    GradingPermission,
    RosterOrderPermission,
    TeacherPermission,
    can_read_coordination_data,
    is_coordination,
    is_teacher,
    session_permissions,
    user_roles,
)
from core.roster_order import (
    RosterOrderConfigSerializer,
    ordered_section_roster,
    roster_order_config,
    save_roster_order,
)
from core.serializers import (
    AcademicPeriodSerializer,
    AcademicYearSerializer,
    AssignmentSerializer,
    AttendanceSessionCorrectionSerializer,
    AttendanceSessionCreateSerializer,
    AttendanceSessionSerializer,
    EnrollmentSerializer,
    EnrollmentTransferSerializer,
    EvaluationSerializer,
    GradeBulkSerializer,
    GradeSerializer,
    PeriodSerializer,
    RecoverySerializer,
    RubricEvaluationCreateSerializer,
    RubricEvaluationSerializer,
    RubricSerializer,
    SectionSerializer,
    StudentSerializer,
    SubjectSerializer,
    TeacherProfileSerializer,
    TeacherSerializer,
)

User = get_user_model()


def serialize_user(user):
    return {
        "id": user.pk,
        "username": user.get_username(),
        "full_name": user.get_full_name() or user.get_username(),
        "roles": sorted(user_roles(user)),
        "permissions": session_permissions(user),
    }


def serialize_session(request, user=None):
    user = user if user is not None else getattr(request, "user", None)
    token = get_token(request)
    if user is not None and user.is_authenticated:
        return {"authenticated": True, "user": serialize_user(user), "csrfToken": token}
    return {"authenticated": False, "user": None, "csrfToken": token}


class CsrfView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return Response({"csrfToken": get_token(request)})


class SessionView(APIView):
    permission_classes = [AllowAny]

    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return Response(serialize_session(request))


@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        username = (request.data.get("username") or "").strip()
        password = request.data.get("password") or ""
        if not username or not password:
            return Response(
                {"detail": "Ingresa tu usuario y contraseña.", "code": "invalid_credentials"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = authenticate(request._request, username=username, password=password)
        if user is None or not user.is_active:
            return Response(
                {"detail": "Usuario o contraseña incorrectos.", "code": "invalid_credentials"},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        login(request._request, user)
        rotate_token(request._request)
        return Response(serialize_session(request, user))


@method_decorator(csrf_protect, name="dispatch")
class LogoutView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        logout(request._request)
        return Response(serialize_session(request))


class BaseResourceViewSet(SafeDeleteMixin, viewsets.ModelViewSet):
    pagination_class = StandardPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    @transaction.atomic
    def partial_update(self, request, *args, **kwargs):
        visible = self.get_object()
        instance = get_object_or_404(type(visible).objects.select_for_update(), pk=visible.pk)
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AcademicYearViewSet(BaseResourceViewSet):
    queryset = AcademicYear.objects.all()
    serializer_class = AcademicYearSerializer
    permission_classes = [CatalogPermission]
    search_fields = ["name"]
    ordering_fields = ["name", "start_date"]


def section_report_context(view, request, pk):
    section = view.get_object()
    user = request.user
    if is_teacher(user) and not can_read_coordination_data(user):
        if not section.assignments.filter(teacher=user).exists():
            return (
                None,
                None,
                None,
                Response(
                    {"detail": "No se encontró el recurso solicitado."},
                    status=status.HTTP_404_NOT_FOUND,
                ),
            )
    assignments = section.assignments.select_related("subject").order_by("subject__name", "pk")
    if is_teacher(user) and not can_read_coordination_data(user):
        assignments = assignments.filter(teacher=user)
    rule = GradingRule.current()
    if rule is None:
        return (
            section,
            None,
            None,
            Response(
                {"detail": "La regla de calificación no está configurada."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            ),
        )
    return section, list(assignments), rule, None


class SectionViewSet(BaseResourceViewSet):
    queryset = Section.objects.select_related("academic_year", "lead_teacher").all()
    serializer_class = SectionSerializer
    permission_classes = [CatalogPermission]
    search_fields = ["name", "grade", "academic_year__name"]
    ordering_fields = ["name", "grade", "academic_year__name"]

    @action(
        detail=True,
        methods=["get", "patch"],
        url_path="roster-order",
        permission_classes=[RosterOrderPermission],
    )
    def roster_order(self, request, pk=None):
        section = self.get_object()
        if request.method == "GET":
            return Response(roster_order_config(section))
        serializer = RosterOrderConfigSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(save_roster_order(section.pk, serializer.validated_data))

    @action(
        detail=True,
        methods=["post"],
        url_path="import-enrollments",
        permission_classes=[EnrollmentPermission],
    )
    def import_enrollments(self, request, pk=None):
        files = request.FILES
        uploads = files.getlist("file") if set(files) == {"file"} else []
        return Response(import_section_enrollments(self.get_object(), uploads))

    @action(detail=True, methods=["get"])
    def report(self, request, pk=None):
        section, assignments, rule, error = section_report_context(self, request, pk)
        if error:
            return error
        return Response(build_section_report(section, assignments, rule))

    @action(detail=True, methods=["get"], url_path="report/export")
    def report_export(self, request, pk=None):
        section, assignments, rule, error = section_report_context(self, request, pk)
        if error:
            return error
        report = build_section_report(section, assignments, rule)
        if request.query_params.get("export_format") == "pdf":
            from core.reporting import (
                get_report_settings,
                normalize_template_config,
                report_download,
                report_download_name,
            )

            report.update(
                kind="notes_section",
                generated_at=timezone.now().isoformat(),
                passing_grade=str(rule.passing_grade),
            )
            config = normalize_template_config({}, get_report_settings())
            base_name = report_download_name({**report, "kind": "notes_section"}, "pdf")
            return report_download(report, config, "pdf", base_name)
        return section_report_csv(section, assignments, report, rule)


class SubjectViewSet(BaseResourceViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    permission_classes = [CatalogPermission]
    search_fields = ["name"]
    ordering_fields = ["name", "kind"]


class AcademicPeriodViewSet(BaseResourceViewSet):
    queryset = AcademicPeriod.objects.select_related("academic_year")
    serializer_class = AcademicPeriodSerializer
    permission_classes = [CatalogPermission]
    search_fields = ["name"]
    ordering_fields = ["name", "order", "start_date", "created_at"]

    def get_queryset(self):
        queryset = super().get_queryset()
        academic_year = self.request.query_params.get("academic_year")
        if academic_year:
            queryset = queryset.filter(academic_year_id=academic_year)
        return queryset

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        academic_period = serializer.save()
        created = propagate_academic_period(academic_period)
        data = serializer.data
        data["propagated_periods"] = created
        return Response(data, status=status.HTTP_201_CREATED)


def propagate_academic_period(academic_period):
    """Crea el período en cada asignación regular del año lectivo."""
    assignments = Assignment.objects.filter(
        academic_year=academic_period.academic_year,
        subject__kind=Subject.KIND_REGULAR,
    )
    created = 0
    for assignment in assignments:
        _, was_created = Period.objects.get_or_create(
            assignment=assignment,
            academic_period=academic_period,
            defaults={
                "name": academic_period.name,
                "start_date": academic_period.start_date,
                "end_date": academic_period.end_date,
            },
        )
        created += int(was_created)
    return created


def teacher_section_ids(user):
    return Assignment.objects.filter(teacher=user).values_list("section_id", flat=True)


class StudentViewSet(BaseResourceViewSet):
    serializer_class = StudentSerializer
    permission_classes = [EnrollmentPermission]
    search_fields = ["nie", "first_name", "last_name"]
    ordering_fields = ["last_name", "first_name", "nie"]

    def get_queryset(self):
        user = self.request.user
        queryset = Student.objects.prefetch_related(
            Prefetch(
                "enrollments",
                queryset=Enrollment.objects.filter(status=Enrollment.STATUS_ACTIVE).select_related(
                    "section", "academic_year"
                ),
                to_attr="active_enrollments",
            )
        )
        if can_read_coordination_data(user):
            return queryset
        if is_teacher(user):
            return queryset.filter(
                enrollments__section_id__in=teacher_section_ids(user),
                enrollments__status=Enrollment.STATUS_ACTIVE,
            ).distinct()
        return queryset.none()


class EnrollmentViewSet(BaseResourceViewSet):
    serializer_class = EnrollmentSerializer
    permission_classes = [EnrollmentPermission]
    search_fields = ["student__nie", "student__first_name", "student__last_name"]
    ordering_fields = ["student__last_name", "student__first_name", "created_at"]

    def filter_queryset(self, queryset):
        queryset = filters.SearchFilter().filter_queryset(self.request, queryset, self)
        ordering = filters.OrderingFilter().get_ordering(self.request, queryset, self)
        if ordering:
            return queryset.order_by(*ordering)
        if self.action == "list" and self.request.query_params.get("section"):
            return ordered_section_roster(queryset)
        return queryset

    def get_queryset(self):
        user = self.request.user
        queryset = Enrollment.objects.select_related("student", "section", "academic_year")
        if can_read_coordination_data(user):
            pass
        elif is_teacher(user):
            queryset = queryset.filter(
                section_id__in=teacher_section_ids(user), status=Enrollment.STATUS_ACTIVE
            )
        else:
            return queryset.none()
        for parameter, field in (
            ("section", "section_id"),
            ("student", "student_id"),
            ("academic_year", "academic_year_id"),
            ("status", "status"),
        ):
            value = self.request.query_params.get(parameter)
            if value:
                queryset = queryset.filter(**{field: value})
        return queryset

    @action(detail=True, methods=["post"])
    def transfer(self, request, pk=None):
        serializer = EnrollmentTransferSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target = serializer.validated_data["section"]
        visible = self.get_object()
        if visible.status != Enrollment.STATUS_ACTIVE:
            return Response(
                {"detail": "Solo se traslada una matrícula activa."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if target.pk == visible.section_id:
            return Response(
                {"detail": "El estudiante ya está matriculado en esa sección."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if target.academic_year_id != visible.academic_year_id:
            return Response(
                {"detail": "El traslado debe ser dentro del mismo año lectivo."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        with transaction.atomic():
            student = get_object_or_404(Student.objects.select_for_update(), pk=visible.student_id)
            source = get_object_or_404(
                Enrollment.objects.select_for_update().select_related(
                    "student", "section", "academic_year"
                ),
                pk=visible.pk,
            )
            if source.status != Enrollment.STATUS_ACTIVE:
                return Response(
                    {"detail": "La matrícula cambió durante el traslado. Recarga."},
                    status=409,
                )
            active_other = (
                Enrollment.objects.select_for_update()
                .filter(
                    student=student,
                    academic_year_id=source.academic_year_id,
                    status=Enrollment.STATUS_ACTIVE,
                )
                .exclude(pk=source.pk)
                .exists()
            )
            if active_other:
                return Response(
                    {"detail": "El estudiante tiene otra matrícula activa en este año."},
                    status=status.HTTP_409_CONFLICT,
                )
            target_enrollment = (
                Enrollment.objects.select_for_update()
                .filter(student=student, section=target)
                .first()
            )
            if target_enrollment and target_enrollment.status == Enrollment.STATUS_ACTIVE:
                return Response(
                    {"detail": "El estudiante ya está matriculado en esa sección."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            source.status = Enrollment.STATUS_WITHDRAWN
            source.save(update_fields=["status"])
            if target_enrollment:
                target_enrollment.status = Enrollment.STATUS_ACTIVE
                target_enrollment.save(update_fields=["status"])
            else:
                target_enrollment = Enrollment.objects.create(
                    student=student, section=target, status=Enrollment.STATUS_ACTIVE
                )
        source = self.get_queryset().get(pk=source.pk)
        target_enrollment = self.get_queryset().get(pk=target_enrollment.pk)
        return Response(
            {
                "previous": self.get_serializer(source).data,
                "enrollment": self.get_serializer(target_enrollment).data,
            }
        )


def period_weights_complete(evaluations):
    """Un período publica totales cuando tiene evaluaciones y pesos que suman 100."""
    evaluations = list(evaluations)
    if not evaluations:
        return False
    return sum((Decimal(evaluation.weight) for evaluation in evaluations), Decimal("0")) == Decimal(
        "100.00"
    )


def build_assignment_report(assignment, rule):
    """Reporte de notas por asignación (E5), reutilizando el cálculo E3/E4."""
    is_modular = assignment.subject.is_modular
    periods = list(assignment.periods.order_by("id"))
    evaluations = list(Evaluation.objects.filter(period__in=periods).order_by("id"))
    evaluations_by_period = {}
    for evaluation in evaluations:
        evaluations_by_period.setdefault(evaluation.period_id, []).append(evaluation)

    period_rows = [
        {
            "id": period.pk,
            "name": period.name,
            "closed": period.closed,
            "complete": period_weights_complete(evaluations_by_period.get(period.pk, [])),
        }
        for period in periods
    ]

    enrollments = list(
        ordered_section_roster(
            Enrollment.objects.filter(
                section=assignment.section, status=Enrollment.STATUS_ACTIVE
            ).select_related("student")
        )
    )
    enrollment_ids = [enrollment.pk for enrollment in enrollments]
    evaluation_ids = [evaluation.pk for evaluation in evaluations]
    grade_map = {
        (grade.enrollment_id, grade.evaluation_id): grade.value
        for grade in Grade.objects.filter(
            enrollment_id__in=enrollment_ids, evaluation_id__in=evaluation_ids
        )
    }
    period_ids = [period.pk for period in periods]
    recoveries_by_enrollment = {}
    for recovery in Recovery.objects.filter(
        enrollment_id__in=enrollment_ids, period_id__in=period_ids
    ):
        recoveries_by_enrollment.setdefault(recovery.enrollment_id, {})[recovery.period_id] = (
            recovery.value
        )

    students = []
    for enrollment in enrollments:
        enrollment_grades = {
            evaluation_id: grade_map.get((enrollment.pk, evaluation_id))
            for evaluation_id in evaluation_ids
        }
        recoveries = recoveries_by_enrollment.get(enrollment.pk, {})
        period_values = []
        totals = []
        for period in periods:
            rows = [
                (evaluation.pk, evaluation.weight)
                for evaluation in evaluations_by_period.get(period.pk, [])
            ]
            raw = period_total(rows, enrollment_grades)
            recovery = recoveries.get(period.pk)
            total = apply_recovery(raw, recovery, passing=rule.passing_grade)
            totals.append(total)
            period_values.append(
                {
                    "period_id": period.pk,
                    "raw": raw,
                    "recovery": recovery,
                    "total": total,
                    "pending": raw is None,
                }
            )
        if is_modular:
            # Las materias modulares no promedian módulos: cada módulo es su nota final.
            final, passed = None, None
        else:
            result = assignment_final(
                totals,
                passing_grade=rule.passing_grade,
                decimal_places=rule.decimal_places,
            )
            final, passed = result if result is not None else (None, None)
        students.append(
            {
                "enrollment": enrollment.pk,
                "student_name": enrollment.student.full_name,
                "student_nie": enrollment.student.nie,
                "periods": period_values,
                "final": final,
                "passed": passed,
            }
        )

    return {
        "assignment": {
            "id": assignment.pk,
            "subject_name": assignment.subject.name,
            "section_name": assignment.section.__str__(),
            "academic_year_name": assignment.academic_year.name,
            "is_modular": is_modular,
        },
        "rule_version": rule.version,
        "is_modular": is_modular,
        "periods": period_rows,
        "students": students,
    }


def format_report_value(value):
    return "" if value is None else f"{Decimal(value):.2f}"


def assignment_report_csv(assignment, report):
    periods = report["periods"]
    header = ["NIE", "estudiante", *[period["name"] for period in periods], "PF", "estado"]
    rows = []
    for student in report["students"]:
        values = {item["period_id"]: item["total"] for item in student["periods"]}
        if student["passed"] is None:
            state = "Pendiente"
        elif student["passed"]:
            state = "Aprobado"
        else:
            state = "Reprobado"
        rows.append(
            [
                student["student_nie"],
                student["student_name"],
                *[
                    format_report_value(
                        values[period["id"]] if values[period["id"]] is not None else 0
                    )
                    for period in periods
                ],
                format_report_value(student["final"]),
                state,
            ]
        )
    return csv_response(f"reporte_asignacion_{assignment.pk}.csv", header, rows)


def assignment_column_labels(assignments):
    """Nombres de materia únicos para la matriz CSV de la sección."""
    totals = {}
    for assignment in assignments:
        totals[assignment.subject.name] = totals.get(assignment.subject.name, 0) + 1
    return [
        (
            f"{assignment.subject.name} ({assignment.pk})"
            if totals[assignment.subject.name] > 1
            else assignment.subject.name
        )
        for assignment in assignments
    ]


def build_section_report(section, assignments, rule):
    enrollments = list(
        ordered_section_roster(
            Enrollment.objects.filter(
                section=section, status=Enrollment.STATUS_ACTIVE
            ).select_related("student")
        )
    )
    regular_assignments = [a for a in assignments if not a.subject.is_modular]
    modular_assignments = [a for a in assignments if a.subject.is_modular]

    finals_by_assignment = {}
    pending_by_assignment = {}
    modular_finals = {}
    modular_meta = []
    for assignment in assignments:
        report = build_assignment_report(assignment, rule)
        if assignment.subject.is_modular:
            modular_meta.append(
                {
                    "id": assignment.pk,
                    "subject_name": assignment.subject.name,
                    "modules": [
                        {"id": period["id"], "name": period["name"]} for period in report["periods"]
                    ],
                }
            )
            modular_finals[assignment.pk] = {
                student["enrollment"]: {
                    str(period["period_id"]): period["total"] for period in student["periods"]
                }
                for student in report["students"]
            }
        else:
            finals_by_assignment[assignment.pk] = {
                student["enrollment"]: student["final"] for student in report["students"]
            }
            pending_by_assignment[assignment.pk] = {
                student["enrollment"]: any(period["pending"] for period in student["periods"])
                for student in report["students"]
            }

    students = []
    for enrollment in enrollments:
        finals = {
            str(assignment.pk): finals_by_assignment[assignment.pk].get(enrollment.pk)
            for assignment in regular_assignments
        }
        pending_assignments = [
            str(assignment.pk)
            for assignment in regular_assignments
            if pending_by_assignment[assignment.pk].get(enrollment.pk, False)
        ]
        modules = {
            str(assignment.pk): modular_finals[assignment.pk].get(enrollment.pk, {})
            for assignment in modular_assignments
        }
        students.append(
            {
                "enrollment": enrollment.pk,
                "student_name": enrollment.student.full_name,
                "student_nie": enrollment.student.nie,
                "finals": finals,
                "modules": modules,
                "pending_assignments": pending_assignments,
                "pending": bool(pending_assignments),
            }
        )

    return {
        "section": {
            "id": section.pk,
            "name": f"{section.grade} {section.name}".strip(),
            "academic_year_name": section.academic_year.name,
        },
        "assignments": [
            {"id": assignment.pk, "subject_name": assignment.subject.name}
            for assignment in regular_assignments
        ],
        "modular_assignments": modular_meta,
        "students": students,
    }


def section_report_csv(section, assignments, report, rule):
    regular = [a for a in assignments if not a.subject.is_modular]
    labels = assignment_column_labels(regular)
    header = ["NIE", "estudiante", *labels, "estado"]
    rows = []
    for student in report["students"]:
        finals = [student["finals"].get(str(assignment.pk)) for assignment in regular]
        if not regular:
            state = ""
        elif any(final is None for final in finals):
            state = "Pendiente"
        elif all(Decimal(final) >= rule.passing_grade for final in finals):
            state = "Aprobado"
        else:
            state = "Reprobado"
        rows.append(
            [
                student["student_nie"],
                student["student_name"],
                *[format_report_value(final) for final in finals],
                state,
            ]
        )
    for mod in report.get("modular_assignments", []):
        modules = mod["modules"]
        rows.append([])
        rows.append([f"Módulos: {mod['subject_name']}", "", *[m["name"] for m in modules]])
        for student in report["students"]:
            student_modules = student.get("modules", {}).get(str(mod["id"]), {})
            rows.append(
                [
                    student["student_nie"],
                    student["student_name"],
                    *[format_report_value(student_modules.get(str(m["id"]))) for m in modules],
                ]
            )
    name = f"{section.grade} {section.name}".strip()
    return csv_response(f"Notas de la sección - {name}.csv", header, rows)


class AssignmentViewSet(BaseResourceViewSet):
    serializer_class = AssignmentSerializer
    permission_classes = [AssignmentPermission]
    search_fields = ["subject__name", "section__name", "teacher__first_name", "teacher__last_name"]
    ordering_fields = ["section__name", "subject__name", "teacher__last_name"]

    def perform_create(self, serializer):
        assignment = serializer.save()
        if not assignment.subject.is_modular:
            for academic_period in AcademicPeriod.objects.filter(
                academic_year=assignment.academic_year
            ):
                Period.objects.get_or_create(
                    assignment=assignment,
                    academic_period=academic_period,
                    defaults={
                        "name": academic_period.name,
                        "start_date": academic_period.start_date,
                        "end_date": academic_period.end_date,
                    },
                )

    def get_queryset(self):
        user = self.request.user
        queryset = Assignment.objects.select_related(
            "teacher", "subject", "section", "academic_year"
        )
        if can_read_coordination_data(user):
            pass
        elif is_teacher(user):
            queryset = queryset.filter(teacher=user)
        else:
            return queryset.none()
        section_id = self.request.query_params.get("section")
        if section_id:
            queryset = queryset.filter(section_id=section_id)
        academic_year = self.request.query_params.get("academic_year")
        if academic_year:
            queryset = queryset.filter(academic_year_id=academic_year)
        return queryset

    @action(detail=True, methods=["get"])
    def roster(self, request, pk=None):
        assignment = self.get_object()
        enrollments = Enrollment.objects.select_related("student", "section").filter(
            section=assignment.section, status=Enrollment.STATUS_ACTIVE
        )
        page = self.paginate_queryset(ordered_section_roster(enrollments))
        serializer = EnrollmentSerializer(page, many=True)
        return self.get_paginated_response(serializer.data)

    @action(detail=True, methods=["get"])
    def results(self, request, pk=None):
        assignment = self.get_object()
        rule = GradingRule.current()
        if rule is None:
            return Response(
                {"detail": "La regla de calificación no está configurada."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        periods = list(assignment.periods.order_by("id"))
        evaluations = list(Evaluation.objects.filter(period__in=periods))
        evaluations_by_period = {}
        for evaluation in evaluations:
            evaluations_by_period.setdefault(evaluation.period_id, []).append(evaluation)

        period_rows = []
        for period in periods:
            weights = [evaluation.weight for evaluation in evaluations_by_period.get(period.pk, [])]
            complete = sum((Decimal(weight) for weight in weights), Decimal("0")) == Decimal("100")
            period_rows.append({"id": period.pk, "name": period.name, "complete": complete})

        enrollments = list(
            ordered_section_roster(
                Enrollment.objects.filter(
                    section=assignment.section, status=Enrollment.STATUS_ACTIVE
                ).select_related("student")
            )
        )
        enrollment_ids = [enrollment.pk for enrollment in enrollments]
        evaluation_ids = [evaluation.pk for evaluation in evaluations]
        grade_map = {
            (grade.enrollment_id, grade.evaluation_id): grade.value
            for grade in Grade.objects.filter(
                enrollment_id__in=enrollment_ids, evaluation_id__in=evaluation_ids
            )
        }
        period_ids = [period.pk for period in periods]
        recoveries_by_enrollment = {}
        for recovery in Recovery.objects.filter(
            enrollment_id__in=enrollment_ids, period_id__in=period_ids
        ):
            recoveries_by_enrollment.setdefault(recovery.enrollment_id, {})[recovery.period_id] = (
                recovery.value
            )

        students = []
        for enrollment in enrollments:
            enrollment_grades = {
                evaluation_id: grade_map.get((enrollment.pk, evaluation_id))
                for evaluation_id in evaluation_ids
            }
            recoveries = recoveries_by_enrollment.get(enrollment.pk, {})
            period_totals = {}
            recovered_totals = []
            for period in periods:
                rows = [
                    (evaluation.pk, evaluation.weight)
                    for evaluation in evaluations_by_period.get(period.pk, [])
                ]
                subtotal = period_total(rows, enrollment_grades)
                total = apply_recovery(
                    subtotal, recoveries.get(period.pk), passing=rule.passing_grade
                )
                period_totals[str(period.pk)] = total
                recovered_totals.append(total)
            result = assignment_final(
                recovered_totals,
                passing_grade=rule.passing_grade,
                decimal_places=rule.decimal_places,
            )
            final, passed = result if result is not None else (None, None)
            students.append(
                {
                    "enrollment": enrollment.pk,
                    "student_name": enrollment.student.full_name,
                    "student_nie": enrollment.student.nie,
                    "period_totals": period_totals,
                    "recoveries": {
                        str(period_id): value for period_id, value in recoveries.items()
                    },
                    "final": final,
                    "passed": passed,
                }
            )
        return Response(
            {"rule_version": rule.version, "periods": period_rows, "students": students}
        )

    @action(detail=True, methods=["get"])
    def report(self, request, pk=None):
        assignment = self.get_object()
        rule = GradingRule.current()
        if rule is None:
            return Response(
                {"detail": "La regla de calificación no está configurada."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response(build_assignment_report(assignment, rule))

    @action(detail=True, methods=["get"], url_path="report/export")
    def report_export(self, request, pk=None):
        assignment = self.get_object()
        rule = GradingRule.current()
        if rule is None:
            return Response(
                {"detail": "La regla de calificación no está configurada."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        report = build_assignment_report(assignment, rule)
        return assignment_report_csv(assignment, report)


class TeacherViewSet(BaseResourceViewSet):
    serializer_class = TeacherSerializer
    permission_classes = [TeacherPermission]
    search_fields = ["username", "first_name", "last_name"]
    ordering_fields = ["last_name", "first_name", "username"]

    def get_queryset(self):
        return (
            User.objects.filter(groups__name=ROLE_TEACHER)
            .distinct()
            .order_by("last_name", "first_name", "username")
        )


def attendance_conflict(detail, current_version=None):
    data = {"detail": detail, "code": "attendance_conflict"}
    if current_version is not None:
        data["current_version"] = current_version
    return Response(data, status=status.HTTP_409_CONFLICT)


def validate_attendance_context(assignment, attendance_date, user):
    if is_teacher(user) and not is_coordination(user) and assignment.teacher_id != user.pk:
        return {"assignment": "La asignación no pertenece al docente autenticado."}
    year = assignment.section.academic_year
    if year.start_date is None or year.end_date is None:
        return {
            "date": (
                "El año lectivo de la sección no tiene fechas de inicio y fin; "
                "no se puede abrir asistencia."
            )
        }
    if attendance_date < year.start_date or attendance_date > year.end_date:
        return {"date": "La fecha debe estar dentro del año lectivo de la sección."}
    if attendance_date > timezone.localdate():
        return {"date": "No se puede registrar asistencia en una fecha futura."}
    return None


def normalized_attendance_entries(entries):
    return {item["enrollment"]: item["status"] for item in entries if item["status"] is not None}


def validate_active_enrollments(section, entries):
    requested_ids = {item["enrollment"] for item in entries}
    valid_ids = set(
        Enrollment.objects.filter(
            pk__in=requested_ids, section=section, status=Enrollment.STATUS_ACTIVE
        ).values_list("pk", flat=True)
    )
    if requested_ids != valid_ids:
        return {
            "entries": (
                "Todas las matrículas enviadas deben estar activas y pertenecer a la sección."
            )
        }
    return None


class AttendanceSessionViewSet(viewsets.GenericViewSet):
    serializer_class = AttendanceSessionSerializer
    permission_classes = [AttendancePermission]
    pagination_class = StandardPagination
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        queryset = AttendanceSession.objects.select_related(
            "assignment__subject", "section__academic_year", "created_by"
        ).prefetch_related("attendance_entries__enrollment__student", "audit_trail__actor")
        if is_teacher(self.request.user) and not is_coordination(self.request.user):
            queryset = queryset.filter(section__assignments__teacher=self.request.user).distinct()
        elif not can_read_coordination_data(self.request.user):
            return queryset.none()
        assignment_id = self.request.query_params.get("assignment")
        if assignment_id:
            section_id = (
                Assignment.objects.filter(pk=assignment_id)
                .values_list("section_id", flat=True)
                .first()
            )
            if section_id is None:
                return queryset.none()
            queryset = queryset.filter(section_id=section_id)
        for parameter, field in (("section", "section_id"), ("date", "date"), ("shift", "shift")):
            value = self.request.query_params.get(parameter)
            if value:
                queryset = queryset.filter(**{field: value})
        return queryset

    def list(self, request):
        queryset = self.get_queryset()
        page = self.paginate_queryset(queryset)
        return self.get_paginated_response(self.get_serializer(page, many=True).data)

    def retrieve(self, request, pk=None):
        return Response(self.get_serializer(self.get_object()).data)

    def create(self, request):
        serializer = AttendanceSessionCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        assignment = data["assignment"]
        context_error = validate_attendance_context(assignment, data["date"], request.user)
        if context_error:
            return Response(context_error, status=status.HTTP_400_BAD_REQUEST)
        entries_error = validate_active_enrollments(assignment.section, data["entries"])
        if entries_error:
            return Response(entries_error, status=status.HTTP_400_BAD_REQUEST)
        requested_entries = normalized_attendance_entries(data["entries"])

        with transaction.atomic():
            Section.objects.select_for_update().get(pk=assignment.section_id)
            existing = (
                AttendanceSession.objects.select_for_update()
                .filter(section=assignment.section, date=data["date"], shift=data["shift"])
                .first()
            )
            if existing:
                persisted = dict(existing.attendance_entries.values_list("enrollment_id", "status"))
                if persisted != requested_entries:
                    return attendance_conflict(
                        "Ya existe una jornada en esa sección, fecha y turno "
                        "con contenido distinto.",
                        existing.version,
                    )
                response_status = status.HTTP_200_OK
                session = existing
            else:
                session = AttendanceSession.objects.create(
                    assignment=assignment,
                    date=data["date"],
                    shift=data["shift"],
                    created_by=request.user,
                )
                AttendanceEntry.objects.bulk_create(
                    [
                        AttendanceEntry(
                            session=session, enrollment_id=enrollment_id, status=entry_status
                        )
                        for enrollment_id, entry_status in requested_entries.items()
                    ]
                )
                AttendanceAudit.objects.create(
                    session=session,
                    action=AttendanceAudit.ACTION_CREATED,
                    version=1,
                    actor=request.user,
                    changes={
                        "entries": [
                            {"enrollment": enrollment_id, "status": entry_status}
                            for enrollment_id, entry_status in sorted(requested_entries.items())
                        ]
                    },
                )
                response_status = status.HTTP_201_CREATED
        session = self.get_queryset().get(pk=session.pk)
        return Response(self.get_serializer(session).data, status=response_status)

    def partial_update(self, request, pk=None):
        visible_session = self.get_object()
        serializer = AttendanceSessionCorrectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        with transaction.atomic():
            session = AttendanceSession.objects.select_for_update().get(pk=visible_session.pk)
            if data["version"] != session.version:
                return attendance_conflict(
                    "La jornada fue modificada por otra persona. Recarga antes de corregir.",
                    session.version,
                )
            entries_error = validate_active_enrollments(session.section, data["entries"])
            if entries_error:
                return Response(entries_error, status=status.HTTP_400_BAD_REQUEST)
            existing = {
                entry.enrollment_id: entry
                for entry in AttendanceEntry.objects.select_for_update().filter(session=session)
            }
            desired = normalized_attendance_entries(data["entries"])
            active_ids = set(
                Enrollment.objects.filter(
                    section=session.section, status=Enrollment.STATUS_ACTIVE
                ).values_list("pk", flat=True)
            )
            changes = []
            for enrollment_id in sorted(active_ids):
                new_status = desired.get(enrollment_id)
                entry = existing.get(enrollment_id)
                old_status = entry.status if entry else None
                if old_status == new_status:
                    continue
                changes.append({"enrollment": enrollment_id, "from": old_status, "to": new_status})
                if new_status is None:
                    if entry:
                        entry.delete()
                elif entry:
                    entry.status = new_status
                    entry.save(update_fields=["status", "updated_at"])
                else:
                    AttendanceEntry.objects.create(
                        session=session, enrollment_id=enrollment_id, status=new_status
                    )
            if not changes:
                return Response(
                    {"entries": "La corrección no contiene cambios."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            session.version += 1
            session.save(update_fields=["version", "updated_at"])
            AttendanceAudit.objects.create(
                session=session,
                action=AttendanceAudit.ACTION_CORRECTED,
                version=session.version,
                actor=request.user,
                changes={"entries": changes},
            )
        session = self.get_queryset().get(pk=session.pk)
        return Response(self.get_serializer(session).data)


def grading_conflict(detail, current_version=None):
    data = {"detail": detail, "code": "grading_conflict"}
    if current_version is not None:
        data["current_version"] = current_version
    return Response(data, status=status.HTTP_409_CONFLICT)


def grading_write_scope_error(user, assignment):
    """404 para escrituras sobre una asignación fuera del ámbito del usuario."""
    if is_coordination(user) or (is_teacher(user) and assignment.teacher_id == user.pk):
        return None
    return Response(
        {"detail": "No se encontró el recurso solicitado."},
        status=status.HTTP_404_NOT_FOUND,
    )


def ensure_period_open(period):
    """Rechaza cualquier escritura académica sobre un período cerrado (409)."""
    if period.closed:
        raise PeriodClosed()


def lock_period(period_id):
    return (
        Period.objects.select_for_update().select_related("assignment__section").get(pk=period_id)
    )


def period_closure_status(period):
    evaluations = list(period.evaluations.all())
    weight_total = sum((Decimal(evaluation.weight) for evaluation in evaluations), Decimal("0.00"))
    has_evaluations = bool(evaluations)
    weights_complete = has_evaluations and weight_total == Decimal("100.00")
    enrollments = list(
        ordered_section_roster(
            Enrollment.objects.filter(
                section=period.assignment.section, status=Enrollment.STATUS_ACTIVE
            ).select_related("student")
        )
    )
    grade_keys = set(
        Grade.objects.filter(
            evaluation__period=period,
            enrollment_id__in=[enrollment.pk for enrollment in enrollments],
            value__isnull=False,
        ).values_list("evaluation_id", "enrollment_id")
    )
    pending_grades = []
    for enrollment in enrollments:
        for evaluation in evaluations:
            if (evaluation.pk, enrollment.pk) not in grade_keys:
                pending_grades.append(
                    {
                        "enrollment": enrollment.pk,
                        "student_name": enrollment.student.full_name,
                        "evaluation": evaluation.pk,
                        "evaluation_name": evaluation.name,
                    }
                )
    return {
        "complete": has_evaluations and weights_complete and not pending_grades,
        "has_evaluations": has_evaluations,
        "evaluation_count": len(evaluations),
        "weight_total": weight_total,
        "weights_complete": weights_complete,
        "pending_grades": pending_grades,
    }


def closure_incomplete_response(status_data):
    issues = []
    if not status_data["has_evaluations"]:
        issues.append("no tiene evaluaciones")
    elif not status_data["weights_complete"]:
        issues.append(
            f"los pesos suman {status_data['weight_total']} y deben sumar exactamente 100"
        )
    if status_data["pending_grades"]:
        issues.append(f"hay {len(status_data['pending_grades'])} notas pendientes")
    detail = "No se puede cerrar el período: " + "; ".join(issues) + "."
    return Response(
        {
            "detail": detail,
            "code": "closure_incomplete",
            "has_evaluations": status_data["has_evaluations"],
            "evaluation_count": status_data["evaluation_count"],
            "weight_total": status_data["weight_total"],
            "weights_complete": status_data["weights_complete"],
            "pending_grades": status_data["pending_grades"],
        },
        status=status.HTTP_400_BAD_REQUEST,
    )


class PeriodViewSet(BaseResourceViewSet):
    serializer_class = PeriodSerializer
    permission_classes = [GradingPermission]
    search_fields = ["name"]
    ordering_fields = ["name", "start_date", "created_at"]

    def get_queryset(self):
        user = self.request.user
        queryset = Period.objects.select_related("assignment", "closed_by").prefetch_related(
            "evaluations", "closure_audit__actor"
        )
        if can_read_coordination_data(user) and (
            self.request.method in ("GET", "HEAD", "OPTIONS") or is_coordination(user)
        ):
            pass
        elif is_teacher(user):
            queryset = queryset.filter(assignment__teacher=user)
        else:
            return queryset.none()
        assignment_id = self.request.query_params.get("assignment")
        if assignment_id:
            queryset = queryset.filter(assignment_id=assignment_id)
        return queryset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        assignment = serializer.validated_data["assignment"]
        scope = grading_write_scope_error(request.user, assignment)
        if scope:
            return scope
        if not assignment.subject.is_modular:
            return Response(
                {
                    "assignment": (
                        "Los períodos de las materias regulares los define el "
                        "calendario institucional."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        ensure_period_open(instance)
        with transaction.atomic():
            period = lock_period(instance.pk)
            ensure_period_open(period)
            serializer = self.get_serializer(period, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            period.version += 1
            period.save(update_fields=["version", "updated_at"])
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def close(self, request, pk=None):
        visible = self.get_object()
        with transaction.atomic():
            period = lock_period(visible.pk)
            if not period.closed:
                status_data = period_closure_status(period)
                if not status_data["complete"]:
                    return closure_incomplete_response(status_data)
                period.closed = True
                period.closed_at = timezone.now()
                period.closed_by = request.user
                period.save(update_fields=["closed", "closed_at", "closed_by", "updated_at"])
                ClosureAudit.objects.create(
                    period=period,
                    action=ClosureAudit.ACTION_CLOSED,
                    actor=request.user,
                )
        period = self.get_queryset().get(pk=visible.pk)
        return Response(self.get_serializer(period).data)

    @action(detail=True, methods=["post"])
    def reopen(self, request, pk=None):
        raw_reason = request.data.get("reason")
        reason = raw_reason.strip() if isinstance(raw_reason, str) else ""
        if not reason:
            return Response(
                {
                    "detail": "Indica el motivo de la reapertura.",
                    "code": "reopen_reason_required",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        visible = self.get_object()
        with transaction.atomic():
            period = lock_period(visible.pk)
            if period.closed:
                period.closed = False
                period.closed_at = None
                period.closed_by = None
                period.save(update_fields=["closed", "closed_at", "closed_by", "updated_at"])
                ClosureAudit.objects.create(
                    period=period,
                    action=ClosureAudit.ACTION_REOPENED,
                    actor=request.user,
                    reason=reason,
                )
        period = self.get_queryset().get(pk=visible.pk)
        return Response(self.get_serializer(period).data)


class EvaluationViewSet(BaseResourceViewSet):
    serializer_class = EvaluationSerializer
    permission_classes = [GradingPermission]
    search_fields = ["name"]
    ordering_fields = ["name", "weight", "created_at"]

    def get_queryset(self):
        user = self.request.user
        queryset = Evaluation.objects.select_related("period__assignment")
        if can_read_coordination_data(user) and (
            self.request.method in ("GET", "HEAD", "OPTIONS") or is_coordination(user)
        ):
            pass
        elif is_teacher(user):
            queryset = queryset.filter(period__assignment__teacher=user)
        else:
            return queryset.none()
        period_id = self.request.query_params.get("period")
        if period_id:
            queryset = queryset.filter(period_id=period_id)
        return queryset

    def create(self, request, *args, **kwargs):
        try:
            raw_period = int(request.data.get("period"))
        except TypeError, ValueError:
            raw_period = None
        with transaction.atomic():
            if raw_period is not None:
                period = (
                    Period.objects.select_for_update()
                    .select_related("assignment")
                    .filter(pk=raw_period)
                    .first()
                )
                if period is not None:
                    scope = grading_write_scope_error(request.user, period.assignment)
                    if scope:
                        return scope
                    ensure_period_open(period)
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            period = serializer.validated_data["period"]
            scope = grading_write_scope_error(request.user, period.assignment)
            if scope:
                return scope
            self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        ensure_period_open(instance.period)
        with transaction.atomic():
            period = lock_period(instance.period_id)
            ensure_period_open(period)
            instance = get_object_or_404(Evaluation.objects.select_for_update(), pk=instance.pk)
            serializer = self.get_serializer(instance, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            period.version += 1
            period.save(update_fields=["version", "updated_at"])
        return Response(serializer.data)

    @action(detail=True, methods=["post"], url_path="export-grades")
    def export_grades(self, request, pk=None):
        evaluation = self.get_object()
        enrollments = list(
            ordered_section_roster(
                Enrollment.objects.filter(
                    section=evaluation.period.assignment.section,
                    status=Enrollment.STATUS_ACTIVE,
                ).select_related("student")
            )
        )
        grades = {grade.enrollment_id: grade.value for grade in evaluation.grades.all()}
        rows = []
        for enrollment in enrollments:
            value = grades.get(enrollment.pk)
            nota = "" if value is None else f"{value:.2f}"
            rows.append([enrollment.student.nie, nota])
        return csv_response("notas.csv", ["NIE", "nota"], rows)

    @action(detail=True, methods=["post"], url_path="import-grades")
    def import_grades(self, request, pk=None):
        evaluation = self.get_object()
        text = read_csv_file(request)
        if isinstance(text, Response):
            return text
        rows = parse_csv_rows(text)
        if isinstance(rows, Response):
            return rows
        header = normalize_header(rows[0])
        if header != ["nie", "nota"]:
            return csv_error("La primera fila debe ser el encabezado `NIE,nota`.")
        section = evaluation.period.assignment.section
        active_by_nie = {
            enrollment.student.nie: enrollment
            for enrollment in Enrollment.objects.filter(
                section=section, status=Enrollment.STATUS_ACTIVE
            ).select_related("student")
        }
        errors = []
        parsed = []
        seen_nie = set()
        for row_number, row in enumerate(rows[1:], start=2):
            if is_blank_row(row):
                continue
            if len(row) != 2:
                errors.append(
                    {"row": row_number, "error": "La fila debe tener dos columnas (NIE,nota)."}
                )
                continue
            nie = row[0].strip()
            nota_raw = row[1].strip()
            if nie in seen_nie:
                errors.append({"row": row_number, "error": "NIE duplicado en el archivo."})
                continue
            seen_nie.add(nie)
            enrollment = active_by_nie.get(nie)
            if enrollment is None:
                errors.append(
                    {
                        "row": row_number,
                        "error": "El NIE no corresponde a una matrícula activa de la sección.",
                    }
                )
                continue
            if nota_raw == "":
                value = None
            else:
                error = validate_grade_value(nota_raw)
                if error:
                    errors.append({"row": row_number, "error": error})
                    continue
                value = Decimal(nota_raw)
            parsed.append((enrollment, value))
        if errors:
            return Response(
                {
                    "detail": "El CSV contiene errores y no se aplicó ningún cambio.",
                    "errors": errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        with transaction.atomic():
            ensure_period_open(lock_period(evaluation.period_id))
            existing = {grade.enrollment_id: grade for grade in evaluation.grades.all()}
            for enrollment, value in parsed:
                grade = existing.get(enrollment.pk)
                if value is None:
                    if grade is not None:
                        grade.delete()
                elif grade is not None:
                    if grade.value != value:
                        grade.value = value
                        grade.save(update_fields=["value", "updated_at"])
                else:
                    Grade.objects.create(evaluation=evaluation, enrollment=enrollment, value=value)
        return Response({"imported": len(parsed)})

    @action(detail=True, methods=["post"], url_path="export-rubric")
    def export_rubric(self, request, pk=None):
        evaluation = self.get_object()
        rubric = Rubric.objects.filter(evaluation=evaluation).first()
        rows = []
        if rubric is not None:
            for criterion in rubric.criteria.all().prefetch_related("levels"):
                for level in criterion.levels.all():
                    rows.append(
                        [
                            criterion.name,
                            format_decimal(criterion.weight),
                            level.name,
                            format_decimal(level.points),
                            level.description,
                        ]
                    )
        return csv_response(
            "rubrica.csv", ["criterio", "peso", "nivel", "puntos", "descripcion"], rows
        )

    @action(detail=True, methods=["post"], url_path="import-rubric")
    def import_rubric(self, request, pk=None):
        evaluation = self.get_object()
        text = read_csv_file(request)
        if isinstance(text, Response):
            return text
        rows = parse_csv_rows(text)
        if isinstance(rows, Response):
            return rows
        header = normalize_header(rows[0])
        if header != ["criterio", "peso", "nivel", "puntos", "descripcion"]:
            return csv_error(
                "La primera fila debe ser el encabezado `criterio,peso,nivel,puntos,descripcion`."
            )
        criteria, errors = build_rubric_rows(rows[1:])
        if errors:
            return Response(
                {
                    "detail": "El CSV contiene errores y no se aplicó ningún cambio.",
                    "errors": errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        with transaction.atomic():
            ensure_period_open(lock_period(evaluation.period_id))
            old = Rubric.objects.filter(evaluation=evaluation).first()
            new_version = 1 if old is None else old.version + 1
            if old is not None:
                old.criteria.all().delete()
                old.delete()
            rubric = Rubric.objects.create(evaluation=evaluation, version=new_version)
            for criterion in criteria:
                levels = criterion.pop("levels")
                created = rubric.criteria.create(name=criterion["name"], weight=criterion["weight"])
                RubricLevel.objects.bulk_create(
                    [RubricLevel(criterion=created, **level) for level in levels]
                )
        serializer = RubricSerializer(rubric)
        return Response(serializer.data)


class GradeViewSet(viewsets.GenericViewSet):
    serializer_class = GradeSerializer
    permission_classes = [GradingPermission]
    pagination_class = StandardPagination
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        queryset = Grade.objects.select_related(
            "evaluation__period__assignment", "enrollment__student"
        )
        if can_read_coordination_data(user):
            pass
        elif is_teacher(user):
            queryset = queryset.filter(evaluation__period__assignment__teacher=user)
        else:
            return queryset.none()
        period_id = self.request.query_params.get("period")
        if period_id:
            queryset = queryset.filter(evaluation__period_id=period_id)
        return queryset

    def list(self, request):
        queryset = self.get_queryset()
        if request.query_params.get("period"):
            queryset = ordered_section_roster(queryset, prefix="enrollment__")
        page = self.paginate_queryset(queryset)
        return self.get_paginated_response(self.get_serializer(page, many=True).data)

    @action(detail=False, methods=["post"], url_path="bulk")
    def bulk(self, request):
        serializer = GradeBulkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        with transaction.atomic():
            period = (
                Period.objects.select_for_update()
                .filter(pk=data["period"])
                .select_related("assignment__section")
                .first()
            )
            if period is None:
                return Response(
                    {"detail": "No se encontró el recurso solicitado."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            scope = grading_write_scope_error(request.user, period.assignment)
            if scope:
                return scope
            ensure_period_open(period)
            if data["version"] != period.version:
                return grading_conflict(
                    "El período fue modificado por otra persona. Recarga antes de guardar.",
                    period.version,
                )
            cells_error = validate_grade_cells(period, data["grades"])
            if cells_error:
                return Response(cells_error, status=status.HTTP_400_BAD_REQUEST)
            apply_grade_cells(period, data["grades"])
            period.version += 1
            period.save(update_fields=["version", "updated_at"])

        sheet = self.get_queryset().filter(evaluation__period_id=period.pk)
        return Response(
            {"version": period.version, "grades": self.get_serializer(sheet, many=True).data}
        )


def validate_grade_cells(period, cells):
    evaluation_ids = {item["evaluation"] for item in cells}
    valid_evaluations = set(
        Evaluation.objects.filter(pk__in=evaluation_ids, period=period).values_list("pk", flat=True)
    )
    if evaluation_ids != valid_evaluations:
        return {"grades": "Todas las evaluaciones enviadas deben pertenecer al período."}
    enrollment_ids = {item["enrollment"] for item in cells}
    valid_enrollments = set(
        Enrollment.objects.filter(
            pk__in=enrollment_ids,
            section=period.assignment.section,
            status=Enrollment.STATUS_ACTIVE,
        ).values_list("pk", flat=True)
    )
    if enrollment_ids != valid_enrollments:
        return {
            "grades": (
                "Todas las matrículas enviadas deben estar activas y pertenecer a la sección."
            )
        }
    return None


def apply_grade_cells(period, cells):
    existing = {
        (grade.evaluation_id, grade.enrollment_id): grade
        for grade in Grade.objects.select_for_update().filter(evaluation__period=period)
    }
    for cell in cells:
        key = (cell["evaluation"], cell["enrollment"])
        grade = existing.get(key)
        value = cell["value"]
        if value is None:
            if grade is not None:
                grade.delete()
        elif grade is not None:
            if grade.value != value:
                grade.value = value
                grade.save(update_fields=["value", "updated_at"])
        else:
            Grade.objects.create(
                evaluation_id=cell["evaluation"],
                enrollment_id=cell["enrollment"],
                value=value,
            )


# --- CSV (E4) ----------------------------------------------------------------

CSV_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r", "\n")


def csv_cell(value):
    """Neutraliza celdas interpretables como fórmula (mitigación CSV)."""
    text = "" if value is None else str(value)
    if text.startswith(CSV_FORMULA_PREFIXES):
        return "'" + text
    return text


def format_decimal(value):
    """Formatea un Decimal sin ceros a la derecha para el CSV de rúbrica."""
    text = format(Decimal(value), "f")
    if "." in text:
        text = text.rstrip("0").rstrip(".")
    return text or "0"


def csv_response(filename, header, rows):
    buffer = io.StringIO()
    writer = csv.writer(buffer, lineterminator="\r\n")
    writer.writerow([csv_cell(cell) for cell in header])
    for row in rows:
        writer.writerow([csv_cell(cell) for cell in row])
    response = HttpResponse(buffer.getvalue(), content_type="text/csv; charset=utf-8")
    ascii_name = unicodedata.normalize("NFKD", filename).encode("ascii", "ignore").decode()
    response["Content-Disposition"] = (
        f"attachment; filename=\"{ascii_name}\"; filename*=UTF-8''{quote(filename, safe='')}"
    )
    return response


def csv_error(detail):
    return Response({"detail": detail}, status=status.HTTP_400_BAD_REQUEST)


def read_csv_file(request):
    uploaded = request.FILES.get("file")
    if uploaded is None:
        return csv_error("Envía el archivo CSV en el campo `file`.")
    try:
        return uploaded.read().decode("utf-8-sig")
    except UnicodeDecodeError:
        return csv_error("El archivo debe estar codificado en UTF-8.")


def parse_csv_rows(text):
    try:
        rows = list(csv.reader(io.StringIO(text)))
    except csv.Error:
        return csv_error("No se pudo interpretar el CSV.")
    if not rows:
        return csv_error("El archivo CSV está vacío.")
    return rows


def normalize_header(row):
    return [cell.strip().lower() for cell in row]


def is_blank_row(row):
    return not row or all(cell.strip() == "" for cell in row)


def build_rubric_rows(data_rows):
    """Convierte filas de `import-rubric` en criterios; devuelve (criteria, errores)."""
    criteria = []
    by_name = {}
    errors = []
    for row_number, row in enumerate(data_rows, start=2):
        if is_blank_row(row):
            continue
        if len(row) != 5:
            errors.append(
                {
                    "row": row_number,
                    "error": (
                        "La fila debe tener cinco columnas "
                        "(criterio,peso,nivel,puntos,descripcion)."
                    ),
                }
            )
            continue
        name = row[0].strip()
        weight_raw = row[1].strip()
        level_name = row[2].strip()
        points_raw = row[3].strip()
        description = row[4].strip()
        row_ok = True
        if not name:
            errors.append({"row": row_number, "error": "El nombre del criterio está vacío."})
            row_ok = False
        if not level_name:
            errors.append({"row": row_number, "error": "El nombre del nivel está vacío."})
            row_ok = False
        weight_error = validate_weight(weight_raw)
        if weight_error:
            errors.append({"row": row_number, "error": weight_error})
            row_ok = False
        points_error = validate_grade_value(points_raw)
        if points_error:
            errors.append({"row": row_number, "error": points_error})
            row_ok = False
        if not row_ok:
            continue
        weight = Decimal(weight_raw)
        points = Decimal(points_raw)
        criterion = by_name.get(name)
        if criterion is None:
            criterion = {"name": name, "weight": weight, "levels": []}
            by_name[name] = criterion
            criteria.append(criterion)
        elif criterion["weight"] != weight:
            errors.append(
                {
                    "row": row_number,
                    "error": "El peso del criterio no coincide con sus filas anteriores.",
                }
            )
            continue
        if any(level["name"] == level_name for level in criterion["levels"]):
            errors.append(
                {"row": row_number, "error": "Nivel duplicado dentro del mismo criterio."}
            )
            continue
        criterion["levels"].append(
            {"name": level_name, "description": description, "points": points}
        )

    if not errors:
        if not criteria:
            errors.append({"row": 1, "error": "El CSV no contiene criterios."})
        else:
            total = sum((criterion["weight"] for criterion in criteria), Decimal("0"))
            if total != Decimal("100.00"):
                errors.append(
                    {
                        "row": 1,
                        "error": "Los pesos de los criterios deben sumar exactamente 100.",
                    }
                )
    return criteria, errors


# --- Rúbricas, valoraciones y recuperación (E4) ------------------------------


def period_subtotal(period, enrollment):
    """Subtotal sin recuperación de un período para una matrícula (None si pendiente)."""
    evaluations = list(period.evaluations.all())
    grades = {
        grade.evaluation_id: grade.value
        for grade in Grade.objects.filter(evaluation__period=period, enrollment=enrollment)
    }
    return period_total([(evaluation.pk, evaluation.weight) for evaluation in evaluations], grades)


def recovery_not_eligible(detail):
    return Response(
        {"detail": detail, "code": "recovery_not_eligible"},
        status=status.HTTP_400_BAD_REQUEST,
    )


def validate_recovery_eligibility(period, enrollment):
    rule = GradingRule.current()
    passing = rule.passing_grade if rule is not None else DEFAULT_PASSING_GRADE
    subtotal = period_subtotal(period, enrollment)
    if subtotal is None or subtotal >= passing:
        return recovery_not_eligible(
            "La recuperación solo aplica cuando el período está completo "
            "y su subtotal es menor que 6.00."
        )
    return None


def validate_recovery_enrollment(period, enrollment):
    if (
        enrollment.status != Enrollment.STATUS_ACTIVE
        or enrollment.section_id != period.assignment.section_id
    ):
        return {"enrollment": "La matrícula debe estar activa y pertenecer a la sección."}
    return None


class RubricViewSet(SafeDeleteMixin, viewsets.GenericViewSet):
    serializer_class = RubricSerializer
    permission_classes = [GradingPermission]
    http_method_names = ["get", "post", "put", "delete", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        queryset = Rubric.objects.select_related("evaluation__period__assignment")
        if can_read_coordination_data(user) and (
            self.request.method in ("GET", "HEAD", "OPTIONS") or is_coordination(user)
        ):
            pass
        elif is_teacher(user):
            queryset = queryset.filter(evaluation__period__assignment__teacher=user)
        else:
            return queryset.none()
        evaluation_id = self.request.query_params.get("evaluation")
        if evaluation_id:
            queryset = queryset.filter(evaluation_id=evaluation_id)
        return queryset

    def list(self, request):
        queryset = self.get_queryset().prefetch_related("criteria__levels")
        return Response(self.get_serializer(queryset, many=True).data)

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        evaluation = serializer.validated_data["evaluation"]
        scope = grading_write_scope_error(request.user, evaluation.period.assignment)
        if scope:
            return scope
        with transaction.atomic():
            ensure_period_open(lock_period(evaluation.period_id))
            if Rubric.objects.filter(evaluation=evaluation).exists():
                return Response(
                    {"detail": "Esta evaluación ya tiene una rúbrica."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            rubric = serializer.save()
        return Response(self.get_serializer(rubric).data, status=status.HTTP_201_CREATED)

    def update(self, request, pk=None):
        instance = self.get_object()
        ensure_period_open(instance.evaluation.period)
        with transaction.atomic():
            ensure_period_open(lock_period(instance.evaluation.period_id))
            instance = get_object_or_404(Rubric.objects.select_for_update(), pk=instance.pk)
            serializer = self.get_serializer(instance, data=request.data)
            serializer.is_valid(raise_exception=True)
            rubric = serializer.save()
        return Response(self.get_serializer(rubric).data)


class RubricEvaluationViewSet(viewsets.GenericViewSet):
    serializer_class = RubricEvaluationSerializer
    permission_classes = [GradingPermission]
    pagination_class = StandardPagination
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        queryset = RubricEvaluation.objects.select_related(
            "evaluation__period__assignment", "enrollment__student"
        )
        if can_read_coordination_data(user):
            pass
        elif is_teacher(user):
            queryset = queryset.filter(evaluation__period__assignment__teacher=user)
        else:
            return queryset.none()
        evaluation_id = self.request.query_params.get("evaluation")
        if evaluation_id:
            queryset = queryset.filter(evaluation_id=evaluation_id)
        return queryset

    def list(self, request):
        queryset = self.get_queryset()
        if request.query_params.get("evaluation"):
            queryset = ordered_section_roster(queryset, prefix="enrollment__")
        page = self.paginate_queryset(queryset)
        return self.get_paginated_response(self.get_serializer(page, many=True).data)

    def create(self, request):
        serializer = RubricEvaluationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        evaluation = (
            Evaluation.objects.select_related("period__assignment")
            .filter(pk=data["evaluation"])
            .first()
        )
        if evaluation is None:
            return Response(
                {"detail": "No se encontró el recurso solicitado."},
                status=status.HTTP_404_NOT_FOUND,
            )
        scope = grading_write_scope_error(request.user, evaluation.period.assignment)
        if scope:
            return scope
        ensure_period_open(evaluation.period)
        rubric = (
            Rubric.objects.prefetch_related("criteria__levels")
            .filter(evaluation=evaluation)
            .first()
        )
        if rubric is None:
            return Response(
                {"detail": "Esta evaluación no tiene una rúbrica."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        enrollment = Enrollment.objects.filter(
            pk=data["enrollment"],
            section=evaluation.period.assignment.section,
            status=Enrollment.STATUS_ACTIVE,
        ).first()
        if enrollment is None:
            return Response(
                {"enrollment": "La matrícula debe estar activa y pertenecer a la sección."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        criteria = list(rubric.criteria.all())
        criteria_by_id = {criterion.pk: criterion for criterion in criteria}
        levels = {level.pk: level for criterion in criteria for level in criterion.levels.all()}
        chosen = {}
        for selection in data["selections"]:
            criterion_id = selection["criterion"]
            level_id = selection["level"]
            criterion = criteria_by_id.get(criterion_id)
            level = levels.get(level_id)
            if criterion is None or level is None or level.criterion_id != criterion_id:
                return Response(
                    {"selections": "Selección de criterio o nivel inválida."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if criterion_id in chosen:
                return Response(
                    {"selections": "Elige exactamente un nivel por criterio."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            chosen[criterion_id] = level
        if set(chosen) != set(criteria_by_id):
            return Response(
                {"selections": "Debe elegir exactamente un nivel para cada criterio."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        ordered = [(criteria_by_id[cid], chosen[cid]) for cid in criteria_by_id]
        score = rubric_score([(criterion.weight, level.points) for criterion, level in ordered])
        snapshot = {
            "rubric_version": rubric.version,
            "criteria": [
                {
                    "criterion": criterion.pk,
                    "name": criterion.name,
                    "weight": str(criterion.weight),
                    "level": level.pk,
                    "level_name": level.name,
                    "points": str(level.points),
                }
                for criterion, level in ordered
            ],
        }
        with transaction.atomic():
            ensure_period_open(lock_period(evaluation.period_id))
            evaluation_row, _ = RubricEvaluation.objects.update_or_create(
                evaluation=evaluation,
                enrollment=enrollment,
                defaults={
                    "rubric_version": rubric.version,
                    "snapshot": snapshot,
                    "score": score,
                },
            )
            Grade.objects.update_or_create(
                evaluation=evaluation,
                enrollment=enrollment,
                defaults={"value": score},
            )
        return Response(self.get_serializer(evaluation_row).data)


class RecoveryViewSet(SafeDeleteMixin, viewsets.GenericViewSet):
    serializer_class = RecoverySerializer
    permission_classes = [GradingPermission]
    pagination_class = StandardPagination
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        queryset = Recovery.objects.select_related("period__assignment", "enrollment__student")
        if can_read_coordination_data(user) and (
            self.request.method in ("GET", "HEAD", "OPTIONS") or is_coordination(user)
        ):
            pass
        elif is_teacher(user):
            queryset = queryset.filter(period__assignment__teacher=user)
        else:
            return queryset.none()
        period_id = self.request.query_params.get("period")
        if period_id:
            queryset = queryset.filter(period_id=period_id)
        return queryset

    def list(self, request):
        queryset = self.get_queryset()
        if request.query_params.get("period"):
            queryset = ordered_section_roster(queryset, prefix="enrollment__")
        page = self.paginate_queryset(queryset)
        return self.get_paginated_response(self.get_serializer(page, many=True).data)

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        period = data["period"]
        enrollment = data["enrollment"]
        scope = grading_write_scope_error(request.user, period.assignment)
        if scope:
            return scope
        with transaction.atomic():
            period = lock_period(period.pk)
            ensure_period_open(period)
            enrollment_error = validate_recovery_enrollment(period, enrollment)
            if enrollment_error:
                return Response(enrollment_error, status=status.HTTP_400_BAD_REQUEST)
            eligibility_error = validate_recovery_eligibility(period, enrollment)
            if eligibility_error:
                return eligibility_error
            recovery, created = Recovery.objects.update_or_create(
                period=period, enrollment=enrollment, defaults={"value": data["value"]}
            )
        return Response(
            self.get_serializer(recovery).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def partial_update(self, request, pk=None):
        instance = self.get_object()
        ensure_period_open(instance.period)
        scope = grading_write_scope_error(request.user, instance.period.assignment)
        if scope:
            return scope
        with transaction.atomic():
            period = lock_period(instance.period_id)
            ensure_period_open(period)
            instance = get_object_or_404(Recovery.objects.select_for_update(), pk=instance.pk)
            serializer = self.get_serializer(instance, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            eligibility_error = validate_recovery_eligibility(period, instance.enrollment)
            if eligibility_error:
                return eligibility_error
            recovery = serializer.save()
        return Response(self.get_serializer(recovery).data)


class TeacherProfileView(APIView):
    """Perfil propio: solo el docente autenticado con rol docente."""

    permission_classes = [IsAuthenticated]

    def get_object(self, request):
        if ROLE_TEACHER not in user_roles(request.user):
            return None
        return TeacherProfile.objects.filter(user=request.user).first()

    def get(self, request):
        if ROLE_TEACHER not in user_roles(request.user):
            return Response(
                {"detail": "Solo el personal docente tiene perfil."},
                status=status.HTTP_403_FORBIDDEN,
            )
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        return Response(TeacherProfileSerializer(profile).data)

    def patch(self, request):
        if ROLE_TEACHER not in user_roles(request.user):
            return Response(
                {"detail": "Solo el personal docente tiene perfil."},
                status=status.HTTP_403_FORBIDDEN,
            )
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        serializer = TeacherProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(TeacherProfileSerializer(profile).data)


class TeacherProfileForDirectorView(APIView):
    """Ficha docente: Dirección consulta, nunca edita."""

    permission_classes = [IsAuthenticated]

    def get(self, request, pk=None):
        if not is_coordination(request.user):
            return Response(
                {"detail": "Solo Dirección consulta la ficha docente."},
                status=status.HTTP_403_FORBIDDEN,
            )
        user = get_object_or_404(User.objects.filter(pk=pk, groups__name=ROLE_TEACHER).distinct())
        profile, _ = TeacherProfile.objects.get_or_create(user=user)
        data = TeacherProfileSerializer(profile).data
        data["assignments"] = [
            {
                "subject_name": assignment.subject.name,
                "section_name": str(assignment.section),
                "academic_year_name": assignment.academic_year.name,
            }
            for assignment in Assignment.objects.filter(teacher=user)
            .select_related("subject", "section", "academic_year")
            .order_by("section__name", "subject__name")
        ]
        return Response(data)

    def patch(self, request, pk=None):
        return Response(
            {"detail": "Dirección consulta la ficha, no edita los datos del docente."},
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )
