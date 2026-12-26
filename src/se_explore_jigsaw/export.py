"""Export Lean's decisions for every Four-Piece Board Puzzle puzzle state.

Runs `lake exe four-pieces-export`, checks the result, adds the SHA-256
of each Lean source it depends on, and writes
`data/four-pieces/states.json`.

    uv run se-explore-jigsaw export
"""

import hashlib
import json
from pathlib import Path
import subprocess

from . import behind_the_mask, four_piece_jigsaw, hundred
from .generate import KEYS, load_puzzles
from .paths import LEAN_SOURCES, STATES

SCHEMA = "se-explore-jigsaw/four-pieces-states/5"


def sha256(path: Path) -> str:
    """Return the SHA-256 of a file's bytes.

    Args:
        path: File to hash.
    """
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run_lean(root: Path) -> dict:
    """Run the Lean export executable and parse its JSON.

    Args:
        root: Repository root.
    """
    result = subprocess.run(
        ["lake", "exe", "four-pieces-export"],
        cwd=root,
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(result.stdout)


def validate(data: dict, puzzles: list[dict]) -> None:
    """Check the exported table's shape before anything depends on it.

    Args:
        data: Parsed export.
        puzzles: Puzzle entries, from the puzzle catalog.
    """
    if data.get("schema") != SCHEMA:
        raise ValueError(f"Expected schema {SCHEMA}")
    rows = data["states"]
    expected = [(p["id"], k) for p in puzzles for k in KEYS]
    if (
        data["count"] != len(expected)
        or [(r["puzzle"], r["key"]) for r in rows] != expected
    ):
        raise ValueError(f"Expected the {len(expected)} puzzle states in order")
    pieces = {p["id"]: tuple(piece["id"] for piece in p["pieces"]) for p in puzzles}
    for row in rows:
        atoms = row["IsInTheCorrectPosition"]
        decisions = [
            *atoms.values(),
            row["Definition"],
            row["IsComplete"],
            row["AtLeastOnePieceIsOut"],
            row["NotAtLeastOnePieceIsOut"],
        ]
        if tuple(atoms) != pieces[row["puzzle"]] or not all(
            isinstance(v, bool) for v in decisions
        ):
            raise ValueError(
                f"State {row['puzzle']}/{row['key']} lacks a decision per proposition"
            )
        if (
            row["Definition"] != row["IsComplete"]
            or (row["IsComplete"] == row["AtLeastOnePieceIsOut"])
            or row["NotAtLeastOnePieceIsOut"] == row["AtLeastOnePieceIsOut"]
        ):
            raise ValueError(
                f"State {row['puzzle']}/{row['key']}: the definitions disagree"
            )


def export(root: Path) -> Path:
    """Write the states file and return its repository-relative path.

    Args:
        root: Repository root.
    """
    data = run_lean(root)
    validate(data, load_puzzles(root))
    data["lean_sources"] = {
        path.as_posix(): sha256(root / path) for path in LEAN_SOURCES
    }
    target = root / STATES
    target.parent.mkdir(parents=True, exist_ok=True)

    # REQ: encoding = "utf-8"
    # REQ: newline = "\n"
    target.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8", newline="\n")
    hundred.export(root)
    four_piece_jigsaw.export(root)
    behind_the_mask.export(root)
    return STATES
