from django.contrib.auth import authenticate, get_user_model, login, logout
from django.middleware.csrf import get_token, rotate_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from core.models import AcademicYear, Assignment, Enrollment, Section, Student, Subject
from core.pagination import StandardPagination
from core.permissions import (
    ROLE_TEACHER,
    AssignmentPermission,
    CatalogPermission,
    EnrollmentPermission,
    TeacherPermission,
    can_read_coordination_data,
    is_teacher,
    session_permissions,
    user_roles,
)
from core.serializers import (
    AcademicYearSerializer,
    AssignmentSerializer,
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
