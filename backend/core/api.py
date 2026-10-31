from django.contrib.auth import authenticate, get_user_model, login, logout
from django.db import transaction
from django.middleware.csrf import get_token, rotate_token
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from core.models import (
    AcademicYear,
    Assignment,
    AttendanceAudit,
    AttendanceEntry,
    AttendanceSession,
    Enrollment,
    Section,
    Student,
    Subject,
)
from core.pagination import StandardPagination
from core.permissions import (
    ROLE_TEACHER,
    AssignmentPermission,
    AttendancePermission,
    CatalogPermission,
    EnrollmentPermission,
    TeacherPermission,
    can_read_coordination_data,
    is_coordination,
    is_teacher,
    session_permissions,
    user_roles,
)
from core.serializers import (
    AcademicYearSerializer,
    AssignmentSerializer,
    AttendanceSessionCorrectionSerializer,
    AttendanceSessionCreateSerializer,
    AttendanceSessionSerializer,
    EnrollmentSerializer,
    SectionSerializer,
    StudentSerializer,
    SubjectSerializer,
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


class BaseResourceViewSet(viewsets.ModelViewSet):
    pagination_class = StandardPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    http_method_names = ["get", "post", "patch", "head", "options"]


class AcademicYearViewSet(BaseResourceViewSet):
    queryset = AcademicYear.objects.all()
    serializer_class = AcademicYearSerializer
    permission_classes = [CatalogPermission]
    search_fields = ["name"]
    ordering_fields = ["name", "start_date"]


class SectionViewSet(BaseResourceViewSet):
    queryset = Section.objects.select_related("academic_year").all()
    serializer_class = SectionSerializer
    permission_classes = [CatalogPermission]
    search_fields = ["name", "grade", "academic_year__name"]
    ordering_fields = ["name", "grade", "academic_year__name"]


class SubjectViewSet(BaseResourceViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    permission_classes = [CatalogPermission]
    search_fields = ["name"]
    ordering_fields = ["name"]


def teacher_section_ids(user):
    return Assignment.objects.filter(teacher=user).values_list("section_id", flat=True)


class StudentViewSet(BaseResourceViewSet):
    serializer_class = StudentSerializer
    permission_classes = [EnrollmentPermission]
    search_fields = ["nie", "first_name", "last_name"]
    ordering_fields = ["last_name", "first_name", "nie"]

    def get_queryset(self):
        user = self.request.user
        queryset = Student.objects.all()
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

    def get_queryset(self):
        user = self.request.user
        queryset = Enrollment.objects.select_related("student", "section", "academic_year")
        if can_read_coordination_data(user):
            return queryset
        if is_teacher(user):
            return queryset.filter(
                section_id__in=teacher_section_ids(user), status=Enrollment.STATUS_ACTIVE
            )
        return queryset.none()


class AssignmentViewSet(BaseResourceViewSet):
    serializer_class = AssignmentSerializer
    permission_classes = [AssignmentPermission]
    search_fields = ["subject__name", "section__name", "teacher__first_name", "teacher__last_name"]
    ordering_fields = ["section__name", "subject__name", "teacher__last_name"]

    def get_queryset(self):
        user = self.request.user
        queryset = Assignment.objects.select_related(
            "teacher", "subject", "section", "academic_year"
        )
        if can_read_coordination_data(user):
            return queryset
        if is_teacher(user):
            return queryset.filter(teacher=user)
        return queryset.none()

    @action(detail=True, methods=["get"])
    def roster(self, request, pk=None):
        assignment = self.get_object()
        enrollments = Enrollment.objects.select_related("student", "section").filter(
            section=assignment.section, status=Enrollment.STATUS_ACTIVE
        )
        page = self.paginate_queryset(enrollments)
        serializer = EnrollmentSerializer(page, many=True)
        return self.get_paginated_response(serializer.data)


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
