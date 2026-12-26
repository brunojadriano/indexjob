from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import StaticPool, create_engine, delete
from sqlalchemy.exc import IntegrityError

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


def make_job(name: str) -> Job:
    return Job(
        external_id=name, title=name, description=None, url=f"https://{name}.com"
    )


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
        "saved": False,
    }


def test_get_job_returns_404_when_missing() -> None:
    response = client.get("/api/jobs/1")

    assert response.status_code == 404


@pytest.mark.parametrize("job_id", ["0", "-1", "abc"])
def test_get_job_rejects_invalid_id(job_id: str) -> None:
    response = client.get(f"/api/jobs/{job_id}")

    assert response.status_code == 422


def test_saved_jobs_are_listed_by_most_recently_saved() -> None:
    repository.save_many([make_job(name) for name in ("a", "b", "c", "d")])
    for job_id in (3, 1, 4):
        assert client.put(f"/api/jobs/{job_id}/saved").status_code == 204

    first = client.get("/api/jobs?saved=true&limit=2").json()
    second = client.get("/api/jobs?saved=true&limit=2&page=2").json()

    assert (first["total"], first["pages"]) == (3, 2)
    assert [job["id"] for job in first["items"] + second["items"]] == [4, 1, 3]


def test_all_jobs_tell_which_ones_are_saved() -> None:
    repository.save_many([make_job("a"), make_job("b")])
    client.put("/api/jobs/1/saved")

    data = client.get("/api/jobs").json()

    assert data["total"] == 2
    assert [(job["id"], job["saved"]) for job in data["items"]] == [
        (2, False),
        (1, True),
    ]
    assert client.get("/api/jobs/1").json()["saved"] is True


def test_saving_and_unsaving_can_be_repeated() -> None:
    repository.save_many([make_job("a")])

    for _ in range(2):
        assert client.put("/api/jobs/1/saved").status_code == 204
    assert client.get("/api/jobs?saved=true").json()["total"] == 1

    for _ in range(2):
        assert client.delete("/api/jobs/1/saved").status_code == 204
    assert client.get("/api/jobs?saved=true").json()["total"] == 0


def test_saving_a_missing_job_returns_404() -> None:
    assert client.put("/api/jobs/1/saved").status_code == 404


def test_saved_job_survives_a_new_sync() -> None:
    repository.save_many([make_job("a"), make_job("b")])
    client.put("/api/jobs/1/saved")

    repository.save_many([make_job("c"), make_job("b"), make_job("a")])

    saved = client.get("/api/jobs?saved=true").json()["items"]
    assert [(job["id"], job["title"]) for job in saved] == [(1, "a")]
    assert client.get("/api/jobs").json()["total"] == 3


def test_database_refuses_to_delete_a_saved_job() -> None:
    repository.save_many([make_job("a")])
    client.put("/api/jobs/1/saved")

    with pytest.raises(IntegrityError), repository.engine.begin() as connection:
        connection.execute(delete(Job).where(Job.id == 1))
