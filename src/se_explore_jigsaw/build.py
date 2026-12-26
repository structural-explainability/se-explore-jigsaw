"""Build the standalone Four-Piece Board Puzzle pages.

Combines Lean's exported decisions, the Lean source participants see,
the reference English, the participant-facing text and the web assets
into one HTML file per page, with no external requests.

Each page embeds only what it teaches: FP1 has no Lean at all, FP2 names
the pieces, FP3 adds the propositions, FP4 joins them in a definition, FP5
finds the repeated part, FP6 adds for all, FP7 adds there exists at least
one. The curriculum tests read each page's embedded data.

    uv run se-explore-jigsaw build
"""

import hashlib
import json
from pathlib import Path
import re
import tomllib

from . import behind_the_mask, four_piece_jigsaw, hundred
from .generate import KEYS, load_puzzles, state_path, value_name
from .lean_source import read_blocks
from .paths import (
    BM_PAGE,
    FJ_PAGE,
    HP_PAGE,
    HP_SOURCES,
    HP_STATES,
    LEAN_SOURCES,
    PAGES,
    REFERENCE,
    STATES,
    WEB,
)

# WHY: Script order is dependency order; logic.js has no DOM and is
#      also run on its own by the tests.
SCRIPTS = ("logic.js", "art.js", "app.js")
HP_SCRIPTS = ("logic.js", "hundred-art.js", "hundred.js")
FJ_SCRIPTS = (
    "logic.js",
    "art.js",
    "four-piece-jigsaw-logic.js",
    "four-piece-jigsaw-art.js",
    "four-piece-jigsaw.js",
)
BM_SCRIPTS = ("logic.js", "art.js", "four-piece-jigsaw-art.js", "behind-the-mask.js")

_HEAD = re.compile(r"^def (?P<puzzle>\w+)IsComplete : Prop :=$")
_LINE = re.compile(r"^  IsInTheCorrectPosition (?P<piece>\w+)(?P<rest>.*)$")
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
        predicate: Reference entry for IsInTheCorrectPosition.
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


def piece_names(source: str) -> list[dict[str, str]]:
    """Return the name and type of each piece, read from a Lean state file.

    Args:
        source: The Lean state file.
    """
    return [
        {"name": m["piece"], "lean": f"def {m['piece']} : Piece"}
        for m in map(_CORRECT.match, source.splitlines())
        if m
    ]


# WHY: Blocks of a state file that belong to a later page.
LATER_BLOCKS = {"forall": 6, "exists": 7}
_MARK = re.compile(r"^-- explore:(begin|end) (\w+)$")
# WHY: Text sections every page reads; the rest belong to one page or
#      appear only once Lean has been introduced.
SHARED_TEXT = (
    "page",
    "question",
    "choose",
    "theme",
    "puzzle",
    "definition",
    "answer",
    "nav",
)
LEAN_TEXT = ("source",)
DEFINITION_TEXT = ("lean_file", "truth_table")


def level_of(page: str) -> int:
    """Return a page's place in the series: fp1 is 1.

    Args:
        page: Page id, such as fp3.
    """
    return int(page.removeprefix("fp"))


def file_view(source: str, level: int) -> str:
    """Return a state file as a page shows it: later blocks left out.

    Every line shown is a line Lean checked; marker comments are dropped.

    Args:
        source: The Lean state file.
        level: The page's place in the series.
    """
    shown, skip = [], None
    for line in source.splitlines():
        mark = _MARK.match(line)
        if mark:
            kind, name = mark.groups()
            if kind == "begin" and LATER_BLOCKS.get(name, 0) > level:
                skip = name
            elif kind == "end" and skip == name:
                skip = None
            continue
        if skip is None:
            shown.append(line)
    return re.sub(r"\n{3,}", "\n\n", "\n".join(shown)) + "\n"


