from typing import Protocol

from app.features.jobs.model import Job


class JobProvider(Protocol):
    async def fetch_jobs(self) -> list[Job]:
        ...