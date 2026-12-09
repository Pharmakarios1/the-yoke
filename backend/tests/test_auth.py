from datetime import datetime, timedelta, timezone

import jwt

from app.core.config import settings
from app.core.tokens import create_access_token
from app.modules.users.models import User



def test_register_user_successfully(client):
    response = client.post(
        "/v1/auth/register",
        json={
            "email": "newuser@example.com",
            "password": "StrongTestPassword123!",
            "first_name": "Test",
            "last_name": "User",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["email"] == "newuser@example.com"
    assert data["first_name"] == "Test"
    assert data["last_name"] == "User"
    assert data["role"] == "user"
    assert "password" not in data
    assert "password_hash" not in data

def test_register_duplicate_email(client):
    registration_data = {
        "email": "duplicate@example.com",
        "password": "StrongTestPassword123!",
        "first_name": "Test",
        "last_name": "User",
    }

    first_response = client.post(
        "/v1/auth/register",
        json=registration_data,
    )

    second_response = client.post(
        "/v1/auth/register",
        json=registration_data,
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409

def test_register_invalid_email(client):
    response = client.post(
        "/v1/auth/register",
        json={
            "email": "not-an-email",
            "password": "StrongTestPassword123!",
            "first_name": "Test",
        },
    )

    assert response.status_code == 422

def test_register_short_password(client):
    response = client.post(
        "/v1/auth/register",
        json={
            "email": "shortpassword@example.com",
            "password": "short",
            "first_name": "Test",
        },
    )

    assert response.status_code == 422

def test_register_missing_first_name(client):
    response = client.post(
        "/v1/auth/register",
        json={
            "email": "missingname@example.com",
            "password": "StrongTestPassword123!",
        },
    )

    assert response.status_code == 422


def create_test_user(client, email="login@example.com"):
    return client.post(
        "/v1/auth/register",
        json={
            "email": email,
            "password": "StrongTestPassword123!",
            "first_name": "Login",
            "last_name": "Tester",
        },
    )

def test_login_successfully_and_access_profile(client):
    registration = create_test_user(client)
    assert registration.status_code == 201

    login_response = client.post(
        "/v1/auth/login",
        json={
            "email": "login@example.com",
            "password": "StrongTestPassword123!",
        },
    )

    assert login_response.status_code == 200

    token_data = login_response.json()

    assert token_data["access_token"]
    assert token_data["token_type"] == "bearer"

    profile_response = client.get(
        "/v1/auth/me",
        headers={
            "Authorization": f"Bearer {token_data['access_token']}"
        },
    )

    assert profile_response.status_code == 200
    assert profile_response.json()["email"] == "login@example.com"

def test_login_rejects_incorrect_password(client):
    create_test_user(client)

    response = client.post(
        "/v1/auth/login",
        json={
            "email": "login@example.com",
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401

def test_login_rejects_unknown_email(client):
    response = client.post(
        "/v1/auth/login",
        json={
            "email": "unknown@example.com",
            "password": "StrongTestPassword123!",
        },
    )

    assert response.status_code == 401

def test_profile_rejects_missing_token(client):
    response = client.get("/v1/auth/me")

    assert response.status_code == 401
    assert response.json()["detail"] == (
        "Invalid or expired authentication token."
    )


def test_profile_rejects_invalid_token(client):
    response = client.get(
        "/v1/auth/me",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code == 401

def test_profile_rejects_expired_token(client):
    registration = create_test_user(client)
    user_id = registration.json()["id"]

    issued_at = datetime.now(timezone.utc) - timedelta(minutes=10)

    expired_token = jwt.encode(
        {
            "sub": user_id,
            "iat": issued_at,
            "exp": issued_at + timedelta(minutes=1),
            "type": "access",
        },
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )

    response = client.get(
        "/v1/auth/me",
        headers={"Authorization": f"Bearer {expired_token}"},
    )

    assert response.status_code == 401

def test_inactive_user_cannot_access_profile(client, database_session):
    registration = create_test_user(client)
    user_id = registration.json()["id"]

    user = database_session.get(User, user_id)
    assert user is not None

    user.is_active = False
    database_session.flush()

    token = create_access_token(subject=user_id)

    response = client.get(
        "/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 401