def puzzle_data(root: Path, puzzle: dict, reference: dict, level: int) -> dict:
    """Return what a page needs about one puzzle.

    Args:
        root: Repository root.
        puzzle: Puzzle entry.
        reference: Reference entries.
        level: The page's place in the series.
    """
    files = {
        key: (root / state_path(puzzle, key)).read_text(encoding="utf-8")
        for key in KEYS
    }
    definitions = {definition_block(files[key], puzzle) for key in KEYS}
    if len(definitions) != 1:
        raise ValueError(f"{puzzle['id']}IsComplete differs between states")
    definition = definition_lines(
        definitions.pop(),
        puzzle,
        reference["predicates"]["IsInTheCorrectPosition"],
        reference["definitions"]["IsComplete"],
    )
    data = {
        "id": puzzle["id"],
        "name": puzzle["name"],
        "pieces": puzzle["pieces"],
        "correct": correct_positions(files["1111"]),
        "definition": definition,
    }
    if level <= 2:
        # WHY: FP1 has no Lean and FP2 only names the pieces; keep only the
        #      English of the definition.
        data["definition"] = {
            "english_heading": definition["english_heading"],
            "lines": [
                {k: line[k] for k in ("piece", "proposition", "english")}
                for line in definition["lines"]
            ],
        }
        if level == 2:
            data["names"] = piece_names(files["1111"])
        return data
    if level == 3:
        # WHY: FP3 shows each proposition by itself; FP4 joins them.
        connective = reference["definitions"]["IsComplete"]["lean_connective"]
        data["definition"] = {
            "english_heading": definition["english_heading"],
            "lines": [
                {**line, "lean": line["lean"].removesuffix(connective).rstrip()}
                for line in definition["lines"]
            ],
        }
        return data
    data["files"] = {key: file_view(files[key], level) for key in KEYS}
    data["paths"] = {key: state_path(puzzle, key).as_posix() for key in KEYS}
    if level >= 6:
        data["value"] = value_name(puzzle)
    return data


def page_data(root: Path, page: str = "fp1") -> dict:
    """Return everything one page needs, as one JSON-ready object.

    Args:
        root: Repository root.
        page: Page id, fp1 to fp7.
    """
    level = level_of(page)
    raw = (root / STATES).read_bytes()
    exported = json.loads(raw)
    reference = load_reference(root)
    shown = read_blocks([root / path for path in LEAN_SOURCES[:2]])
    all_text = load_text()
    sections = SHARED_TEXT + (LEAN_TEXT if level >= 3 else ())
    sections += DEFINITION_TEXT if level >= 4 else ()
    text = {name: all_text[name] for name in sections}
    text["here"] = all_text[page]
    # WHY: Each page shows only the decisions it explains.
    fields = ["IsInTheCorrectPosition", "Definition"]
    fields += ["IsComplete"] if level >= 6 else []
    fields += ["AtLeastOnePieceIsOut", "NotAtLeastOnePieceIsOut"] if level >= 7 else []
    order = list(PAGES)
    index = order.index(page)
    data = {
        "page": page,
        "level": level,
        "text": text,
        # WHY: Back names the earlier page's question; next names only its
        #      part, so no later page's words appear early.
        "nav": {
            "back": order[index - 1] if index > 0 else None,
            "next": order[index + 1] if index + 1 < len(order) else None,
            "files": {name: path.name for name, path in PAGES.items()},
            "titles": {name: all_text[name]["title"] for name in order[:index]},
        },
        "puzzles": [puzzle_data(root, p, reference, level) for p in load_puzzles(root)],
        "keys": list(KEYS),
        "states": {
            f"{row['puzzle']}/{row['key']}": {name: row[name] for name in fields}
            for row in exported["states"]
        },
    }
    if page == "fp7":
        data["nav"]["next"] = "hp1"
        data["nav"]["files"]["hp1"] = HP_PAGE.name
    if level >= 3:
        data["source"] = {
            "schema": exported["schema"],
            "decided_by": exported["decided_by"],
            "count": exported["count"],
            "file": STATES.as_posix(),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "lean_sources": exported["lean_sources"],
        }
    if level >= 6:
        data["is_complete"] = shown["IsComplete"]
    if level >= 7:
        data["at_least_one"] = shown["AtLeastOnePieceIsOut"]
    return data


