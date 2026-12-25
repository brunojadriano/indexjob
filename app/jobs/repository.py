from sqlalchemy.dialects.sqlite import insert

from app.core.database import engine
from app.jobs.model import Job


def save_many(jobs: list[Job]) -> None:
    if not jobs:
        return

    data = [
        {
            "external_id": job.external_id,
            "title": job.title,
            "description": job.description,
            "url": job.url,
        }
        for job in jobs
    ]

    stmt = insert(Job).on_conflict_do_nothing(index_elements=["url"])

    with engine.begin() as connection:
        connection.execute(stmt, data)
