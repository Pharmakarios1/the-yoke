from uuid import UUID

import pytest

from app.core.tokens import create_access_token
from app.modules.users.models import User


VALID_DEVOTIONAL_DATA = {
    "title": "The Discipline of Seeking God",
    "slug": "discipline-of-seeking-god",
    "reflection": "Spiritual growth requires intentional time with God.",
    "practical_application": "Set aside time each day to study Scripture.",
    "prayer": "Lord, help me remain faithful in seeking You.",
    "scriptures": [
        {
            "reference": "Lamentations 3:27",
            "scripture_text": (
                "It is good for a man that he bear the yoke in his youth."
            ),
            "is_primary": True,
            "display_order": 0,
        },
        {
            "reference": "1 Timothy 4:7",
            "scripture_text": (
                "But refuse profane and old wives' fables, "
                "and exercise thyself rather unto godliness."
            ),
            "is_primary": False,
            "display_order": 1,
        },
    ],
}


def create_authenticated_user(
    client,
    database_session,
    email="author@example.com",
    role="user",
):
    registration = client.post(
        "/v1/auth/register",
        json={
            "email": email,
            "password": "StrongTestPassword123!",
            "first_name": "Test",
            "last_name": "User",
        },
    )

    assert registration.status_code == 201

    user_data = registration.json()
    user = database_session.get(User, UUID(user_data["id"]))

    if role != "user":
        user.role = role
        database_session.flush()

    token = create_access_token(subject=user_data["id"])

    return user_data, {
        "Authorization": f"Bearer {token}"
    }


def create_draft(client, headers, payload=None):
    return client.post(
        "/v1/devotionals",
        json=payload or VALID_DEVOTIONAL_DATA,
        headers=headers,
    )


def submit_for_review(client, headers, devotional_id):
    return client.post(
        f"/v1/devotionals/{devotional_id}/submit",
        headers=headers,
    )


def approve_devotional(client, headers, devotional_id):
    return client.post(
        f"/v1/devotionals/{devotional_id}/review",
        json={
            "approved": True,
            "scripture_verified": True,
        },
        headers=headers,
    )


def publish_devotional(client, headers, devotional_id):
    return client.post(
        f"/v1/devotionals/{devotional_id}/publish",
        headers=headers,
    )


def test_create_devotional_successfully(client, database_session):
    _, headers = create_authenticated_user(
        client,
        database_session,
    )

    response = create_draft(client, headers)

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == VALID_DEVOTIONAL_DATA["title"]
    assert data["slug"] == VALID_DEVOTIONAL_DATA["slug"]
    assert data["status"] == "draft"
    assert data["scripture_verified"] is False
    assert len(data["scriptures"]) == 2
    assert data["scriptures"][0]["is_primary"] is True
    assert data["scriptures"][0]["translation"] == "KJV"


def test_create_devotional_requires_exactly_one_primary_scripture(
    client,
    database_session,
):
    _, headers = create_authenticated_user(
        client,
        database_session,
    )

    invalid_data = {
        **VALID_DEVOTIONAL_DATA,
        "scriptures": [
            {
                **VALID_DEVOTIONAL_DATA["scriptures"][0],
                "is_primary": False,
            }
        ],
    }

    response = create_draft(client, headers, invalid_data)

    assert response.status_code == 422


def test_duplicate_devotional_slug_returns_conflict(
    client,
    database_session,
):
    _, headers = create_authenticated_user(
        client,
        database_session,
    )

    first_response = create_draft(client, headers)
    second_response = create_draft(client, headers)

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_author_can_read_only_their_own_devotionals(
    client,
    database_session,
):
    _, first_headers = create_authenticated_user(
        client,
        database_session,
        email="first-author@example.com",
    )

    _, second_headers = create_authenticated_user(
        client,
        database_session,
        email="second-author@example.com",
    )

    created = create_draft(client, first_headers)
    assert created.status_code == 201

    first_response = client.get(
        "/v1/devotionals/mine",
        headers=first_headers,
    )

    second_response = client.get(
        "/v1/devotionals/mine",
        headers=second_headers,
    )

    assert first_response.status_code == 200
    assert len(first_response.json()) == 1
    assert second_response.status_code == 200
    assert second_response.json() == []


