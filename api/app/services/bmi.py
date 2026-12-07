"""M01 (IMC) e M02 (faixa), RN-26 e RN-27 (porte do BmiCalculator). Também o `php_round` usado nos cálculos."""

from decimal import ROUND_HALF_UP, Decimal


def php_round(value: Decimal | float | int, places: int = 0) -> float:
    """round() do PHP: metade para longe do zero (o round() do Python arredonda para o par)."""
    d = value if isinstance(value, Decimal) else Decimal(repr(value) if isinstance(value, float) else value)
    return float(d.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP))


def php_round_int(value: Decimal | float | int) -> int:
    return int(php_round(value, 0))


def calculate(weight_kg: Decimal | float | None, height_m: Decimal | float | None) -> float | None:
    if weight_kg is None or height_m is None or float(height_m) <= 0:
        return None
    return php_round(Decimal(str(weight_kg)) / (Decimal(str(height_m)) ** 2), 1)


def category(bmi: float | None) -> str | None:
    """Compara o IMC já arredondado (M02)."""
    if bmi is None:
        return None
    if bmi < 18.5:
        return "underweight"
    if bmi < 25.0:
        return "normal"
    if bmi < 30.0:
        return "overweight"
    return "obese"
