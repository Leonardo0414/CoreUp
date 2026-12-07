"""Datas e horas: o banco guarda timestamps sem fuso no horário de APP_TIMEZONE (igual ao Laravel);
a API serializa em ISO 8601 com o deslocamento do fuso (RN-50)."""

from datetime import date, datetime, time
from zoneinfo import ZoneInfo

from app.core.config import settings

TZ = ZoneInfo(settings.app_timezone)


def now() -> datetime:
    """Agora, no fuso da aplicação, sem tzinfo (formato das colunas timestamp)."""
    return datetime.now(TZ).replace(tzinfo=None, microsecond=0)


def today() -> date:
    return datetime.now(TZ).date()


def iso_datetime(value: datetime | None) -> str | None:
    """'2025-01-15T18:00:00-03:00'."""
    if value is None:
        return None
    if value.tzinfo is None:
        value = value.replace(tzinfo=TZ)
    return value.astimezone(TZ).replace(microsecond=0).isoformat()


def iso_date(value: date | None) -> str | None:
    return value.isoformat() if value else None


def hhmm(value: time | None) -> str | None:
    return value.strftime("%H:%M") if value else None
