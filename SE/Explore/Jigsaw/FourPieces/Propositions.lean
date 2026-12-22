/-
SE.Explore.Jigsaw.FourPieces.Propositions

Propositions about a piece, and about a puzzle.

`PieceIsInTheCorrectPosition piece` compares the piece's current position
with its correct position. It is the one atomic proposition pattern of the
Four Pieces investigation.

`IsComplete puzzle` says the same of every piece in the puzzle's pieces:
one definition for any puzzle. Lean decides both for every puzzle state,
and those decisions are exported for the interactive page.
-/

import SE.Explore.Jigsaw.FourPieces.Domain

namespace SE.Explore.Jigsaw.FourPieces

-- explore:begin PieceIsInTheCorrectPosition
def PieceIsInTheCorrectPosition (piece : Piece) : Prop :=
  piece.currentPosition = some piece.correctPosition
-- explore:end PieceIsInTheCorrectPosition

instance (piece : Piece) : Decidable (PieceIsInTheCorrectPosition piece) :=
  inferInstanceAs (Decidable (piece.currentPosition = some piece.correctPosition))

-- explore:begin IsComplete
def IsComplete (puzzle : Puzzle) : Prop :=
  ∀ piece ∈ puzzle.pieces,
    PieceIsInTheCorrectPosition piece
-- explore:end IsComplete

instance (puzzle : Puzzle) : Decidable (IsComplete puzzle) :=
  inferInstanceAs
    (Decidable (∀ piece ∈ puzzle.pieces, PieceIsInTheCorrectPosition piece))

end SE.Explore.Jigsaw.FourPieces
