from rest_framework.exceptions import APIException
from rest_framework.views import exception_handler

DEFAULT_CODES = {
    400: "validation_error",
    401: "not_authenticated",
    403: "permission_denied",
    404: "not_found",
    405: "method_not_allowed",
    409: "conflict",
}


class PeriodClosed(APIException):
    """Escritura académica rechazada porque el período está cerrado (E5)."""

    status_code = 409
    default_detail = (
        "El período está cerrado. Reábrelo con un motivo antes de modificar notas, "
        "recuperaciones, rúbricas o evaluaciones."
    )
    default_code = "period_closed"


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return None
    data = response.data
    if isinstance(data, dict) and "detail" in data and "code" not in data:
        code = getattr(getattr(exc, "detail", None), "code", None)
        if code is None and response.status_code == 403 and "csrf" in str(exc).lower():
            code = "csrf_failed"
        data["code"] = code or DEFAULT_CODES.get(response.status_code, "error")
    return response
