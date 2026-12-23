/-
Zoo Time, with the elephant, the monkey and the giraffe out of the puzzle

Lean checks every line of this file.
Lines that start with -- are comments: notes for people. Lean skips them.
-/

import SE.Explore.Jigsaw.FourPieces.Propositions

namespace SE.Explore.Jigsaw.FourPieces.ZooTime.State0100

-- Where each piece is right now.
def elephant : Piece := outOfThePuzzle position1
def tiger    : Piece := inItsPlace position2
def monkey   : Piece := outOfThePuzzle position3
def giraffe  : Piece := outOfThePuzzle position4

-- Zoo Time is complete means:
--   The elephant is in the correct position and
--   The tiger is in the correct position and
--   The monkey is in the correct position and
--   The giraffe is in the correct position.
-- ∧ is how Lean writes "and".
def ZooTimePuzzleIsComplete : Prop :=
  PieceIsInTheCorrectPosition elephant ∧
  PieceIsInTheCorrectPosition tiger ∧
  PieceIsInTheCorrectPosition monkey ∧
  PieceIsInTheCorrectPosition giraffe

-- Lets Lean work out True or False for this definition.
instance : Decidable ZooTimePuzzleIsComplete := by
  unfold ZooTimePuzzleIsComplete
  exact inferInstance

-- explore:begin forall
-- The puzzle and its four pieces.
def zooTime : Puzzle := { pieces := [elephant, tiger, monkey, giraffe] }

-- The same idea, said once for any puzzle:
-- For all pieces in the puzzle's pieces, the piece is in the correct position.
-- ∀ is an upside-down A, for All. Read it as "for all".
--   def IsComplete (puzzle : Puzzle) : Prop :=
--     ∀ piece ∈ puzzle.pieces,
--       PieceIsInTheCorrectPosition piece

-- Lean checks that both definitions give the same answer.
-- ↔ is how Lean writes "exactly when".
example : ZooTimePuzzleIsComplete ↔ IsComplete zooTime := by decide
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
example : IsComplete zooTime ↔ ¬ AtLeastOnePieceIsOut zooTime := by decide

-- Lean checks the answer for the puzzle as it is now.
example : AtLeastOnePieceIsOut zooTime := by decide
-- explore:end exists

-- Lean checks the answers for the puzzle as it is now.
-- ¬ is how Lean writes "it is not the case that".
example : ¬ PieceIsInTheCorrectPosition elephant := by decide
example : PieceIsInTheCorrectPosition tiger := by decide
example : ¬ PieceIsInTheCorrectPosition monkey := by decide
example : ¬ PieceIsInTheCorrectPosition giraffe := by decide
example : ¬ ZooTimePuzzleIsComplete := by decide

end SE.Explore.Jigsaw.FourPieces.ZooTime.State0100

-- Written by `uv run se-explore-jigsaw generate` from
-- templates/FourPiecesState.lean.template. Do not edit.
