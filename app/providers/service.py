from app.jobs.repository import save_many
from app.providers.adapters import velrino_jobs_github


async def sync_providers() -> None:
    jobs = await velrino_jobs_github.fetch_jobs()

    save_many(jobs)
