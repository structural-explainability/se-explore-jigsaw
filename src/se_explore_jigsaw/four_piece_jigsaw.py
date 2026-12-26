"""Four-Piece Jigsaw Puzzle: export Lean's decisions and gather the page data.

Lean decides five judgments and two definitions of complete for every
assembly, every way to put the four interlocking pieces on the board. The
page looks them up, and draws each piece from the edges Lean gives it.
"""

import hashlib
import json
from pathlib import Path
import subprocess

from .lean_source import read_blocks
from .paths import FJ_SOURCES, FJ_STATES

SCHEMA = "se-explore-jigsaw/four-piece-jigsaw-assemblies/1"
FIELDS = [
    "AllPiecesPresent",
    "TouchingSidesFit",
    "OneJoinedGroup",
    "PictureMakesSense",
    "PictureIsUpright",
    "IsCompleteAnyWayUp",
    "IsCompleteAndUpright",
]
# WHY: 1 empty board, plus every choice of places, pieces and quarter turns:
#      1 + 64 + 1152 + 6144 + 6144.
COUNT = 13505

# === Export ===


def validate(data: dict) -> None:
    """Check the exported assemblies' shape before anything depends on it.

    Args:
        data: Parsed export.
    """
    if data.get("schema") != SCHEMA or data.get("fields") != FIELDS:
        raise ValueError(f"Expected schema {SCHEMA} with its seven fields")
    rows = data["assemblies"]
    if data["count"] != COUNT or len(rows) != COUNT:
        raise ValueError(f"Expected {COUNT} different assemblies")
    for key, decisions in rows.items():
        if len(key) != 8 or len(decisions) != len(FIELDS) or set(decisions) - {*"01"}:
            raise ValueError(f"Assembly {key} lacks a decision")
    if len(data["pieces"]) != 4 or any(len(p["edges"]) != 4 for p in data["pieces"]):
        raise ValueError("Expected four pieces with four edges each")


def run_lean(root: Path) -> dict:
    """Run the Lean export executable and parse its JSON.

    Args:
        root: Repository root.
    """
    result = subprocess.run(
        ["lake", "exe", "four-piece-jigsaw-export"],
        cwd=root,
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(result.stdout)


def export(root: Path) -> Path:
    """Run the Lean export, check it, and write the assemblies file.

    Args:
        root: Repository root.
    """
    data = run_lean(root)
    validate(data)
    data["lean_sources"] = {
        path.as_posix(): hashlib.sha256((root / path).read_bytes()).hexdigest()
        for path in FJ_SOURCES
    }
    target = root / FJ_STATES
    target.parent.mkdir(parents=True, exist_ok=True)

    # REQ: encoding = "utf-8"
    # REQ: newline = "\n"
    target.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8", newline="\n")
    return FJ_STATES


# === Page ===


def page_data(root: Path, all_text: dict) -> dict:
    """Return everything the FJ1 page needs, as one JSON-ready object.

    Args:
        root: Repository root.
        all_text: Participant-facing text.
    """
    raw = (root / FJ_STATES).read_bytes()
    exported = json.loads(raw)
    shown = read_blocks([root / path for path in FJ_SOURCES[:2]])
    return {
        "page": "fj1",
        "text": {
            "page": all_text["page"],
            "theme": all_text["theme"],
            "answer": {k: all_text["answer"][k] for k in ("true", "false")},
            "source": {k: all_text["source"][k] for k in ("label", "file", "sha")},
            "here": all_text["fj1"],
        },
        "fields": exported["fields"],
        "pieces": exported["pieces"],
        "assemblies": exported["assemblies"],
        "lean": {
            name: shown[name] for name in ("IsCompleteAnyWayUp", "IsCompleteAndUpright")
        },
        "source": {
            "schema": exported["schema"],
            "decided_by": exported["decided_by"],
            "count": exported["count"],
            "file": FJ_STATES.as_posix(),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "lean_sources": exported["lean_sources"],
        },
    }
