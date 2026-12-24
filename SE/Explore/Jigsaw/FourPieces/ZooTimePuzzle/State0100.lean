/-
Zoo Time Puzzle, with the elephant piece, the monkey piece and the giraffe piece out of the puzzle

Lean checks every line of this file.
Lines that start with -- are comments: notes for people. Lean skips them.
-/

import SE.Explore.Jigsaw.FourPieces.Propositions

namespace SE.Explore.Jigsaw.FourPieces.ZooTimePuzzle.State0100

-- Where each piece is right now.
def elephantPiece : Piece := outOfThePuzzle position1
def tigerPiece    : Piece := inItsPlace position2
def monkeyPiece   : Piece := outOfThePuzzle position3
def giraffePiece  : Piece := outOfThePuzzle position4

-- Zoo Time Puzzle is complete means:
--   The elephant piece is in the correct position and
--   The tiger piece is in the correct position and
--   The monkey piece is in the correct position and
--   The giraffe piece is in the correct position.
-- ∧ is how Lean writes "and".
def ZooTimePuzzleIsComplete : Prop :=
  IsInTheCorrectPosition elephantPiece ∧
  IsInTheCorrectPosition tigerPiece ∧
  IsInTheCorrectPosition monkeyPiece ∧
  IsInTheCorrectPosition giraffePiece

-- Lets Lean work out True or False for this definition.
instance : Decidable ZooTimePuzzleIsComplete := by
  unfold ZooTimePuzzleIsComplete
  exact inferInstance

-- explore:begin forall
-- The puzzle and its four pieces.
def zooTimePuzzle : Puzzle := { pieces := [elephantPiece, tigerPiece, monkeyPiece, giraffePiece] }

-- The same idea, said once for any puzzle:
-- For all pieces in the puzzle's pieces, the piece is in the correct position.
-- ∀ is an upside-down A, for All. Read it as "for all".
--   def IsComplete (puzzle : Puzzle) : Prop :=
--     ∀ piece ∈ puzzle.pieces,
--       IsInTheCorrectPosition piece

-- Lean checks that both definitions give the same answer.
-- ↔ is how Lean writes "if and only if".
example : ZooTimePuzzleIsComplete ↔ IsComplete zooTimePuzzle := by decide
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
example : IsComplete zooTimePuzzle ↔ ¬ AtLeastOnePieceIsOut zooTimePuzzle := by decide

-- Lean checks the answer for the puzzle as it is now.
example : AtLeastOnePieceIsOut zooTimePuzzle := by decide
-- explore:end exists

-- Lean checks the answers for the puzzle as it is now.
-- ¬ is how Lean writes "it is not the case that".
example : ¬ IsInTheCorrectPosition elephantPiece := by decide
example : IsInTheCorrectPosition tigerPiece := by decide
example : ¬ IsInTheCorrectPosition monkeyPiece := by decide
example : ¬ IsInTheCorrectPosition giraffePiece := by decide
example : ¬ ZooTimePuzzleIsComplete := by decide

end SE.Explore.Jigsaw.FourPieces.ZooTimePuzzle.State0100

-- Written by `uv run se-explore-jigsaw generate` from
-- templates/FourPiecesState.lean.template. Do not edit.
