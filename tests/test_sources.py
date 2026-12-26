"""The pages are current, their Lean is the real source, and the data is fresh."""

import hashlib
import json
from pathlib import Path
import shutil
import subprocess

import pytest

from se_explore_jigsaw.build import definition_block, file_view, page_data
from se_explore_jigsaw.export import validate
from se_explore_jigsaw.generate import KEYS, load_puzzles, outputs, state_path
from se_explore_jigsaw.lean_source import blocks
from se_explore_jigsaw.paths import (
    BM_PAGE,
    FJ_PAGE,
    HP_PAGE,
    LEAN_SOURCES,
    PAGES,
    STATES,
)


def test_committed_pages_are_current(root: Path, pages: dict[str, str]) -> None:
    """Each page in docs/en matches what the build writes now."""
    for name, path in {**PAGES, "fj1": FJ_PAGE, "fj2": BM_PAGE, "hp1": HP_PAGE}.items():
        assert (root / path).read_text(encoding="utf-8") == pages[name], (
            f"{path} is stale; run: uv run se-explore-jigsaw build"
        )


def test_each_page_shows_its_own_part_of_the_lean_file(root: Path) -> None:
    """FP5 shows no for all or there exists; FP7 shows the whole checked file."""
    puzzle = load_puzzles(root)[0]
    source = (root / state_path(puzzle, "1101")).read_text(encoding="utf-8")
    fp5, fp6, fp7 = (file_view(source, n) for n in (5, 6, 7))
    assert "∀" not in fp5 and "∃" not in fp5
    assert "∀" in fp6 and "∃" not in fp6
    assert "∃" in fp7 and "explore:" not in fp7
    shown = [line for line in fp7.splitlines() if line]
    checked = [line for line in source.splitlines() if line and "explore:" not in line]
    assert shown == checked


def test_generated_lean_is_current(root: Path) -> None:
    """The 32 states, export and checks match what the template generates now."""
    for path, text in outputs(root).items():
        assert (root / path).read_text(encoding="utf-8") == text, (
            f"{path} is stale; run: uv run se-explore-jigsaw generate"
        )


def test_definition_is_identical_in_every_state(root: Path) -> None:
    """Each puzzle's definition is the same text in all 16 of its states."""
    files = outputs(root)
    for puzzle in load_puzzles(root):
        texts = {definition_block(files[state_path(puzzle, k)], puzzle) for k in KEYS}
        assert len(texts) == 1, puzzle["id"]


def test_states_file_is_valid(root: Path) -> None:
    """The exported table has every decision for all 32 states."""
    validate(
        json.loads((root / STATES).read_text(encoding="utf-8")), load_puzzles(root)
    )


def test_states_were_exported_from_current_lean(root: Path) -> None:
    """Every Lean source the export depends on is unchanged since the export."""
    data = json.loads((root / STATES).read_text(encoding="utf-8"))
    for path in LEAN_SOURCES:
        digest = hashlib.sha256((root / path).read_bytes()).hexdigest()
        assert data["lean_sources"][path.as_posix()] == digest, (
            f"{path} changed; run generate, lake build, then export"
        )


def test_english_and_lean_lines_correspond(root: Path) -> None:
    """Each English line of the definition is built from its Lean line."""
    sunny = page_data(root, "fp4")["puzzles"][0]["definition"]
    assert sunny["english_heading"] == "“The Sunny Day Puzzle is complete” means:"
    assert sunny["lean_heading"] == "def SunnyDayPuzzleIsComplete : Prop :="
    assert [(line["english"], line["lean"]) for line in sunny["lines"]] == [
        (
            "The sun piece is in the correct position and",
            "IsInTheCorrectPosition sunPiece ∧",
        ),
        (
            "The house piece is in the correct position and",
            "IsInTheCorrectPosition housePiece ∧",
        ),
        (
            "The dog piece is in the correct position and",
            "IsInTheCorrectPosition dogPiece ∧",
        ),
        (
            "The tree piece is in the correct position.",
            "IsInTheCorrectPosition treePiece",
        ),
    ]


@pytest.mark.parametrize("page", PAGES)
def test_full_names_on_every_page(root: Path, page: str) -> None:
    """Keep the selected puzzle, its four propositions and Lean names aligned."""
    expected = [
        ("Sunny Day Puzzle", "sun house dog tree"),
        ("Zoo Time Puzzle", "elephant tiger monkey giraffe"),
    ]
    data = page_data(root, page)
    for puzzle, (name, words) in zip(data["puzzles"], expected, strict=True):
        identifier = name.replace(" ", "")
        assert puzzle["id"] == identifier
        assert puzzle["name"] == name
        definition = puzzle["definition"]
        assert definition["english_heading"] == f"“The {name} is complete” means:"
        if page not in {"fp1", "fp2", "fp3"}:
            assert definition["name"] == f"{identifier}IsComplete"
            assert definition["lean_heading"] == f"def {identifier}IsComplete : Prop :="
        if page in {"fp6", "fp7"}:
            assert puzzle["value"] == identifier[0].lower() + identifier[1:]
        for word, piece, line in zip(
            words.split(), puzzle["pieces"], definition["lines"], strict=True
        ):
            assert piece["id"] == line["piece"] == f"{word}Piece"
            assert piece["english"] == f"The {word} piece"
            assert piece["label"] == f"{word.title()} piece"
            assert line["proposition"] == f"The {word} piece is in the correct position"
            if page not in {"fp1", "fp2"}:
                assert (
                    line["lean"].removesuffix(" ∧")
                    == f"IsInTheCorrectPosition {word}Piece"
                )


def test_piece_names_come_from_the_lean_file(root: Path) -> None:
    """FP2 names each piece exactly as every Lean state file does."""
    for puzzle, shown in zip(
        load_puzzles(root), page_data(root, "fp2")["puzzles"], strict=True
    ):
        names = [named["name"] for named in shown["names"]]
        assert names == [piece["id"] for piece in puzzle["pieces"]]
        for key in KEYS:
            source = (root / state_path(puzzle, key)).read_text(encoding="utf-8")
            lines = [" ".join(line.split()) for line in source.splitlines()]
            for named in shown["names"]:
                assert any(line.startswith(f"{named['lean']} :=") for line in lines)


def test_blocks_reject_duplicates() -> None:
    """A Lean block marked twice is an error, not a silent choice."""
    text = "-- explore:begin A\nx\n-- explore:end A\n-- explore:begin A\ny\n-- explore:end A\n"
    with pytest.raises(ValueError):
        blocks(text)


@pytest.mark.skipif(shutil.which("lake") is None, reason="Lean (lake) is not installed")
def test_lean_export_matches_committed_data(root: Path) -> None:
    """Running Lean now gives the same decisions as the committed table."""
    result = subprocess.run(
        ["lake", "exe", "four-pieces-export"],
        cwd=root,
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    fresh = json.loads(result.stdout)["states"]
    committed = json.loads((root / STATES).read_text(encoding="utf-8"))["states"]
    assert fresh == committed
