
import pytest

from app.core.tokens import create_access_token


def create_authenticated_user(client, email="onboarding@example.com"):
    registration = client.post(
        "/v1/auth/register",
        json={
            "email": email,
            "password": "StrongTestPassword123!",
            "first_name": "Onboarding",
            "last_name": "Tester",
        },
    )

    assert registration.status_code == 201

    user = registration.json()
    token = create_access_token(subject=user["id"])

    return user, {
        "Authorization": f"Bearer {token}"
    }


VALID_ONBOARDING_DATA = {
    "growth_goals": [
        "scripture_study",
        "prayer_consistency",
        "personal_discipline",
    ],
    "daily_commitment_minutes": 10,
}


def test_create_onboarding_successfully(client):
    user, headers = create_authenticated_user(client)

    response = client.post(
        "/v1/onboarding",
        json=VALID_ONBOARDING_DATA,
        headers=headers,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["user_id"] == user["id"]
    assert data["growth_goals"] == VALID_ONBOARDING_DATA["growth_goals"]
    assert data["daily_commitment_minutes"] == 10
    assert data["completed_at"] is not None


def test_get_onboarding_successfully(client):
    user, headers = create_authenticated_user(client)

    client.post(
        "/v1/onboarding",
        json=VALID_ONBOARDING_DATA,
        headers=headers,
    )

    response = client.get(
        "/v1/onboarding",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["user_id"] == user["id"]
    assert response.json()["daily_commitment_minutes"] == 10


def test_update_onboarding_successfully(client):
    _, headers = create_authenticated_user(client)

    client.post(
        "/v1/onboarding",
        json=VALID_ONBOARDING_DATA,
        headers=headers,
    )

    updated_data = {
        "growth_goals": [
            "character_development",
            "purpose_and_direction",
        ],
        "daily_commitment_minutes": 20,
    }

    response = client.put(
        "/v1/onboarding",
        json=updated_data,
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["growth_goals"] == updated_data["growth_goals"]
    assert data["daily_commitment_minutes"] == 20


def test_duplicate_onboarding_creation_returns_conflict(client):
    _, headers = create_authenticated_user(client)

    first_response = client.post(
        "/v1/onboarding",
        json=VALID_ONBOARDING_DATA,
        headers=headers,
    )

    second_response = client.post(
        "/v1/onboarding",
        json=VALID_ONBOARDING_DATA,
        headers=headers,
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_get_missing_onboarding_returns_not_found(client):
    _, headers = create_authenticated_user(client)

    response = client.get(
        "/v1/onboarding",
        headers=headers,
    )

    assert response.status_code == 404


def test_update_missing_onboarding_returns_not_found(client):
    _, headers = create_authenticated_user(client)

    response = client.put(
        "/v1/onboarding",
        json=VALID_ONBOARDING_DATA,
        headers=headers,
    )

    assert response.status_code == 404


@pytest.mark.parametrize(
    "invalid_data",
    [
        {
            "growth_goals": [],
            "daily_commitment_minutes": 10,
        },
        {
            "growth_goals": ["scripture_study", "scripture_study"],
            "daily_commitment_minutes": 10,
        },
        {
            "growth_goals": ["invalid_goal"],
            "daily_commitment_minutes": 10,
        },
        {
            "growth_goals": ["scripture_study"],
            "daily_commitment_minutes": 7,
        },
    ],
)
def test_create_onboarding_rejects_invalid_data(client, invalid_data):
    _, headers = create_authenticated_user(client)

    response = client.post(
        "/v1/onboarding",
        json=invalid_data,
        headers=headers,
    )

    assert response.status_code == 422


@pytest.mark.parametrize(
    ("method", "payload"),
    [
        ("post", VALID_ONBOARDING_DATA),
        ("get", None),
        ("put", VALID_ONBOARDING_DATA),
    ],
)
def test_onboarding_endpoints_require_authentication(
    client,
    method,
    payload,
):
    request = getattr(client, method)

    if payload is None:
        response = request("/v1/onboarding")
    else:
        response = request(
            "/v1/onboarding",
            json=payload,
        )

    assert response.status_code == 401


def test_users_cannot_access_another_users_onboarding(client):
    first_user, first_headers = create_authenticated_user(
        client,
        email="first@example.com",
    )

    client.post(
        "/v1/onboarding",
        json=VALID_ONBOARDING_DATA,
        headers=first_headers,
    )

    second_user, second_headers = create_authenticated_user(
        client,
        email="second@example.com",
    )

    second_get_response = client.get(
        "/v1/onboarding",
        headers=second_headers,
    )

    second_put_response = client.put(
        "/v1/onboarding",
        json={
            "growth_goals": ["spiritual_reflection"],
            "daily_commitment_minutes": 15,
        },
        headers=second_headers,
    )

    assert first_user["id"] != second_user["id"]
    assert second_get_response.status_code == 404
    assert second_put_response.status_code == 404

    first_get_response = client.get(
        "/v1/onboarding",
        headers=first_headers,
    )

    assert first_get_response.status_code == 200
    assert first_get_response.json()["user_id"] == first_user["id"]
    assert first_get_response.json()["growth_goals"] == (
        VALID_ONBOARDING_DATA["growth_goals"]
    )
