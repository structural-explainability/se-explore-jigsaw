# SE Explore: Puzzles

[![Docs Site](https://img.shields.io/badge/docs-site-blue?logo=github)](https://structural-explainability.github.io/se-explore-jigsaw/)
[![Repo](https://img.shields.io/badge/repo-GitHub-black?logo=github)](https://github.com/structural-explainability/se-explore-jigsaw)
[![Python 3.15](https://img.shields.io/badge/python-3.15%2B-blue?logo=python)](./pyproject.toml)
[![Lean 4](https://img.shields.io/badge/Lean-4-blue)](https://lean-lang.org/)
[![uv managed](https://img.shields.io/badge/uv-managed-DE5FE9?logo=uv)](https://docs.astral.sh/uv/)
[![ty type checked](https://img.shields.io/badge/ty-type_checked-DE5FE9)](https://docs.astral.sh/ty/)
[![Zensical docs](https://img.shields.io/badge/Zensical-docs-blue)](https://zensical.org/)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](./LICENSE)

[![CI](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/ci-python-zensical.yml/badge.svg?branch=main)](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/ci-python-zensical.yml)
[![CI-Lean](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/ci-lean.yml/badge.svg?branch=main)](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/ci-lean.yml)
[![Docs-Deploy](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/deploy-zensical.yml/badge.svg?branch=main)](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/deploy-zensical.yml)
[![Release](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/release-on-tag.yml/badge.svg)](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/release-on-tag.yml)
[![Links](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/links.yml/badge.svg?branch=main)](https://github.com/structural-explainability/se-explore-jigsaw/actions/workflows/links.yml)
[![Dependabot](https://img.shields.io/badge/Dependabot-enabled-brightgreen.svg)](https://github.com/structural-explainability/se-explore-jigsaw/security)

> An interactive introduction to formal reasoning and Lean using jigsaw puzzles.

SE Explore: Puzzles is part of [Structural Explainability](https://github.com/structural-explainability).

It is an interactive environment for people who have never met formal logic,
and for people who have.

Make predictions, investigate possibilities, and discover how
definitions shape the conclusions we can draw.

Explore the same ideas in English and Lean, a language for
writing and checking mathematics.

## Four Piece Puzzle

> Is the puzzle complete?

Choose a wooden puzzle, Sunny Day Puzzle or Zoo Time Puzzle.
Take pieces out and put them back.
Answer the question, then see what the definition answers, and why.

“The Sunny Day Puzzle is complete” means:

| English                                        | Lean                                  |
| ---------------------------------------------- | ------------------------------------- |
| “The sun piece is in the correct position” **and**   | `IsInTheCorrectPosition sunPiece ∧`   |
| “The house piece is in the correct position” **and** | `IsInTheCorrectPosition housePiece ∧` |
| “The dog piece is in the correct position” **and**   | `IsInTheCorrectPosition dogPiece ∧`   |
| “The tree piece is in the correct position”.     | `IsInTheCorrectPosition treePiece`    |

## Four-Piece Jigsaw Puzzle

> How many ways does it fit together?

Turn and place four interlocking pieces in any arrangement.
See whether they fit, whether the picture makes sense, and whether it is upright.
Then choose what "complete" requires.

> Can we establish whether the puzzle is complete?

Cover part of the puzzle with a mask, and say what you can still tell.
Then see what Z3, a solver, finds from the same visible part.

## Explore Online

Open [the four-piece puzzle](https://structural-explainability.github.io/se-explore-jigsaw/en/four-pieces.html#p=SunnyDayPuzzle&s=1111)
in a browser.

Start with part 1, then continue to parts 2 through 7.

Open [the four-piece jigsaw puzzle](https://structural-explainability.github.io/se-explore-jigsaw/en/four-piece-jigsaw.html)
to turn and join interlocking pieces.

## Explore Locally

Clone or download this repository.

Open `docs/en/four-pieces.html` in a browser.

From the repository root, using Windows PowerShell:

```powershell
Start-Process ./docs/en/four-pieces.html
```

Or, using macOS Terminal:

```shell
open ./docs/en/four-pieces.html
```

The local pages require no installation, web server, or network connection.

## How It Works

| Part                                    | Location                                                                                                            |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Lean domain model and proposition       | `SE/Explore/Jigsaw/FourPieces/`                                                                                     |
| The puzzles and their pieces            | `reference/four-pieces-puzzles.toml`                                                                                |
| The definition pattern, written once    | `templates/FourPiecesState.lean.template`                                                                           |
| The 32 puzzle states (generated)        | `SE/Explore/Jigsaw/FourPieces/SunnyDayPuzzle/`, `ZooTimePuzzle/`                                                                |
| Lean's decisions for all 32 states      | `data/four-pieces/states.json`                                                                                      |
| Parallel English                        | `reference/`                                                                                                        |
| Investigation specification             | `investigations/01-four-pieces/FourPieces.md`                                                                       |
| Page source                             | `src/se_explore_jigsaw/web/`                                                                                        |
| Built pages                             | `docs/en/four-pieces.html`, `four-pieces-2.html` through `four-pieces-7.html`, `hundred-pieces.html` |
| Hundred Pieces model and situations     | `SE/Explore/Jigsaw/HundredPieces/`, `reference/hundred-pieces-situations.toml`                                      |
| Lean's decisions for the HP1 situations | `data/hundred-pieces/situations.json`                                                                               |
| Four-Piece Jigsaw model and results     | `SE/Explore/Jigsaw/FourPieceJigsaw/`                                                                                |
| Lean's decisions for all arrangements   | `data/four-piece-jigsaw/assemblies.json`                                                                            |
| Four-Piece Jigsaw page                  | `docs/en/four-piece-jigsaw.html`                                                                                    |
| Four-Piece Jigsaw specification         | `investigations/03-four-piece-jigsaw/FourPieceJigsaw.md`                                                            |
| Z3's answers for every masked view      | `data/four-piece-jigsaw/behind-the-mask.json`                                                                       |
| Behind the Mask page                    | `docs/en/behind-the-mask.html`                                                                                      |
| Behind the Mask specification           | `investigations/04-behind-the-mask/BehindTheMask.md`                                                                |
| Hundred Pieces specification            | `investigations/02-hundred-pieces/HundredPieces.md`                                                                 |

Lean determines the truth of each proposition for each modeled situation.
The app displays the results computed by Lean.

## Build and Test Locally

Prerequisites:

- [uv](https://docs.astral.sh/uv/)
- [Lean](https://lean-lang.org/) (includes `lake`)
- [Node.js](https://nodejs.org/) (for JavaScript tests)

From the repository root, run the following commands in order.

```shell
uv sync
uv run se-explore-jigsaw generate
lake build
uv run se-explore-jigsaw export
uv run se-explore-jigsaw build
uv run python -m pytest
```

The tests run the same JavaScript used by the interactive pages.

After rebuilding, follow the instructions in
[Explore Locally](#explore-locally) to inspect the results in a browser.

## Changelog

[CHANGELOG.md](./CHANGELOG.md)

## Citation

[CITATION.cff](./CITATION.cff)

## Decisions

[DECISIONS.md](./DECISIONS.md)

## License

[Apache 2.0](./LICENSE)
