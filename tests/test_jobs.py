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


def make_job(
    name: str, original_title: str | None = None, description: str | None = None
) -> Job:
    return Job(
        external_id=name,
        title=name,
        original_title=original_title or name,
        description=description,
        origin="Test Origin",
        url=f"https://{name}.com",
    )


def test_get_job_returns_the_requested_job() -> None:
    repository.save_many(
        [
            Job(
                external_id="a",
                title="Engineer",
                original_title="[Acme] Engineer — Brazil",
                company="Acme",
                location="Brazil",
                description=None,
                origin="Test Origin",
                url="https://a.com",
            ),
            make_job("b"),
        ]
    )

    response = client.get("/api/jobs/1")

    assert response.status_code == 200
    assert response.json() == {
        "id": 1,
        "external_id": "a",
        "title": "Engineer",
        "company": "Acme",
        "location": "Brazil",
        "description": None,
        "origin": "Test Origin",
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


def search(**params: str | int) -> tuple[int, list[int]]:
    data = client.get("/api/jobs", params=params).json()
    return data["total"], [job["id"] for job in data["items"]]


def test_search_looks_in_the_chosen_field() -> None:
    repository.save_many(
        [
            make_job("a", "[Acme] Engenheiro Sênior — Brazil", "Uses Python"),
            make_job("b", "[Python Labs] Designer — Mexico"),
            make_job("c", "[Other] Senior Designer — Brazil", "Seniority: senior"),
        ]
    )

    assert search(q="python") == (1, [2])
    assert search(q="python", search_in="description") == (1, [1])
    assert search(q="senior") == (2, [3, 1])
    assert search(q="senior brazil acme") == (1, [1])
    assert search(q="  ") == (3, [3, 2, 1])
    assert search(q="%") == (0, [])


def test_search_works_with_saved_jobs_and_pages() -> None:
    repository.save_many(
        [make_job(name, f"Dev {name}") for name in ("a", "b", "c")]
        + [make_job("d", "Designer")]
    )
    for job_id in (2, 4, 1):
        client.put(f"/api/jobs/{job_id}/saved")

    assert search(q="dev", saved="true") == (2, [1, 2])
    assert search(q="dev", limit=2, page=2) == (3, [1])


def test_search_rejects_invalid_parameters() -> None:
    assert client.get("/api/jobs", params={"q": "a" * 101}).status_code == 422
    assert client.get("/api/jobs?search_in=url").status_code == 422
