"""Build the standalone Four Pieces page.

Combines Lean's exported decisions, the Lean source participants see,
the reference English, the participant-facing text and the web assets
into one HTML file with no external requests.

    uv run se-explore-jigsaw build
"""

import hashlib
import json
from pathlib import Path
import re
import tomllib

from .generate import KEYS, load_puzzles, state_path
from .lean_source import read_blocks
from .paths import LEAN_SOURCES, PAGE, REFERENCE, STATES, WEB

# WHY: Script order is dependency order; logic.js has no DOM and is
#      also run on its own by the tests.
SCRIPTS = ("logic.js", "art.js", "app.js")

_HEAD = re.compile(r"^def (?P<puzzle>\w+)IsComplete : Prop :=$")
_LINE = re.compile(r"^  PieceIsInTheCorrectPosition (?P<piece>\w+)(?P<rest>.*)$")
_CORRECT = re.compile(
    r"^def (?P<piece>\w+) +: Piece := (?:inItsPlace|outOfThePuzzle) position(?P<n>[1-4])$"
)


def definition_block(source: str, puzzle: dict) -> str:
    """Return a puzzle's definition, exactly as written in a state file.

    Args:
        source: The Lean state file.
        puzzle: Puzzle entry.
    """
    lines = source.splitlines()
    head = f"def {puzzle['id']}IsComplete : Prop :="
    if lines.count(head) != 1:
        raise ValueError(f"{head} must appear once in each state")
    start = lines.index(head)
    return "\n".join(lines[start : start + 1 + len(puzzle["pieces"])])


def load_reference(root: Path) -> dict[str, dict]:
    """Return reference entries grouped as types, predicates and definitions.

    Args:
        root: Repository root.
    """
    groups: dict[str, dict] = {"types": {}, "predicates": {}, "definitions": {}}
    for path in REFERENCE:
        with (root / path).open("rb") as stream:
            table = tomllib.load(stream)
        groups["types"].update(table.get("type", {}))
        groups["predicates"].update(table.get("predicate", {}))
        groups["definitions"].update(table.get("definition", {}))
    return groups


def load_text() -> dict:
    """Return the participant-facing text."""
    with (WEB / "text.toml").open("rb") as stream:
        return tomllib.load(stream)


def definition_lines(
    lean: str, puzzle: dict, predicate: dict, definition: dict
) -> dict:
    """Pair each line of a puzzle's Lean definition with its English.

    The English is generated from the Lean lines, so the two cannot drift.

    Args:
        lean: The Lean definition block, exactly as written.
        puzzle: Puzzle entry.
        predicate: Reference entry for PieceIsInTheCorrectPosition.
        definition: Reference entry for IsComplete.
    """
    head, *rest = lean.splitlines()
    match = _HEAD.match(head)
    if not match or match["puzzle"] != puzzle["id"]:
        raise ValueError(f"Unexpected first line of {puzzle['id']}IsComplete: {head}")
    english = {p["id"]: p["english"] for p in puzzle["pieces"]}
    lines = []
    for line in rest:
        found = _LINE.match(line)
        if not found or found["piece"] not in english:
            raise ValueError(f"Unexpected line in {puzzle['id']}IsComplete: {line}")
        joined = found["rest"].strip()
        if joined not in ("", definition["lean_connective"]):
            raise ValueError(f"Unexpected connective: {line}")
        sentence = predicate["english_pattern"].format(piece=english[found["piece"]])
        text = sentence
        if joined:
            text = sentence.removesuffix(".") + " " + definition["english_connective"]
        lines.append(
            {
                "piece": found["piece"],
                "proposition": sentence.removesuffix("."),
                "english": text,
                "lean": line.strip(),
            }
        )
    if [line["piece"] for line in lines] != [p["id"] for p in puzzle["pieces"]]:
        raise ValueError(f"{puzzle['id']}IsComplete must name its four pieces in order")
    return {
        "name": f"{puzzle['id']}IsComplete",
        "english_heading": definition["english_heading"].format(puzzle=puzzle["name"]),
        "lean_heading": head,
        "lines": lines,
    }


