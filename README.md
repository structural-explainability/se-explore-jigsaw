# SE Explore: Jigsaw

> Investigate definitions, propositions and reasoning with a jigsaw puzzle.

SE Explore: Jigsaw is part of [Structural Explainability](https://github.com/structural-explainability).
It is an interactive environment for people who have never met formal logic,
and for people who have.

## Four Pieces

> Is the puzzle complete?

Choose a wooden puzzle, Sunny Day or Zoo Time. Take pieces out and put
them back. Answer the question, then see what the definition answers, and why.

Sunny Day is complete means:

| English | Lean |
| --- | --- |
| The sun is in the correct position and | `PieceIsInTheCorrectPosition sun ∧` |
| The house is in the correct position and | `PieceIsInTheCorrectPosition house ∧` |
| The dog is in the correct position and | `PieceIsInTheCorrectPosition dog ∧` |
| The tree is in the correct position. | `PieceIsInTheCorrectPosition tree` |

Open `docs/en/four-pieces.html` in a browser, then follow it to parts 2 to 4.
The pages need no installation and no network.

## How It Works

| Part | Location |
| --- | --- |
| Lean domain model and proposition | `SE/Explore/Jigsaw/FourPieces/` |
| The puzzles and their pieces | `reference/four-pieces-puzzles.toml` |
| The definition pattern, written once | `templates/FourPiecesState.lean.template` |
| The 32 puzzle states (generated) | `SE/Explore/Jigsaw/FourPieces/SunnyDay/`, `ZooTime/` |
| Lean's decisions for all 32 states | `data/four-pieces/states.json` |
| Parallel English | `reference/` |
| Investigation specification | `investigations/01-four-pieces/FourPieces.md` |
| Page source | `src/se_explore_jigsaw/web/` |
| Built pages | `docs/en/four-pieces.html`, `four-pieces-2.html`, `four-pieces-3.html`, `four-pieces-4.html`, `hundred-pieces.html` |
| Hundred Pieces model and situations | `SE/Explore/Jigsaw/HundredPieces/`, `reference/hundred-pieces-situations.toml` |
| Lean's decisions for the HP1 situations | `data/hundred-pieces/situations.json` |
| Hundred Pieces specification | `investigations/02-hundred-pieces/HundredPieces.md` |

Lean decides every proposition. The page looks values up and never decides one itself.

## Commands

From the repository root, with [uv](https://docs.astral.sh/uv/) and
[Lean](https://lean-lang.org/) (for `lake`):

```shell
uv sync
uv run se-explore-jigsaw generate
lake build
uv run se-explore-jigsaw export
uv run se-explore-jigsaw build
uv run python -m pytest
```

The tests run the page's own JavaScript with [Node.js](https://nodejs.org/).

---

## Changelog

[CHANGELOG.md](./CHANGELOG.md)

## Citation

[CITATION.cff](./CITATION.cff)

## Decisions

[DECISIONS.md](./DECISIONS.md)

## License

[Apache 2.0](./LICENSE)
