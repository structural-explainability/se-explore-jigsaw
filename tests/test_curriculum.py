"""Curriculum boundaries: participant-facing text stays within Four Pieces.

Only what participants read is checked: the page text, the reference
English shown on the page, and the Lean declarations shown on the page.
Code, comments and metadata may use any word.
"""

import json
from pathlib import Path
import re
import tomllib

import pytest

from se_explore_jigsaw.paths import WEB

SPEC = Path("investigations/01-four-pieces/FourPieces.md")


def reserved_words(root: Path) -> list[str]:
    """Return the words reserved for later investigations, from the spec."""
    text = (root / SPEC).read_text(encoding="utf-8")
    section = text.split("<!-- reserved:begin -->", 1)[1].split(
        "<!-- reserved:end -->", 1
    )[0]
    return [line[2:].strip() for line in section.splitlines() if line.startswith("- ")]


def strings(value: object) -> list[str]:
    """Return every string inside nested tables and lists."""
    if isinstance(value, str):
        return [value]
    if isinstance(value, dict):
        return [s for item in value.values() for s in strings(item)]
    if isinstance(value, list):
        return [s for item in value for s in strings(item)]
    return []


def participant_text(page: str) -> list[str]:
    """Return what participants read: page text, shown English and shown Lean."""
    with (WEB / "text.toml").open("rb") as stream:
        texts = strings(tomllib.load(stream))
    data = json.loads(
        page.split('id="explore-data">', 1)[1]
        .split("</script>", 1)[0]
        .replace("<\\/", "</")
    )
    texts.append(data["is_complete"])
    for puzzle in data["puzzles"]:
        definition = puzzle["definition"]
        texts += [
            puzzle["name"],
            definition["english_heading"],
            definition["lean_heading"],
        ]
        texts += [line[k] for line in definition["lines"] for k in ("english", "lean")]
        texts += [piece[k] for piece in puzzle["pieces"] for k in ("english", "label")]
        texts += list(puzzle["files"].values())
    template = (WEB / "page.html").read_text(encoding="utf-8")
    texts += re.findall(r"<noscript>(.*?)</noscript>", template, re.DOTALL)
    return texts


def test_reserved_list_is_present(root: Path) -> None:
    """The spec names the reserved words, so this check cannot pass vacuously."""
    assert len(reserved_words(root)) >= 10


@pytest.mark.parametrize("word", ["missing", "theorem", "forall", "Alloy"])
def test_check_would_catch_a_reserved_word(root: Path, word: str) -> None:
    """The pattern used below finds a reserved word in a sentence."""
    assert word in reserved_words(root)
    assert re.search(
        rf"(?<!\w){re.escape(word)}(?!\w)", f"The {word} case.", re.IGNORECASE
    )


def test_participant_text_avoids_reserved_words(root: Path, page: str) -> None:
    """No reserved word appears in anything a participant reads."""
    found = [
        (word, text)
        for text in participant_text(page)
        for word in reserved_words(root)
        if re.search(rf"(?<!\w){re.escape(word)}(?!\w)", text, re.IGNORECASE)
    ]
    assert found == []
