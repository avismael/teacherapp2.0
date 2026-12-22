"""Dashboard accionable: asistencia de hoy, contenidos y notas por rol."""

from datetime import datetime

from django.contrib.auth import get_user_model
from django.db.models import Count
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from core.curriculum import linked_assignments, visible_trackable_order
from core.models import (
    Assignment,
    AttendanceSession,
    ContentPlan,
    ContentProgress,
    Enrollment,
    Grade,
    Period,
    Section,
    Student,
)
from core.permissions import ROLE_TEACHER, RolePermission, user_roles

User = get_user_model()

SHIFT_VALUES = ("morning", "afternoon")
SHIFT_LABELS = {"morning": "Mañana", "afternoon": "Tarde"}
ENTRY_STATUSES = ("present", "absent", "permission", "escape")
STATUS_WITH_PENDING = (*ENTRY_STATUSES, "pending")
GENDERS = ("male", "female", "unspecified")


def parse_date(raw):
    if not raw:
        return timezone.localdate(), None
    try:
        return datetime.strptime(raw, "%Y-%m-%d").date(), None
    except TypeError, ValueError:
        return None, "La fecha debe tener formato AAAA-MM-DD."


def parse_shift(raw):
    if not raw:
        return ("morning" if timezone.localtime().hour < 12 else "afternoon"), None
    if raw not in SHIFT_VALUES:
        return None, "El turno debe ser morning o afternoon."
    return raw, None


def active_by_section(section_ids):
    if not section_ids:
        return {}
    return dict(
        Enrollment.objects.filter(section_id__in=section_ids, status=Enrollment.STATUS_ACTIVE)
        .values_list("section_id")
        .annotate(total=Count("id"))
        .values_list("section_id", "total")
    )


def gender_by_section(section_ids):
    """Distribución M/F de las matrículas activas por sección."""
    result = {section_id: {gender: 0 for gender in GENDERS} for section_id in section_ids}
    if not section_ids:
        return result
    rows = (
        Enrollment.objects.filter(section_id__in=section_ids, status=Enrollment.STATUS_ACTIVE)
        .values_list("section_id", "student__gender")
        .annotate(total=Count("id"))
    )
    for section_id, gender, total in rows:
        bucket = result.setdefault(section_id, {item: 0 for item in GENDERS})
        bucket[gender if gender in GENDERS else "unspecified"] += total
    return result


def empty_gender_counts():
    return {status_name: {gender: 0 for gender in GENDERS} for status_name in STATUS_WITH_PENDING}


def sessions_by_section(section_ids, date, shift):
    if not section_ids:
        return {}
    sessions = AttendanceSession.objects.filter(
        section_id__in=section_ids, date=date, shift=shift
    ).prefetch_related("attendance_entries__enrollment__student")
    return {session.section_id: session for session in sessions}


def attendance_counts(session, gender_totals):
    counts = {name: 0 for name in ENTRY_STATUSES}
    by_gender = empty_gender_counts()
    by_gender["pending"] = {gender: gender_totals.get(gender, 0) for gender in GENDERS}
    if session is not None:
        for entry in session.attendance_entries.all():
            if entry.enrollment.status != Enrollment.STATUS_ACTIVE:
                continue
            status = entry.status
            if status not in counts:
                continue
            gender = entry.enrollment.student.gender
            if gender not in GENDERS:
                gender = "unspecified"
            counts[status] += 1
            by_gender[status][gender] += 1
            by_gender["pending"][gender] -= 1
    for gender in GENDERS:
        by_gender["pending"][gender] = max(by_gender["pending"][gender], 0)
    counts["pending"] = sum(by_gender["pending"].values())
    return counts, by_gender


