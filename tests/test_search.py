import pytest

from app.core.search import matches_search


@pytest.mark.parametrize(
    ("text", "query", "expected"),
    [
        ("Desenvolvedor Sênior", "senior", True),
        ("Senior Engineer", "SÊNIOR", True),
        ("Senior React Engineer", "react senior", True),
        ("Senior React Engineer", "react junior", False),
        ("Desenvolvedor", "desenv", True),
        ("Django Developer", "go", False),
        ("ASP.NET Developer", ".net", True),
        ("C++ Developer", "c++", True),
        ("Python Developer", "%", False),
        ("Python Developer", "p_thon", False),
        (None, "python", False),
    ],
)
def test_matches_search(text: str | None, query: str, expected: bool) -> None:
    assert matches_search(text, query) is expected
