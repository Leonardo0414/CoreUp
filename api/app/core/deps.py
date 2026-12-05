"""Dependências do FastAPI: sessão do banco, usuário autenticado (JWT Bearer) e exigência de admin.

Uso nos routers:
    def handler(db: DbSession, user: CurrentUser): ...
    @router.post("", dependencies=[Depends(require_admin)])  # ou user: AdminUser
"""

from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.errors import Forbidden, Unauthenticated
from app.core.security import decode_access_token
from app.models import User

bearer_scheme = HTTPBearer(auto_error=False, description="JWT obtido em /auth/login ou /auth/register")


def get_db() -> Iterator[Session]:
    """Uma sessão por requisição. Commit é explícito no router/serviço (`db.commit()`); erro faz rollback."""
    db = SessionLocal()
    try:
        yield db
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


DbSession = Annotated[Session, Depends(get_db)]


def get_current_user(
    db: DbSession,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise Unauthenticated()
    payload = decode_access_token(credentials.credentials)
    if not payload or not str(payload.get("sub", "")).isdigit():
        raise Unauthenticated()
    user = db.get(User, int(payload["sub"]))
    if user is None:
        raise Unauthenticated()
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_admin(user: CurrentUser) -> User:
    if user.role != "admin":
        raise Forbidden("Acesso restrito a administradores.")
    return user


AdminUser = Annotated[User, Depends(require_admin)]
