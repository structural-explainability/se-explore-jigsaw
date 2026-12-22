"""Hundred Pieces: the page shows Lean's decisions, and Lean decides as expected."""

import hashlib
import json
from pathlib import Path
import shutil
import subprocess

import pytest

from se_explore_jigsaw import hundred
from se_explore_jigsaw.paths import HP_SOURCES, HP_STATES

# WHY: The expected answers, written by hand, independently of Lean:
#      (in place, on the table, lost, using original, using available).
EXPECTED = {
    "OnePieceLost": (99, 0, 1, False, True),
    "OnePieceOnTheTable": (99, 1, 0, False, False),
    "AllPiecesInPlace": (100, 0, 0, True, True),
}


def _committed(root: Path) -> dict:
    return json.loads((root / HP_STATES).read_text(encoding="utf-8"))


def _embedded(html: str) -> dict:
    return json.loads(
        html.split('id="explore-data">', 1)[1]
        .split("</script>", 1)[0]
        .replace("<\\/", "</")
    )


def test_situations_are_valid(root: Path) -> None:
    """The exported situations have every decision, for 100 pieces each."""
    hundred.validate(_committed(root), hundred.load_situations(root))


def test_lean_decides_as_expected(root: Path) -> None:
    """Lean's decisions match the hand-written table, beginning with the lost piece."""
    rows = _committed(root)["situations"]
    assert rows[0]["situation"] == "OnePieceLost"
    for row in rows:
        pieces = row["pieces"]
        counts = (
            sum(p[3] for p in pieces),
            sum(p[2] == "onTheTable" for p in pieces),
            sum(p[2] == "lost" for p in pieces),
        )
        assert (
            *counts,
            row["IsCompleteUsingOriginalPieces"],
            row["IsCompleteUsingAvailablePieces"],
        ) == EXPECTED[row["situation"]]


def test_lost_pieces_are_original_but_not_available(root: Path) -> None:
    """A lost piece is still an original piece; a piece on the table is available."""
    for row in _committed(root)["situations"]:
        for _, _, state, _, available in row["pieces"]:
            assert available == (state != "lost")


def test_page_shows_lean_decisions(root: Path, pages: dict[str, str]) -> None:
    """The HP1 page embeds exactly Lean's exported decisions for each situation."""
    shown = {s["id"]: s for s in _embedded(pages["hp1"])["situations"]}
    for row in _committed(root)["situations"]:
        page = shown[row["situation"]]
        for key in (
            "IsCompleteUsingOriginalPieces",
            "IsCompleteUsingAvailablePieces",
            "originalPieces",
            "availablePieces",
            "pieces",
        ):
            assert page[key] == row[key], (row["situation"], key)


def test_situations_were_exported_from_current_lean(root: Path) -> None:
    """Every Lean source the export depends on is unchanged since the export."""
    data = _committed(root)
    for path in HP_SOURCES:
        digest = hashlib.sha256((root / path).read_bytes()).hexdigest()
        assert data["lean_sources"][path.as_posix()] == digest, (
            f"{path} changed; run generate, lake build, then export"
        )


@pytest.mark.skipif(shutil.which("lake") is None, reason="Lean (lake) is not installed")
def test_lean_export_matches_committed_data(root: Path) -> None:
    """Running Lean now gives the same decisions as the committed situations."""
    result = subprocess.run(
        ["lake", "exe", "hundred-pieces-export"],
        cwd=root,
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    assert json.loads(result.stdout)["situations"] == _committed(root)["situations"]