def embed(data: dict) -> str:
    """Return JSON that is safe inside a script element.

    Args:
        data: Page data.
    """
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace(
        "</", "<\\/"
    )


def hp_page_data(root: Path) -> dict:
    """Return everything the HP1 page needs, as one JSON-ready object.

    Args:
        root: Repository root.
    """
    raw = (root / HP_STATES).read_bytes()
    exported = json.loads(raw)
    decided = {row["situation"]: row for row in exported["situations"]}
    shown = read_blocks([root / path for path in HP_SOURCES[:2]])
    all_text = load_text()
    situations = []
    for entry in hundred.load_situations(root):
        path = hundred.situation_path(entry)
        row = decided[entry["id"]]
        situations.append(
            {
                "id": entry["id"],
                "name": entry["name"],
                "story": entry["story"],
                "path": path.as_posix(),
                "file": (root / path).read_text(encoding="utf-8"),
                **{k: v for k, v in row.items() if k != "situation"},
            }
        )
    return {
        "page": "hp1",
        "text": {
            "page": all_text["page"],
            "theme": all_text["theme"],
            "answer": {k: all_text["answer"][k] for k in ("true", "false")},
            "lean_file": {k: all_text["lean_file"][k] for k in ("file_note", "close")},
            "source": {k: all_text["source"][k] for k in ("label", "file", "sha")},
            "here": all_text["hp1"],
            "back": all_text["nav"]["back"],
        },
        "nav": {"back": PAGES["fp7"].name, "back_title": all_text["fp7"]["title"]},
        "situations": situations,
        "lean": {
            name: shown[name]
            for name in (
                "IsCompleteUsingOriginalPieces",
                "IsCompleteUsingAvailablePieces",
                "availablePieces",
            )
        },
        "source": {
            "schema": exported["schema"],
            "decided_by": exported["decided_by"],
            "count": exported["count"],
            "file": HP_STATES.as_posix(),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "lean_sources": exported["lean_sources"],
        },
    }


def render(root: Path, page: str = "fp1") -> str:
    """Return one page's complete HTML.

    Args:
        root: Repository root.
        page: Page id: fp1 to fp7, fj1, fj2, or hp1.
    """
    if page in ("hp1", "fj1", "fj2"):
        if page == "hp1":
            data, scripts = hp_page_data(root), HP_SCRIPTS
        elif page == "fj2":
            data = behind_the_mask.page_data(root, load_text())
            scripts = BM_SCRIPTS
        else:
            data = four_piece_jigsaw.page_data(root, load_text())
            scripts = FJ_SCRIPTS
        title = (
            f"{data['text']['here']['title']} · {data['text']['here']['investigation']}"
            f" · {data['text']['page']['kicker'].replace(' · ', ': ')}"
        )
    else:
        data, scripts = page_data(root, page), SCRIPTS
        title = f"{data['text']['here']['title']} · {data['text']['page']['title']}"
    template = (WEB / "page.html").read_text(encoding="utf-8")
    css = (WEB / "explore.css").read_text(encoding="utf-8")
    if page in ("fj1", "fj2"):
        # WHY: Its own styles stay out of the other pages.
        css += (WEB / "four-piece-jigsaw.css").read_text(encoding="utf-8")
    if page == "fj2":
        css += (WEB / "behind-the-mask.css").read_text(encoding="utf-8")
    code = "\n".join((WEB / name).read_text(encoding="utf-8") for name in scripts)
    return (
        template.replace("<!--TITLE-->", title)
        .replace("/*CSS*/", css)
        .replace("/*DATA*/", embed(data))
        .replace("/*SCRIPTS*/", code)
    )


def build(root: Path) -> Path:
    """Write every page and return the folder they are in.

    Args:
        root: Repository root.
    """
    for page, path in {**PAGES, "fj1": FJ_PAGE, "fj2": BM_PAGE, "hp1": HP_PAGE}.items():
        target = root / path
        target.parent.mkdir(parents=True, exist_ok=True)

        # REQ: encoding = "utf-8"
        # REQ: newline = "\n"
        target.write_text(render(root, page), encoding="utf-8", newline="\n")
    return PAGES["fp1"].parent
