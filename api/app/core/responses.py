"""Envelope `{"data": ...}` e paginação no formato do Laravel (`data`, `links`, `meta`)."""

import math
from collections.abc import Callable, Sequence
from decimal import Decimal
from typing import Any, TypeVar

from fastapi import Request
from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

T = TypeVar("T")

DEFAULT_PER_PAGE = 15
MAX_PER_PAGE = 50


def envelope(data: Any) -> dict[str, Any]:
    """`return envelope(user_out(user))` -> {"data": {...}}."""
    return {"data": data}


def num(value: Decimal | float | int | None) -> float | int | None:
    """Número cru para o JSON: Decimal('72.0') -> 72, Decimal('68.4') -> 68.4 (06-api §1 "Números")."""
    if value is None:
        return None
    if isinstance(value, Decimal):
        return int(value) if value == value.to_integral_value() else float(value)
    if isinstance(value, float) and value.is_integer():
        return int(value)
    return value


def _page_url(request: Request, page: int) -> str:
    return str(request.url.include_query_params(page=page))


def paginate(
    db: Session,
    stmt: Select,
    request: Request,
    serializer: Callable[[Any], Any],
    page: int = 1,
    per_page: int = DEFAULT_PER_PAGE,
    scalars: bool = True,
) -> dict[str, Any]:
    """Executa `stmt` paginado e devolve {"data": [...], "links": {...}, "meta": {...}}.

    Ex.: `return paginate(db, select(Meal).where(...).order_by(...), request, meal_out, page, per_page)`
    """
    page = max(1, page)
    per_page = max(1, min(per_page, MAX_PER_PAGE))
    total = db.scalar(select(func.count()).select_from(stmt.order_by(None).subquery())) or 0
    result = db.execute(stmt.limit(per_page).offset((page - 1) * per_page))
    rows: Sequence[Any] = result.scalars().unique().all() if scalars else result.all()
    return paginated_response([serializer(r) for r in rows], total, page, per_page, request)


def paginated_response(items: list[Any], total: int, page: int, per_page: int, request: Request) -> dict[str, Any]:
    last_page = max(1, math.ceil(total / per_page)) if per_page else 1
    start = (page - 1) * per_page
    return {
        "data": items,
        "links": {
            "first": _page_url(request, 1),
            "last": _page_url(request, last_page),
            "prev": _page_url(request, page - 1) if page > 1 else None,
            "next": _page_url(request, page + 1) if page < last_page else None,
        },
        "meta": {
            "current_page": page,
            "from": start + 1 if items else None,
            "last_page": last_page,
            "path": str(request.url.remove_query_params(["page", "per_page"])).split("?")[0],
            "per_page": per_page,
            "to": start + len(items) if items else None,
            "total": total,
        },
    }
