"""Cálculo decimal de notas (E3).

Módulo puro: no importa modelos de Django para que las funciones de cálculo
puedan probarse con ejemplos de frontera sin base de datos. Usa `Decimal` y
`ROUND_HALF_UP` según las reglas académicas aprobadas.
"""

from decimal import ROUND_HALF_UP, Decimal, InvalidOperation

DEFAULT_SCALE_MIN = Decimal("0.00")
DEFAULT_SCALE_MAX = Decimal("10.00")
DEFAULT_DECIMAL_PLACES = 2
DEFAULT_PASSING_GRADE = Decimal("6.00")

# La recuperación nunca puede superar la nota de aprobación.
RECOVERY_CAP = DEFAULT_PASSING_GRADE

HUNDRED = Decimal("100")


def quantize_places(value, decimal_places=DEFAULT_DECIMAL_PLACES):
    """Redondea a `decimal_places` con mitad hacia arriba (ROUND_HALF_UP)."""
    quantum = Decimal(1).scaleb(-decimal_places)
    return Decimal(value).quantize(quantum, rounding=ROUND_HALF_UP)


def period_total(evaluations, grades):
    """Total de un período: Σ(nota × peso) / 100.

    `evaluations` es un iterable de pares `(evaluation_id, weight)` con pesos
    Decimal. `grades` es un mapeo `{evaluation_id: Decimal | None}`.

    Devuelve `None` (período pendiente) cuando falta la nota de alguna
    evaluación o cuando los pesos no suman exactamente 100.
    """
    rows = list(evaluations)
    if not rows:
        return None
    weights = [Decimal(weight) for _, weight in rows]
    if sum(weights, Decimal("0")) != HUNDRED:
        return None
    values = []
    for evaluation_id, _ in rows:
        value = grades.get(evaluation_id)
        if value is None:
            return None
        values.append(Decimal(value))
    numerator = sum(
        (Decimal(value) * weight for value, weight in zip(values, weights, strict=True)),
        Decimal("0"),
    )
    return numerator / HUNDRED


def rubric_score(criteria_with_levels):
    """Nota de una rúbrica: Σ(nivel.points × criterio.weight) / 100.

    `criteria_with_levels` es un iterable de pares `(weight, points)` con
    Decimal. Devuelve el resultado redondeado a 2 decimales (mitad hacia
    arriba) o `None` si no hay criterios.
    """
    rows = list(criteria_with_levels)
    if not rows:
        return None
    numerator = sum((Decimal(points) * Decimal(weight) for weight, points in rows), Decimal("0"))
    return quantize_places(numerator / HUNDRED, DEFAULT_DECIMAL_PLACES)


def apply_recovery(subtotal, recovery, passing=DEFAULT_PASSING_GRADE):
    """Aplica la recuperación aprobada al subtotal de un período.

    Si el subtotal es menor que `passing` y existe recuperación, devuelve
    `max(subtotal, min(recovery, RECOVERY_CAP))`; en otro caso devuelve el
    subtotal sin cambios. Null-safe para subtotal y recuperación.
    """
    if subtotal is None:
        return None
    subtotal = Decimal(subtotal)
    if recovery is None:
        return subtotal
    if subtotal >= Decimal(passing):
        return subtotal
    return max(subtotal, min(Decimal(recovery), RECOVERY_CAP))


def assignment_final(
    period_totals,
    passing_grade=DEFAULT_PASSING_GRADE,
    decimal_places=DEFAULT_DECIMAL_PLACES,
    total_periods=None,
):
    """Promedia los totales de los períodos y redondea solo aquí.

    `period_totals` es un iterable de `Decimal | None`. Devuelve la tupla
    `(final, passed)` con el promedio redondeado a `decimal_places` (mitad
    hacia arriba) y el resultado informativo de aprobación, o `None` si falta
    algún período o no hay períodos.

    `total_periods` fija el denominador (el total de períodos que define
    Dirección); el promedio es Σ(totales) / total_periods. Si es None o 0 se
    usa la cantidad de períodos presentes.
    """
    totals = list(period_totals)
    if not totals:
        return None
    periods = int(total_periods or 0) or len(totals)
    if len(totals) != periods:
        return None
    if any(total is None for total in totals):
        return None
    average = sum((Decimal(total) for total in totals), Decimal("0")) / Decimal(periods)
    final = quantize_places(average, decimal_places)
    passed = final >= Decimal(passing_grade)
    return final, passed


def validate_grade_value(
    value,
    scale_min=DEFAULT_SCALE_MIN,
    scale_max=DEFAULT_SCALE_MAX,
    decimal_places=DEFAULT_DECIMAL_PLACES,
):
    """Valida una nota contra escala y precisión. Devuelve un mensaje o None.

    `None` (pendiente) siempre es válido. El valor debe estar dentro de la
    escala y tener como máximo `decimal_places` decimales.
    """
    if value is None:
        return None
    try:
        parsed = Decimal(value)
    except InvalidOperation, TypeError, ValueError:
        return "La nota debe ser un número válido."
    if parsed < scale_min or parsed > scale_max:
        return f"La nota debe estar entre {scale_min} y {scale_max}."
    quantum = Decimal(1).scaleb(-decimal_places)
    if parsed != parsed.quantize(quantum):
        return f"La nota no puede tener más de {decimal_places} decimales."
    return None


def validate_weight(value, decimal_places=DEFAULT_DECIMAL_PLACES):
    """Valida un peso porcentual: 0 < peso <= 100 con la precisión indicada."""
    try:
        parsed = Decimal(value)
    except InvalidOperation, TypeError, ValueError:
        return "El peso debe ser un número válido."
    if not (Decimal("0") < parsed <= HUNDRED):
        return "El peso debe ser mayor que 0 y no superar 100."
    quantum = Decimal(1).scaleb(-decimal_places)
    if parsed != parsed.quantize(quantum):
        return f"El peso no puede tener más de {decimal_places} decimales."
    return None
