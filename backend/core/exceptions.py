from rest_framework.views import exception_handler

DEFAULT_CODES = {
    400: "validation_error",
    401: "not_authenticated",
    403: "permission_denied",
    404: "not_found",
    405: "method_not_allowed",
    409: "conflict",
}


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
