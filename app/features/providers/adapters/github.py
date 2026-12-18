import re

import httpx

from app.features.jobs.model import Job


class GitHubAdapter:
    def __init__(self, client: httpx.AsyncClient) -> None:
        self.client = client

    async def fetch_jobs(self) -> list[Job]:
        jobs: list[Job] = []

        url: str | None = (
            "https://api.github.com/repos/velrino/jobs/issues"
            "?state=open&per_page=100"
        )

        while url:
            response = await self.client.get(url)
            response.raise_for_status()

            for issue in response.json():
                if "pull_request" in issue:
                    continue

                body = issue.get("body")

                match = re.search(
                    r"(?im)^#{1,6} Original posting and application\s+"
                    r"(?:\[[^\n]*?\]\()?<?(https?://[^\s>)]+)",
                    body or "",
                )

                job = Job(
                    title=issue["title"],
                    description=body,
                    url=match[1] if match else issue["html_url"],
                )

                jobs.append(job)

            url = response.links.get("next", {}).get("url")

        return jobs