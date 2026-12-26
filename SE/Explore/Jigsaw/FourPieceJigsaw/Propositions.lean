/-
SE.Explore.Jigsaw.FourPieceJigsaw.Propositions

Five separate judgments about an assembly, and two definitions of complete.

The two definitions differ in one requirement: whether the picture must be
upright. `PictureMakesSense` does not mention which way up the picture is,
so a picture can make sense and not be upright.

Two flat sides that touch do not fit each other: neither has a tab.
Lean decides all of these for every assembly, and those decisions are
exported for the page.
-/

import SE.Explore.Jigsaw.FourPieceJigsaw.Domain

namespace SE.Explore.Jigsaw.FourPieceJigsaw

-- explore:begin EdgesFit
def EdgesFit : Edge → Edge → Prop
  | .tab shape, .socket shape' => shape = shape'
  | .socket shape, .tab shape' => shape = shape'
  | _, _ => False
-- explore:end EdgesFit

instance : (edge edge' : Edge) → Decidable (EdgesFit edge edge')
  | .tab shape, .socket shape' => inferInstanceAs (Decidable (shape = shape'))
  | .socket shape, .tab shape' => inferInstanceAs (Decidable (shape = shape'))
  | .flat, _ => inferInstanceAs (Decidable False)
  | .tab _, .flat => inferInstanceAs (Decidable False)
  | .tab _, .tab _ => inferInstanceAs (Decidable False)
  | .socket _, .flat => inferInstanceAs (Decidable False)
  | .socket _, .socket _ => inferInstanceAs (Decidable False)

/-- For all placed pieces at one place, the statement holds; an empty place asks nothing. -/
def ForPieceAt (assembly : Assembly) (place : Place) (statement : PlacedPiece → Prop) : Prop :=
  match assembly.atPlace place with
  | none => True
  | some placed => statement placed

instance (assembly : Assembly) (place : Place) (statement : PlacedPiece → Prop)
    [DecidablePred statement] : Decidable (ForPieceAt assembly place statement) := by
  unfold ForPieceAt
  split <;> infer_instance

/-- All four pieces are on the board. -/
def AllPiecesPresent (assembly : Assembly) : Prop :=
  ∀ piece ∈ Piece.all, ∃ place ∈ Place.all,
    (assembly.atPlace place).map PlacedPiece.piece = some piece

instance (assembly : Assembly) : Decidable (AllPiecesPresent assembly) :=
  inferInstanceAs (Decidable (∀ piece ∈ Piece.all, ∃ place ∈ Place.all,
    (assembly.atPlace place).map PlacedPiece.piece = some piece))

