
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.modules.onboarding.models import Onboarding
from app.modules.onboarding.schemas import (
    OnboardingCreate,
    OnboardingUpdate,
)
from app.modules.users.models import User


class OnboardingAlreadyExistsError(Exception):
    """Raised when a user already has onboarding preferences."""


class OnboardingNotFoundError(Exception):
    """Raised when a user's onboarding preferences do not exist."""


def get_user_onboarding(
    database_session: Session,
    current_user: User,
) -> Onboarding | None:
    return database_session.scalar(
        select(Onboarding).where(
            Onboarding.user_id == current_user.id
        )
    )


def create_onboarding(
    database_session: Session,
    current_user: User,
    onboarding_data: OnboardingCreate,
) -> Onboarding:
    existing_onboarding = get_user_onboarding(
        database_session,
        current_user,
    )

    if existing_onboarding:
        raise OnboardingAlreadyExistsError

    new_onboarding = Onboarding(
        user_id=current_user.id,
        growth_goals=onboarding_data.growth_goals,
        daily_commitment_minutes=onboarding_data.daily_commitment_minutes,
    )

    try:
        database_session.add(new_onboarding)
        database_session.commit()
        database_session.refresh(new_onboarding)
    except IntegrityError as exc:
        database_session.rollback()
        raise OnboardingAlreadyExistsError from exc

    return new_onboarding


def update_onboarding(
    database_session: Session,
    current_user: User,
    onboarding_data: OnboardingUpdate,
) -> Onboarding:
    existing_onboarding = get_user_onboarding(
        database_session,
        current_user,
    )

    if not existing_onboarding:
        raise OnboardingNotFoundError

    existing_onboarding.growth_goals = onboarding_data.growth_goals
    existing_onboarding.daily_commitment_minutes = (
        onboarding_data.daily_commitment_minutes
    )

    database_session.commit()
    database_session.refresh(existing_onboarding)

    return existing_onboarding
