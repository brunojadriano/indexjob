from sqlalchemy import delete, func, select
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.orm import Session

from app.core.database import engine
from app.jobs.model import Job, SavedJob


def find_all(page: int, limit: int, saved: bool) -> tuple[list[Job], int]:
    offset = (page - 1) * limit

    with Session(engine) as session:
        if saved:
            stmt = (
                select(Job)
                .join(SavedJob, SavedJob.job_id == Job.id)
                .order_by(SavedJob.saved_at.desc(), Job.id.desc())
            )
            count = select(func.count()).select_from(SavedJob)
        else:
            stmt = select(Job).order_by(Job.id.desc())
            count = select(func.count()).select_from(Job)

        jobs = list(session.scalars(stmt.offset(offset).limit(limit)))
        total = session.scalar(count) or 0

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


def add_saved(job_id: int) -> None:
    stmt = insert(SavedJob).values(job_id=job_id)

    with engine.begin() as connection:
        connection.execute(stmt.on_conflict_do_nothing(index_elements=["job_id"]))


def remove_saved(job_id: int) -> None:
    with engine.begin() as connection:
        connection.execute(delete(SavedJob).where(SavedJob.job_id == job_id))
