"""Correspondence between Lean's decisions and the page's own logic.

These tests run the JavaScript that is inlined in the built page, with the
data embedded in that page, in Node. They exercise the browser's code, not
a Python copy of it.
"""

import json
from pathlib import Path
import re
import shutil
import subprocess

import pytest

from se_explore_jigsaw.paths import STATES

NODE = shutil.which("node")

CHECK = r"""
const fs = require("fs");
const [logicPath, dataPath, leanPath] = process.argv.slice(2);
eval(fs.readFileSync(logicPath, "utf8") + "\nglobalThis.L = JigsawLogic;");
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
const lean = JSON.parse(fs.readFileSync(leanPath, "utf8"));
const report = { checked: 0, mismatches: [], unreachable: [], comparisons: {}, someOut: {} };
for (const row of lean.states) {
  const puzzle = data.puzzles.find((p) => p.id === row.puzzle);
  const shown = L.decision(data.states, row.puzzle, row.key);
  puzzle.pieces.forEach((piece, i) => {
    report.checked += 1;
    if (shown.IsInTheCorrectPosition[piece.id] !== row.IsInTheCorrectPosition[piece.id])
      report.mismatches.push([row.puzzle, row.key, piece.id]);
    const next = L.toggle(row.key, i);
    if (!data.states[`${row.puzzle}/${next}`]) report.unreachable.push([row.puzzle, row.key, next]);
  });
  for (const name of ["Definition", "IsComplete", "AtLeastOnePieceIsOut", "NotAtLeastOnePieceIsOut"]) {
    report.checked += 1;
    if (shown[name] !== row[name]) report.mismatches.push([row.puzzle, row.key, name]);
  }
  report.comparisons[`${row.puzzle}/${row.key}`] =
    [true, false].map((a) => L.compare(data.text, puzzle.definition, a, shown));
  report.someOut[`${row.puzzle}/${row.key}`] =
    [true, false].map((a) => L.compare(data.text, puzzle.definition, a, shown, shown.AtLeastOnePieceIsOut));
}
try { L.decision(data.states, "SunnyDayPuzzle", "2222"); report.undecided = "accepted"; }
catch (e) { report.undecided = "refused"; }
console.log(JSON.stringify(report));
"""


def _inlined_logic(page: str) -> str:
    match = re.search(r"/\* logic:begin \*/(.*?)/\* logic:end \*/", page, re.DOTALL)
    assert match, "The page must inline logic.js between its markers"
    return match.group(1)


def _embedded_data(page: str) -> str:
    match = re.search(
        r'<script type="application/json" id="explore-data">(.*?)</script>',
        page,
        re.DOTALL,
    )
    assert match, "The page must embed its data"
    return match.group(1)


@pytest.fixture(scope="module")
def report(page: str, root: Path, tmp_path_factory: pytest.TempPathFactory) -> dict:
    """Run FP7's inlined logic against every Lean-decided puzzle state.

    FP7 embeds every decision the series shows.
    """
    if NODE is None:
        pytest.skip("Node is required to run the page's own JavaScript")
    folder = tmp_path_factory.mktemp("browser")
    logic, data, check = folder / "logic.js", folder / "data.json", folder / "check.js"

    # REQ: encoding = "utf-8"
    # REQ: newline = "\n"
    logic.write_text(_inlined_logic(page), encoding="utf-8", newline="\n")
    data.write_text(_embedded_data(page), encoding="utf-8", newline="\n")
    check.write_text(CHECK, encoding="utf-8", newline="\n")

    result = subprocess.run(
        [NODE, str(check), str(logic), str(data), str(root / STATES)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(result.stdout)


def test_every_lean_decision_is_what_the_page_shows(report: dict) -> None:
    """For all 32 states, the page shows Lean's value of all 8 propositions."""
    assert report["checked"] == 2 * 16 * 8
    assert report["mismatches"] == []


def test_every_click_reaches_a_decided_state(report: dict) -> None:
    """Taking out or putting back any piece leads to a state Lean decided."""
    assert report["unreachable"] == []


def test_page_refuses_a_state_lean_did_not_decide(report: dict) -> None:
    """The page cannot show a value Lean did not decide."""
    assert report["undecided"] == "refused"


def test_comparison_names_the_false_propositions(report: dict) -> None:
    """The comparison says why the definition answers as it does."""
    agree, differ = (
        report["comparisons"]["SunnyDayPuzzle/1110"][1],
        report["comparisons"]["SunnyDayPuzzle/1110"][0],
    )
    reason = "because “The tree piece is in the correct position” is False."
    assert agree == f"You answered False. The definition also answers False, {reason}"
    assert differ == f"You answered True. The definition answers False, {reason}"
    many = report["comparisons"]["ZooTimePuzzle/0101"][1]
    assert many.endswith(
        "because “The elephant piece is in the correct position” and "
        "“The monkey piece is in the correct position” are False."
    )
    assert report["comparisons"]["ZooTimePuzzle/1111"][0] == (
        "You answered True. The definition also answers True, "
        "because all four sentences are True."
    )


def test_at_least_one_answer_is_compared_with_lean(report: dict) -> None:
    """FP7 compares the answer with Lean's decision of at least one piece out."""
    assert report["someOut"]["SunnyDayPuzzle/1110"][0] == (
        "You answered True. The definition also answers True, "
        "because “The tree piece is in the correct position” is False."
    )
    assert report["someOut"]["SunnyDayPuzzle/1111"][0] == (
        "You answered True. The definition answers False, "
        "because all four sentences are True."
    )


def test_comparison_never_says_right_or_wrong(report: dict) -> None:
    """Answers agree or differ; neither is called right or wrong."""
    texts = " ".join(t for pair in report["comparisons"].values() for t in pair)
    assert not re.search(
        r"\b(right|wrong|correct answer|incorrect)\b", texts, re.IGNORECASE
    )
