"""Tratamento central de erros no formato do Laravel (06-api.md §1.1 e §16).

Serviços e routers levantam as exceções abaixo; os handlers registrados em
`register_exception_handlers(app)` convertem tudo para JSON com `message`.

    raise NotFound()                       -> 404 {"message": "Registro não encontrado."}
    raise Conflict("Esta sessão já foi finalizada.")      -> 409
    raise Forbidden("Não é possível excluir a meta principal.") -> 403
    raise_validation("email", "E-mail ou senha inválidos.")    -> 422 {"message", "errors"}
"""

from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

# --------------------------------------------------------------------------- exceções


class ApiError(Exception):
    status_code = 400
    default_message = "Erro."

    def __init__(self, message: str | None = None):
        self.message = message or self.default_message
        super().__init__(self.message)


class Unauthenticated(ApiError):
    status_code = 401
    default_message = "Unauthenticated."


class Forbidden(ApiError):
    status_code = 403
    default_message = "Esta ação não é permitida."


class NotFound(ApiError):
    status_code = 404
    default_message = "Registro não encontrado."


class Conflict(ApiError):
    status_code = 409
    default_message = "Conflito de estado."


class ValidationFailed(ApiError):
    """422 no padrão Laravel. `errors` = {"campo": ["mensagem", ...]}."""

    status_code = 422

    def __init__(self, errors: dict[str, list[str]], message: str | None = None):
        self.errors = errors
        super().__init__(message or summary_message(errors))


def raise_validation(field: str, message: str) -> None:
    """Atalho para validação feita no serviço: `raise_validation("email", "Já cadastrado.")`."""
    raise ValidationFailed({field: [message]})


def summary_message(errors: dict[str, list[str]]) -> str:
    """Igual ao Laravel: primeira mensagem + "(e mais N erro(s))"."""
    messages = [m for msgs in errors.values() for m in msgs]
    if not messages:
        return "Os dados informados são inválidos."
    rest = len(messages) - 1
    if rest == 0:
        return messages[0]
    return f"{messages[0]} (e mais {rest} {'erro' if rest == 1 else 'erros'})"


# --------------------------------------------------------------------------- tradução Pydantic -> pt-BR

# Nomes de campo em pt-BR (equivalente a `attributes` do lang/pt_BR do Laravel).
# Routers podem acrescentar entradas com `ATTRIBUTES.update({...})`.
ATTRIBUTES: dict[str, str] = {
    "name": "nome",
    "email": "e-mail",
    "password": "senha",
    "password_confirmation": "confirmação de senha",
    "goal": "objetivo",
    "remember": "lembrar de mim",
    "token": "código de redefinição",
    "description": "descrição",
    "title": "título",
    "type": "tipo",
    "date": "data",
    "time": "hora",
    "status": "estado",
    "gender": "gênero",
    "search": "busca",
    "muscle_group": "grupo muscular",
    "muscle_groups": "grupos musculares",
    "workout_id": "treino",
    "unit": "unidade",
    "tips": "dicas",
    "is_active": "ativo",
    "role": "função",
    "page": "página",
    "per_page": "itens por página",
}


def _attribute(field: str) -> str:
    last = field.split(".")[-1]
    return ATTRIBUTES.get(field) or ATTRIBUTES.get(last) or last.replace("_", " ")