def teacher_block(user, date, shift):
    assignments = list(
        Assignment.objects.filter(teacher=user).select_related(
            "subject", "section__academic_year", "academic_year"
        )
    )
    if not assignments:
        return {
            "attendance": [],
            "contents": [],
            "grading": [],
            "totals": {"students": 0, "sections": 0},
            "gender_totals": empty_gender_counts(),
        }
    sections = {}
    section_subjects = {}
    first_assignment = {}
    for assignment in assignments:
        sections.setdefault(assignment.section_id, assignment.section)
        section_subjects.setdefault(assignment.section_id, set()).add(assignment.subject.name)
        first_assignment.setdefault(assignment.section_id, assignment.pk)
    section_ids = list(sections)
    active = active_by_section(section_ids)
    section_genders = gender_by_section(section_ids)
    sessions = sessions_by_section(section_ids, date, shift)
    attendance = []
    for section_id, section in sections.items():
        total = active.get(section_id, 0)
        session = sessions.get(section_id)
        counts, by_gender = attendance_counts(session, section_genders.get(section_id, {}))
        attendance.append(
            {
                "section": section_id,
                "section_name": str(section),
                "subjects": sorted(section_subjects[section_id]),
                "assignment": first_assignment[section_id],
                "registered": session is not None,
                "complete": session is not None and counts["pending"] == 0,
                "session": session.pk if session else None,
                "counts": counts,
                "by_gender": by_gender,
                "total": total,
            }
        )

    contents = []
    plans = (
        ContentPlan.objects.filter(owner=user)
        .select_related("subject", "academic_year")
        .prefetch_related("nodes")
    )
    for plan in plans:
        plan_assignments = list(linked_assignments(plan))
        if not plan_assignments:
            continue
        leaves = visible_trackable_order(plan)
        if not leaves:
            continue
        progress = {
            (row.node_id, row.assignment_id): row.status
            for row in ContentProgress.objects.filter(
                node__plan=plan, assignment__in=plan_assignments
            )
        }
        section_rows = []
        for assignment in plan_assignments:
            completed = sum(
                1 for leaf in leaves if progress.get((leaf.pk, assignment.pk)) == "completed"
            )
            in_progress = [
                leaf.title
                for leaf in leaves
                if progress.get((leaf.pk, assignment.pk)) == "in_progress"
            ]
            section_rows.append(
                {
                    "assignment": assignment.pk,
                    "section_name": str(assignment.section),
                    "completed": completed,
                    "total": len(leaves),
                    "in_progress": in_progress,
                }
            )
        contents.append(
            {
                "plan": plan.pk,
                "subject_name": plan.subject.name,
                "grade": plan.grade,
                "academic_year_name": plan.academic_year.name,
                "sections": section_rows,
            }
        )

    grading = []
    periods = Period.objects.filter(assignment__teacher=user, closed=False).select_related(
        "assignment__subject", "assignment__section"
    )
    for period in periods:
        evaluations = period.evaluations.count()
        if not evaluations:
            continue
        total = (
            evaluations
            * Enrollment.objects.filter(
                section=period.assignment.section, status=Enrollment.STATUS_ACTIVE
            ).count()
        )
        if not total:
            continue
        captured = Grade.objects.filter(
            evaluation__period=period,
            enrollment__status=Enrollment.STATUS_ACTIVE,
            value__isnull=False,
        ).count()
        missing = max(total - captured, 0)
        grading.append(
            {
                "period": period.pk,
                "assignment": period.assignment_id,
                "period_name": period.name,
                "subject_name": period.assignment.subject.name,
                "section_name": str(period.assignment.section),
                "captured": captured,
                "total": total,
                "missing": missing,
            }
        )
    summary_gender = empty_gender_counts()
    for row in attendance:
        for row_status in STATUS_WITH_PENDING:
            for gender in GENDERS:
                summary_gender[row_status][gender] += row["by_gender"][row_status][gender]
    return {
        "attendance": attendance,
        "contents": contents,
        "grading": grading,
        "totals": {
            "students": sum(row["total"] for row in attendance),
            "sections": len([row for row in attendance if row["total"]]),
        },
        "gender_totals": summary_gender,
    }


