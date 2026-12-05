"""Regras da sessão de treino (porte do WorkoutSessionService + WorkoutSessionPolicy).

RN-32 (iniciar; §16.3: sessão ativa existente -> 409), RN-33 (finalizar/cancelar),
RN-34 (abandono após 4 h), RN-35/M24 (volume) e §16.3 (finalizar numa única transação,
incluindo a conclusão da atividade planejada do dia).
"""

from datetime import date, timedelta
from decimal import ROUND_HALF_UP, Decimal
from typing import Any

from sqlalchemy import Select, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.core.errors import Conflict, NotFound, ValidationFailed
from app.core.timeutils import now
from app.models import PlannedActivity, User, Workout, WorkoutSession, WorkoutSessionExercise

ABANDON_AFTER_HOURS = 4

ACTIVE_EXISTS = "Você já tem um treino em andamento. Finalize ou cancele antes de iniciar outro."
ALREADY_FINISHED = "Esta sessão já foi finalizada."
ALREADY_CANCELED = "Esta sessão foi cancelada."


def _with_exercises(stmt: Select) -> Select:
    return stmt.options(selectinload(WorkoutSession.workout_session_exercises).selectinload(WorkoutSessionExercise.exercise))


def _abandon_limit():
    return now() - timedelta(hours=ABANDON_AFTER_HOURS)


# --------------------------------------------------------------------------- RN-34


def expire_abandoned(db: Session, user: User) -> None:
    """Sessões em andamento há mais de 4 h viram canceladas na próxima consulta."""
    db.execute(
        update(WorkoutSession)
        .where(
            WorkoutSession.user_id == user.id,
            WorkoutSession.status == "in_progress",
            WorkoutSession.started_at < _abandon_limit(),
        )
        .values(status="canceled", updated_at=now())
        .execution_options(synchronize_session=False)
    )
    db.commit()


def expire_if_abandoned(db: Session, session: WorkoutSession) -> None:
    if session.status == "in_progress" and session.started_at < _abandon_limit():
        session.status = "canceled"
        db.commit()


def ensure_in_progress(session: WorkoutSession) -> None:
    """WorkoutSessionPolicy::update: só altera sessão em andamento."""
    if session.status == "completed":
        raise Conflict(ALREADY_FINISHED)
    if session.status == "canceled":
        raise Conflict(ALREADY_CANCELED)


# --------------------------------------------------------------------------- consultas


def find_session(db: Session, user: User, session_id: int) -> WorkoutSession:
    """Sempre pela relação do usuário: de outro usuário -> 404 (RN-57)."""
    session = db.scalar(_with_exercises(select(WorkoutSession).where(WorkoutSession.id == session_id, WorkoutSession.user_id == user.id)))
    if session is None:
        raise NotFound()
    return session


def show(db: Session, user: User, session_id: int) -> WorkoutSession:
    session = find_session(db, user, session_id)
    expire_if_abandoned(db, session)
    return session


def active(db: Session, user: User) -> WorkoutSession | None:
    expire_abandoned(db, user)
    return db.scalar(_with_exercises(select(WorkoutSession).where(WorkoutSession.user_id == user.id, WorkoutSession.status == "in_progress")))


def history_query(user: User, status: str | None, date_from: date | None, date_to: date | None) -> Select:
    stmt = select(WorkoutSession).where(WorkoutSession.user_id == user.id)
    if status:
        stmt = stmt.where(WorkoutSession.status == status)
    if date_from:
        stmt = stmt.where(WorkoutSession.started_at >= date_from)
    if date_to:
        stmt = stmt.where(WorkoutSession.started_at < date_to + timedelta(days=1))
    return stmt.order_by(WorkoutSession.started_at.desc(), WorkoutSession.id.desc())


# --------------------------------------------------------------------------- iniciar


