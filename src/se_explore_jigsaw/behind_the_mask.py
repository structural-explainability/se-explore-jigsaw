"""Behind the Mask: ask Z3 what follows from the part of the puzzle you can see.

A mask covers some of the four places. For each puzzle and each mask, Z3 is told
only what is visible, and answers two questions: could the puzzle be complete, and
could it be incomplete? The page looks up the answers.

Z3 starts from the edges that Lean gives each piece. The tests compare every answer
with Lean's own decisions.
"""

from collections.abc import Callable
import hashlib
from itertools import product
import json
from pathlib import Path
from typing import Any

from .paths import BM_ANSWERS, BM_SOURCE, FJ_SOURCES, FJ_STATES

SCHEMA = "se-explore-jigsaw/behind-the-mask/1"

# What is really on each board, in the order A1, A2, B1, B2: a piece and its
# quarter turns, or -- for an empty place. The letters are those of the assemblies.
# WHY: With the last place covered, puzzles 1 and 2 look the same.
PUZZLES = {"1": "s0h0d0t0", "2": "s0h0d0--", "3": "s0h1d0t0"}
MASKS = ["".join(bits) for bits in product("01", repeat=4)]
LETTERS = "shdt"
EMPTY = 4

# The pairs of places that touch: a place, its side, the other place, its side.
# Sides are numbered clockwise from the top.
TOUCHES = ((0, 1, 1, 3), (2, 1, 3, 3), (0, 2, 2, 0), (1, 2, 3, 0))


def edge_numbers(pieces: list[dict]) -> list[list[int]]:
    """Number Lean's edges: 0 is flat, and a tab and its socket have opposite signs."""
    shapes = sorted({e.split()[1] for p in pieces for e in p["edges"] if " " in e})
    signs = {"tab": 1, "socket": -1}
    return [
        [
            0 if edge == "flat" else signs[kind] * (shapes.index(shape) + 1)
            for edge in piece["edges"]
            for kind, _, shape in [edge.partition(" ")]
        ]
        for piece in pieces
    ]


def solver_for(pieces: list[dict]) -> Callable[[str, str], dict[str, str | None]]:
    """Describe the puzzle to Z3, and return a function that asks about one view.

    Args:
        pieces: The four pieces, with the edges that Lean gives them.
    """
    # WHY: Only this step needs Z3, so building the pages does not require it.
    import z3

    edges = edge_numbers(pieces)
    piece = [z3.Int(f"piece{place}") for place in range(4)]
    turn = [z3.Int(f"turn{place}") for place in range(4)]

    def edge(place: int, side: int) -> Any:
        """Return the edge on one side of a place, whichever piece is there."""
        number: Any = z3.IntVal(0)
        for p, t in product(range(4), repeat=2):
            here = z3.And(piece[place] == p, turn[place] == t)
            number = z3.If(here, edges[p][(side - t) % 4], number)
        return number

    rules = [
        z3.And(0 <= p, p <= EMPTY, 0 <= t, t < 4)
        for p, t in zip(piece, turn, strict=True)
    ]
    rules += [z3.Implies(p == EMPTY, t == 0) for p, t in zip(piece, turn, strict=True)]
    rules += [
        z3.Or(piece[a] != piece[b], piece[a] == EMPTY)
        for a in range(4)
        for b in range(a)
    ]
    # WHY: Lean's definition also asks for one joined group and one picture. For a full
    #      puzzle whose sides fit, Lean proves both: joined_and_sense_of_fits.
    complete = z3.And(
        *[p != EMPTY for p in piece],
        *[
            z3.And(edge(a, side) != 0, edge(a, side) == -edge(b, other))
            for a, side, b, other in TOUCHES
        ],
    )

    def possible(seen: list, claim: Any) -> str | None:
        """Return one puzzle that Z3 finds, or None if there is none."""
        # explore:begin AskZ3
        solver = z3.Solver()
        solver.add(rules)  # how the pieces work
        solver.add(seen)  # what we can see
        solver.add(claim)  # what we are asking about
        answer = solver.check()
        # explore:end AskZ3
        if answer == z3.unsat:
            return None
        if answer != z3.sat:
            raise ValueError(f"Z3 did not decide: {solver.reason_unknown()}")
        model = solver.model()
        found = [
            (model[p].as_long(), model[t].as_long())
            for p, t in zip(piece, turn, strict=True)
        ]
        return "".join("--" if p == EMPTY else f"{LETTERS[p]}{t}" for p, t in found)

    def ask(puzzle: str, mask: str) -> dict[str, str | None]:
        """Ask both questions about what is visible around the mask."""
        seen = []
        for place in range(4):
            if mask[place] == "1":
                continue
            letter, way = puzzle[2 * place : 2 * place + 2]
            seen.append(
                piece[place] == (EMPTY if letter == "-" else LETTERS.index(letter))
            )
            seen.append(turn[place] == (0 if letter == "-" else int(way)))
        # explore:begin TwoQuestions
        could_be_complete = possible(seen, complete)
        could_be_incomplete = possible(seen, z3.Not(complete))
        # explore:end TwoQuestions
        return {"complete": could_be_complete, "incomplete": could_be_incomplete}

    return ask


