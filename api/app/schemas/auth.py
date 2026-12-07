import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationInfo, field_validator

from app.schemas.common import check_email, check_password, normalize_email, required
from app.schemas.user import UserOut

REGISTER_GOALS = ("gain_muscle", "lose_weight", "improve_conditioning", "maintain_health")


class RegisterIn(BaseModel):
    """RN-01 a RN-08. Campos opcionais no tipo para que a mensagem de "obrigatório" seja a do doc."""

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "name": "Tainara Klaus",
                    "email": "tainara.klaus@coreup.com",
                    "password": "senha123",
                    "password_confirmation": "senha123",
                    "goal": "gain_muscle",
                }
            ]
        }
    )

    name: str | None = Field(default=None, validate_default=True)
    email: str | None = Field(default=None, validate_default=True)
    password: str | None = Field(default=None, validate_default=True)
    password_confirmation: str | None = Field(default=None, validate_default=True)
    goal: str | None = Field(default=None, validate_default=True)

    @field_validator("name", mode="before")
    @classmethod
    def _squash_name(cls, v):
        return re.sub(r"\s+", " ", v.strip()) if isinstance(v, str) else v

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        v = required(v, "Informe seu nome completo.")
        if len(v) < 3:
            raise ValueError("O campo nome completo deve conter no mínimo 3 caracteres.")
        if len(v) > 100:
            raise ValueError("O campo nome completo não deve conter mais de 100 caracteres.")
        if not re.fullmatch(r"\S+(\s\S+)+", v):
            raise ValueError("Informe nome e sobrenome.")
        return v

    @field_validator("email", mode="before")
    @classmethod
    def _lower_email(cls, v):
        return normalize_email(v)

    @field_validator("email")
    @classmethod
    def _email(cls, v):
        v = required(v, "Informe seu e-mail.")
        if len(v) > 255:
            raise ValueError("O campo e-mail não deve conter mais de 255 caracteres.")
        return check_email(v)

    @field_validator("password")
    @classmethod
    def _password(cls, v):
        return check_password(required(v, "Crie uma senha."))

    @field_validator("password_confirmation")
    @classmethod
    def _confirmation(cls, v, info: ValidationInfo):
        v = required(v, "Repita sua senha.")
        if v != info.data.get("password"):
            raise ValueError("As senhas não coincidem.")
        return v

    @field_validator("goal")
    @classmethod
    def _goal(cls, v):
        v = required(v, "Selecione seu objetivo.")
        if v not in REGISTER_GOALS:
            raise ValueError("O objetivo selecionado é inválido.")
        return v


class LoginIn(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={"examples": [{"email": "tainara.klaus@coreup.com", "password": "password", "remember": False}]}
    )

    email: str | None = Field(default=None, validate_default=True)
    password: str | None = Field(default=None, validate_default=True)
    remember: bool = False

    @field_validator("email", mode="before")
    @classmethod
    def _lower_email(cls, v):
        return normalize_email(v)

    @field_validator("email")
    @classmethod
    def _email(cls, v):
        return check_email(required(v, "O campo e-mail é obrigatório."))

    @field_validator("password")
    @classmethod
    def _password(cls, v):
        return required(v, "O campo senha é obrigatório.")


class ForgotPasswordIn(BaseModel):
    model_config = ConfigDict(json_schema_extra={"examples": [{"email": "tainara.klaus@coreup.com"}]})

    email: str | None = Field(default=None, validate_default=True)

    @field_validator("email", mode="before")
    @classmethod
    def _lower_email(cls, v):
        return normalize_email(v)

    @field_validator("email")
    @classmethod
    def _email(cls, v):
        return check_email(required(v, "O campo e-mail é obrigatório."))


class ResetPasswordIn(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {"token": "abc123", "email": "tainara.klaus@coreup.com", "password": "novaSenha1", "password_confirmation": "novaSenha1"}
            ]
        }
    )

    token: str | None = Field(default=None, validate_default=True)
    email: str | None = Field(default=None, validate_default=True)
    password: str | None = Field(default=None, validate_default=True)
    password_confirmation: str | None = Field(default=None, validate_default=True)

    @field_validator("token")
    @classmethod
    def _token(cls, v):
        return required(v, "O campo código de redefinição é obrigatório.")

    @field_validator("email", mode="before")
    @classmethod
    def _lower_email(cls, v):
        return normalize_email(v)

    @field_validator("email")
    @classmethod
    def _email(cls, v):
        return check_email(required(v, "O campo e-mail é obrigatório."))

    @field_validator("password")
    @classmethod
    def _password(cls, v):
        return check_password(required(v, "Crie uma senha."))

    @field_validator("password_confirmation")
    @classmethod
    def _confirmation(cls, v, info: ValidationInfo):
        v = required(v, "Repita sua senha.")
        if v != info.data.get("password"):
            raise ValueError("As senhas não coincidem.")
        return v


class TokenData(BaseModel):
    token: str
    token_type: Literal["bearer"] = "bearer"
    user: UserOut


class TokenOut(BaseModel):
    data: TokenData


class UserEnvelope(BaseModel):
    data: UserOut


class MessageOut(BaseModel):
    message: str