def correct_positions(pieces_block: str) -> dict[str, int]:
    """Return each piece's correct position, read from the Lean state source.

    Args:
        pieces_block: Lean source that defines the four pieces.
    """
    found = {
        m["piece"]: int(m["n"])
        for m in map(_CORRECT.match, pieces_block.splitlines())
        if m
    }
    if len(found) != 4:
        raise ValueError("Every piece must have a correct position in the Lean source")
    return found


def puzzle_data(root: Path, puzzle: dict, reference: dict) -> dict:
    """Return what the page needs about one puzzle.

    Args:
        root: Repository root.
        puzzle: Puzzle entry.
        reference: Reference entries.
    """
    files = {
        key: (root / state_path(puzzle, key)).read_text(encoding="utf-8")
        for key in KEYS
    }
    definitions = {definition_block(files[key], puzzle) for key in KEYS}
    if len(definitions) != 1:
        raise ValueError(f"{puzzle['id']}IsComplete differs between states")
    return {
        "id": puzzle["id"],
        "name": puzzle["name"],
        "pieces": puzzle["pieces"],
        "value": puzzle["id"][0].lower() + puzzle["id"][1:],
        "correct": correct_positions(files["1111"]),
        "definition": definition_lines(
            definitions.pop(),
            puzzle,
            reference["predicates"]["PieceIsInTheCorrectPosition"],
            reference["definitions"]["IsComplete"],
        ),
        "files": files,
        "paths": {key: state_path(puzzle, key).as_posix() for key in KEYS},
    }


def page_data(root: Path) -> dict:
    """Return everything the page needs, as one JSON-ready object.

    Args:
        root: Repository root.
    """
    raw = (root / STATES).read_bytes()
    exported = json.loads(raw)
    reference = load_reference(root)
    shown = read_blocks([root / path for path in LEAN_SOURCES[:2]])
    return {
        "text": load_text(),
        "is_complete": shown["IsComplete"],
        "puzzles": [puzzle_data(root, p, reference) for p in load_puzzles(root)],
        "keys": list(KEYS),
        "states": {
            f"{row['puzzle']}/{row['key']}": {
                "PieceIsInTheCorrectPosition": row["PieceIsInTheCorrectPosition"],
                "Definition": row["Definition"],
                "IsComplete": row["IsComplete"],
            }
            for row in exported["states"]
        },
        "source": {
            "schema": exported["schema"],
            "decided_by": exported["decided_by"],
            "count": exported["count"],
            "file": STATES.as_posix(),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "lean_sources": exported["lean_sources"],
        },
    }


def embed(data: dict) -> str:
    """Return JSON that is safe inside a script element.

    Args:
        data: Page data.
    """
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace(
        "</", "<\\/"
    )


def render(root: Path) -> str:
    """Return the complete page HTML.

    Args:
        root: Repository root.
    """
    data = page_data(root)
    template = (WEB / "page.html").read_text(encoding="utf-8")
    css = (WEB / "explore.css").read_text(encoding="utf-8")
    scripts = "\n".join((WEB / name).read_text(encoding="utf-8") for name in SCRIPTS)
    return (
        template.replace("<!--TITLE-->", data["text"]["page"]["title"])
        .replace("/*CSS*/", css)
        .replace("/*DATA*/", embed(data))
        .replace("/*SCRIPTS*/", scripts)
    )


def build(root: Path) -> Path:
    """Write the page and return its repository-relative path.

    Args:
        root: Repository root.
    """
    target = root / PAGE
    target.parent.mkdir(parents=True, exist_ok=True)

    # REQ: encoding = "utf-8"
    # REQ: newline = "\n"
    target.write_text(render(root), encoding="utf-8", newline="\n")
    return PAGE