def matching(assemblies: dict[str, str], puzzle: str, mask: str) -> dict[str, str]:
    """Return every arrangement Lean decided that looks the same around the mask."""
    places = [2 * i for i in range(4) if mask[i] == "0"]
    return {
        key: bits
        for key, bits in assemblies.items()
        if all(key[i : i + 2] == puzzle[i : i + 2] for i in places)
    }


def answers(exported: dict) -> dict[str, dict]:
    """Ask Z3 about every puzzle and every mask.

    Args:
        exported: Lean's exported pieces and decisions.
    """
    ask = solver_for(exported["pieces"])
    return {
        f"{name}/{mask}": ask(puzzle, mask)
        | {"arrangements": len(matching(exported["assemblies"], puzzle, mask))}
        for name, puzzle in PUZZLES.items()
        for mask in MASKS
    }


def digests(root: Path) -> dict[str, str]:
    """Identify the files that the answers depend on.

    Args:
        root: Repository root.
    """
    return {
        path.as_posix(): hashlib.sha256((root / path).read_bytes()).hexdigest()
        for path in (BM_SOURCE, FJ_STATES)
    }


def export(root: Path) -> Path:
    """Ask Z3 every question and write the answers file.

    Args:
        root: Repository root.
    """
    import z3

    exported = json.loads((root / FJ_STATES).read_text(encoding="utf-8"))
    data = {
        "schema": SCHEMA,
        "decided_by": f"Z3 {z3.get_version_string()}",
        "sources": digests(root),
        "puzzles": PUZZLES,
        "answers": answers(exported),
    }
    # REQ: encoding = "utf-8"
    # REQ: newline = "\n"
    (root / BM_ANSWERS).write_text(
        json.dumps(data, indent=2) + "\n", encoding="utf-8", newline="\n"
    )
    return BM_ANSWERS


# === Page ===


def block(source: str, name: str) -> str:
    """Return one marked part of this file, without its indentation.

    Args:
        source: This file.
        name: Name of the marked part.
    """
    _, _, rest = source.partition(f"# explore:begin {name}\n")
    shown, end, _ = rest.partition(f"# explore:end {name}\n")
    if not end:
        raise ValueError(f"Missing block {name}")
    lines = shown.rstrip(" ").splitlines()
    indent = min(len(line) - len(line.lstrip()) for line in lines if line)
    return "\n".join(line[indent:] for line in lines)


def page_data(root: Path, all_text: dict) -> dict:
    """Return everything the FJ2 page needs, as one JSON-ready object.

    Args:
        root: Repository root.
        all_text: Participant-facing text.
    """
    raw = (root / BM_ANSWERS).read_bytes()
    answered = json.loads(raw)
    exported = json.loads((root / FJ_STATES).read_text(encoding="utf-8"))
    source = (root / BM_SOURCE).read_text(encoding="utf-8")
    return {
        "page": "fj2",
        "text": {
            "page": all_text["page"],
            "theme": all_text["theme"],
            "source": {k: all_text["source"][k] for k in ("label", "file", "sha")},
            "names": {p["id"]: all_text["fj1"][p["id"]] for p in exported["pieces"]},
            "here": all_text["fj2"],
        },
        "pieces": exported["pieces"],
        "puzzles": answered["puzzles"],
        "answers": answered["answers"],
        "python": {name: block(source, name) for name in ("AskZ3", "TwoQuestions")},
        "source": {
            "decided_by": answered["decided_by"],
            "file": BM_ANSWERS.as_posix(),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "lean": FJ_SOURCES[1].as_posix(),
        },
    }
