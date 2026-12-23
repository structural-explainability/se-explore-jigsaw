/-
SE.Explore.Jigsaw.FourPieces.Domain

The Four-Piece Board Puzzle domain model: the things being discussed.

A puzzle has pieces. A board has four positions. Each piece carries
its correct position and its current position. A piece that has been
taken out of the puzzle still exists; its current position is `none`.

`inItsPlace` and `outOfThePuzzle` name the two situations a piece can be in,
so each puzzle state reads like the drawing on the page.

This module knows nothing about the interactive presentation.
Text between `-- explore:begin <name>` and `-- explore:end <name>`
is shown to participants exactly as written here.
-/

namespace SE.Explore.Jigsaw.FourPieces

-- explore:begin Position
inductive Position where
  | position1
  | position2
  | position3
  | position4
  deriving DecidableEq, Repr
-- explore:end Position

export Position (position1 position2 position3 position4)

-- explore:begin Piece
structure Piece where
  correctPosition : Position
  currentPosition : Option Position
-- explore:end Piece

/-- Every position, in order. -/
def Position.all : List Position := [position1, position2, position3, position4]

-- explore:begin Puzzle
structure Puzzle where
  pieces : List Piece
-- explore:end Puzzle

/-- A piece in its own place on the board. -/
def inItsPlace (position : Position) : Piece :=
  { correctPosition := position, currentPosition := some position }

/-- A piece whose place is `position`, taken out of the puzzle. -/
def outOfThePuzzle (position : Position) : Piece :=
  { correctPosition := position, currentPosition := none }

end SE.Explore.Jigsaw.FourPieces
