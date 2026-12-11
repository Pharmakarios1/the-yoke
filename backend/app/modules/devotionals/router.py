
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_database_session
from app.modules.auth.dependencies import get_current_user
from app.modules.devotionals.schemas import (
    DevotionalCreate,
    DevotionalResponse,
    DevotionalReviewDecision,
    DevotionalUpdate,
    PublishedDevotionalResponse,
)
from app.modules.devotionals.service import (
    DevotionalAlreadyExistsError,
    DevotionalNotFoundError,
    DevotionalPermissionError,
    DevotionalStateError,
    create_devotional,
    get_author_devotionals,
    get_published_devotional_by_slug,
    get_published_devotionals,
    publish_devotional,
    review_devotional,
    submit_devotional_for_review,
    update_devotional,
)
from app.modules.users.models import User


router = APIRouter(prefix="/devotionals", tags=["Devotionals"])


# --------------------------------------------------------------
# AUTHOR ENDPOINTS
# --------------------------------------------------------------

@router.post(
    "",
    response_model=DevotionalResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_new_devotional(
    devotional_data: DevotionalCreate,
    database_session: Session = Depends(get_database_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_devotional(
            database_session,
            current_user,
            devotional_data,
        )
    except DevotionalAlreadyExistsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A devotional with this slug already exists.",
        )


@router.get(
    "/mine",
    response_model=list[DevotionalResponse],
)
def read_my_devotionals(
    database_session: Session = Depends(get_database_session),
    current_user: User = Depends(get_current_user),
):
    return get_author_devotionals(database_session, current_user)


@router.put(
    "/{devotional_id}",
    response_model=DevotionalResponse,
)
def update_existing_devotional(
    devotional_id: UUID,
    devotional_data: DevotionalUpdate,
    database_session: Session = Depends(get_database_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return update_devotional(
            database_session,
            current_user,
            devotional_id,
            devotional_data,
        )
    except DevotionalNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Devotional not found.",
        )
    except DevotionalPermissionError:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot edit this devotional.",
        )
    except DevotionalStateError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )
    except DevotionalAlreadyExistsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A devotional with this slug already exists.",
        )


@router.post(
    "/{devotional_id}/submit",
    response_model=DevotionalResponse,
)
def submit_for_editorial_review(
    devotional_id: UUID,
    database_session: Session = Depends(get_database_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return submit_devotional_for_review(
            database_session,
            current_user,
            devotional_id,
        )
    except DevotionalNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Devotional not found.",
        )
    except DevotionalPermissionError:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot submit this devotional.",
        )
    except DevotionalStateError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )


# --------------------------------------------------------------
# EDITORIAL ENDPOINTS
# --------------------------------------------------------------

@router.post(
    "/{devotional_id}/review",
    response_model=DevotionalResponse,
)
def review_existing_devotional(
    devotional_id: UUID,
    decision: DevotionalReviewDecision,
    database_session: Session = Depends(get_database_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return review_devotional(
            database_session,
            current_user,
            devotional_id,
            decision.approved,
            decision.scripture_verified,
        )
    except DevotionalNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Devotional not found.",
        )
    except DevotionalPermissionError:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not permitted to review this devotional.",
        )
    except DevotionalStateError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )


@router.post(
    "/{devotional_id}/publish",
    response_model=DevotionalResponse,
)
def publish_approved_devotional(
    devotional_id: UUID,
    database_session: Session = Depends(get_database_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return publish_devotional(
            database_session,
            current_user,
            devotional_id,
        )
    except DevotionalNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Devotional not found.",
        )
    except DevotionalPermissionError:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not permitted to publish this devotional.",
        )
    except DevotionalStateError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )


# --------------------------------------------------------------
# PUBLIC ENDPOINTS
# --------------------------------------------------------------

@router.get(
    "",
    response_model=list[PublishedDevotionalResponse],
)
def read_published_devotionals(
    database_session: Session = Depends(get_database_session),
):
    return get_published_devotionals(database_session)


@router.get(
    "/{slug}",
    response_model=PublishedDevotionalResponse,
)
def read_published_devotional(
    slug: str,
    database_session: Session = Depends(get_database_session),
):
    devotional = get_published_devotional_by_slug(
        database_session,
        slug,
    )

    if not devotional:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Published devotional not found.",
        )

    return devotional
