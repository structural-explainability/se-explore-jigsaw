/-
Hot-Air Balloon: All pieces in place

Lean checks every line of this file.
Lines that start with -- are comments: notes for people. Lean skips them.
-/

import SE.Explore.Jigsaw.HundredPieces.Propositions

namespace SE.Explore.Jigsaw.HundredPieces.AllPiecesInPlace

-- The puzzle came with 100 original pieces, one for each position:
-- 10 rows and 10 columns.
-- Every piece is in its correct position.
def hotAirBalloon : Puzzle :=
  { originalPieces := Position.all.map pieceInItsPlace }

-- The original pieces: all 100, wherever they are.
example : hotAirBalloon.originalPieces.length = 100 := by decide

-- The available pieces: the original pieces that are not lost.
example : hotAirBalloon.availablePieces.length = 100 := by decide

-- Complete using all original pieces means:
-- for all pieces in the original pieces, the piece is in the correct position.
-- Complete using all available pieces means:
-- for all pieces in the available pieces, the piece is in the correct position.
-- ∀ is an upside-down A, for All. Read it as "for all".
-- ¬ is how Lean writes "it is not the case that".

-- Lean checks both answers for this situation.
example : IsCompleteUsingOriginalPieces hotAirBalloon := by decide
example : IsCompleteUsingAvailablePieces hotAirBalloon := by decide

end SE.Explore.Jigsaw.HundredPieces.AllPiecesInPlace

-- Written by `uv run se-explore-jigsaw generate` from
-- templates/HundredPiecesSituation.lean.template. Do not edit.
