from math import ceil

from app.jobs.repository import add_saved, find_all, find_by_id, remove_saved
from app.jobs.schemas import JobResponse, PaginatedJobsResponse, SearchField


def get_jobs(
    page: int, limit: int, saved: bool, query: str, search_in: SearchField
) -> PaginatedJobsResponse:
    jobs, total = find_all(page, limit, saved, query.strip(), search_in)

    return PaginatedJobsResponse(
        page=page,
        limit=limit,
        total=total,
        pages=ceil(total / limit),
        items=[JobResponse.model_validate(job) for job in jobs],
    )


def get_job(job_id: int) -> JobResponse | None:
    job = find_by_id(job_id)

    return JobResponse.model_validate(job) if job else None


def save_job(job_id: int) -> bool:
    """Returns False when the job does not exist."""
    if find_by_id(job_id) is None:
        return False

    add_saved(job_id)
    return True


def unsave_job(job_id: int) -> None:
    remove_saved(job_id)
