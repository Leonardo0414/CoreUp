from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import raise_validation
from app.core.security import hash_password, verify_password
from app.models import GOAL_LABELS, Goal, Profile, User
from app.schemas.auth import RegisterIn


def register_user(db: Session, data: RegisterIn) -> User:
    """Cria user (role=user) + profile padrão + meta principal, numa transação."""
    if db.scalar(select(User.id).where(User.email == data.email)):
        raise_validation("email", "Este e-mail já está cadastrado.")
    user = User(name=data.name, email=data.email, password=hash_password(data.password), role="user")
    user.profile = Profile()
    user.goals.append(
        Goal(title=GOAL_LABELS[data.goal], type=data.goal, is_primary=True, is_continuous=True)
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate(db: Session, email: str, password: str) -> User:
    user = db.scalar(select(User).where(User.email == email))
    if user is None or not verify_password(password, user.password):
        raise_validation("email", "E-mail ou senha inválidos.")
    return user
