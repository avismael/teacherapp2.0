from django.http import JsonResponse


def csrf_failure(request, reason=""):
    return JsonResponse(
        {
            "detail": "La verificación de seguridad falló. Recarga la página e inténtalo de nuevo.",
            "code": "csrf_failed",
        },
        status=403,
    )
