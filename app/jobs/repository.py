from sqlalchemy import delete, func, select
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.orm import Session

from app.core.database import engine
from app.jobs.model import Job, SavedJob
from app.jobs.schemas import SearchField


def find_all(
    page: int, limit: int, saved: bool, query: str, search_in: SearchField
) -> tuple[list[Job], int]:
    offset = (page - 1) * limit
    stmt = select(Job)

    if saved:
        stmt = stmt.join(SavedJob, SavedJob.job_id == Job.id).order_by(
            SavedJob.saved_at.desc()
        )

    if query:
        # The original title also has the company and the location.
        column = Job.original_title if search_in == "title" else Job.description
        stmt = stmt.where(func.matches_search(column, query))

    count = stmt.with_only_columns(func.count(), maintain_column_froms=True).order_by(
        None
    )

    with Session(engine) as session:
        jobs = list(
            session.scalars(stmt.order_by(Job.id.desc()).offset(offset).limit(limit))
        )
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
            "original_title": job.original_title,
            "company": job.company,
            "location": job.location,
            "description": job.description,
            "url": job.url,
            "origin": job.origin,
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
