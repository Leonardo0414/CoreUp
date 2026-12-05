"""Utilidades de validação reaproveitáveis pelos schemas Pydantic.

Padrão para mensagem própria de "obrigatório" (equivalente a `messages()` do Form Request):
    name: str | None = Field(default=None, validate_default=True)
    @field_validator("name")
    def _name(cls, v): return required(v, "Informe seu nome completo.")
Um `ValueError("mensagem")` levantado num validator vira `errors[campo] = ["mensagem"]` no 422.
"""

import re
from typing import Any, TypeVar

from email_validator import EmailNotValidError, validate_email

T = TypeVar("T")


def required(value: T | None, message: str) -> T:
    if value is None or (isinstance(value, str) and value.strip() == ""):
        raise ValueError(message)
    return value


def normalize_email(value: Any) -> Any:
    return value.strip().lower() if isinstance(value, str) else value


def check_email(value: str, attribute: str = "e-mail") -> str:
    try:
        validate_email(value, check_deliverability=False)
    except EmailNotValidError:
        raise ValueError(f"O campo {attribute} não contém um endereço de e-mail válido.") from None
    return value


PASSWORD_MESSAGE = "A senha deve ter ao menos 8 caracteres, com letras e números."


def check_password(value: str) -> str:
    """RN-05: Password::min(8)->letters()->numbers() e max:72."""
    if len(value) > 72:
        raise ValueError("O campo senha não deve conter mais de 72 caracteres.")
    if len(value) < 8 or not re.search(r"[^\W\d_]", value) or not re.search(r"\d", value):
        raise ValueError(PASSWORD_MESSAGE)
    return value


URL_RE = re.compile(r"^(https?://[^\s/$.?#].[^\s]*|/[^\s]*)$", re.IGNORECASE)


def check_url(value: str | None, attribute: str) -> str | None:
    """URL http(s) absoluta ou caminho relativo ("/images/..."). Vazio vira null."""
    if value is None or value.strip() == "":
        return None
    value = value.strip()
    if len(value) > 500:
        raise ValueError(f"O campo {attribute} não deve conter mais de 500 caracteres.")
    if not URL_RE.match(value):
        raise ValueError(f"O formato de URL indicado para o campo {attribute} é inválido.")
    return value


