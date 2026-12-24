"""Curriculum boundaries: each page uses only its own words.

Only what participants read is checked: everything a page embeds for
display (its text, the English and Lean it shows, its Lean files) and the
page template's fallback text. Code, comments and metadata may use any word.
"""

import json
from pathlib import Path
import re

import pytest

from se_explore_jigsaw.build import level_of
from se_explore_jigsaw.paths import PAGES, WEB

SPEC = Path("investigations/01-four-pieces/FourPieces.md")
HP_SPEC = Path("investigations/02-hundred-pieces/HundredPieces.md")


def _between(text: str, name: str) -> str:
    return text.split(f"<!-- {name}:begin -->", 1)[1].split(f"<!-- {name}:end -->", 1)[
        0
    ]


def reserved_words(root: Path, page: str | None = None) -> list[str]:
    """Return the words a page must not use, from the spec.

    Args:
        root: Repository root.
        page: Page id; None gives only the words reserved for later
            investigations.
    """
    text = (root / (HP_SPEC if page == "hp1" else SPEC)).read_text(encoding="utf-8")
    words = [
        line[2:].strip()
        for line in _between(text, "reserved").splitlines()
        if line.startswith("- ")
    ]
    if page in (None, "hp1"):
        return words
    for line in _between(text, "introduced").splitlines():
        match = re.match(r"- (fp\d): (.*)$", line)
        if match and level_of(match.group(1)) > level_of(page):
            words += [w.strip() for w in match.group(2).split(",")]
    return words


def strings(value: object) -> list[str]:
    """Return every string inside nested tables and lists."""
    if isinstance(value, str):
        return [value]
    if isinstance(value, dict):
        return [s for item in value.values() for s in strings(item)]
    if isinstance(value, list):
        return [s for item in value for s in strings(item)]
    return []


def embedded(html: str) -> dict:
    """Return the data a page embeds."""
    return json.loads(
        html.split('id="explore-data">', 1)[1]
        .split("</script>", 1)[0]
        .replace("<\\/", "</")
    )


def participant_text(html: str) -> list[str]:
    """Return what participants of one page read.

    Everything embedded is checked except where the data came from
    (the source record), which the page shows only as a file name and hash.
    """
    data = {k: v for k, v in embedded(html).items() if k != "source"}
    texts = strings(data)
    template = (WEB / "page.html").read_text(encoding="utf-8")
    texts += re.findall(r"<noscript>(.*?)</noscript>", template, re.DOTALL)
    return texts


def test_reserved_list_is_present(root: Path) -> None:
    """The spec names the reserved words, so this check cannot pass vacuously."""
    assert len(reserved_words(root)) >= 10


def test_each_page_reserves_later_words(root: Path) -> None:
    """FP1 reserves every later page's words; FP7 reserves none of them."""
    assert {"proposition", "∀", "there exists"} <= set(reserved_words(root, "fp1"))
    assert "proposition" not in reserved_words(root, "fp3")
    assert "∧" in reserved_words(root, "fp3")
    assert "∀" in reserved_words(root, "fp5")
    assert reserved_words(root, "fp7") == reserved_words(root)


@pytest.mark.parametrize("word", ["missing", "theorem", "forall", "Alloy"])
def test_check_would_catch_a_reserved_word(root: Path, word: str) -> None:
    """The pattern used below finds a reserved word in a sentence."""
    assert word in reserved_words(root)
    assert re.search(
        rf"(?<!\w){re.escape(word)}(?!\w)", f"The {word} case.", re.IGNORECASE
    )


@pytest.mark.parametrize("name", [*PAGES, "hp1"])
def test_participant_text_avoids_reserved_words(
    root: Path, pages: dict[str, str], name: str
) -> None:
    """No page shows a word reserved for a later page or investigation."""
    found = [
        (word, text[:80])
        for text in participant_text(pages[name])
        for word in reserved_words(root, name)
        if re.search(rf"(?<!\w){re.escape(word)}(?!\w)", text, re.IGNORECASE)
    ]
    assert found == []


def test_hp1_keeps_lost_distinct_from_unobserved(root: Path) -> None:
    """HP1 reserves the words of evidence uncertainty for a later investigation."""
    assert {"unknown", "unobserved", "hidden", "evidence"} <= set(
        reserved_words(root, "hp1")
    )


def test_first_page_has_no_lean(pages: dict[str, str]) -> None:
    """FP1 embeds no Lean: no files, no Lean lines, no Lean decisions beyond values."""
    data = embedded(pages["fp1"])
    assert "source" not in data
    for puzzle in data["puzzles"]:
        assert "files" not in puzzle
        assert "lean_heading" not in puzzle["definition"]
