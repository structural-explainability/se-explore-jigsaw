"""Four-Piece Jigsaw Puzzle: Lean decides as expected, and the page shows it."""

from collections import Counter
import hashlib
from itertools import combinations, permutations, product
import json
from pathlib import Path
import re
import shutil
import subprocess

import pytest

from se_explore_jigsaw import four_piece_jigsaw as fj
from se_explore_jigsaw.paths import FJ_SOURCES, FJ_STATES

NODE = shutil.which("node")

# === The expected answers, by a rule written independently of Lean ===

HOMES = {"s": (0, 0), "h": (0, 1), "d": (1, 0), "t": (1, 1)}
PLACES = list(HOMES.values())
# WHY: Only these pairs share a seam: the first piece's right side meets the
#      second's left, or the first piece's bottom meets the second's top.
NEIGHBORS = {("s", "h"), ("d", "t"), ("s", "d"), ("h", "t")}


def turned(offset: tuple[int, int], turns: int) -> tuple[int, int]:
    """Return a (down, across) offset after quarter turns clockwise."""
    down, across = offset
    for _ in range(turns):
        down, across = across, -down
    return down, across


def offset(a: tuple[int, int], b: tuple[int, int]) -> tuple[int, int]:
    """Return how far down and across b is from a."""
    return b[0] - a[0], b[1] - a[1]


def expected(board: dict[tuple[int, int], tuple[str, int]]) -> str:
    """Return the seven decisions for a board, as the export writes them."""

    def agree(p: tuple[int, int], q: tuple[int, int]) -> bool:
        (a, turn), (b, other) = board[p], board[q]
        return turn == other and offset(p, q) == turned(
            offset(HOMES[a], HOMES[b]), turn
        )

    pairs = list(combinations(board, 2))
    touching = [(p, q) for p, q in pairs if sorted(map(abs, offset(p, q))) == [0, 1]]
    # WHY: Four different seams, so two sides fit exactly when the pieces
    #      are neighbors in the picture and sit as they do there.
    joined = [
        (p, q)
        for p, q in touching
        if agree(p, q)
        and {(board[p][0], board[q][0]), (board[q][0], board[p][0])} & NEIGHBORS
    ]
    group = set(list(board)[:1])
    for _ in range(3):
        for link in joined:
            if group & set(link):
                group |= set(link)
    present = len(board) == 4
    fits = len(joined) == len(touching)
    one_group = bool(board) and len(group) == len(board)
    sense = bool(board) and all(agree(p, q) for p, q in pairs)
    upright = sense and all(turn == 0 for _, turn in board.values())
    complete = present and fits and one_group and sense
    values = (present, fits, one_group, sense, upright, complete, complete and upright)
    return "".join(str(int(v)) for v in values)


def every_board() -> dict[str, dict]:
    """Return every way to put pieces on the board, by the export's key."""
    boards = {}
    for size in range(5):
        for places in combinations(PLACES, size):
            for pieces in permutations(HOMES, size):
                for turns in product(range(4), repeat=size):
                    board = dict(
                        zip(places, zip(pieces, turns, strict=True), strict=True)
                    )
                    key = "".join(
                        "{}{}".format(*board[p]) if p in board else "--" for p in PLACES
                    )
                    boards[key] = board
    return boards


@pytest.fixture(scope="module")
def committed(root: Path) -> dict:
    """Return the committed export."""
    return json.loads((root / FJ_STATES).read_text(encoding="utf-8"))


def test_assemblies_are_valid(committed: dict) -> None:
    """The export has seven decisions for every assembly."""
    fj.validate(committed)


def test_lean_decides_as_expected(committed: dict) -> None:
    """Lean agrees with the independent rule on every assembly."""
    assert committed["assemblies"] == {k: expected(b) for k, b in every_board().items()}


def test_exactly_four_assemblies_fit(committed: dict) -> None:
    """Of 6144 full assemblies, four fit, and one of those is upright."""
    full = {k: v for k, v in committed["assemblies"].items() if "-" not in k}
    assert len(full) == 6144
    assert {k for k, v in full.items() if v[1] == "1"} == {
        "s0h0d0t0",
        "d1s1t1h1",
        "t2d2h2s2",
        "h3t3s3d3",
    }
    assert [k for k, v in full.items() if v[6] == "1"] == ["s0h0d0t0"]


def test_judgments_are_different_judgments(committed: dict) -> None:
    """Unfinished puzzles separate judgments that agree on finished ones."""
    seen = Counter(v[:5] for v in committed["assemblies"].values())
    # Sides that fit, or do not touch, without one group or one picture.
    assert seen["01000"] and seen["01010"]
    # A picture that makes sense and is not upright.
    assert seen["01110"] and seen["11110"]
    # In this puzzle one joined group always makes one picture.
    assert not any(
        v[2] == "1" and v[3] == "0" for v in committed["assemblies"].values()
    )


