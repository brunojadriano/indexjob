import re

import httpx

from app.core.config import env
from app.jobs.model import Job
from app.providers.titles import ParsedTitle, parse_title

# "[Company] Title — Location / Work arrangement". The location may have dashes.
TITLE_PATTERN = re.compile(
    r"^\[(?P<company>.+?)\]\s+(?P<title>.+?)\s+—\s+(?P<location>.+)$"
)


def parse_job_title(raw: str) -> ParsedTitle:
    return parse_title(raw, TITLE_PATTERN)


async def fetch_jobs() -> list[Job]:
    jobs: list[Job] = []

    url: str | None = (
        "https://api.github.com/repos/velrino/jobs/issues?state=open&per_page=100"
    )

    headers = (
        {"Authorization": "Bearer " + env.GITHUB_TOKEN} if env.GITHUB_TOKEN else {}
    )

    async with httpx.AsyncClient(timeout=30, headers=headers) as client:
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

                parsed = parse_job_title(issue["title"])

                job = Job(
                    external_id=str(issue["id"]),
                    title=parsed.title,
                    original_title=issue["title"],
                    company=parsed.company,
                    location=parsed.location,
                    description=description,
                    url=match[1] if match else issue["html_url"],
                    origin="velrino_jobs_github",
                )

                jobs.append(job)

            url = response.links.get("next", {}).get("url")

    return jobs
