# Changelog

<!-- markdownlint-disable MD024 -->

All notable changes to this project will be documented in this file.

The format is based on **[Keep a Changelog](https://keepachangelog.com/en/1.1.0/)**
and this project adheres to **[Semantic Versioning](https://semver.org/spec/v2.0.0.html)**.

---

## [Unreleased]

### Added

- Four Pieces Lean domain model (`SE.Explore.Jigsaw.FourPieces`):
  `Position`, `Piece` (carrying its correct and current position)
  and the one-argument proposition `PieceIsInTheCorrectPosition piece`.
- Two wooden puzzles, Sunny Day and Zoo Time, with named pieces
  (`reference/four-pieces-puzzles.toml`).
- Each puzzle's definition, such as `SunnyDayIsComplete`, from one template
  (`templates/FourPiecesState.lean.template`), and the 32 puzzle states
  generated from it (`se-explore-jigsaw generate`).
- `four-pieces-export`: Lean's decision of every proposition in every
  puzzle state (`data/four-pieces/states.json`).
- `Puzzle` and `IsComplete (puzzle : Puzzle)`: for every piece in the
  puzzle's pieces, the piece is in the correct position.
- Readable, commented state files (`inItsPlace`, `outOfThePuzzle`), each
  checking its own answers and that both definitions agree (192 Lean checks).
- Reference English for the shown declarations and the definitions (`reference/`).
- Four Pieces page (`docs/en/four-pieces.html`): the question, a choice of
  puzzle, the wooden board, the definition in English and Lean line by line
  with Lean's values, a True or False answer compared with the definition's
  answer and its reason, the truth table with the current state highlighted,
  the Lean step by step (four propositions, joined with and, `IsComplete`),
  and an ⓘ that opens the Lean file for the puzzle as it is now.
- `se-explore-jigsaw generate`, `export` and `build` commands.
- Tests that run the page's own inlined JavaScript against every Lean decision,
  check generated Lean and the page are current, and check curriculum boundaries.

---

## Notes on Versioning and Releases

- We use **SemVer**:
  - **MAJOR** - breaking changes
  - **MINOR** - backward-compatible changes
  - **PATCH** - fixes, documentation, tooling
- Versions are driven by git tags.
- Tag `vX.Y.Z` to release.

## Release Procedure (Required)

Follow these steps exactly when creating a new release.

### One-Time GitHub Repo Creation (SHA-256)

Init GitHub repo using SHA-256 (rather than default SHA-1)
and verify:

```pwsh
git init --object-format=sha256 --initial-branch=main

git rev-parse --show-object-format
```

### Task 1. Update release metadata (manual edits)

1.1. `CHANGELOG.md`: add section, move unreleased entries, update links
1.2. `CITATION.cff`: update version and date-released
1.3. `pyproject.toml`: update [tool.hatch] `version.fallback-version`

### Task 2. Set up and Validate

Recommended on Windows. Keep tools updated and check Markdown (requires extra tooling).

```shell
git update-git-for-windows
uv self update
uvx pup-clean@latest
uvx pup-clean@latest --delete
npx markdownlint-cli2 --fix

# check complexity; no output is good
uvx radon cc src/se_explore_jigsaw -s -a -n C
uvx radon cc src/se_explore_jigsaw -s -a
uvx radon mi src/se_explore_jigsaw -s
```

Required. Update GitHub Actions and
pin all action references to specific vx.y.z SHAs.
Then audit the resulting GitHub configuration
for security findings.
Informational/ignored and some suppressed are fine.

```shell
uvx gha-tools@latest autoupdate --pin=all -s specific --write .github/workflows
uvx zizmor@latest .github/
```

Always last. Get situated for release.
If Mac/linux, use `bash sit.sh`.

```shell
./sit.ps1
uvx cffconvert --validate
uvx --with packaging validate-pyproject pyproject.toml
uvx se-manifest-schema validate-manifest --strict
```

Check local command surface and build.

```shell
uv run se-explore-jigsaw --help
uv run se-explore-jigsaw generate
lake build
uv run se-explore-jigsaw export
uv run se-explore-jigsaw build
uv run python -m pytest

uv build
uvx twine check dist/*
```

Proceed when the script completes successfully.

### Task 3. Commit, push, and tag

```shell
git add -A
git commit -m "Prepare X.Y.Z"
git push -u origin main
```

Verify actions run on GitHub. After success:

```shell
git tag vX.Y.Z -m "X.Y.Z"
git push origin vX.Y.Z
```

### Task 4. After tagging, verify tag consistency

```shell
uvx se-manifest-schema check-version --require-tag
```

Confirms CITATION.cff version matches the pushed git tag.
Run this after `git push origin vX.Y.Z`; it will fail before that point.

## Only As Needed (delete a tag)

```shell
git tag -d vX.Y.Z
git push origin :refs/tags/vX.Y.Z
```

## Links

[Unreleased]: https://github.com/structural-explainability/se-explore-jigsaw/commits/main

<!-- markdownlint-enable MD024 -->