/-- For all touching sides, the two edges fit each other. -/
def TouchingSidesFit (assembly : Assembly) : Prop :=
  ∀ touch ∈ Touch.all,
    ForPieceAt assembly touch.first fun placed =>
      ForPieceAt assembly touch.second fun placed' =>
        EdgesFit (placed.edge touch.firstSide) (placed'.edge touch.secondSide)

instance (assembly : Assembly) : Decidable (TouchingSidesFit assembly) :=
  inferInstanceAs (Decidable (∀ touch ∈ Touch.all,
    ForPieceAt assembly touch.first fun placed =>
      ForPieceAt assembly touch.second fun placed' =>
        EdgesFit (placed.edge touch.firstSide) (placed'.edge touch.secondSide)))

/-- The two places of a touch both hold a piece, and the edges fit: the pieces are joined. -/
def Joined (assembly : Assembly) (touch : Touch) : Bool :=
  match assembly.atPlace touch.first, assembly.atPlace touch.second with
  | some placed, some placed' =>
    decide (EdgesFit (placed.edge touch.firstSide) (placed'.edge touch.secondSide))
  | _, _ => false

/-- The places that hold a piece. -/
def Assembly.filled (assembly : Assembly) : List Place :=
  Place.all.filter fun place => (assembly.atPlace place).isSome

/-- Add every place joined to a place already in the group. -/
def grow (assembly : Assembly) (group : List Place) : List Place :=
  Place.all.filter fun place => group.contains place ||
    Touch.all.any fun touch => Joined assembly touch &&
      ((touch.first == place && group.contains touch.second) ||
       (touch.second == place && group.contains touch.first))

/-- Start with one piece and follow joined sides. Three steps reach all four places. -/
def groupOfFirst (assembly : Assembly) : List Place :=
  grow assembly (grow assembly (grow assembly (assembly.filled.take 1)))

/-- The pieces on the board form one joined group. -/
def OneJoinedGroup (assembly : Assembly) : Prop :=
  assembly.filled ≠ [] ∧ groupOfFirst assembly = assembly.filled

instance (assembly : Assembly) : Decidable (OneJoinedGroup assembly) :=
  inferInstanceAs (Decidable (assembly.filled ≠ [] ∧ groupOfFirst assembly = assembly.filled))

/-- How far right and how far down a place is. -/
def Place.across : Place → Int
  | .A1 | .B1 => 0
  | .A2 | .B2 => 1

/-- How far down a place is. -/
def Place.down : Place → Int
  | .A1 | .A2 => 0
  | .B1 | .B2 => 1

/-- Turn an arrow, given as (across, down), the way a piece is turned. -/
def Turn.arrow : Turn → Int × Int → Int × Int
  | .upright, (across, down) => (across, down)
  | .facingRight, (across, down) => (-down, across)
  | .upsideDown, (across, down) => (-across, -down)
  | .facingLeft, (across, down) => (down, -across)

/-- The arrow from one place to another. -/
def arrowBetween (start finish : Place) : Int × Int :=
  (finish.across - start.across, finish.down - start.down)

/-- Two placed pieces show parts of one picture: turned the same way, and as far
apart, in the same direction, as they are in that picture. -/
def InOnePicture (place place' : Place) (placed placed' : PlacedPiece) : Prop :=
  placed.turn = placed'.turn ∧
  arrowBetween place place' =
    placed.turn.arrow (arrowBetween placed.piece.home placed'.piece.home)

instance (place place' : Place) (placed placed' : PlacedPiece) :
    Decidable (InOnePicture place place' placed placed') :=
  inferInstanceAs (Decidable (_ ∧ _))

/-- For all pairs of pieces on the board, the two show parts of one picture. -/
def PictureMakesSense (assembly : Assembly) : Prop :=
  assembly.filled ≠ [] ∧
  ∀ place ∈ Place.all, ∀ place' ∈ Place.all,
    ForPieceAt assembly place fun placed =>
      ForPieceAt assembly place' fun placed' =>
        InOnePicture place place' placed placed'

instance (assembly : Assembly) : Decidable (PictureMakesSense assembly) :=
  inferInstanceAs (Decidable (assembly.filled ≠ [] ∧
    ∀ place ∈ Place.all, ∀ place' ∈ Place.all,
      ForPieceAt assembly place fun placed =>
        ForPieceAt assembly place' fun placed' =>
          InOnePicture place place' placed placed'))

/-- The picture makes sense, and for all pieces on the board, the piece is upright. -/
def PictureIsUpright (assembly : Assembly) : Prop :=
  PictureMakesSense assembly ∧
  ∀ place ∈ Place.all, ForPieceAt assembly place fun placed => placed.turn = .upright

instance (assembly : Assembly) : Decidable (PictureIsUpright assembly) :=
  inferInstanceAs (Decidable (PictureMakesSense assembly ∧
    ∀ place ∈ Place.all, ForPieceAt assembly place fun placed => placed.turn = .upright))

-- explore:begin IsCompleteAnyWayUp
def IsCompleteAnyWayUp (assembly : Assembly) : Prop :=
  AllPiecesPresent assembly ∧
  TouchingSidesFit assembly ∧
  OneJoinedGroup assembly ∧
  PictureMakesSense assembly
-- explore:end IsCompleteAnyWayUp

instance (assembly : Assembly) : Decidable (IsCompleteAnyWayUp assembly) :=
  inferInstanceAs (Decidable (_ ∧ _ ∧ _ ∧ _))

-- explore:begin IsCompleteAndUpright
def IsCompleteAndUpright (assembly : Assembly) : Prop :=
  AllPiecesPresent assembly ∧
  TouchingSidesFit assembly ∧
  OneJoinedGroup assembly ∧
  PictureMakesSense assembly ∧
  PictureIsUpright assembly
-- explore:end IsCompleteAndUpright

instance (assembly : Assembly) : Decidable (IsCompleteAndUpright assembly) :=
  inferInstanceAs (Decidable (_ ∧ _ ∧ _ ∧ _ ∧ _))

end SE.Explore.Jigsaw.FourPieceJigsaw
