from typing import Annotated

from fastapi import Query

from app.jobs.schemas import PaginatedJobsResponse
from app.jobs.service import get_jobs


def list_jobs(
    page: Annotated[int, Query(ge=1)] = 1,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginatedJobsResponse:
    return get_jobs(page, limit)
