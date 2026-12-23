# SE Explore: Puzzles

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

## Explore Online

Open [the four-piece puzzle](https://structural-explainability.github.io/se-explore-jigsaw/en/four-pieces.html#p=SunnyDayPuzzle&s=1111)
in a browser.

Start with part 1, then continue to parts 2, 3, and 4.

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
| Built pages                             | `docs/en/four-pieces.html`, `four-pieces-2.html`, `four-pieces-3.html`, `four-pieces-4.html`, `hundred-pieces.html` |
| Hundred Pieces model and situations     | `SE/Explore/Jigsaw/HundredPieces/`, `reference/hundred-pieces-situations.toml`                                      |
| Lean's decisions for the HP1 situations | `data/hundred-pieces/situations.json`                                                                               |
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

---

## Changelog

[CHANGELOG.md](./CHANGELOG.md)

## Citation

[CITATION.cff](./CITATION.cff)

## Decisions

[DECISIONS.md](./DECISIONS.md)

## License

[Apache 2.0](./LICENSE)
