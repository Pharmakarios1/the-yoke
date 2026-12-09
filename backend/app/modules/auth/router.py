
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_database_session
from app.core.tokens import create_access_token
from app.modules.auth.service import (
    InvalidCredentialsError,
    authenticate_user,
)
from app.modules.users.schemas import (
    UserLogin,
    UserRegistration,
    UserResponse,
    TokenResponse,
)
from app.modules.users.service import (
    EmailAlreadyRegisteredError,
    register_user,
)
from app.modules.auth.dependencies import get_current_user
from app.modules.users.models import User
# -----------------------------------------------------------------


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    registration_data: UserRegistration,
    database_session: Session = Depends(get_database_session),
):
    try:
        new_user = register_user(database_session, registration_data)
        return new_user
    except EmailAlreadyRegisteredError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )


@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    login_data: UserLogin,
    database_session: Session = Depends(get_database_session),
):
    try:
        user = authenticate_user(database_session, login_data)
    except InvalidCredentialsError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(subject=str(user.id))

    return TokenResponse(access_token=access_token)


@router.get(
    "/me",
    response_model=UserResponse,
)
def get_authenticated_user(
    current_user: User = Depends(get_current_user),
):
    return current_user