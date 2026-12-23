/-
SE.Explore.Jigsaw.HundredPieces.Domain

The Hundred Pieces domain model: a traditional 100-piece jigsaw.

The board has 100 positions, 10 rows by 10 columns. The puzzle came with
100 original pieces, one for each position. Each original piece is in its
correct position, on the table, or lost. A lost piece is still one of the
original pieces; we know it is lost. The available pieces are the original
pieces that are not lost, derived from the one list, so the two
collections cannot disagree.

`currentPosition` is derived from the piece's state, so
`PieceIsInTheCorrectPosition` reads exactly as it does in Four-Piece Board Puzzle.

This module knows nothing about the interactive presentation.
Text between `-- explore:begin <name>` and `-- explore:end <name>`
is shown to participants exactly as written here.
-/

namespace SE.Explore.Jigsaw.HundredPieces

-- explore:begin Position
structure Position where
  row : Nat
  column : Nat
  deriving DecidableEq, Repr
-- explore:end Position

-- explore:begin PieceState
inductive PieceState where
  | inItsCorrectPosition
  | onTheTable
  | lost
  deriving DecidableEq, Repr
-- explore:end PieceState

export PieceState (inItsCorrectPosition onTheTable lost)

-- explore:begin Piece
structure Piece where
  correctPosition : Position
  state : PieceState
  deriving DecidableEq, Repr
-- explore:end Piece

/-- Where the piece is on the board: its correct position, or nowhere on the board. -/
def Piece.currentPosition (piece : Piece) : Option Position :=
  match piece.state with
  | inItsCorrectPosition => some piece.correctPosition
  | onTheTable => none
  | lost => none

/-- Every position, row by row: 10 rows of 10. -/
def Position.all : List Position :=
  (List.range 10).flatMap fun r =>
    (List.range 10).map fun c => { row := r + 1, column := c + 1 }

-- explore:begin Puzzle
structure Puzzle where
  originalPieces : List Piece
-- explore:end Puzzle

-- explore:begin availablePieces
def Puzzle.availablePieces (puzzle : Puzzle) : List Piece :=
  puzzle.originalPieces.filter fun piece => piece.state != lost
-- explore:end availablePieces

/-- The piece for `position`, in its correct position. -/
def pieceInItsPlace (position : Position) : Piece :=
  { correctPosition := position, state := inItsCorrectPosition }

/-- The piece for `position`, on the table. -/
def pieceOnTheTable (position : Position) : Piece :=
  { correctPosition := position, state := onTheTable }

/-- The piece for `position`, lost. -/
def pieceLost (position : Position) : Piece :=
  { correctPosition := position, state := lost }

end SE.Explore.Jigsaw.HundredPieces