def _translate(err: dict[str, Any], field: str) -> str:
    t = err.get("type", "")
    ctx = err.get("ctx") or {}
    attr = _attribute(field)

    if t in ("value_error", "assertion_error"):
        # Mensagem customizada levantada em validators (ValueError("...")).
        msg = str(ctx.get("error") or err.get("msg", ""))
        return msg.removeprefix("Value error, ").removeprefix("Assertion failed, ")
    if t == "missing":
        return f"O campo {attr} é obrigatório."
    if t in ("string_type",):
        return f"O campo {attr} deve conter texto."
    if t == "string_too_short":
        return f"O campo {attr} deve conter no mínimo {ctx.get('min_length')} caracteres."
    if t == "string_too_long":
        return f"O campo {attr} não deve conter mais de {ctx.get('max_length')} caracteres."
    if t == "string_pattern_mismatch":
        return f"O formato do valor para o campo {attr} é inválido."
    if t in ("int_type", "int_parsing", "int_from_float"):
        return f"O campo {attr} deve conter um número inteiro."
    if t in ("float_type", "float_parsing", "decimal_type", "decimal_parsing"):
        return f"O campo {attr} deve conter um número."
    if t in ("bool_type", "bool_parsing"):
        return f"O campo {attr} deve conter o valor verdadeiro ou falso."
    if t in ("greater_than_equal", "greater_than"):
        v = ctx.get("ge", ctx.get("gt"))
        return f"O campo {attr} deve ser {'maior ou igual a' if t.endswith('equal') else 'maior que'} {v}."
    if t in ("less_than_equal", "less_than"):
        v = ctx.get("le", ctx.get("lt"))
        return f"O campo {attr} deve ser {'menor ou igual a' if t.endswith('equal') else 'menor que'} {v}."
    if t in ("literal_error", "enum"):
        return f"O campo {attr} não contém um valor válido."
    if t in ("list_type", "tuple_type", "set_type"):
        return f"O campo {attr} deve conter uma lista."
    if t == "too_short":
        return f"O campo {attr} deve conter no mínimo {ctx.get('min_length')} elementos."
    if t == "too_long":
        return f"O campo {attr} não deve conter mais de {ctx.get('max_length')} elementos."
    if t in ("dict_type", "model_type", "model_attributes_type"):
        return f"O campo {attr} deve ser um objeto."
    if t in ("date_type", "date_parsing", "date_from_datetime_parsing", "date_from_datetime_inexact"):
        return f"O campo {attr} não contém uma data válida."
    if t in ("datetime_type", "datetime_parsing", "datetime_from_date_parsing"):
        return f"O campo {attr} não contém uma data e hora válida."
    if t in ("time_type", "time_parsing"):
        return f"O campo {attr} não contém um horário válido."
    if t.startswith("url_"):
        return f"O formato de URL indicado para o campo {attr} é inválido."
    if t == "json_invalid":
        return "O corpo da requisição não é um JSON válido."
    if t == "extra_forbidden":
        return f"O campo {attr} não é permitido."
    if "email" in t or (t == "value_error" and "email" in str(err.get("msg", "")).lower()):
        return f"O campo {attr} não contém um endereço de e-mail válido."
    return f"O campo {attr} é inválido."


def pydantic_errors_to_laravel(errors: list[dict[str, Any]]) -> dict[str, list[str]]:
    """loc ("body", "muscle_groups", 0, "id") -> campo "muscle_groups.0.id" (notação do Laravel)."""
    result: dict[str, list[str]] = {}
    for err in errors:
        loc = [str(p) for p in err.get("loc", ())]
        if loc and loc[0] in ("body", "query", "path", "header", "cookie"):
            loc = loc[1:]
        field = "body" if err.get("type") == "json_invalid" else (".".join(loc) or "body")
        msg = _translate(err, field)
        bucket = result.setdefault(field, [])
        if msg not in bucket:
            bucket.append(msg)
    return result


# --------------------------------------------------------------------------- handlers

_HTTP_MESSAGES = {
    401: "Unauthenticated.",
    403: "Esta ação não é permitida.",
    404: "Registro não encontrado.",
    405: "Método não permitido.",
    409: "Conflito de estado.",
    429: "Muitas tentativas. Tente novamente em instantes.",
}


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(ValidationFailed)
    async def _validation_failed(_: Request, exc: ValidationFailed) -> JSONResponse:
        return JSONResponse({"message": exc.message, "errors": exc.errors}, status_code=422)

    @app.exception_handler(ApiError)
    async def _api_error(_: Request, exc: ApiError) -> JSONResponse:
        headers = {"WWW-Authenticate": "Bearer"} if exc.status_code == 401 else None
        return JSONResponse({"message": exc.message}, status_code=exc.status_code, headers=headers)

    @app.exception_handler(RequestValidationError)
    async def _request_validation(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = pydantic_errors_to_laravel(list(exc.errors()))
        return JSONResponse({"message": summary_message(errors), "errors": errors}, status_code=422)

    @app.exception_handler(StarletteHTTPException)
    async def _http_error(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        detail = exc.detail if isinstance(exc.detail, str) else None
        if exc.status_code in _HTTP_MESSAGES and (detail is None or detail in ("Not Found", "Method Not Allowed", "Not authenticated", "Forbidden")):
            detail = _HTTP_MESSAGES[exc.status_code]
        return JSONResponse({"message": detail or "Erro."}, status_code=exc.status_code, headers=getattr(exc, "headers", None))
