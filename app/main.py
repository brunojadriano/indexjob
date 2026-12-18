from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.database import engine
from app.features.jobs.model import Job


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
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
