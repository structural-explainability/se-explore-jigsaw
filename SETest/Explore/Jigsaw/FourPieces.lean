/-
SETest.Explore.Jigsaw.FourPieces

Checks of the proposition PieceIsInTheCorrectPosition on single pieces.
The checks of every puzzle state are in the generated state files
(SE.Explore.Jigsaw.FourPieces.<Puzzle>.<State>).
-/

import SE.Explore.Jigsaw

namespace SETest.Explore.Jigsaw.FourPieces

open SE.Explore.Jigsaw.FourPieces

namespace SunInPlace

def sun : Piece := { correctPosition := position1, currentPosition := some position1 }

/-- The statement participants read, written exactly as they read it. -/
example : PieceIsInTheCorrectPosition sun := by decide

end SunInPlace

namespace DogOutOfPlace

def dog : Piece := { correctPosition := position3, currentPosition := none }

/-- A piece taken out of the puzzle is not in the correct position. -/
example : ¬ PieceIsInTheCorrectPosition dog := by decide

end DogOutOfPlace

end SETest.Explore.Jigsaw.FourPieces