def start(db: Session, user: User, workout_id: int) -> WorkoutSession:
    """Cria a sessão copiando a prescrição do treino. Sessão ativa existente -> 409 (§16.3)."""
    # Treino de outro usuário (ou inexistente) -> 404 (RN-57).
    workout = db.scalar(select(Workout).where(Workout.id == workout_id, Workout.user_id == user.id).options(selectinload(Workout.workout_exercises)))
    if workout is None:
        raise NotFound()

    expire_abandoned(db, user)
    try:
        # Serializa inícios simultâneos do mesmo usuário.
        db.execute(select(User.id).where(User.id == user.id).with_for_update())
        if db.scalar(select(WorkoutSession.id).where(WorkoutSession.user_id == user.id, WorkoutSession.status == "in_progress")):
            raise Conflict(ACTIVE_EXISTS)

        session = WorkoutSession(
            user_id=user.id,
            workout_id=workout.id,
            workout_name=f"Treino {workout.letter} — {workout.name}"[:120],
            status="in_progress",
            started_at=now(),
            total_volume_kg=Decimal("0"),
        )
        db.add(session)
        db.flush()
        for item in workout.workout_exercises:
            db.add(
                WorkoutSessionExercise(
                    workout_session_id=session.id,
                    exercise_id=item.exercise_id,
                    position=item.position,
                    sets=item.sets,
                    reps=item.reps_max,
                    completed=False,
                )
            )
        db.commit()
    except IntegrityError:
        # Índice parcial unique (user_id) where in_progress: outra requisição criou antes.
        db.rollback()
        raise Conflict(ACTIVE_EXISTS) from None
    except Exception:
        db.rollback()
        raise
    db.expire_all()
    return find_session(db, user, session.id)


# --------------------------------------------------------------------------- exercício da sessão


def update_exercise(db: Session, user: User, session_id: int, item_id: int, changes: dict[str, Any]) -> WorkoutSessionExercise:
    session = find_session(db, user, session_id)
    item = next((i for i in session.workout_session_exercises if i.id == item_id), None)
    if item is None:
        raise NotFound()
    expire_if_abandoned(db, session)
    ensure_in_progress(session)
    for field, value in changes.items():
        setattr(item, field, value)
    db.commit()
    return item


# --------------------------------------------------------------------------- finalizar / cancelar


def volume(items: list[WorkoutSessionExercise]) -> Decimal:
    """M24: Σ (séries × repetições × carga) dos concluídos com carga; só unit = reps (D-84)."""
    total = Decimal("0")
    for item in items:
        if item.load_kg is not None and item.exercise.unit == "reps":
            total += item.sets * item.reps * Decimal(item.load_kg)
    return total.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def finish(db: Session, user: User, session_id: int) -> WorkoutSession:
    """RN-33 + RN-35 + §16.3, numa única transação:
    fim da sessão (status, finished_at, duração), volume total e conclusão da atividade planejada do dia.
    Já finalizada/cancelada -> 409 e nada é gravado; nenhum exercício concluído -> 422."""
    session = find_session(db, user, session_id)
    expire_if_abandoned(db, session)
    try:
        # Trava a linha: dois "finalizar" simultâneos não gravam duas vezes.
        locked = db.scalar(
            select(WorkoutSession).where(WorkoutSession.id == session.id).with_for_update().execution_options(populate_existing=True)
        )
        ensure_in_progress(locked)

        completed = [i for i in locked.workout_session_exercises if i.completed]
        if not completed:
            raise ValidationFailed({"exercises": ["Marque ao menos um exercício como concluído."]})

        finished_at = now()
        locked.status = "completed"
        locked.finished_at = finished_at
        locked.duration_minutes = max(1, int((finished_at - locked.started_at).total_seconds() // 60))
        locked.total_volume_kg = volume(completed)

        # Atividade planejada do dia para este treino (RN-49) passa a concluída.
        if locked.workout_id is not None:
            db.execute(
                update(PlannedActivity)
                .where(
                    PlannedActivity.user_id == user.id,
                    PlannedActivity.date == finished_at.date(),
                    PlannedActivity.type == "workout",
                    PlannedActivity.workout_id == locked.workout_id,
                    PlannedActivity.completed_at.is_(None),
                )
                .values(completed_at=finished_at, updated_at=finished_at)
                .execution_options(synchronize_session=False)
            )
        db.commit()
    except Exception:
        db.rollback()
        raise
    return find_session(db, user, session.id)


def cancel(db: Session, user: User, session_id: int) -> WorkoutSession:
    session = find_session(db, user, session_id)
    expire_if_abandoned(db, session)
    ensure_in_progress(session)
    session.status = "canceled"
    db.commit()
    return session