def coordination_block(date, shift):
    sections = list(Section.objects.select_related("academic_year").all())
    section_ids = [section.pk for section in sections]
    active = active_by_section(section_ids)
    section_genders = gender_by_section(section_ids)
    sessions = sessions_by_section(section_ids, date, shift)
    attendance = []
    alerts = []
    for section in sections:
        total = active.get(section.pk, 0)
        if not total:
            continue
        session = sessions.get(section.pk)
        counts, by_gender = attendance_counts(session, section_genders.get(section.pk, {}))
        row = {
            "section": section.pk,
            "section_name": str(section),
            "registered": session is not None,
            "complete": session is not None and counts["pending"] == 0,
            "session": session.pk if session else None,
            "counts": counts,
            "by_gender": by_gender,
            "total": total,
        }
        attendance.append(row)
        if session is None:
            alerts.append(
                {
                    "section": section.pk,
                    "section_name": str(section),
                    "reason": "attendance_missing",
                }
            )

    gender_totals = empty_gender_counts()
    for row in attendance:
        for row_status in STATUS_WITH_PENDING:
            for gender in GENDERS:
                gender_totals[row_status][gender] += row["by_gender"][row_status][gender]

    # Desglose por género de los estudiantes con matrícula activa: es la
    # estadística que el centro reporta, no solo el total.
    active_students = Enrollment.objects.filter(status=Enrollment.STATUS_ACTIVE).values(
        "student_id"
    )
    gender_rows = (
        Student.objects.filter(pk__in=active_students).values("gender").annotate(total=Count("pk"))
    )
    students_by_gender = {gender: 0 for gender in GENDERS}
    for row in gender_rows:
        key = row["gender"] if row["gender"] in GENDERS else "unspecified"
        students_by_gender[key] += row["total"]

    totals = {
        "students": Enrollment.objects.filter(status=Enrollment.STATUS_ACTIVE)
        .values("student_id")
        .distinct()
        .count(),
        "students_female": students_by_gender["female"],
        "students_male": students_by_gender["male"],
        "students_unspecified": students_by_gender["unspecified"],
        "sections": Section.objects.count(),
        "teachers": User.objects.filter(groups__name=ROLE_TEACHER, is_active=True)
        .distinct()
        .count(),
        "assignments": Assignment.objects.count(),
    }

    open_periods = list(
        Period.objects.filter(closed=False).select_related(
            "assignment__subject", "assignment__section"
        )
    )
    open_rows = []
    pending_grades = 0
    for period in open_periods:
        evaluations = period.evaluations.count()
        if not evaluations:
            continue
        total = (
            evaluations
            * Enrollment.objects.filter(
                section=period.assignment.section, status=Enrollment.STATUS_ACTIVE
            ).count()
        )
        if not total:
            continue
        captured = Grade.objects.filter(
            evaluation__period=period,
            enrollment__status=Enrollment.STATUS_ACTIVE,
            value__isnull=False,
        ).count()
        missing = max(total - captured, 0)
        pending_grades += missing
        open_rows.append(
            {
                "period": period.pk,
                "assignment": period.assignment_id,
                "period_name": period.name,
                "subject_name": period.assignment.subject.name,
                "section_name": str(period.assignment.section),
                "captured": captured,
                "total": total,
                "missing": missing,
            }
        )

    return {
        "totals": totals,
        "gender_totals": gender_totals,
        "attendance": attendance,
        "alerts": alerts,
        "periods": {
            "open": len(open_periods),
            "closed": Period.objects.filter(closed=True).count(),
            "pending_grades": pending_grades,
            "open_periods": sorted(
                open_rows,
                key=lambda row: (row["section_name"], row["subject_name"], row["period_name"]),
            ),
        },
    }


ONLY_PARTS = ("attendance", "contents", "grading")


def parse_only(raw):
    """Módulos solicitados (carga independiente de Inicio). Vacío = payload completo."""
    if not raw:
        return None, None
    parts = {item.strip() for item in raw.split(",") if item.strip()}
    if not parts or not parts <= set(ONLY_PARTS):
        return None, "Indica un módulo válido: attendance, contents o grading."
    return parts, None


def filter_teacher_block(block, parts):
    if parts is None:
        return block
    filtered = dict(block)
    if "attendance" not in parts:
        filtered["attendance"] = []
    if "contents" not in parts:
        filtered["contents"] = []
    if "grading" not in parts:
        filtered["grading"] = []
    return filtered


def filter_coordination_block(block, parts):
    if parts is None:
        return block
    filtered = dict(block)
    if "attendance" not in parts:
        filtered["attendance"] = []
        filtered["alerts"] = []
    if "grading" not in parts:
        filtered["periods"] = {**block["periods"], "open_periods": []}
    return filtered


class DashboardView(APIView):
    permission_classes = [RolePermission]

    def get(self, request):
        date, date_error = parse_date(request.query_params.get("date"))
        if date_error:
            return Response({"date": date_error}, status=status.HTTP_400_BAD_REQUEST)
        shift, shift_error = parse_shift(request.query_params.get("shift"))
        if shift_error:
            return Response({"shift": shift_error}, status=status.HTTP_400_BAD_REQUEST)
        parts, only_error = parse_only(request.query_params.get("only"))
        if only_error:
            return Response({"only": only_error}, status=status.HTTP_400_BAD_REQUEST)

        payload = {
            "date": date.isoformat(),
            "shift": shift,
            "shift_label": SHIFT_LABELS[shift],
            "teacher": None,
            "coordination": None,
        }
        roles = user_roles(request.user)
        if ROLE_TEACHER in roles:
            payload["teacher"] = filter_teacher_block(
                teacher_block(request.user, date, shift), parts
            )
        if roles & {"director", "subdirector", "secretary"}:
            payload["coordination"] = filter_coordination_block(
                coordination_block(date, shift), parts
            )
        return Response(payload)
