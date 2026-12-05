"""Configurações da aplicação, lidas do ambiente (.env). Segredos não têm valor padrão."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    jwt_secret: str
    jwt_algorithm: str = "HS256"
    jwt_expires_minutes: int = 120
    frontend_url: str = "http://localhost:5173"
    app_timezone: str = "America/Sao_Paulo"
    seed_admin_password: str
    seed_user_password: str


@lru_cache
def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]


settings = get_settings()
