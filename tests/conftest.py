"""Shared fixtures: the repository root and the built pages."""

from pathlib import Path

import pytest

from se_explore_jigsaw.build import render
from se_explore_jigsaw.paths import PAGES

ROOT = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="session")
def root() -> Path:
    """Return the repository root."""
    return ROOT


@pytest.fixture(scope="session")
def pages() -> dict[str, str]:
    """Return every page as the build renders it now, by page id."""
    return {name: render(ROOT, name) for name in [*PAGES, "fj1", "fj2", "hp1"]}


@pytest.fixture(scope="session")
def page(pages: dict[str, str]) -> str:
    """Return the last page, which embeds every decision the series shows."""
    return pages["fp7"]
