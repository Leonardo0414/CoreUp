"""Busca global da Topbar (§13)."""

from fastapi import APIRouter, Query

from app.core.deps import CurrentUser, DbSession
from app.core.errors import ValidationFailed
from app.core.responses import envelope
from app.schemas.search import SEARCH_EXAMPLE
from app.services import search_service

router = APIRouter(prefix="/search", tags=["Search"])


@router.get("", summary="Busca em treinos, exercícios, refeições e metas (até 5 por grupo)",
            responses={200: {"content": {"application/json": {"example": SEARCH_EXAMPLE}}}})
def index(db: DbSession, user: CurrentUser, q: str | None = Query(None, description="Termo (1 a 100 caracteres)")):
    term = (q or "").strip()
    if not term:
        raise ValidationFailed({"q": ["O campo q é obrigatório."]})
    if len(term) > 100:
        raise ValidationFailed({"q": ["O campo q não pode ser superior a 100 caracteres."]})
    return envelope(search_service.search(db, user, term))
