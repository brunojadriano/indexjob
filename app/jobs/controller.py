from typing import Annotated

from fastapi import HTTPException, Path, Query

from app.jobs.schemas import JobResponse, PaginatedJobsResponse
from app.jobs.service import get_job, get_jobs, save_job, unsave_job


def list_jobs(
    page: Annotated[int, Query(ge=1)] = 1,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    saved: bool = False,
) -> PaginatedJobsResponse:
    return get_jobs(page, limit, saved)


def show_job(job_id: Annotated[int, Path(ge=1)]) -> JobResponse:
    job = get_job(job_id)

    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    return job


def add_saved_job(job_id: Annotated[int, Path(ge=1)]) -> None:
    if not save_job(job_id):
        raise HTTPException(status_code=404, detail="Job not found")


def remove_saved_job(job_id: Annotated[int, Path(ge=1)]) -> None:
    unsave_job(job_id)
