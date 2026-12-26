import re
from typing import NamedTuple


class ParsedTitle(NamedTuple):
    title: str
    company: str | None
    location: str | None


def parse_title(raw: str, pattern: re.Pattern[str]) -> ParsedTitle:
    """Splits a source title using the format of its provider.

    The pattern must have a "title" group and may have "company" and "location".
    A title that does not follow it is kept as is.
    """
    match = pattern.search(raw)

    if match is None:
        return ParsedTitle(title=raw, company=None, location=None)

    groups = match.groupdict()
    return ParsedTitle(
        title=groups["title"],
        company=groups.get("company"),
        location=groups.get("location"),
    )
