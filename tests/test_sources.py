"""The page is current, its Lean is the real source, and its data is fresh."""

import hashlib
import json
from pathlib import Path
import shutil
import subprocess

import pytest

from se_explore_jigsaw.build import definition_block, page_data
from se_explore_jigsaw.export import validate
from se_explore_jigsaw.generate import KEYS, load_puzzles, outputs, state_path
from se_explore_jigsaw.lean_source import blocks
from se_explore_jigsaw.paths import LEAN_SOURCES, PAGE, STATES


def test_committed_page_is_current(root: Path, page: str) -> None:
    """docs/en/four-pieces.html matches what the build writes now."""
    assert (root / PAGE).read_text(encoding="utf-8") == page, (
        "Run: uv run se-explore-jigsaw build"
    )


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
    sunny = page_data(root)["puzzles"][0]["definition"]
    assert sunny["english_heading"] == "Sunny Day is complete means:"
    assert sunny["lean_heading"] == "def SunnyDayIsComplete : Prop :="
    assert [(line["english"], line["lean"]) for line in sunny["lines"]] == [
        ("The sun is in the correct position and", "PieceIsInTheCorrectPosition sun ∧"),
        (
            "The house is in the correct position and",
            "PieceIsInTheCorrectPosition house ∧",
        ),
        ("The dog is in the correct position and", "PieceIsInTheCorrectPosition dog ∧"),
        ("The tree is in the correct position.", "PieceIsInTheCorrectPosition tree"),
    ]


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
