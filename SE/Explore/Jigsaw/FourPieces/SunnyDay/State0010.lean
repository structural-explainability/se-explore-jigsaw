/-
Sunny Day, with the sun, the house and the tree out of the puzzle

Lean checks every line of this file.
Lines that start with -- are comments: notes for people. Lean skips them.
-/

import SE.Explore.Jigsaw.FourPieces.Propositions

namespace SE.Explore.Jigsaw.FourPieces.SunnyDay.State0010

-- Where each piece is right now.
def sun   : Piece := outOfThePuzzle position1
def house : Piece := outOfThePuzzle position2
def dog   : Piece := inItsPlace position3
def tree  : Piece := outOfThePuzzle position4

-- Sunny Day is complete means:
--   The sun is in the correct position and
--   The house is in the correct position and
--   The dog is in the correct position and
--   The tree is in the correct position.
-- ∧ is how Lean writes "and".
def SunnyDayPuzzleIsComplete : Prop :=
  PieceIsInTheCorrectPosition sun ∧
  PieceIsInTheCorrectPosition house ∧
  PieceIsInTheCorrectPosition dog ∧
  PieceIsInTheCorrectPosition tree

-- Lets Lean work out True or False for this definition.
instance : Decidable SunnyDayPuzzleIsComplete := by
  unfold SunnyDayPuzzleIsComplete
  exact inferInstance

-- explore:begin forall
-- The puzzle and its four pieces.
def sunnyDay : Puzzle := { pieces := [sun, house, dog, tree] }

-- The same idea, said once for any puzzle:
-- For all pieces in the puzzle's pieces, the piece is in the correct position.
-- ∀ is an upside-down A, for All. Read it as "for all".
--   def IsComplete (puzzle : Puzzle) : Prop :=
--     ∀ piece ∈ puzzle.pieces,
--       PieceIsInTheCorrectPosition piece

-- Lean checks that both definitions give the same answer.
-- ↔ is how Lean writes "exactly when".
example : SunnyDayPuzzleIsComplete ↔ IsComplete sunnyDay := by decide
-- explore:end forall

-- explore:begin exists
-- At least one piece is out means:
-- there exists at least one piece in the puzzle's pieces that is not in the correct position.
-- ∃ is a backwards E, for Exists. Read it as "there exists at least one ... that".
--   def AtLeastOnePieceIsOut (puzzle : Puzzle) : Prop :=
--     ∃ piece ∈ puzzle.pieces,
--       ¬ PieceIsInTheCorrectPosition piece

-- Two ways to reason, one answer:
-- the puzzle is complete exactly when it is not the case that at least one piece is out.
example : IsComplete sunnyDay ↔ ¬ AtLeastOnePieceIsOut sunnyDay := by decide

-- Lean checks the answer for the puzzle as it is now.
example : AtLeastOnePieceIsOut sunnyDay := by decide
-- explore:end exists

-- Lean checks the answers for the puzzle as it is now.
-- ¬ is how Lean writes "it is not the case that".
example : ¬ PieceIsInTheCorrectPosition sun := by decide
example : ¬ PieceIsInTheCorrectPosition house := by decide
example : PieceIsInTheCorrectPosition dog := by decide
example : ¬ PieceIsInTheCorrectPosition tree := by decide
example : ¬ SunnyDayPuzzleIsComplete := by decide

end SE.Explore.Jigsaw.FourPieces.SunnyDay.State0010

-- Written by `uv run se-explore-jigsaw generate` from
-- templates/FourPiecesState.lean.template. Do not edit.
