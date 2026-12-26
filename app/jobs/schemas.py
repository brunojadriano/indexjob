from pydantic import BaseModel, ConfigDict


class JobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    external_id: str
    title: str
    description: str | None
    url: str
    saved: bool


class PaginatedJobsResponse(BaseModel):
    page: int
    limit: int
    total: int
    pages: int
    items: list[JobResponse]
