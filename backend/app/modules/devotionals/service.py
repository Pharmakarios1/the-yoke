from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.modules.devotionals.models import (
    Devotional,
    DevotionalScripture,
)
from app.modules.devotionals.schemas import (
    DevotionalCreate,
    DevotionalUpdate,
)
from app.modules.users.models import User


class DevotionalNotFoundError(Exception):
    """Raised when a devotional cannot be found."""


class DevotionalPermissionError(Exception):
    """Raised when a user cannot perform an operation."""


class DevotionalStateError(Exception):
    """Raised when an operation violates the editorial workflow."""


class DevotionalAlreadyExistsError(Exception):
    """Raised when a devotional slug already exists."""


def get_devotional_by_id(
    database_session: Session,
    devotional_id: UUID,
) -> Devotional | None:
    return database_session.scalar(
        select(Devotional)
        .options(selectinload(Devotional.scriptures))
        .where(Devotional.id == devotional_id)
    )


def create_devotional(
    database_session: Session,
    current_user: User,
    devotional_data: DevotionalCreate,
) -> Devotional:
    new_devotional = Devotional(
        title=devotional_data.title.strip(),
        slug=devotional_data.slug.strip().lower(),
        reflection=devotional_data.reflection.strip(),
        practical_application=(
            devotional_data.practical_application.strip()
        ),
        prayer=devotional_data.prayer.strip(),
        author_id=current_user.id,
        status="draft",
        scriptures=[
            DevotionalScripture(
                reference=scripture.reference.strip(),
                scripture_text=scripture.scripture_text.strip(),
                is_primary=scripture.is_primary,
                display_order=scripture.display_order,
            )
            for scripture in devotional_data.scriptures
        ],
    )

    try:
        database_session.add(new_devotional)
        database_session.commit()
        database_session.refresh(new_devotional)

    except IntegrityError as exc:
        database_session.rollback()

        if is_duplicate_slug_error(exc):
            raise DevotionalAlreadyExistsError from exc

        raise

    return get_devotional_by_id(
        database_session,
        new_devotional.id,
    )


def get_author_devotionals(
    database_session: Session,
    current_user: User,
) -> list[Devotional]:
    return list(
        database_session.scalars(
            select(Devotional)
            .options(selectinload(Devotional.scriptures))
            .where(Devotional.author_id == current_user.id)
            .order_by(Devotional.created_at.desc())
        ).all()
    )


def update_devotional(
    database_session: Session,
    current_user: User,
    devotional_id: UUID,
    devotional_data: DevotionalUpdate,
) -> Devotional:
    devotional = get_devotional_by_id(
        database_session,
        devotional_id,
    )

    if not devotional:
        raise DevotionalNotFoundError

    if devotional.author_id != current_user.id:
        raise DevotionalPermissionError

    if devotional.status != "draft":
        raise DevotionalStateError(
            "Only draft devotionals can be edited directly."
        )

    update_data = devotional_data.model_dump(exclude_unset=True)

    scriptures_data = update_data.pop("scriptures", None)

    for field, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()

            if field == "slug":
                value = value.lower()

        setattr(devotional, field, value)

    if scriptures_data is not None:
        devotional.scriptures.clear()

        for scripture in scriptures_data:
            devotional.scriptures.append(
                DevotionalScripture(
                    reference=scripture["reference"].strip(),
                    scripture_text=scripture["scripture_text"].strip(),
                    is_primary=scripture["is_primary"],
                    display_order=scripture["display_order"],
                )
            )

    try:
        database_session.commit()
        database_session.refresh(devotional)

    except IntegrityError as exc:
        database_session.rollback()
        raise DevotionalAlreadyExistsError from exc

    return get_devotional_by_id(
        database_session,
        devotional.id,
    )


def submit_devotional_for_review(
    database_session: Session,
    current_user: User,
    devotional_id: UUID,
) -> Devotional:
    devotional = get_devotional_by_id(
        database_session,
        devotional_id,
    )

    if not devotional:
        raise DevotionalNotFoundError

    if devotional.author_id != current_user.id:
        raise DevotionalPermissionError

    if devotional.status != "draft":
        raise DevotionalStateError(
            "Only draft devotionals can be submitted for review."
        )

    devotional.status = "in_review"

    database_session.commit()
    database_session.refresh(devotional)

    return devotional


def review_devotional(
    database_session,
    current_user,
    devotional_id,
    approved,
    scripture_verified=False,
):
    devotional = get_devotional_by_id(database_session, devotional_id)

    if not devotional:
        raise DevotionalNotFoundError

    if current_user.role not in ("editor", "admin"):
        raise DevotionalPermissionError

    if devotional.author_id == current_user.id:
        raise DevotionalPermissionError(
            "Authors cannot review their own devotionals."
        )

    if devotional.status != "in_review":
        raise DevotionalStateError(
            "Only devotionals awaiting review can be reviewed."
        )

    if approved and not scripture_verified:
        raise DevotionalStateError(
            "KJV Scripture verification is required before approval."
        )

    devotional.status = "approved" if approved else "draft"
    devotional.reviewer_id = current_user.id
    devotional.scripture_verified = approved and scripture_verified

    database_session.commit()
    database_session.refresh(devotional)

    return devotional


def publish_devotional(
    database_session: Session,
    current_user: User,
    devotional_id: UUID,
) -> Devotional:
    devotional = get_devotional_by_id(
        database_session,
        devotional_id,
    )

    if not devotional:
        raise DevotionalNotFoundError

    if current_user.role not in ("editor", "admin"):
        raise DevotionalPermissionError

    if devotional.status != "approved":
        raise DevotionalStateError(
            "Only approved devotionals can be published."
        )

    if devotional.reviewer_id == current_user.id:
        raise DevotionalPermissionError(
            "The reviewer cannot publish their own approval."
        )

    devotional.status = "published"
    devotional.published_at = datetime.now(timezone.utc)

    database_session.commit()
    database_session.refresh(devotional)

    return devotional


def get_published_devotionals(
    database_session: Session,
) -> list[Devotional]:
    return list(
        database_session.scalars(
            select(Devotional)
            .options(selectinload(Devotional.scriptures))
            .where(Devotional.status == "published")
            .order_by(Devotional.published_at.desc())
        ).all()
    )


def get_published_devotional_by_slug(
    database_session: Session,
    slug: str,
) -> Devotional | None:
    return database_session.scalar(
        select(Devotional)
        .options(selectinload(Devotional.scriptures))
        .where(
            Devotional.slug == slug,
            Devotional.status == "published",
        )
    )
    
def is_duplicate_slug_error(error: IntegrityError) -> bool:
    original_error = error.orig

    constraint_name = getattr(
        original_error,
        "constraint_name",
        None,
    )

    if constraint_name is None:
        diagnostic = getattr(original_error, "diag", None)
        constraint_name = getattr(
            diagnostic,
            "constraint_name",
            None,
        )

    return constraint_name == "uq_devotionals_slug"