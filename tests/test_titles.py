import re

import pytest

from app.providers.adapters.velrino_jobs_github import parse_job_title
from app.providers.titles import ParsedTitle, parse_title


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        (
            "[Acme] Senior Engineer — São Paulo, Brazil / Hybrid",
            ParsedTitle("Senior Engineer", "Acme", "São Paulo, Brazil / Hybrid"),
        ),
        (
            "[Acme] PHP Developer — Mexico — remote / Remote",
            ParsedTitle("PHP Developer", "Acme", "Mexico — remote / Remote"),
        ),
        ("Just a title", ParsedTitle("Just a title", None, None)),
    ],
)
def test_velrino_titles(raw: str, expected: ParsedTitle) -> None:
    assert parse_job_title(raw) == expected


def test_each_provider_can_use_its_own_format() -> None:
    pattern = re.compile(r"^(?P<title>.+) at (?P<company>.+)$")

    assert parse_title("Engineer at Acme", pattern) == ParsedTitle(
        "Engineer", "Acme", None
    )
