/-
SETest.Explore.Jigsaw.FourPieces

Checks of the proposition IsInTheCorrectPosition on single pieces.
The checks of every puzzle state are in the generated state files
(SE.Explore.Jigsaw.FourPieces.<Puzzle>.<State>).
-/

import SE.Explore.Jigsaw

namespace SETest.Explore.Jigsaw.FourPieces

open SE.Explore.Jigsaw.FourPieces

namespace SunInPlace

def sunPiece : Piece := { correctPosition := position1, currentPosition := some position1 }

/-- The statement participants read, written exactly as they read it. -/
example : IsInTheCorrectPosition sunPiece := by decide

end SunInPlace

namespace DogOutOfPlace

def dogPiece : Piece := { correctPosition := position3, currentPosition := none }

/-- A piece taken out of the puzzle is not in the correct position. -/
example : ¬ IsInTheCorrectPosition dogPiece := by decide

end DogOutOfPlace

end SETest.Explore.Jigsaw.FourPieces
