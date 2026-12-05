"""Auth (06-api §2 + §16.1): JWT Bearer, sem cookie/CSRF."""

from fastapi import APIRouter, Response, status

from app.core.deps import CurrentUser, DbSession
from app.core.errors import raise_validation
from app.core.responses import envelope
from app.core.security import create_access_token
from app.models import User
from app.schemas.auth import ForgotPasswordIn, LoginIn, MessageOut, RegisterIn, ResetPasswordIn, TokenOut, UserEnvelope
from app.schemas.user import user_out
from app.services.auth_service import authenticate, register_user

router = APIRouter(prefix="/auth", tags=["Auth"])

_USER_EXAMPLE = {
    "id": 1, "name": "Tainara Klaus", "email": "tainara.klaus@coreup.com", "first_name": "Tainara",
    "avatar_url": None, "gender": "female", "is_premium": True, "role": "user",
}
_TOKEN_EXAMPLE = {"data": {"token": "eyJhbGciOiJIUzI1NiIs...", "token_type": "bearer", "user": _USER_EXAMPLE}}
_422 = {
    422: {
        "description": "Validação",
        "content": {"application/json": {"example": {"message": "E-mail ou senha inválidos.", "errors": {"email": ["E-mail ou senha inválidos."]}}}},
    }
}
_401 = {401: {"description": "Sem token", "content": {"application/json": {"example": {"message": "Unauthenticated."}}}}}


def _token_response(user: User) -> dict:
    return envelope({"token": create_access_token(user.id, user.role), "token_type": "bearer", "user": user_out(user)})


@router.post(
    "/register", status_code=status.HTTP_201_CREATED, response_model=TokenOut,
    responses={201: {"content": {"application/json": {"example": _TOKEN_EXAMPLE}}}, **_422},
    summary="Cadastro (cria perfil e meta principal) + login",
)
def register(body: RegisterIn, db: DbSession):
    return _token_response(register_user(db, body))


@router.post(
    "/login", response_model=TokenOut,
    responses={200: {"content": {"application/json": {"example": _TOKEN_EXAMPLE}}}, **_422},
    summary="Login: devolve o JWT",
)
def login(body: LoginIn, db: DbSession):
    return _token_response(authenticate(db, body.email, body.password))


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT, responses=_401, summary="Logout (stateless)")
def logout(_: CurrentUser):
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get(
    "/me", response_model=UserEnvelope,
    responses={200: {"content": {"application/json": {"example": {"data": _USER_EXAMPLE}}}}, **_401},
    summary="Usuário logado (com role)",
)
def me(user: CurrentUser):
    return envelope(user_out(user))


@router.post("/forgot-password", response_model=MessageOut, summary="Resposta genérica (sem envio de e-mail, D-60)")
def forgot_password(_: ForgotPasswordIn):
    return {"message": "Se o e-mail estiver cadastrado, você receberá um link."}


@router.post("/reset-password", response_model=MessageOut, responses=_422, summary="Sem envio de e-mail (D-60): token sempre inválido")
def reset_password(_: ResetPasswordIn):
    # Não há geração de tokens de redefinição (D-60); qualquer token é inválido.
    raise_validation("email", "Este link de redefinição é inválido ou expirou.")
