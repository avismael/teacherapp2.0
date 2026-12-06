from rest_framework.permissions import SAFE_METHODS, BasePermission

ROLE_DIRECTOR = "director"
ROLE_SUBDIRECTOR = "subdirector"
ROLE_SECRETARY = "secretary"
ROLE_TEACHER = "teacher"

ROLE_NAMES = (ROLE_DIRECTOR, ROLE_SUBDIRECTOR, ROLE_SECRETARY, ROLE_TEACHER)
COORDINATION_ROLES = (ROLE_DIRECTOR, ROLE_SUBDIRECTOR)


def user_roles(user):
    if not getattr(user, "is_authenticated", False):
        return frozenset()
    return frozenset(user.groups.filter(name__in=ROLE_NAMES).values_list("name", flat=True))


def has_any_role(user, *roles):
    return bool(user_roles(user) & set(roles))


def can_manage_catalogs(user):
    return has_any_role(user, *COORDINATION_ROLES)


def can_manage_assignments(user):
    return has_any_role(user, *COORDINATION_ROLES)


def can_manage_enrollments(user):
    return has_any_role(user, *COORDINATION_ROLES, ROLE_SECRETARY)


def can_manage_teachers(user):
    return has_any_role(user, *COORDINATION_ROLES)


def can_read_coordination_data(user):
    return has_any_role(user, ROLE_DIRECTOR, ROLE_SUBDIRECTOR, ROLE_SECRETARY)


def is_teacher(user):
    return has_any_role(user, ROLE_TEACHER)


def is_coordination(user):
    return has_any_role(user, *COORDINATION_ROLES)


def session_permissions(user):
    return {
        "manage_catalogs": can_manage_catalogs(user),
        "manage_enrollments": can_manage_enrollments(user),
        "manage_assignments": can_manage_assignments(user),
        "manage_teachers": can_manage_teachers(user),
    }


class RolePermission(BasePermission):
    """Lectura/escritura por método, sin conceder nada por defecto."""

    read_roles = ROLE_NAMES
    write_roles = COORDINATION_ROLES

    def has_permission(self, request, view):
        if not getattr(request.user, "is_authenticated", False):
            return False
        roles = user_roles(request.user)
        allowed = self.read_roles if request.method in SAFE_METHODS else self.write_roles
        return bool(roles & set(allowed))


class CatalogPermission(RolePermission):
    read_roles = ROLE_NAMES
    write_roles = COORDINATION_ROLES


class RosterOrderPermission(RolePermission):
    read_roles = (ROLE_DIRECTOR,)
    write_roles = (ROLE_DIRECTOR,)


class EnrollmentPermission(RolePermission):
    read_roles = ROLE_NAMES
    write_roles = (*COORDINATION_ROLES, ROLE_SECRETARY)


class AssignmentPermission(RolePermission):
    read_roles = ROLE_NAMES
    write_roles = COORDINATION_ROLES


class TeacherPermission(RolePermission):
    read_roles = (ROLE_DIRECTOR, ROLE_SUBDIRECTOR, ROLE_SECRETARY)
    write_roles = COORDINATION_ROLES


class AttendancePermission(RolePermission):
    read_roles = ROLE_NAMES
    write_roles = (*COORDINATION_ROLES, ROLE_TEACHER)

    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        if getattr(view, "action", None) == "create":
            return ROLE_TEACHER in user_roles(request.user)
        return True

    def has_object_permission(self, request, view, obj):
        roles = user_roles(request.user)
        if roles & set(COORDINATION_ROLES):
            return True
        if request.method in SAFE_METHODS and ROLE_SECRETARY in roles:
            return True
        if ROLE_TEACHER not in roles:
            return False
        return obj.section.assignments.filter(teacher=request.user).exists()


class GradingPermission(RolePermission):
    """Docente y coordinación gestionan notas; Registro académico solo consulta.

    El ámbito por asignación se aplica en los querysets y en la validación de
    escritura para devolver 404 a recursos ajenos sin revelar su existencia.
    """

    read_roles = ROLE_NAMES
    write_roles = (*COORDINATION_ROLES, ROLE_TEACHER)
