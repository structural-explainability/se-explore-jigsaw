"""SE Explore: Puzzles.

Builds the interactive Four-Piece Board Puzzle investigation from Lean-decided
propositions, the reference vocabulary, and the web assets in `web/`.

Command line (from the repository root):

    uv run se-explore-jigsaw generate # write the 16 Lean puzzle states
    uv run se-explore-jigsaw export   # run Lean, write data/four-pieces/states.json
    uv run se-explore-jigsaw build    # write docs/en/four-pieces.html
"""
