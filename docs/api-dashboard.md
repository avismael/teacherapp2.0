# Contrato — Dashboard de inicio

`GET /api/dashboard/?date=AAAA-MM-DD&shift=morning|afternoon` (sesión y CSRF de [E1](api-e1.md)). Devuelve información accionable según el rol. No crea datos ni modifica registros.

## Parámetros y permisos

- `date` opcional: por defecto hoy. Formato inválido → 400.
- `shift` opcional: `morning` o `afternoon`; por defecto, mañana si la hora local es anterior a las 12:00 y tarde en caso contrario. Otro valor → 400.
- Requiere rol académico (`teacher`, `director`, `subdirector` o `secretary`). Anónimo → 401; cuenta sin rol → 403.
- Un usuario con varios roles recibe ambos bloques. El ámbito docente se limita a sus asignaciones; coordinación y secretaría ven el panorama institucional.

## Respuesta

```json
{
  "date": "2026-10-31",
  "shift": "morning",
  "shift_label": "Mañana",
  "teacher": {
    "attendance": [{
      "section": 1, "section_name": "1° A (2026)", "subjects": ["Matemática"],
      "assignment": 11, "registered": true, "complete": false, "session": 5,
      "counts": {"present": 25, "absent": 2, "permission": 1, "escape": 0, "pending": 2},
      "total": 30
    }],
    "contents": [{
      "plan": 3, "subject_name": "Matemática", "grade": "1°", "academic_year_name": "2026",
      "sections": [{
        "assignment": 11, "section_name": "1° A (2026)",
        "completed": 4, "total": 6, "in_progress": ["Ecuaciones con fracciones"]
      }]
    }],
    "grading": [{
      "period": 4, "period_name": "Trimestre 1", "subject_name": "Matemática",
      "section_name": "1° A (2026)", "captured": 40, "total": 60
    }]
  },
  "coordination": {
    "totals": {"students": 210, "sections": 8, "teachers": 14, "assignments": 52},
    "attendance": [{
      "section": 1, "section_name": "1° A (2026)", "registered": true, "complete": false,
      "session": 5, "counts": {"present": 25, "absent": 2, "permission": 1, "escape": 0, "pending": 2},
      "total": 30
    }],
    "alerts": [{"section": 2, "section_name": "1° B (2026)", "reason": "attendance_missing"}],
    "periods": {
      "open": 3, "closed": 5, "pending_grades": 42,
      "open_periods": [{
        "period": 4, "period_name": "Trimestre 1", "subject_name": "Matemática",
        "section_name": "1° A (2026)", "captured": 40, "total": 60, "missing": 20
      }]
    }
  }
}
```

Los bloques son `null` cuando el rol no aplica. `teacher` es `null` para coordinación/secretaría sin rol docente; `coordination` es `null` para un docente sin rol de coordinación/secretaría.

## Semántica

- **Asistencia por sección:** una jornada es única por sección, fecha y turno; si el docente tiene varias materias en la misma sección, se muestra una sola fila con `subjects`. `pending` son estudiantes activos sin estado en la jornada. `registered` indica que existe jornada; `complete` que no quedan pendientes.
- **Contenidos:** usa el programa único por docente/materia/grado/año. `completed`/`total` cuentan hojas activas (temas sin subtemas o subtemas). `in_progress` lista títulos en desarrollo. No incluye asistencia.
- **Notas:** solo períodos abiertos con evaluaciones; `captured` son notas registradas de matrículas activas y `total` = evaluaciones × matrículas activas.
- **Coordinación:** conteos institucionales, asistencia de secciones con matrícula activa, alertas de secciones sin jornada para la fecha/turno y resumen de períodos con notas pendientes.
- No se incluye desglose por género: el modelo de estudiante de TeacherApp 2.0 no lo registra.

El frontend usa esta respuesta para el dashboard de **Inicio**; no recalcula totales oficiales ni inventa valores para pendientes.