# === The page ===

CHECK = r"""
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const between = (a, b) => html.split(a)[1].split(b)[0];
const data = JSON.parse(between('id="explore-data">', "</script>"));
eval(between("/* jigsaw-logic:begin */", "/* jigsaw-logic:end */") + "\nglobalThis.J = FourPieceLogic;");
const report = { checked: 0, problems: [], turned: {} };
const parse = (key) => [0, 2, 4, 6].map((i) => key[i] === "-" ? null : { id: "shdt".indexOf(key[i]), turn: +key[i + 1] });
for (const key of Object.keys(data.assemblies)) {
  const board = parse(key);
  if (J.keyOf(board) !== key) report.problems.push(["key", key]);
  const next = [J.turnWhole(board)];
  for (let id = 0; id < 4; id++) {
    next.push(J.turnPiece(board, id), J.takeOut(board, id));
    for (let place = 0; place < 4; place++) next.push(J.put(board, id, 0, place));
  }
  for (const b of next) {
    report.checked += 1;
    try { J.decision(data, b); } catch (e) { report.problems.push([key, J.keyOf(b)]); }
  }
  report.turned[key] = J.keyOf(next[0]);
}
try { J.decision(data, [{ id: 0, turn: 0 }, { id: 0, turn: 0 }, null, null]); report.twice = "accepted"; }
catch (e) { report.twice = "refused"; }
console.log(JSON.stringify(report));
"""


@pytest.fixture(scope="module")
def report(pages: dict[str, str], tmp_path_factory: pytest.TempPathFactory) -> dict:
    """Run the page's own inlined logic on every assembly."""
    if NODE is None:
        pytest.skip("Node is required to run the page's own JavaScript")
    folder = tmp_path_factory.mktemp("jigsaw")
    page, check = folder / "page.html", folder / "check.js"

    # REQ: encoding = "utf-8"
    # REQ: newline = "\n"
    page.write_text(pages["fj1"], encoding="utf-8", newline="\n")
    check.write_text(CHECK, encoding="utf-8", newline="\n")

    result = subprocess.run(
        [NODE, str(check), str(page)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(result.stdout)


def test_every_action_reaches_a_decided_assembly(report: dict) -> None:
    """Turning, moving or removing any piece leads to an assembly Lean decided."""
    assert report["checked"] == fj.COUNT * 25
    assert report["problems"] == []


def test_page_refuses_a_piece_used_twice(report: dict) -> None:
    """The page cannot show a value Lean did not decide."""
    assert report["twice"] == "refused"


def test_turning_the_whole_puzzle_changes_only_upright(
    report: dict, committed: dict
) -> None:
    """The other judgments, and complete any way up, keep their values."""
    rows = committed["assemblies"]
    kept = (0, 1, 2, 3, 5)
    assert all(
        rows[key][i] == rows[after][i]
        for key, after in report["turned"].items()
        for i in kept
    )
    assert any(rows[k][4] != rows[a][4] for k, a in report["turned"].items())


def test_page_embeds_lean_decisions(pages: dict[str, str], committed: dict) -> None:
    """The page carries exactly Lean's decisions and Lean's edges."""
    data = json.loads(
        pages["fj1"].split('id="explore-data">', 1)[1].split("</script>", 1)[0]
    )
    for name in ("fields", "pieces", "assemblies"):
        assert data[name] == committed[name]


def test_page_never_says_right_or_wrong(root: Path) -> None:
    """The page reports judgments; it does not grade the participant."""
    source = (root / "src/se_explore_jigsaw/web/text.toml").read_text(encoding="utf-8")
    text = source.split("[fj1]", 1)[1].replace("in the right place", "")
    text = text.lower().replace("facing right", "")
    assert not re.search(r"\b(right|wrong|correct|incorrect)\b", text)


# === Currency ===


def test_assemblies_were_exported_from_current_lean(
    root: Path, committed: dict
) -> None:
    """Every Lean source the export depends on is unchanged since the export."""
    for path in FJ_SOURCES:
        digest = hashlib.sha256((root / path).read_bytes()).hexdigest()
        assert committed["lean_sources"][path.as_posix()] == digest, (
            f"{path} changed; run lake build, then export"
        )


@pytest.mark.skipif(shutil.which("lake") is None, reason="Lean (lake) is not installed")
def test_lean_export_matches_committed_data(root: Path, committed: dict) -> None:
    """Running Lean now gives the same decisions and edges as the committed file."""
    fresh = fj.run_lean(root)
    assert fresh["assemblies"] == committed["assemblies"]
    assert fresh["pieces"] == committed["pieces"]
