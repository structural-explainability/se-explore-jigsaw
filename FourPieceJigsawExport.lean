/-
FourPieceJigsawExport

Writes, as JSON on standard output, Lean's decision of every judgment and
both definitions of complete for every assembly of the Four-Piece Jigsaw
Puzzle, and the edges each piece is drawn from. Run with:

  lake exe four-piece-jigsaw-export

A key lists places A1, A2, B1 and B2, two characters each: "--" for an empty
place, or a piece (s, h, d, t) and its quarter turns clockwise (0 to 3).
A value lists the decisions in the order of `fields`, 1 for True, 0 for False.

The page shows these decisions; it never decides a proposition itself.
-/

import SE.Explore.Jigsaw

open SE.Explore.Jigsaw.FourPieceJigsaw

def bit (value : Bool) : String :=
  if value then "1" else "0"

def pieceName : Piece → String
  | sunPiece => "sunPiece"
  | housePiece => "housePiece"
  | dogPiece => "dogPiece"
  | treePiece => "treePiece"

def placeKey : Option PlacedPiece → String
  | none => "--"
  | some placed => ((pieceName placed.piece).take 1).toString ++ toString (Turn.all.idxOf placed.turn)

def key (a : Assembly) : String :=
  String.join (Place.all.map fun place => placeKey (a.atPlace place))

def decisions (a : Assembly) : String :=
  String.join (List.map bit
    [decide (AllPiecesPresent a), decide (TouchingSidesFit a), decide (OneJoinedGroup a),
     decide (PictureMakesSense a), decide (PictureIsUpright a),
     decide (IsCompleteAnyWayUp a), decide (IsCompleteAndUpright a)])

def shapeName : SeamShape → String
  | .round => "round"
  | .square => "square"
  | .pointed => "pointed"
  | .double => "double"

def edgeName : Edge → String
  | .flat => "flat"
  | .tab shape => "tab " ++ shapeName shape
  | .socket shape => "socket " ++ shapeName shape

def pieceRow (piece : Piece) : String :=
  let edges := Side.all.map fun side => s!"\"{edgeName (piece.edge side)}\""
  s!"    \{\"id\": \"{pieceName piece}\", \"home\": {Place.all.idxOf piece.home}, " ++
  s!"\"edges\": [{", ".intercalate edges}]}"

def main : IO Unit := do
  IO.println "{"
  IO.println "  \"schema\": \"se-explore-jigsaw/four-piece-jigsaw-assemblies/1\","
  IO.println "  \"decided_by\": \"Lean Decidable instances, evaluated by the compiled four-piece-jigsaw-export executable\","
  IO.println "  \"fields\": [\"AllPiecesPresent\", \"TouchingSidesFit\", \"OneJoinedGroup\", \"PictureMakesSense\", \"PictureIsUpright\", \"IsCompleteAnyWayUp\", \"IsCompleteAndUpright\"],"
  IO.println "  \"pieces\": ["
  IO.println (",\n".intercalate (Piece.all.map pieceRow))
  IO.println "  ],"
  IO.println s!"  \"count\": {Assembly.all.length},"
  IO.println "  \"assemblies\": {"
  IO.println (",\n".intercalate (Assembly.all.map fun a => s!"    \"{key a}\": \"{decisions a}\""))
  IO.println "  }"
  IO.println "}"
