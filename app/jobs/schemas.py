from typing import Literal

from pydantic import BaseModel, ConfigDict

SearchField = Literal["title", "description"]


class JobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    external_id: str
    title: str
    company: str | None
    location: str | None
    description: str | None
    url: str
    origin: str
    saved: bool


class PaginatedJobsResponse(BaseModel):
    page: int
    limit: int
    total: int
    pages: int
    items: list[JobResponse]
