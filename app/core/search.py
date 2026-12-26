import re
import unicodedata
from functools import lru_cache


def normalize(text: str) -> str:
    """Drops case and accents, so that "senior" finds "Sênior"."""
    if text.isascii():
        return text.lower()

    decomposed = unicodedata.normalize("NFKD", text.casefold())
    return "".join(char for char in decomposed if not unicodedata.combining(char))


@lru_cache(maxsize=32)
def compile_terms(query: str) -> tuple[re.Pattern[str], ...]:
    return tuple(
        # Terms such as ".net" start with a symbol and may follow a letter.
        re.compile((r"(?<!\w)" if term[0].isalnum() else "") + re.escape(term))
        for term in normalize(query).split()
    )


def matches_search(text: str | None, query: str) -> bool:
    """Tells if every term of the query starts a word of the text."""
    if text is None:
        return False

    normalized = normalize(text)
    return all(term.search(normalized) for term in compile_terms(query))
