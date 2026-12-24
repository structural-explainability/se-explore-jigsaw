/-
SE.Explore.Jigsaw.HundredPieces.Propositions

The proposition about one piece, exactly as in Four-Piece Board Puzzle, and two
definitions of complete in the FP6 pattern. They differ only in the
collection of pieces they reason about: the original pieces, or the
available pieces.

Lean decides all of these for every situation, and those decisions are
exported for the page.
-/

import SE.Explore.Jigsaw.HundredPieces.Domain

namespace SE.Explore.Jigsaw.HundredPieces

-- explore:begin PieceIsInTheCorrectPosition
def PieceIsInTheCorrectPosition (piece : Piece) : Prop :=
  piece.currentPosition = some piece.correctPosition
-- explore:end PieceIsInTheCorrectPosition

instance (piece : Piece) : Decidable (PieceIsInTheCorrectPosition piece) :=
  inferInstanceAs (Decidable (piece.currentPosition = some piece.correctPosition))

-- explore:begin IsCompleteUsingOriginalPieces
def IsCompleteUsingOriginalPieces (puzzle : Puzzle) : Prop :=
  ∀ piece ∈ puzzle.originalPieces,
    PieceIsInTheCorrectPosition piece
-- explore:end IsCompleteUsingOriginalPieces

instance (puzzle : Puzzle) : Decidable (IsCompleteUsingOriginalPieces puzzle) :=
  inferInstanceAs
    (Decidable (∀ piece ∈ puzzle.originalPieces, PieceIsInTheCorrectPosition piece))

-- explore:begin IsCompleteUsingAvailablePieces
def IsCompleteUsingAvailablePieces (puzzle : Puzzle) : Prop :=
  ∀ piece ∈ puzzle.availablePieces,
    PieceIsInTheCorrectPosition piece
-- explore:end IsCompleteUsingAvailablePieces

instance (puzzle : Puzzle) : Decidable (IsCompleteUsingAvailablePieces puzzle) :=
  inferInstanceAs
    (Decidable (∀ piece ∈ puzzle.availablePieces, PieceIsInTheCorrectPosition piece))

end SE.Explore.Jigsaw.HundredPieces
