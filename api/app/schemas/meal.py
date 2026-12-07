"""Refeições (06-api §7) e um validador no estilo do Form Request do Laravel.

`Rules` reproduz as regras usadas pelos Form Requests portados (required, date_format, before_or_equal:today,
integer, numeric|between|decimal, in, string|max) com as mensagens do lang/pt_BR e os `messages()`/`attributes()`
de cada request. Strings são aparadas e "" vira null (TrimStrings + ConvertEmptyStringsToNull). Cada campo para
na primeira regra que falha (as regras numéricas do Laravel já usam `bail`). Erros acumulados viram 422.
"""

import re
from datetime import date, time
from decimal import Decimal, InvalidOperation
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, model_validator

from app.core.errors import ValidationFailed
from app.core.timeutils import hhmm, iso_date, today
from app.models import MEAL_TYPES, Meal

_NUMERIC_RE = re.compile(r"^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$")
_INT_RE = re.compile(r"^[+-]?\d+$")
_DECIMAL_RE = re.compile(r"^[+-]?\d*(\.(\d*))?$")
_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
_TIME_RE = re.compile(r"^\d{1,2}:\d{2}$")


class Rules:
    def __init__(self, data: Any, attributes: dict[str, str], messages: dict[str, str] | None = None):
        self.data = data if isinstance(data, dict) else {}
        self.attributes = attributes
        self.messages = messages or {}
        self.errors: dict[str, list[str]] = {}

    # ------------------------------------------------------------------ básicos
    def attr(self, field: str) -> str:
        return self.attributes.get(field, field.replace("_", " "))

    def fail(self, field: str, rule: str, default: str) -> None:
        msg = self.messages.get(f"{field}.{rule}") or self.messages.get(f"*.{rule}") or default
        self.errors.setdefault(field, []).append(msg)
        return None

    def value(self, field: str) -> Any:
        v = self.data.get(field)
        if isinstance(v, str):
            v = v.strip()
            if v == "":
                return None
        return v

    def present(self, field: str) -> bool:
        return self.value(field) is not None

    def required(self, field: str) -> bool:
        if self.present(field):
            return True
        self.fail(field, "required", f"É obrigatória a indicação de um valor para o campo {self.attr(field)}.")
        return False

    def required_without(self, field: str, other: str) -> bool:
        if self.present(field) or self.present(other):
            return True
        self.fail(
            field, "required_without",
            f"É obrigatória a indicação de um valor para o campo {self.attr(field)} quando {self.attr(other)} não está presente.",
        )
        return False

    def check(self) -> None:
        if self.errors:
            raise ValidationFailed(self.errors)

    # ------------------------------------------------------------------ tipos
    def date(self, field: str, not_future: bool = False) -> date | None:
        v = self.value(field)
        if v is None:
            return None
        parsed = None
        if isinstance(v, str) and _DATE_RE.match(v):
            try:
                parsed = date.fromisoformat(v)
            except ValueError:
                parsed = None
        if parsed is None:
            return self.fail(field, "date_format", f"A data indicada para o campo {self.attr(field)} não respeita o formato Y-m-d.")
        if not_future and parsed > today():
            return self.fail(field, "before_or_equal", f"O campo {self.attr(field)} deve conter uma data anterior ou igual a hoje.")
        return parsed

    def time(self, field: str) -> time | None:
        v = self.value(field)
        if v is None:
            return None
        if isinstance(v, str) and _TIME_RE.match(v):
            h, m = (int(p) for p in v.split(":"))
            if h < 24 and m < 60:
                return time(h, m)
        return self.fail(field, "date_format", f"A data indicada para o campo {self.attr(field)} não respeita o formato H:i.")

    def integer(self, field: str, lo: int | None = None, hi: int | None = None) -> int | None:
        v = self.value(field)
        if v is None:
            return None
        n: int | None = None
        if isinstance(v, bool):
            n = None
        elif isinstance(v, int):
            n = v
        elif isinstance(v, float) and v.is_integer():
            n = int(v)
        elif isinstance(v, str) and _INT_RE.match(v):
            n = int(v)
        if n is None:
            return self.fail(field, "integer", f"O campo {self.attr(field)} deve conter um número inteiro.")
        if lo is not None and hi is not None and not lo <= n <= hi:
            return self.fail(field, "between", f"O campo {self.attr(field)} deve ter um valor entre {lo} e {hi}.")
        return n

    def decimal(self, field: str, lo: str, hi: str, places: int) -> Decimal | None:
        """numeric|between:lo,hi|decimal:0,places (com bail)."""
        v = self.value(field)
        if v is None:
            return None
        if isinstance(v, bool) or not isinstance(v, (int, float, str)):
            return self.fail(field, "numeric", f"O campo {self.attr(field)} deve conter um valor numérico.")
        text = repr(v) if isinstance(v, float) else str(v)
        if isinstance(v, str) and not _NUMERIC_RE.match(v):
            return self.fail(field, "numeric", f"O campo {self.attr(field)} deve conter um valor numérico.")
        try:
            d = Decimal(text)
        except InvalidOperation:
            return self.fail(field, "numeric", f"O campo {self.attr(field)} deve conter um valor numérico.")
        if not d.is_finite():
            return self.fail(field, "numeric", f"O campo {self.attr(field)} deve conter um valor numérico.")
        if not Decimal(lo) <= d <= Decimal(hi):
            return self.fail(field, "between", f"O campo {self.attr(field)} deve ter um valor entre {lo} e {hi}.")
        m = _DECIMAL_RE.match(text)
        if not m or len(m.group(2) or "") > places:
            return self.fail(field, "decimal", f"O {self.attr(field)} deve ter 0-{places} casas decimais.")
        return d

    def string(self, field: str, max_length: int) -> str | None:
        v = self.value(field)
        if v is None:
            return None
        if not isinstance(v, str):
            return self.fail(field, "string", f"O campo {self.attr(field)} deve conter texto.")
        if len(v) > max_length:
            return self.fail(field, "max", f"O campo {self.attr(field)} não deve conter mais de {max_length} caracteres.")
        return v

    def enum(self, field: str, options: tuple[str, ...], rule: str = "enum") -> str | None:
        v = self.value(field)
        if v is None:
            return None
        if not isinstance(v, str) or v not in options:
            default = (
                f"O {self.attr(field)} selecionado é inválido." if rule == "enum"
                else f"O campo {self.attr(field)} não contém um valor válido."
            )
            return self.fail(field, rule, default)
        return v


