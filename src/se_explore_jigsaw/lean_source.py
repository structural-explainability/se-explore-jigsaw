"""Read the Lean declarations that participants see, exactly as written.

A Lean file marks a shown declaration with

    -- explore:begin <name>
    ...
    -- explore:end <name>

so the page displays the authoritative source rather than a copy.
"""

from pathlib import Path
import re

_BLOCK = re.compile(
    r"^-- explore:begin (?P<name>\S+)\n(?P<body>.*?)^-- explore:end (?P=name)$",
    re.MULTILINE | re.DOTALL,
)


def blocks(text: str) -> dict[str, str]:
    """Return each marked block of Lean text by name.

    Args:
        text: Lean source text.
    """
    found: dict[str, str] = {}
    for match in _BLOCK.finditer(text):
        name = match["name"]
        if name in found:
            raise ValueError(f"Lean block {name} is marked twice")
        found[name] = match["body"].rstrip("\n")
    return found


def read_blocks(paths: list[Path]) -> dict[str, str]:
    """Return the marked blocks of several Lean files.

    Args:
        paths: Lean files to read.
    """
    found: dict[str, str] = {}
    for path in paths:
        for name, body in blocks(path.read_text(encoding="utf-8")).items():
            if name in found:
                raise ValueError(f"Lean block {name} is marked in two files")
            found[name] = body
    return found
