/-
SE.Explore.Jigsaw.FourPieceJigsaw.Domain

The Four-Piece Jigsaw Puzzle domain model: four interlocking pieces.

Each piece has four sides. A side is flat, or it has a tab or a socket of
one seam shape. The board has four places. An assembly says which piece, if
any, is in each place, and which way that piece is turned. Turning a piece
moves its sides around; the piece itself does not change. Pieces are never
flipped over.

This module knows nothing about the interactive presentation.
Text between `-- explore:begin <name>` and `-- explore:end <name>`
is shown to participants exactly as written here.
-/

namespace SE.Explore.Jigsaw.FourPieceJigsaw

-- explore:begin Piece
inductive Piece where
  | sunPiece
  | housePiece
  | dogPiece
  | treePiece
  deriving DecidableEq, Repr
-- explore:end Piece

export Piece (sunPiece housePiece dogPiece treePiece)

/-- Every piece of the puzzle. -/
def Piece.all : List Piece := [sunPiece, housePiece, dogPiece, treePiece]

/-- The four places: A1 and A2 above, B1 and B2 below. -/
inductive Place where
  | A1
  | A2
  | B1
  | B2
  deriving DecidableEq, Repr

/-- Every place, row by row. -/
def Place.all : List Place := [.A1, .A2, .B1, .B2]

/-- Which way something is turned, in quarter turns clockwise. -/
inductive Turn where
  | upright
  | facingRight
  | upsideDown
  | facingLeft
  deriving DecidableEq, Repr

/-- Every way to turn. -/
def Turn.all : List Turn := [.upright, .facingRight, .upsideDown, .facingLeft]

/-- One more quarter turn clockwise. -/
def Turn.next : Turn → Turn
  | .upright => .facingRight
  | .facingRight => .upsideDown
  | .upsideDown => .facingLeft
  | .facingLeft => .upright

/-- The four sides, as seen on the board. -/
inductive Side where
  | top
  | right
  | bottom
  | left
  deriving DecidableEq, Repr

/-- Every side, clockwise from the top. -/
def Side.all : List Side := [.top, .right, .bottom, .left]

/-- The side that a quarter turn clockwise brings to this side. -/
def Side.before : Side → Side
  | .top => .left
  | .right => .top
  | .bottom => .right
  | .left => .bottom

/-- The four seams inside the picture have four different shapes. -/
inductive SeamShape where
  | round
  | square
  | pointed
  | double
  deriving DecidableEq, Repr

/-- What a side of a piece looks like. -/
inductive Edge where
  | flat
  | tab (shape : SeamShape)
  | socket (shape : SeamShape)
  deriving DecidableEq, Repr

/-- The edge on each side of a piece when the piece is upright. -/
def Piece.edge : Piece → Side → Edge
  | .sunPiece, .right => .tab .round
  | .sunPiece, .bottom => .tab .pointed
  | .housePiece, .left => .socket .round
  | .housePiece, .bottom => .tab .double
  | .dogPiece, .top => .socket .pointed
  | .dogPiece, .right => .tab .square
  | .treePiece, .left => .socket .square
  | .treePiece, .top => .socket .double
  | _, _ => .flat

/-- The place of each piece in the upright picture. -/
def Piece.home : Piece → Place
  | .sunPiece => .A1
  | .housePiece => .A2
  | .dogPiece => .B1
  | .treePiece => .B2

/-- A piece on the board, with the way it is turned. -/
structure PlacedPiece where
  piece : Piece
  turn : Turn
  deriving DecidableEq, Repr

/-- The edge a placed piece shows on a side of its place. -/
def PlacedPiece.edge (placed : PlacedPiece) (side : Side) : Edge :=
  match placed.turn with
  | .upright => placed.piece.edge side
  | .facingRight => placed.piece.edge side.before
  | .upsideDown => placed.piece.edge side.before.before
  | .facingLeft => placed.piece.edge side.before.before.before

/-- What is in each place; `none` means the place is empty. -/
structure Assembly where
  inA1 : Option PlacedPiece
  inA2 : Option PlacedPiece
  inB1 : Option PlacedPiece
  inB2 : Option PlacedPiece
  deriving DecidableEq, Repr

/-- What is in one place. -/
def Assembly.atPlace (assembly : Assembly) : Place → Option PlacedPiece
  | .A1 => assembly.inA1
  | .A2 => assembly.inA2
  | .B1 => assembly.inB1
  | .B2 => assembly.inB2

/-- Two places next to each other, and the sides that touch there. -/
structure Touch where
  first : Place
  firstSide : Side
  second : Place
  secondSide : Side

/-- The four pairs of neighboring places. -/
def Touch.all : List Touch :=
  [⟨.A1, .right, .A2, .left⟩, ⟨.B1, .right, .B2, .left⟩,
   ⟨.A1, .bottom, .B1, .top⟩, ⟨.A2, .bottom, .B2, .top⟩]

/-- Turn the whole puzzle a quarter turn clockwise: every piece moves and turns. -/
def Assembly.turnWhole (assembly : Assembly) : Assembly :=
  let turned (here : Option PlacedPiece) :=
    here.map fun placed => { placed with turn := placed.turn.next }
  { inA1 := turned assembly.inB1, inA2 := turned assembly.inA1,
    inB1 := turned assembly.inB2, inB2 := turned assembly.inA2 }

/-- The upright picture put together: every piece at home. -/
def uprightPicture : Assembly :=
  { inA1 := some ⟨.sunPiece, .upright⟩, inA2 := some ⟨.housePiece, .upright⟩,
    inB1 := some ⟨.dogPiece, .upright⟩, inB2 := some ⟨.treePiece, .upright⟩ }

/-- The picture put together, turned as a whole. -/
def Assembly.picture : Turn → Assembly
  | .upright => uprightPicture
  | .facingRight => uprightPicture.turnWhole
  | .upsideDown => uprightPicture.turnWhole.turnWhole
  | .facingLeft => uprightPicture.turnWhole.turnWhole.turnWhole

/-- What one place can hold when only these pieces are left, and the pieces left after. -/
def choices (left : List Piece) : List (Option PlacedPiece × List Piece) :=
  (none, left) :: left.flatMap fun piece =>
    Turn.all.map fun turn => (some ⟨piece, turn⟩, left.filter (· ≠ piece))

/-- Every assembly: each piece is used at most once. -/
def Assembly.all : List Assembly :=
  (choices Piece.all).flatMap fun (a1, left1) =>
    (choices left1).flatMap fun (a2, left2) =>
      (choices left2).flatMap fun (b1, left3) =>
        (choices left3).map fun (b2, _) => ⟨a1, a2, b1, b2⟩

end SE.Explore.Jigsaw.FourPieceJigsaw
