from math import ceil

from app.jobs.repository import find_all
from app.jobs.schemas import JobResponse, PaginatedJobsResponse


def get_jobs(page: int, limit: int) -> PaginatedJobsResponse:
    jobs, total = find_all(page, limit)

    return PaginatedJobsResponse(
        page=page,
        limit=limit,
        total=total,
        pages=ceil(total / limit),
        items=[JobResponse.model_validate(job) for job in jobs],
    )
