import re

import httpx

from app.jobs.model import Job


async def fetch_jobs() -> list[Job]:
    jobs: list[Job] = []

    url: str | None = (
        "https://api.github.com/repos/velrino/jobs/issues?state=open&per_page=100"
    )

    async with httpx.AsyncClient(timeout=30) as client:
        while url:
            response = await client.get(url)
            response.raise_for_status()

            for issue in response.json():
                if "pull_request" in issue:
                    continue

                description = issue.get("body")

                match = re.search(
                    r"## Original posting and application\s+(https?://\S+)",
                    description or "",
                )

                job = Job(
                    external_id=str(issue["id"]),
                    title=issue["title"],
                    description=description,
                    url=match[1] if match else issue["html_url"],
                )

                jobs.append(job)

            url = response.links.get("next", {}).get("url")

    return jobs
