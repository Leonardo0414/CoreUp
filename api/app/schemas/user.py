from typing import Literal

from pydantic import BaseModel

from app.models import User


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    first_name: str
    avatar_url: str | None
    gender: Literal["female", "male", "not_informed"]
    is_premium: bool
    role: Literal["user", "admin"]


def user_out(user: User) -> dict:
    """Equivalente ao UserResource do Laravel + `role` (§16.1)."""
    profile = user.profile
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "first_name": user.name.split(" ")[0],
        "avatar_url": profile.avatar_url if profile else None,
        "gender": profile.gender if profile else "not_informed",
        "is_premium": bool(profile.is_premium) if profile else False,
        "role": user.role,
    }