def test_author_can_update_own_draft(client, database_session):
    _, headers = create_authenticated_user(
        client,
        database_session,
    )

    created = create_draft(client, headers)
    devotional_id = created.json()["id"]

    response = client.put(
        f"/v1/devotionals/{devotional_id}",
        json={"title": "Updated Devotional Title"},
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Updated Devotional Title"


def test_author_cannot_update_another_authors_devotional(
    client,
    database_session,
):
    _, first_headers = create_authenticated_user(
        client,
        database_session,
        email="owner@example.com",
    )

    _, second_headers = create_authenticated_user(
        client,
        database_session,
        email="outsider@example.com",
    )

    created = create_draft(client, first_headers)
    devotional_id = created.json()["id"]

    response = client.put(
        f"/v1/devotionals/{devotional_id}",
        json={"title": "Unauthorized Change"},
        headers=second_headers,
    )

    assert response.status_code == 403


def test_author_can_submit_draft_for_review(
    client,
    database_session,
):
    _, headers = create_authenticated_user(
        client,
        database_session,
    )

    created = create_draft(client, headers)
    devotional_id = created.json()["id"]

    response = submit_for_review(
        client,
        headers,
        devotional_id,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "in_review"


def test_author_cannot_submit_same_devotional_twice(
    client,
    database_session,
):
    _, headers = create_authenticated_user(
        client,
        database_session,
    )

    created = create_draft(client, headers)
    devotional_id = created.json()["id"]

    first_response = submit_for_review(
        client,
        headers,
        devotional_id,
    )

    second_response = submit_for_review(
        client,
        headers,
        devotional_id,
    )

    assert first_response.status_code == 200
    assert second_response.status_code == 409


def test_non_editor_cannot_review_devotional(
    client,
    database_session,
):
    _, author_headers = create_authenticated_user(
        client,
        database_session,
        email="review-author@example.com",
    )

    _, user_headers = create_authenticated_user(
        client,
        database_session,
        email="ordinary-user@example.com",
    )

    created = create_draft(client, author_headers)
    devotional_id = created.json()["id"]

    submit_for_review(client, author_headers, devotional_id)

    response = client.post(
        f"/v1/devotionals/{devotional_id}/review",
        json={
            "approved": True,
            "scripture_verified": True,
        },
        headers=user_headers,
    )

    assert response.status_code == 403


def test_author_cannot_review_own_devotional_even_if_editor(
    client,
    database_session,
):
    _, author_headers = create_authenticated_user(
        client,
        database_session,
        email="editor-author@example.com",
        role="editor",
    )

    created = create_draft(client, author_headers)
    devotional_id = created.json()["id"]

    submit_for_review(client, author_headers, devotional_id)

    response = client.post(
        f"/v1/devotionals/{devotional_id}/review",
        json={
            "approved": True,
            "scripture_verified": True,
        },
        headers=author_headers,
    )

    assert response.status_code == 403


def test_editor_cannot_approve_without_scripture_verification(
    client,
    database_session,
):
    _, author_headers = create_authenticated_user(
        client,
        database_session,
        email="verification-author@example.com",
    )

    _, editor_headers = create_authenticated_user(
        client,
        database_session,
        email="verification-editor@example.com",
        role="editor",
    )

    created = create_draft(client, author_headers)
    devotional_id = created.json()["id"]

    submit_for_review(client, author_headers, devotional_id)

    response = client.post(
        f"/v1/devotionals/{devotional_id}/review",
        json={
            "approved": True,
            "scripture_verified": False,
        },
        headers=editor_headers,
    )

    assert response.status_code == 409
    assert "KJV Scripture verification" in response.json()["detail"]


def test_editor_can_approve_after_scripture_verification(
    client,
    database_session,
):
    _, author_headers = create_authenticated_user(
        client,
        database_session,
        email="approval-author@example.com",
    )

    _, editor_headers = create_authenticated_user(
        client,
        database_session,
        email="approval-editor@example.com",
        role="editor",
    )

    created = create_draft(client, author_headers)
    devotional_id = created.json()["id"]

    submit_for_review(client, author_headers, devotional_id)

    response = approve_devotional(
        client,
        editor_headers,
        devotional_id,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "approved"
    assert response.json()["scripture_verified"] is True


def test_only_approved_devotionals_can_be_published(
    client,
    database_session,
):
    _, author_headers = create_authenticated_user(
        client,
        database_session,
        email="draft-author@example.com",
    )

    _, editor_headers = create_authenticated_user(
        client,
        database_session,
        email="draft-editor@example.com",
        role="editor",
    )

    created = create_draft(client, author_headers)
    devotional_id = created.json()["id"]

    response = publish_devotional(
        client,
        editor_headers,
        devotional_id,
    )

    assert response.status_code == 409


def test_reviewer_cannot_publish_their_own_approval(
    client,
    database_session,
):
    _, author_headers = create_authenticated_user(
        client,
        database_session,
        email="separation-author@example.com",
    )

    _, editor_headers = create_authenticated_user(
        client,
        database_session,
        email="separation-editor@example.com",
        role="editor",
    )

    created = create_draft(client, author_headers)
    devotional_id = created.json()["id"]

    submit_for_review(client, author_headers, devotional_id)

    approved = approve_devotional(
        client,
        editor_headers,
        devotional_id,
    )

    assert approved.status_code == 200

    response = publish_devotional(
        client,
        editor_headers,
        devotional_id,
    )

    assert response.status_code == 403


def test_another_editor_can_publish_approved_devotional(
    client,
    database_session,
):
    _, author_headers = create_authenticated_user(
        client,
        database_session,
        email="publisher-author@example.com",
    )

    _, reviewer_headers = create_authenticated_user(
        client,
        database_session,
        email="reviewer@example.com",
        role="editor",
    )

    _, publisher_headers = create_authenticated_user(
        client,
        database_session,
        email="publisher@example.com",
        role="admin",
    )

    created = create_draft(client, author_headers)
    devotional_id = created.json()["id"]

    submit_for_review(client, author_headers, devotional_id)

    approved = approve_devotional(
        client,
        reviewer_headers,
        devotional_id,
    )

    assert approved.status_code == 200

    response = publish_devotional(
        client,
        publisher_headers,
        devotional_id,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "published"
    assert response.json()["published_at"] is not None


def test_public_endpoints_expose_only_published_devotionals(
    client,
    database_session,
):
    _, draft_author_headers = create_authenticated_user(
        client,
        database_session,
        email="public-draft-author@example.com",
    )

    _, published_author_headers = create_authenticated_user(
        client,
        database_session,
        email="public-published-author@example.com",
    )

    _, reviewer_headers = create_authenticated_user(
        client,
        database_session,
        email="public-reviewer@example.com",
        role="editor",
    )

    _, publisher_headers = create_authenticated_user(
        client,
        database_session,
        email="public-publisher@example.com",
        role="admin",
    )

    draft = create_draft(
        client,
        draft_author_headers,
        {
            **VALID_DEVOTIONAL_DATA,
            "slug": "unpublished-devotional",
        },
    )

    published = create_draft(
        client,
        published_author_headers,
        {
            **VALID_DEVOTIONAL_DATA,
            "slug": "published-devotional",
        },
    )

    assert draft.status_code == 201
    assert published.status_code == 201

    published_id = published.json()["id"]

    submit_for_review(
        client,
        published_author_headers,
        published_id,
    )

    approval = approve_devotional(
        client,
        reviewer_headers,
        published_id,
    )
    assert approval.status_code == 200

    publication = publish_devotional(
        client,
        publisher_headers,
        published_id,
    )
    assert publication.status_code == 200

    public_list = client.get("/v1/devotionals")

    assert public_list.status_code == 200

    public_slugs = [
        item["slug"]
        for item in public_list.json()
    ]

    assert "published-devotional" in public_slugs
    assert "unpublished-devotional" not in public_slugs

    public_detail = client.get(
        "/v1/devotionals/published-devotional"
    )

    assert public_detail.status_code == 200

    public_data = public_detail.json()

    assert public_data["slug"] == "published-devotional"
    assert "status" not in public_data
    assert "author_id" not in public_data
    assert "reviewer_id" not in public_data
    assert "scripture_verified" not in public_data

    unpublished_detail = client.get(
        "/v1/devotionals/unpublished-devotional"
    )

    assert unpublished_detail.status_code == 404



def test_create_devotional_rejects_whitespace_only_content(
    client,
    database_session,
):
    _, headers = create_authenticated_user(client, database_session)

    invalid_data = {
        **VALID_DEVOTIONAL_DATA,
        "title": "   ",
    }

    response = create_draft(client, headers, invalid_data)

    assert response.status_code == 422


def test_create_devotional_normalizes_slug(
    client,
    database_session,
):
    _, headers = create_authenticated_user(client, database_session)

    payload = {
        **VALID_DEVOTIONAL_DATA,
        "slug": "  DISCIPLINE-OF-FAITH  ",
    }

    response = create_draft(client, headers, payload)

    assert response.status_code == 201
    assert response.json()["slug"] == "discipline-of-faith"


def test_create_devotional_rejects_invalid_slug(
    client,
    database_session,
):
    _, headers = create_authenticated_user(client, database_session)

    invalid_data = {
        **VALID_DEVOTIONAL_DATA,
        "slug": "invalid devotional slug!",
    }

    response = create_draft(client, headers, invalid_data)

    assert response.status_code == 422


def test_update_devotional_rejects_explicit_null(
    client,
    database_session,
):
    _, headers = create_authenticated_user(client, database_session)

    created = create_draft(client, headers)
    devotional_id = created.json()["id"]

    response = client.put(
        f"/v1/devotionals/{devotional_id}",
        json={"title": None},
        headers=headers,
    )

    assert response.status_code == 422