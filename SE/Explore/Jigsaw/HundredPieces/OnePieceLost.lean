/-
Hot-Air Balloon: One piece lost

Lean checks every line of this file.
Lines that start with -- are comments: notes for people. Lean skips them.
-/

import SE.Explore.Jigsaw.HundredPieces.Propositions

namespace SE.Explore.Jigsaw.HundredPieces.OnePieceLost

-- The puzzle came with 100 original pieces, one for each position:
-- 10 rows and 10 columns.
-- Every piece is in its correct position except the piece for row 4, column 6, which is lost.
def hotAirBalloon : Puzzle :=
  { originalPieces := Position.all.map fun position =>
      if position = { row := 4, column := 6 } then pieceLost position
      else pieceInItsPlace position }

-- The original pieces: all 100, wherever they are.
example : hotAirBalloon.originalPieces.length = 100 := by decide

-- The available pieces: the original pieces that are not lost.
example : hotAirBalloon.availablePieces.length = 99 := by decide

-- Complete using all original pieces means:
-- for all pieces in the original pieces, the piece is in the correct position.
-- Complete using all available pieces means:
-- for all pieces in the available pieces, the piece is in the correct position.
-- ∀ is an upside-down A, for All. Read it as "for all".
-- ¬ is how Lean writes "it is not the case that".

-- Lean checks both answers for this situation.
example : ¬ IsCompleteUsingOriginalPieces hotAirBalloon := by decide
example : IsCompleteUsingAvailablePieces hotAirBalloon := by decide

end SE.Explore.Jigsaw.HundredPieces.OnePieceLost

-- Written by `uv run se-explore-jigsaw generate` from
-- templates/HundredPiecesSituation.lean.template. Do not edit.
