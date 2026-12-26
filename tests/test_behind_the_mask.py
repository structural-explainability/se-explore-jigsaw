"""Behind the Mask: Z3's answers agree with Lean, and the page keeps them apart."""

import json
from pathlib import Path
import re

import pytest

from se_explore_jigsaw import behind_the_mask as bm
from se_explore_jigsaw.paths import BM_ANSWERS, FJ_STATES

COMPLETE = 5  # The place of IsCompleteAnyWayUp among Lean's seven decisions.


@pytest.fixture(scope="module")
def lean(root: Path) -> dict:
    """Return Lean's committed pieces and decisions."""
    return json.loads((root / FJ_STATES).read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def committed(root: Path) -> dict:
    """Return Z3's committed answers."""
    return json.loads((root / BM_ANSWERS).read_text(encoding="utf-8"))


def test_every_view_has_answers(committed: dict) -> None:
    """There is one entry for each puzzle and each way to place the mask."""
    assert committed["schema"] == bm.SCHEMA
    assert committed["puzzles"] == bm.PUZZLES
    assert set(committed["answers"]) == {
        f"{p}/{m}" for p in bm.PUZZLES for m in bm.MASKS
    }
    assert len(committed["answers"]) == 48


def check(answers: dict, lean: dict) -> None:
    """Compare answers with every arrangement Lean decided that looks the same."""
    for view, answer in answers.items():
        name, mask = view.split("/")
        same = bm.matching(lean["assemblies"], bm.PUZZLES[name], mask)
        assert answer["arrangements"] == len(same)
        for claim, bit in (("complete", "1"), ("incomplete", "0")):
            possible = {key for key, bits in same.items() if bits[COMPLETE] == bit}
            # Z3 finds an example exactly when Lean decided that there is one.
            assert (answer[claim] in possible) if possible else answer[claim] is None, (
                view
            )


def test_committed_answers_agree_with_lean(committed: dict, lean: dict) -> None:
    """Every committed answer agrees with Lean."""
    check(committed["answers"], lean)


def test_z3_agrees_with_lean_now(lean: dict) -> None:
    """Asking Z3 again gives answers that agree with Lean."""
    # WHY: Z3 may find a different example, so the examples are checked and not compared.
    check(bm.answers(lean), lean)


def test_puzzles_show_what_the_page_teaches(committed: dict) -> None:
    """Two puzzles can look the same, and part of a puzzle can be enough."""
    answers = committed["answers"]
    assert bm.PUZZLES["1"][:6] == bm.PUZZLES["2"][:6]
    for name in ("1", "2"):
        assert answers[f"{name}/0001"]["complete"]
        assert answers[f"{name}/0001"]["incomplete"]
    assert answers["1/0000"]["incomplete"] is None
    assert answers["2/0000"]["complete"] is None
    assert answers["3/0001"]["complete"] is None


def test_answers_were_exported_from_current_files(root: Path, committed: dict) -> None:
    """The questions and Lean's decisions are unchanged since the export."""
    assert committed["sources"] == bm.digests(root), (
        "Run: uv run se-explore-jigsaw export"
    )


def test_page_shows_the_answers_and_the_python(
    pages: dict[str, str], committed: dict
) -> None:
    """The page carries Z3's answers and the Python that asked for them."""
    data = json.loads(
        pages["fj2"].split('id="explore-data">', 1)[1].split("</script>", 1)[0]
    )
    assert data["answers"] == committed["answers"]
    assert "solver.check()" in data["python"]["AskZ3"]
    assert "z3.Not(complete)" in data["python"]["TwoQuestions"]
    assert not any(
        line.startswith(" ") for line in data["python"]["AskZ3"].splitlines()
    )


def test_z3_stays_out_of_the_other_pages(pages: dict[str, str]) -> None:
    """Z3 is introduced only when part of the puzzle is hidden."""
    for name, page in pages.items():
        assert ("Z3" in page) == (name == "fj2"), name


def test_page_never_says_right_or_wrong(root: Path) -> None:
    """The page reports what follows; it does not grade the participant."""
    source = (root / "src/se_explore_jigsaw/web/text.toml").read_text(encoding="utf-8")
    text = source.split("[fj2]", 1)[1].lower().replace("facing right", "")
    assert not re.search(r"\b(right|wrong|correct|incorrect)\b", text)


def test_missing_block_is_reported() -> None:
    """A marked part that is not there stops the build."""
    with pytest.raises(ValueError, match="Missing block"):
        bm.block("", "AskZ3")
