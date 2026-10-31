from django.db import connection
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

SERVICE = "teacherapp-api"
VERSION = "0.1.0"


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def health(request):
    return Response({"status": "ok", "service": SERVICE, "version": VERSION})


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def ready(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            available = cursor.fetchone() == (1,)
    except Exception:
        # El contrato nunca incluye detalles de conexión, credenciales ni excepciones.
        available = False
    return Response(
        {
            "status": "ok" if available else "unavailable",
            "service": SERVICE,
            "version": VERSION,
            "database": "ok" if available else "unavailable",
        },
        status=200 if available else 503,
    )


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def overview(request):
    return Response(
        {"name": SERVICE, "stage": "E0", "version": VERSION, "demo": True},
    )
