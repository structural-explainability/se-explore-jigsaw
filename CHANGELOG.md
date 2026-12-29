# Changelog

<!-- markdownlint-disable MD024 -->

All notable changes to this project will be documented in this file.

The format is based on **[Keep a Changelog](https://keepachangelog.com/en/1.1.0/)**
and this project adheres to **[Semantic Versioning](https://semver.org/spec/v2.0.0.html)**.

---

## [Unreleased]

### Changed

- Updated the shared project files with `pup-up`.
- Docs deployment uses no caches, so that old files are never published.

### Planned

- Incorporate folder investigations/sketches/, including
  "What do you mean by complete?" and "How can we be sure?"
- Address complexity C and below.

---

## [0.2.0] - 2026-12-29

### Added

- README badges for tools and workflow status.
- Four-Piece Jigsaw Puzzle, FJ1 (`docs/en/four-piece-jigsaw.html`), "How many ways
  does it fit together?": four interlocking pieces to turn, place, move and
  remove in any arrangement; five separate judgments; a choice of whether
  complete requires an upright picture; and the ways found so far.
- Four-Piece Jigsaw Lean model (`SE.Explore.Jigsaw.FourPieceJigsaw`), with proofs
  that exactly four full arrangements fit and exactly one is upright, and
  `four-piece-jigsaw-export`, Lean's decisions for all 13,505 arrangements
  (`data/four-piece-jigsaw/assemblies.json`).
- Behind the Mask, FJ2 (`docs/en/behind-the-mask.html`), "Can we establish whether
  the puzzle is complete?": cover any part of three puzzles, say what the visible
  part settles, and see what Z3 finds.
- Z3's answers for all 48 views (`data/four-piece-jigsaw/behind-the-mask.json`),
  with tests that compare every answer with Lean's decisions.
- A footer on every puzzle page: this repository on GitHub, and Structural
  Explainability.
- Tests that compare every decision with a separate rule and run the page's own
  JavaScript on every arrangement.

### Changed

- Hundred Pieces shows a lost piece in its own colors, with a dashed edge.
- Updated Lean to v4.37.1 in the library and `lint/`, with Batteries v4.37.0
  in `lint/`. Batteries has no v4.37.1 tag.
- The lint driver imports `Batteries.Linter` in place of the deprecated
  `Batteries.Tactic.Lint`. The list of linters is unchanged. One of them,
  `unusedHavesSuffices`, finds nothing at present, because Batteries has turned
  its test off.
- Updated the shared project files with `pup-up`.

---

## [0.1.0] - 2026-12-24

### Added

- Four-Piece Board Puzzle Lean domain model (`SE.Explore.Jigsaw.FourPieces`):
  `Position`, `Piece` (carrying its correct and current position)
  and the one-argument proposition `IsInTheCorrectPosition piece`.
- Two wooden puzzles, Sunny Day Puzzle and Zoo Time Puzzle, with named pieces
  (`reference/four-pieces-puzzles.toml`).
- Each puzzle's definition, such as `SunnyDayPuzzleIsComplete`, from one template
  (`templates/FourPiecesState.lean.template`), and the 32 puzzle states
  generated from it (`se-explore-jigsaw generate`).
- `four-pieces-export`: Lean's decision of every proposition in every
  puzzle state (`data/four-pieces/states.json`).
- `Puzzle` and `IsComplete (puzzle : Puzzle)`: for all pieces in the
  puzzle's pieces, the piece is in the correct position.
- `AtLeastOnePieceIsOut (puzzle : Puzzle)`: there exists at least one piece in the
  puzzle's pieces that is not in the correct position.
- Readable, commented state files (`inItsPlace`, `outOfThePuzzle`), each
  checking its own answers, that both definitions agree, and that complete is
  exactly not at least one piece out (256 Lean checks).
- Reference English for the shown declarations and the definitions (`reference/`).
- Four-Piece Board Puzzle, a series of seven standalone pages in `docs/en`, each built
  with only the text, Lean and decisions it teaches:
  - FP1 `four-pieces.html`, "Is the puzzle complete?": the choice of puzzle,
    the wooden board, the definition in English with Lean's values, a True or
    False answer compared with the definition's and its reason, and "Can a
    Computer Check Our Thinking?", whose Yes opens FP2. No Lean.
  - FP2 `four-pieces-2.html`, "How do we name things?": a custom name and
    a type for each piece, such as `def sunPiece : Piece`.
  - FP3 `four-pieces-3.html`, "How does a computer check it?": the four
    propositions, each in English and Lean with Lean's value.
  - FP4 `four-pieces-4.html`, "Can we join them with “and”?": the definition
    in Lean revealed by "Join them with and", the truth table, and an ⓘ that
    opens the Lean file for the puzzle as it is now.
  - FP5 `four-pieces-5.html`, "What goes in the blank?": the repeated part
    as a predicate.
  - FP6 `four-pieces-6.html`, "One definition for all puzzles?":
    `IsComplete` with for all (∀, an upside-down A, for All).
  - FP7 `four-pieces-7.html`, "Is at least one piece out?": there exists at
    least one (∃, a backwards E, for Exists),
    and two ways to reason that Lean checks always agree.
  - FP7's two ways to reason apply whether or not the puzzle is complete,
    and show both sides of the equivalence with Lean's values, including
    `¬ AtLeastOnePieceIsOut` as its own exported decision.
  - Light, dark or system theme, following the site's choice.
- Hundred Pieces, HP1 (`docs/en/hundred-pieces.html`), "Is the puzzle
  complete?": a 100-piece interlocking hot-air balloon jigsaw drawn by the
  page; three Lean-decided situations (one piece lost, one on the table, all
  in place); a Yes, No or It depends answer; True or False predictions under
  two definitions, each with Lean's answer and reason; "Show these pieces" to
  see the collection each definition reasons about; the definitions in Lean;
  and the Lean file of each situation.
- Hundred Pieces Lean model (`SE.Explore.Jigsaw.HundredPieces`): each
  original piece is in its correct position, on the table, or lost; available
  pieces are derived from the original pieces that are not lost;
  `IsCompleteUsingOriginalPieces` and `IsCompleteUsingAvailablePieces` in the
  FP6 pattern; situations generated from one template, with Lean checks; and
  `hundred-pieces-export` (`data/hundred-pieces/situations.json`).
- `se-explore-jigsaw generate`, `export` and `build` commands.
- Tests that run the page's own inlined JavaScript against every Lean decision,
  check generated Lean and the pages are current, and check each page's
  curriculum boundaries.
- `rel.ps1` and the `lint/` package: the standard Lean release checks.
- Shared navigation to the Reading Lean and Mathematical Symbols
  references from all investigation pages and the exploration home page.
- Accessible reference links that open in a new tab,
  preserving the current investigation state.
- Optional, collapsible Lean-to-English reading guides in Parts 4 and 6.
- Paired explanations of Lean keywords, chosen names,
  punctuation, propositions, and conjunction.

### Changed

- Renamed Four Pieces to Four-Piece Board Puzzle.
- Spread Four-Piece Board Puzzle from four parts to seven, with a slower introduction.
- Read `def` as “Define the custom name … of the type … as …”.
- Clarified that each wooden board puzzle starts with all four pieces in place.
- Updated piece outlines so each piece fits in exactly one orientation.
- Distinguished the wooden puzzle board from the tabletop.
- Repositioned and rotated removed pieces to make their out-of-place status visually apparent.
- Added shadows to loose pieces and deepened the appearance of empty recesses.
- Distinguished individual English propositions using quotation marks.
- Emphasized the English and Lean connectives that join propositions.
- Clarified the relationship between propositions, predicates,
  and definitions.
- Added visual memory aids and plain-English readings for logical symbols.
- Clarified the distinction between belonging to a puzzle
  and being in the correct position.
- Renamed the Four-Piece Board Puzzle predicate from
  `PieceIsInTheCorrectPosition` to `IsInTheCorrectPosition`.
- Made individual piece and puzzle names explicit in Lean,
  including `sunPiece` and `sunnyDayPuzzle`.
- Updated English propositions and board labels to identify
  individual puzzle pieces explicitly.
- Centralized the generation of Lean puzzle value names.
- Updated artwork identifiers, reference definitions,
  educational examples, and corresponding tests.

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

# check complexity; no output is good C or below is good
uvx radon cc src -s -a -n C
uvx radon cc src -s -a
uvx radon mi src -s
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

Validate the citation, Python project configuration,
and Structural Explainability manifest.

```shell
uvx cffconvert --validate
uvx --with packaging validate-pyproject pyproject.toml
uvx se-manifest-schema validate-manifest --strict
```

Check the local command-line interface, generate the Lean source,
build the Lean models, export the results, and build the interactive pages.

Get situated for release is always last.
If Mac/linux, use `bash sit.sh`.

Build and validate distributions.

```shell
uv run se-explore-jigsaw --help
uv run se-explore-jigsaw generate

./rel.ps1

uv run se-explore-jigsaw export
uv run se-explore-jigsaw build

./sit.ps1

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

[Unreleased]: https://github.com/structural-explainability/se-explore-jigsaw/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/structural-explainability/se-explore-jigsaw/releases/tag/v0.2.0
[0.1.0]: https://github.com/structural-explainability/se-explore-jigsaw/releases/tag/v0.1.0

<!-- markdownlint-enable MD024 -->
