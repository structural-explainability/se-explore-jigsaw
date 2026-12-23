"""Command-line interface for SE Explore: Puzzles.

Run from the repository root:

    uv run se-explore-jigsaw generate # write the 16 Lean states from the template
    uv run se-explore-jigsaw export   # requires Lean (lake) on PATH
    uv run se-explore-jigsaw build
"""

import argparse
from pathlib import Path

from .build import build
from .export import export
from .generate import generate
from .paths import find_root


def main(argv: list[str] | None = None) -> int:
    """Run the command-line interface.

    Args:
        argv: Arguments; defaults to the process arguments.
    """
    parser = argparse.ArgumentParser(prog="se-explore-jigsaw")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("generate", help="write the Lean puzzle states from the template")
    sub.add_parser("export", help="run Lean and write the puzzle states data")
    sub.add_parser("build", help="write the standalone Four-Piece Board Puzzle pages")
    parser.add_argument("--root", type=Path, default=None, help="repository root")
    args = parser.parse_args(argv)

    root = find_root(args.root)
    command = {"generate": generate, "export": export, "build": build}[args.command]
    written = command(root)
    print(f"Wrote {written.as_posix()}")
    return 0
