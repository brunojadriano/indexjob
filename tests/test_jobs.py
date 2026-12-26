from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import StaticPool, create_engine

from app.core.database import Base
from app.jobs import repository
from app.jobs.model import Job
from app.main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def isolated_database(monkeypatch: pytest.MonkeyPatch) -> Generator[None]:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    monkeypatch.setattr(repository, "engine", engine)
    yield
    engine.dispose()


def test_get_job_returns_the_requested_job() -> None:
    repository.save_many(
        [
            Job(external_id="a", title="First", description=None, url="https://a.com"),
            Job(external_id="b", title="Second", description="B", url="https://b.com"),
        ]
    )

    response = client.get("/api/jobs/1")

    assert response.status_code == 200
    assert response.json() == {
        "id": 1,
        "external_id": "a",
        "title": "First",
        "description": None,
        "url": "https://a.com",
    }


def test_get_job_returns_404_when_missing() -> None:
    response = client.get("/api/jobs/1")

    assert response.status_code == 404


@pytest.mark.parametrize("job_id", ["0", "-1", "abc"])
def test_get_job_rejects_invalid_id(job_id: str) -> None:
    response = client.get(f"/api/jobs/{job_id}")

    assert response.status_code == 422
