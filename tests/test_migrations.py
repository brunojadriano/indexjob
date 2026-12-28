from collections.abc import Generator
from pathlib import Path

import pytest
from sqlalchemy import Engine, create_engine

from app.core.database import Base
from app.core.migrations import add_job_origin, split_job_titles
from app.providers.adapters.velrino_jobs_github import parse_job_title
from app.providers.titles import ParsedTitle

OLD_SCHEMA = """
CREATE TABLE jobs (
    id INTEGER NOT NULL,
    external_id VARCHAR NOT NULL,
    title VARCHAR NOT NULL,
    description TEXT,
    url VARCHAR NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (url)
)
"""


@pytest.fixture
def old_database(tmp_path: Path) -> Generator[Engine]:
    engine = create_engine(f"sqlite:///{tmp_path}/old.db")
    with engine.begin() as connection:
        connection.exec_driver_sql(OLD_SCHEMA)
        connection.exec_driver_sql(
            "INSERT INTO jobs VALUES (?, ?, ?, ?, ?)",
            [
                (3, "a", "[Acme] Engineer — Brazil / Remote", "Text", "https://a.com"),
                (7, "b", "Just a title", None, "https://b.com"),
            ],
        )
    Base.metadata.tables["saved_jobs"].create(engine)
    with engine.begin() as connection:
        connection.exec_driver_sql(
            "INSERT INTO saved_jobs VALUES (7, '2026-01-01 00:00:00')"
        )
    yield engine
    engine.dispose()


def dump(engine: Engine, table: str) -> list[dict[str, object]]:
    with engine.connect() as connection:
        rows = connection.exec_driver_sql(f"SELECT * FROM {table}").mappings()
        return [dict(row) for row in rows]


def test_upgrades_an_old_database_only_once(old_database: Engine) -> None:
    saved = dump(old_database, "saved_jobs")

    split_job_titles(old_database, parse_job_title)
    upgraded = dump(old_database, "jobs")
    split_job_titles(old_database, parse_job_title)

    assert upgraded == [
        {
            "id": 3,
            "external_id": "a",
            "title": "Engineer",
            "description": "Text",
            "url": "https://a.com",
            "original_title": "[Acme] Engineer — Brazil / Remote",
            "company": "Acme",
            "location": "Brazil / Remote",
        },
        {
            "id": 7,
            "external_id": "b",
            "title": "Just a title",
            "description": None,
            "url": "https://b.com",
            "original_title": "Just a title",
            "company": None,
            "location": None,
        },
    ]
    assert dump(old_database, "jobs") == upgraded
    assert dump(old_database, "saved_jobs") == saved


def test_a_failure_leaves_the_database_untouched(old_database: Engine) -> None:
    before = dump(old_database, "jobs")

    def fail(raw: str) -> ParsedTitle:
        raise ValueError(raw)

    with pytest.raises(ValueError):
        split_job_titles(old_database, fail)

    assert dump(old_database, "jobs") == before


def test_adds_the_origin_to_old_jobs_only_once(old_database: Engine) -> None:
    before = dump(old_database, "jobs")

    add_job_origin(old_database)
    upgraded = dump(old_database, "jobs")
    add_job_origin(old_database)

    assert upgraded == [{**job, "origin": "velrino_jobs_github"} for job in before]
    assert dump(old_database, "jobs") == upgraded


def test_ignores_a_database_without_jobs(tmp_path: Path) -> None:
    engine = create_engine(f"sqlite:///{tmp_path}/new.db")

    split_job_titles(engine, parse_job_title)

    assert dump(engine, "sqlite_master") == []
    engine.dispose()
