from slugify import slugify
from sqlalchemy import select
from sqlalchemy.orm import Session


def unique_slug(db: Session, model, name: str, max_length: int, exclude_id: int | None = None) -> str:
    base = slugify(name, max_length=max_length - 4) or "item"
    slug, n = base, 2
    while True:
        stmt = select(model.id).where(model.slug == slug)
        if exclude_id:
            stmt = stmt.where(model.id != exclude_id)
        if db.scalar(stmt) is None:
            return slug
        slug, n = f"{base}-{n}", n + 1
