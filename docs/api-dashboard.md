# Contrato — Dashboard de inicio

`GET /api/dashboard/?date=AAAA-MM-DD&shift=morning|afternoon` (sesión y CSRF de [E1](api-e1.md)). Devuelve información accionable según el rol. No crea datos ni modifica registros.

## Parámetros y permisos

- `date` opcional: por defecto hoy. Formato inválido → 400.
- `shift` opcional: `morning` o `afternoon`; por defecto, mañana si la hora local es anterior a las 12:00 y tarde en caso contrario. Otro valor → 400.
- `only` opcional: `attendance`, `contents`, `grading` (o lista separada por comas) para cargar por módulo en el Inicio del docente; las listas no solicitadas vienen vacías y los totales se conservan. Sin `only` la respuesta es completa. Otro valor → 400.
- Requiere rol académico (`teacher`, `director`, `subdirector` o `secretary`). Anónimo → 401; cuenta sin rol → 403.
- Un usuario con varios roles recibe ambos bloques. El ámbito docente se limita a sus asignaciones; coordinación y registro académico ven el panorama institucional.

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
      "by_gender": {
        "present": {"male": 12, "female": 13, "unspecified": 0},
        "absent": {"male": 1, "female": 1, "unspecified": 0},
        "permission": {"male": 0, "female": 1, "unspecified": 0},
        "escape": {"male": 0, "female": 0, "unspecified": 0},
        "pending": {"male": 1, "female": 1, "unspecified": 0}
      },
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
      "period": 4, "assignment": 11, "period_name": "Trimestre 1", "subject_name": "Matemática",
      "section_name": "1° A (2026)", "captured": 40, "total": 60, "missing": 20
    }],
    "totals": {"students": 30, "sections": 1},
    "gender_totals": {
      "present": {"male": 12, "female": 13, "unspecified": 0},
      "absent": {"male": 1, "female": 1, "unspecified": 0},
      "permission": {"male": 0, "female": 1, "unspecified": 0},
      "escape": {"male": 0, "female": 0, "unspecified": 0},
      "pending": {"male": 1, "female": 1, "unspecified": 0}
    }
  },
  "coordination": {
    "totals": {"students": 210, "sections": 8, "teachers": 14, "assignments": 52},
    "gender_totals": {
      "present": {"male": 95, "female": 105, "unspecified": 2},
      "absent": {"male": 4, "female": 3, "unspecified": 0},
      "permission": {"male": 1, "female": 1, "unspecified": 0},
      "escape": {"male": 0, "female": 0, "unspecified": 0},
      "pending": {"male": 5, "female": 4, "unspecified": 1}
    },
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

Los bloques son `null` cuando el rol no aplica. `teacher` es `null` para coordinación/registro académico sin rol docente; `coordination` es `null` para un docente sin rol de coordinación/registro académico.

## Semántica

- **Asistencia por sección:** una jornada es única por sección, fecha y turno; si el docente tiene varias materias en la misma sección, se muestra una sola fila con `subjects`. `pending` son estudiantes activos sin estado en la jornada. `registered` indica que existe jornada; `complete` que no quedan pendientes.
- **Contenidos:** usa el programa único por docente/materia/grado/año. `completed`/`total` cuentan hojas activas (temas sin subtemas o subtemas). `in_progress` lista títulos en desarrollo. No incluye asistencia.
- **Notas:** solo períodos abiertos con evaluaciones y `total` > 0. `captured` son notas con valor registrado (no nulas) de matrículas activas; `total` = evaluaciones × matrículas activas; `missing` = `total` − `captured`. Un 0.00 válido cuenta como registrada; una celda pendiente no. `assignment` permite abrir la libreta de notas de esa materia; los períodos cerrados no aparecen como trabajo pendiente.
- **Coordinación:** conteos institucionales, asistencia de secciones con matrícula activa, alertas de secciones sin jornada para la fecha/turno y resumen de períodos con notas pendientes.
- **Género:** cada fila incluye `by_gender` por estado; el bloque docente agrega `totals` y `gender_totals` para las tarjetas resumen, y coordinación agrega `gender_totals`. La interfaz de coordinación muestra una tabla por sección con Total y M/F por estado, más una fila de Total general. Los estudiantes sin género aparecen como `unspecified` («No especificado»); no se reparten entre M/F. El desglose usa el dato actual del estudiante.
- El dashboard de coordinación ofrece **Copiar resumen institucional** con fecha, turno, totales M/F por estado y detalle por sección.

El frontend usa esta respuesta para el dashboard de **Inicio**; no recalcula totales oficiales ni inventa valores para pendientes. El Inicio docente carga los tres módulos con `only=` en paralelo (la asistencia depende de fecha y turno; contenidos y calificaciones no se recargan al cambiarlos), guarda una secuencia por módulo para descartar respuestas viejas y ofrece reintento por módulo.
