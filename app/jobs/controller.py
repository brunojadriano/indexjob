from typing import Annotated

from fastapi import HTTPException, Path, Query

from app.jobs.schemas import JobResponse, PaginatedJobsResponse
from app.jobs.service import get_job, get_jobs


def list_jobs(
    page: Annotated[int, Query(ge=1)] = 1,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginatedJobsResponse:
    return get_jobs(page, limit)


def show_job(job_id: Annotated[int, Path(ge=1)]) -> JobResponse:
    job = get_job(job_id)

    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    return job
