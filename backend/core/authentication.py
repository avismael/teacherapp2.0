from rest_framework.authentication import SessionAuthentication


class TeachingSessionAuthentication(SessionAuthentication):
    """Sesión de Django con encabezado para que la API distinga 401 de 403."""

    def authenticate_header(self, request):
        return "Session"
