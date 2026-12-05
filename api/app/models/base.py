"""Tipos e mixins comuns aos models."""

from datetime import datetime

from sqlalchemy import BigInteger
from sqlalchemy.dialects.postgresql import TIMESTAMP
from sqlalchemy.orm import Mapped, mapped_column

from app.core.timeutils import now

# Laravel: $table->id() = bigserial; timestamps() = timestamp(0) without time zone.
BigId = BigInteger
Timestamp = TIMESTAMP(timezone=False, precision=0)


class TimestampMixin:
    created_at: Mapped[datetime | None] = mapped_column(Timestamp, default=now)
    updated_at: Mapped[datetime | None] = mapped_column(Timestamp, default=now, onupdate=now)
