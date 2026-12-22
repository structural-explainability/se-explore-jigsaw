"""Repository-relative locations used by generate, export and build.

Paths are resolved from the repository root (the folder holding
`lakefile.toml`), never from a machine-specific location.
"""

from pathlib import Path

# === Lean: the one source of the definition, and what is generated from it ===

STATE_TEMPLATE = Path("templates/FourPiecesState.lean.template")
PUZZLES = Path("reference/four-pieces-puzzles.toml")
PUZZLES_DIR = Path("SE/Explore/Jigsaw/FourPieces")
PUZZLES_INDEX = Path("SE/Explore/Jigsaw/FourPieces/Puzzles.lean")
EXPORT_MAIN = Path("FourPiecesExport.lean")

# === Hand-written sources the generated Lean and the export depend on ===

LEAN_SOURCES = (
    Path("SE/Explore/Jigsaw/FourPieces/Domain.lean"),
    Path("SE/Explore/Jigsaw/FourPieces/Propositions.lean"),
    STATE_TEMPLATE,
    PUZZLES,
)

# === Data, reference and page ===

STATES = Path("data/four-pieces/states.json")
REFERENCE = (
    Path("reference/four-pieces-types.toml"),
    Path("reference/four-pieces-propositions.toml"),
)
# WHY: Four Pieces is a series of four pages; each adds one idea.
PAGES = {
    "fp1": Path("docs/en/four-pieces.html"),
    "fp2": Path("docs/en/four-pieces-2.html"),
    "fp3": Path("docs/en/four-pieces-3.html"),
    "fp4": Path("docs/en/four-pieces-4.html"),
}
PAGE = PAGES["fp1"]
WEB = Path(__file__).parent / "web"


def find_root(start: Path | None = None) -> Path:
    """Return the nearest folder at or above start that holds lakefile.toml.

    Args:
        start: Folder to search from; defaults to the current folder.
    """
    here = (start or Path.cwd()).resolve()
    for folder in (here, *here.parents):
        if (folder / "lakefile.toml").is_file():
            return folder
    raise FileNotFoundError("Run from inside the se-explore-jigsaw repository.")
