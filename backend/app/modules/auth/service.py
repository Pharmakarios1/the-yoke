from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.security import verify_password
from app.modules.users.models import User
from app.modules.users.schemas import UserLogin


class InvalidCredentialsError(Exception):
    """Raised when login credentials are invalid."""


def authenticate_user(
    database_session: Session,
    login_data: UserLogin,
) -> User:
    normalized_email = str(login_data.email).strip().lower()

    user = database_session.scalar(
        select(User).where(func.lower(User.email) == normalized_email)
    )

    if not user:
        raise InvalidCredentialsError

    if not verify_password(login_data.password, user.password_hash):
        raise InvalidCredentialsError

    if not user.is_active:
        raise InvalidCredentialsError

    return user