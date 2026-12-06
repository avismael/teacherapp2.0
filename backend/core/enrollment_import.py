import csv
import io

from django.db import IntegrityError, transaction
from rest_framework.exceptions import ValidationError

from core.models import Enrollment, Student
from core.serializers import EnrollmentSerializer, StudentSerializer

MAX_BYTES = 1024 * 1024
MAX_ROWS = 1000
FIELDS = ["nie", "first_name", "last_name", "gender"]


def _error(message):
    return ValidationError({"detail": message})


def _read_rows(file):
    if file.size > MAX_BYTES:
        raise _error("Adjunta un archivo CSV de hasta 1 MB.")
    try:
        content = file.read(MAX_BYTES + 1).decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(content, newline=""), strict=True)
        if reader.fieldnames != FIELDS:
            raise _error("El encabezado debe ser: nie,first_name,last_name,gender")
        rows = {}
        for row in reader:
            line = reader.line_num
            if len(rows) >= MAX_ROWS:
                raise _error("El CSV admite hasta 1000 filas.")
            if None in row or any(value is None for value in row.values()):
                raise _error(f"Fila {line}: se esperaban cuatro columnas.")
            values = {key: value.strip() for key, value in row.items()}
            nie = values["nie"]
            if not nie or len(nie) > 20:
                raise _error(f"Fila {line}: indica un NIE válido.")
            if nie in rows:
                raise _error(f"Fila {line}: el NIE está repetido en el archivo.")
            rows[nie] = line, values
    except (UnicodeError, csv.Error) as error:
        raise _error(
            "No se pudo leer el CSV. Usa UTF-8 y separa las columnas con comas."
        ) from error
    if not rows:
        raise _error("El CSV no contiene estudiantes.")
    return rows


def _validate(serializer, line):
    if not serializer.is_valid():
        details = " ".join(
            str(message) for field in serializer.errors.values() for message in field
        )
        raise _error(f"Fila {line}: {details}")


def import_section_enrollments(section, uploads):
    if len(uploads) != 1:
        raise _error("Adjunta exactamente un archivo CSV.")
    rows = _read_rows(uploads[0])
    result = {"students_created": 0, "enrolled": 0, "already_enrolled": 0}
    try:
        with transaction.atomic():
            for nie in sorted(rows):
                line, values = rows[nie]
                student = Student.objects.filter(nie=nie).first()
                supplied = {key: value for key, value in values.items() if value}
                if "gender" in supplied:
                    supplied["gender"] = {
                        "M": Student.GENDER_MALE,
                        "F": Student.GENDER_FEMALE,
                    }.get(supplied["gender"].upper(), "")
                serializer = StudentSerializer(student, data=supplied, partial=student is not None)
                _validate(serializer, line)
                if student is None:
                    student = serializer.save()
                    result["students_created"] += 1
                if Enrollment.objects.filter(
                    student=student, section=section, status=Enrollment.STATUS_ACTIVE
                ).exists():
                    result["already_enrolled"] += 1
                    continue
                serializer = EnrollmentSerializer(
                    data={"student": student.pk, "section": section.pk}
                )
                _validate(serializer, line)
                serializer.save()
                result["enrolled"] += 1
    except IntegrityError as error:
        raise _error(
            f"Fila {line}: no se pudo guardar la matrícula. Revisa los datos y vuelve a importar."
        ) from error
    return result
