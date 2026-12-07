"""Refeições (06-api §7, MealController). {meal} é buscado pela relação do usuário: de outro usuário → 404."""

from fastapi import APIRouter, Query, Request, Response, status
from sqlalchemy import select

from app.core.deps import CurrentUser, DbSession
from app.core.errors import NotFound
from app.core.responses import envelope, paginate
from app.models import Meal, User
from app.schemas.meal import MEAL_EXAMPLE, MealIn, meal_out, validate_list_query, validate_meal

router = APIRouter(prefix="/meals", tags=["Meals"])

_ITEM = {
    "id": 302, "type": "lunch", "eaten_on": "2025-01-15", "eaten_at": "12:30", "description": None,
    "calories": 750, "protein_g": 50.0, "carbs_g": 90.0, "fat_g": 21.0, "image_url": None,
}
_BODY = {"requestBody": {"content": {"application/json": {"example": MEAL_EXAMPLE}}}}


def _find(db: DbSession, user: User, meal_id: str) -> Meal:
    if not meal_id.isdigit():
        raise NotFound()
    meal = db.scalar(select(Meal).where(Meal.id == int(meal_id), Meal.user_id == user.id))
    if meal is None:
        raise NotFound()
    return meal


def _data(body: MealIn | None) -> dict:
    # Sem body: valida um objeto vazio (gera os "obrigatório" no padrão Laravel).
    return body.model_dump(exclude_unset=True) if body is not None else validate_meal({})


@router.get(
    "",
    summary="Refeições: `date` (lista do dia) ou `from`/`to` (paginado)",
    responses={200: {"content": {"application/json": {"example": {"data": [_ITEM], "meta": {"total_calories": 750}}}}}},
)
def index(
    request: Request,
    db: DbSession,
    user: CurrentUser,
    date: str | None = Query(None),
    from_: str | None = Query(None, alias="from"),
    to: str | None = Query(None),
    per_page: str | None = Query(None),
    page: str | None = Query(None),
):
    q = validate_list_query({"date": date, "from": from_, "to": to, "per_page": per_page})
    stmt = select(Meal).where(Meal.user_id == user.id).order_by(Meal.eaten_on, Meal.eaten_at)

    if q["date"] is not None:
        meals = list(db.scalars(stmt.where(Meal.eaten_on == q["date"])))
        return {"data": [meal_out(m) for m in meals], "meta": {"total_calories": sum(m.calories for m in meals)}}

    page_number = int(page) if page and page.isdigit() and int(page) > 0 else 1
    return paginate(
        db, stmt.where(Meal.eaten_on.between(q["from"], q["to"])), request, meal_out, page_number, q["per_page"] or 15
    )


@router.post(
    "", status_code=status.HTTP_201_CREATED, summary="Registrar refeição (RN-40)", openapi_extra=_BODY,
    responses={201: {"content": {"application/json": {"example": {"data": _ITEM}}}}},
)
def store(db: DbSession, user: CurrentUser, body: MealIn | None = None):
    meal = Meal(user_id=user.id, **_data(body))
    db.add(meal)
    db.commit()
    db.refresh(meal)
    return envelope(meal_out(meal))


@router.get("/{meal_id}", summary="Detalhe", responses={200: {"content": {"application/json": {"example": {"data": _ITEM}}}}})
def show(meal_id: str, db: DbSession, user: CurrentUser):
    return envelope(meal_out(_find(db, user, meal_id)))


@router.put("/{meal_id}", summary="Editar", openapi_extra=_BODY)
def update(meal_id: str, db: DbSession, user: CurrentUser, body: MealIn | None = None):
    meal = _find(db, user, meal_id)
    data = _data(body)
    for key, value in data.items():
        setattr(meal, key, value)
    db.commit()
    db.refresh(meal)
    return envelope(meal_out(meal))


@router.delete("/{meal_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Excluir")
def destroy(meal_id: str, db: DbSession, user: CurrentUser):
    db.delete(_find(db, user, meal_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
