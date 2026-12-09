from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.modules.users.models import User
from app.modules.users.schemas import UserRegistration


class EmailAlreadyRegisteredError(Exception):
    """Raised when an email address is already registered."""


def register_user(
    database_session: Session,
    registration_data: UserRegistration,
) -> User:
    normalized_email = str(registration_data.email).strip().lower()

    existing_user = database_session.scalar(
        select(User).where(
            func.lower(User.email) == normalized_email
        )
    )

    if existing_user:
        raise EmailAlreadyRegisteredError

    new_user = User(
        email=normalized_email,
        password_hash=hash_password(registration_data.password),
        first_name=registration_data.first_name.strip(),
        last_name=(
            registration_data.last_name.strip()
            if registration_data.last_name
            else None
        ),
    )

    try:
        database_session.add(new_user)
        database_session.commit()
        database_session.refresh(new_user)

    except IntegrityError as exc:
        database_session.rollback()
        raise EmailAlreadyRegisteredError from exc

    return new_user
