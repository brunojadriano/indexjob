from sqlalchemy import func, select
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.orm import Session

from app.core.database import engine
from app.jobs.model import Job


def find_all(page: int, limit: int) -> tuple[list[Job], int]:
    offset = (page - 1) * limit

    with Session(engine) as session:
        stmt = select(Job).order_by(Job.id.desc()).offset(offset).limit(limit)

        jobs = list(session.scalars(stmt))
        total = session.scalar(select(func.count()).select_from(Job)) or 0

        return jobs, total


def find_by_id(job_id: int) -> Job | None:
    with Session(engine) as session:
        return session.get(Job, job_id)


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
