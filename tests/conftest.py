"""Shared fixtures: the repository root and the built page."""

from pathlib import Path

import pytest

from se_explore_jigsaw.build import render

ROOT = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="session")
def root() -> Path:
    """Return the repository root."""
    return ROOT


@pytest.fixture(scope="session")
def page() -> str:
    """Return the page as the build renders it now."""
    return render(ROOT)
