"""Tela Início (06-api §3, DashboardController): todos os blocos em uma chamada."""

from fastapi import APIRouter

from app.core.deps import CurrentUser, DbSession
from app.core.responses import envelope
from app.schemas.dashboard import DASHBOARD_EXAMPLE
from app.services import dashboard_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get(
    "", summary="Blocos do Início (M11–M17, M20, M21)",
    responses={200: {"content": {"application/json": {"example": {"data": DASHBOARD_EXAMPLE}}}}},
)
def index(db: DbSession, user: CurrentUser):
    return envelope(dashboard_service.build(db, user))
