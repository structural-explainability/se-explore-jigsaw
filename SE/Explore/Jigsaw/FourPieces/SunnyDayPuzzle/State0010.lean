/-
Sunny Day Puzzle, with the sun piece, the house piece and the tree piece out of the puzzle

Lean checks every line of this file.
Lines that start with -- are comments: notes for people. Lean skips them.
-/

import SE.Explore.Jigsaw.FourPieces.Propositions

namespace SE.Explore.Jigsaw.FourPieces.SunnyDayPuzzle.State0010

-- Where each piece is right now.
def sunPiece   : Piece := outOfThePuzzle position1
def housePiece : Piece := outOfThePuzzle position2
def dogPiece   : Piece := inItsPlace position3
def treePiece  : Piece := outOfThePuzzle position4

-- Sunny Day Puzzle is complete means:
--   The sun piece is in the correct position and
--   The house piece is in the correct position and
--   The dog piece is in the correct position and
--   The tree piece is in the correct position.
-- ∧ is how Lean writes "and".
def SunnyDayPuzzleIsComplete : Prop :=
  IsInTheCorrectPosition sunPiece ∧
  IsInTheCorrectPosition housePiece ∧
  IsInTheCorrectPosition dogPiece ∧
  IsInTheCorrectPosition treePiece

-- Lets Lean work out True or False for this definition.
instance : Decidable SunnyDayPuzzleIsComplete := by
  unfold SunnyDayPuzzleIsComplete
  exact inferInstance

-- explore:begin forall
-- The puzzle and its four pieces.
def sunnyDayPuzzle : Puzzle := { pieces := [sunPiece, housePiece, dogPiece, treePiece] }

-- The same idea, said once for any puzzle:
-- For all pieces in the puzzle's pieces, the piece is in the correct position.
-- ∀ is an upside-down A, for All. Read it as "for all".
--   def IsComplete (puzzle : Puzzle) : Prop :=
--     ∀ piece ∈ puzzle.pieces,
--       IsInTheCorrectPosition piece

-- Lean checks that both definitions give the same answer.
-- ↔ is how Lean writes "if and only if".
example : SunnyDayPuzzleIsComplete ↔ IsComplete sunnyDayPuzzle := by decide
-- explore:end forall

-- explore:begin exists
-- At least one piece is out means:
-- there exists at least one piece in the puzzle's pieces that is not in the correct position.
-- ∃ is a backwards E, for Exists. Read it as "there exists at least one ... that".
--   def AtLeastOnePieceIsOut (puzzle : Puzzle) : Prop :=
--     ∃ piece ∈ puzzle.pieces,
--       ¬ IsInTheCorrectPosition piece

-- Two ways to reason, one answer:
-- the puzzle is complete if and only if it is not the case that at least one piece is out.
example : IsComplete sunnyDayPuzzle ↔ ¬ AtLeastOnePieceIsOut sunnyDayPuzzle := by decide

-- Lean checks the answer for the puzzle as it is now.
example : AtLeastOnePieceIsOut sunnyDayPuzzle := by decide
-- explore:end exists

-- Lean checks the answers for the puzzle as it is now.
-- ¬ is how Lean writes "it is not the case that".
example : ¬ IsInTheCorrectPosition sunPiece := by decide
example : ¬ IsInTheCorrectPosition housePiece := by decide
example : IsInTheCorrectPosition dogPiece := by decide
example : ¬ IsInTheCorrectPosition treePiece := by decide
example : ¬ SunnyDayPuzzleIsComplete := by decide

end SE.Explore.Jigsaw.FourPieces.SunnyDayPuzzle.State0010

-- Written by `uv run se-explore-jigsaw generate` from
-- templates/FourPiecesState.lean.template. Do not edit.
