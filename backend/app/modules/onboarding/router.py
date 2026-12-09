
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_database_session
from app.modules.auth.dependencies import get_current_user
from app.modules.onboarding.schemas import (
    OnboardingCreate,
    OnboardingResponse,
    OnboardingUpdate,
)
from app.modules.onboarding.service import (
    OnboardingAlreadyExistsError,
    OnboardingNotFoundError,
    create_onboarding,
    get_user_onboarding,
    update_onboarding,
)
from app.modules.users.models import User


router = APIRouter(prefix="/onboarding", tags=["Onboarding"])


@router.post(
    "",
    response_model=OnboardingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_user_onboarding(
    onboarding_data: OnboardingCreate,
    database_session: Session = Depends(get_database_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_onboarding(
            database_session,
            current_user,
            onboarding_data,
        )
    except OnboardingAlreadyExistsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Onboarding preferences already exist.",
        )


@router.get(
    "",
    response_model=OnboardingResponse,
)
def read_user_onboarding(
    database_session: Session = Depends(get_database_session),
    current_user: User = Depends(get_current_user),
):
    onboarding = get_user_onboarding(
        database_session,
        current_user,
    )

    if not onboarding:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Onboarding preferences not found.",
        )

    return onboarding


@router.put(
    "",
    response_model=OnboardingResponse,
)
def update_user_onboarding(
    onboarding_data: OnboardingUpdate,
    database_session: Session = Depends(get_database_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return update_onboarding(
            database_session,
            current_user,
            onboarding_data,
        )
    except OnboardingNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Onboarding preferences not found.",
        )
