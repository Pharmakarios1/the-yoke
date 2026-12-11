
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import Base
from app.core.dependencies import get_database_session
from app.main import app
from app.modules.users.models import User  # noqa: F401
from app.modules.onboarding.models import Onboarding  # noqa: F401

from app.modules.devotionals.models import (  # noqa: F401
    Devotional,
    DevotionalScripture,
)


@pytest.fixture(scope="session")
def test_engine():
    test_url = make_url(settings.database_url).set(
        database="the_yoke_test"
    )

    if test_url.database != "the_yoke_test":
        raise RuntimeError(
            "Refusing to run tests outside the test database."
        )

    engine = create_engine(test_url, pool_pre_ping=True)

    try:
        Base.metadata.create_all(bind=engine)
        yield engine
    finally:
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture
def database_session(test_engine):
    connection = test_engine.connect()
    transaction = connection.begin()

    session = Session(
        bind=connection,
        autoflush=False,
        expire_on_commit=False,
        join_transaction_mode="create_savepoint",
    )

    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()


@pytest.fixture
def client(database_session):
    def override_get_database_session():
        yield database_session

    app.dependency_overrides[get_database_session] = (
        override_get_database_session
    )

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()
