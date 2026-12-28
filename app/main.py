from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.database import engine
from app.core.migrations import add_job_origin, split_job_titles
from app.jobs.controller import (
    add_saved_job,
    list_jobs,
    remove_saved_job,
    show_job,
)
from app.jobs.model import Job
from app.providers.adapters.velrino_jobs_github import parse_job_title
from app.providers.controller import sync_providers_data


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    split_job_titles(engine, parse_job_title)
    add_job_origin(engine)
    Job.metadata.create_all(engine)
    try:
        yield
    finally:
        engine.dispose()


app = FastAPI(
    title="IndexJob API",
    version="0.1.0",
    lifespan=lifespan,
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


app.add_api_route("/api/providers/sync", sync_providers_data, methods=["POST"])
app.add_api_route("/api/jobs", list_jobs, methods=["GET"])
app.add_api_route("/api/jobs/{job_id}", show_job, methods=["GET"])
app.add_api_route(
    "/api/jobs/{job_id}/saved", add_saved_job, methods=["PUT"], status_code=204
)
app.add_api_route(
    "/api/jobs/{job_id}/saved", remove_saved_job, methods=["DELETE"], status_code=204
)