# ---------------------------------------------------------------------- entrada

MEAL_ATTRIBUTES = {
    "type": "tipo de refeição",
    "eaten_on": "data",
    "eaten_at": "horário",
    "description": "descrição",
    "calories": "calorias",
    "protein_g": "proteínas",
    "carbs_g": "carboidratos",
    "fat_g": "gorduras",
}
MEAL_MESSAGES = {
    "eaten_at.date_format": "Informe o horário no formato HH:MM.",
    "eaten_on.before_or_equal": "A data da refeição não pode ser futura.",
    "*.decimal": "Informe no máximo 1 casa decimal.",
}

MEAL_EXAMPLE = {
    "type": "lunch", "eaten_on": "2025-01-15", "eaten_at": "12:30", "description": "Arroz, feijão e frango",
    "calories": 750, "protein_g": 50.0, "carbs_g": 90.0, "fat_g": 21.0,
}


class MealIn(BaseModel):
    """Body de POST/PUT /meals (SaveMealRequest). Macros nulos viram 0."""

    model_config = ConfigDict(json_schema_extra={"examples": [MEAL_EXAMPLE]})

    type: Literal["breakfast", "morning_snack", "lunch", "afternoon_snack", "dinner", "supper"]
    eaten_on: date
    eaten_at: time
    description: str | None = None
    calories: int
    protein_g: Decimal | None = None
    carbs_g: Decimal | None = None
    fat_g: Decimal | None = None

    @model_validator(mode="before")
    @classmethod
    def _laravel_rules(cls, data: Any) -> dict[str, Any]:
        return validate_meal(data)


def validate_meal(data: Any) -> dict[str, Any]:
    r = Rules(data, MEAL_ATTRIBUTES, MEAL_MESSAGES)
    out: dict[str, Any] = {}
    if r.required("type"):
        out["type"] = r.enum("type", MEAL_TYPES)
    if r.required("eaten_on"):
        out["eaten_on"] = r.date("eaten_on", not_future=True)
    if r.required("eaten_at"):
        out["eaten_at"] = r.time("eaten_at")
    description = r.string("description", 255)
    if isinstance(data, dict) and "description" in data:  # validated() só traz chaves enviadas
        out["description"] = description
    if r.required("calories"):
        out["calories"] = r.integer("calories", 1, 5000)
    for macro in ("protein_g", "carbs_g", "fat_g"):
        out[macro] = r.decimal(macro, "0", "1000", 1)
    r.check()
    for macro in ("protein_g", "carbs_g", "fat_g"):
        if out[macro] is None:
            out[macro] = Decimal("0")
    return out


LIST_ATTRIBUTES = {"date": "data", "from": "data inicial", "to": "data final", "per_page": "itens por página"}


def validate_list_query(params: dict[str, Any]) -> dict[str, Any]:
    """ListMealsRequest: `date` (dia) ou `from`/`to` (período paginado)."""
    r = Rules(params, LIST_ATTRIBUTES, {"date.prohibits": "Informe a data ou o período (data inicial e final), não os dois."})
    out: dict[str, Any] = {"date": None, "from": None, "to": None, "per_page": None}
    if r.required_without("date", "from"):
        if r.present("date") and (r.present("from") or r.present("to")):
            r.fail("date", "prohibits", "")
        else:
            out["date"] = r.date("date")
    if r.required_without("from", "date"):
        out["from"] = r.date("from")
    if r.required_without("to", "date"):
        out["to"] = r.date("to")
        if out["to"] is not None and r.present("from"):
            start = out["from"]
            if start is None or out["to"] < start:
                r.fail("to", "after_or_equal", "O campo data final deve conter uma data posterior ou igual a data inicial.")
    out["per_page"] = r.integer("per_page", 1, 50)
    r.check()
    return out


# ---------------------------------------------------------------------- saída (MealResource)


def meal_out(meal: Meal) -> dict[str, Any]:
    return {
        "id": meal.id,
        "type": meal.type,
        "eaten_on": iso_date(meal.eaten_on),
        "eaten_at": hhmm(meal.eaten_at),
        "description": meal.description,
        "calories": meal.calories,
        "protein_g": float(meal.protein_g or 0),
        "carbs_g": float(meal.carbs_g or 0),
        "fat_g": float(meal.fat_g or 0),
        "image_url": meal.image_url,
    }

