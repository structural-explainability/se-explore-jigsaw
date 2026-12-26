"""Build the sketch pages from their source files.

Run from the repository root:

    uv run python investigations/sketches/build_sketches.py
"""

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WEB = ROOT / "src" / "se_explore_jigsaw" / "web"
ASSEMBLIES = ROOT / "data" / "four-piece-jigsaw" / "assemblies.json"

SKETCHES = ("what-do-you-mean-by-complete", "how-can-we-be-sure")
STYLES = (
    WEB / "explore.css",
    WEB / "four-piece-jigsaw.css",
    HERE / "sketch.css",
)
SCRIPTS = (
    WEB / "art.js",
    WEB / "four-piece-jigsaw-art.js",
    WEB / "four-piece-jigsaw-logic.js",
    HERE / "common.js",
)


def read_all(paths: tuple[Path, ...]) -> str:
    """Return the text of the files, in order."""
    return "\n".join(path.read_text(encoding="utf-8") for path in paths)


def main() -> None:
    """Write one self-contained page for each sketch."""
    lean = json.loads(ASSEMBLIES.read_text(encoding="utf-8"))
    data = json.dumps(
        {key: lean[key] for key in ("fields", "pieces", "assemblies")},
        separators=(",", ":"),
    )
    for name in SKETCHES:
        page = (HERE / f"{name}.source.html").read_text(encoding="utf-8")
        page = page.replace("/* STYLES */", read_all(STYLES))
        page = page.replace("/* DATA */", data)
        page = page.replace("/* SCRIPTS */", read_all((*SCRIPTS, HERE / f"{name}.js")))
        # REQ: Write UTF-8 with LF line endings on every platform.
        (HERE / f"{name}.html").write_text(page, encoding="utf-8", newline="\n")
        print(f"{name}.html")


if __name__ == "__main__":
    main()
