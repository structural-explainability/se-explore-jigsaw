# Four-Piece Jigsaw Puzzle

Investigation specification for the third SE Explore: Puzzles investigation.

This file explains the investigation. It does not define anything formally:
the Lean source is authoritative.

## FJ1: How many ways does it fit together?

Page: `docs/en/four-piece-jigsaw.html`

The Four-Piece Board Puzzle has a cut-out for each piece, so a piece is in its
place or out. Here the pieces lock to each other, and each one can be turned.
A puzzle can now be put together and still be upside down.

What the participant discovers:

- Fitting together, making one picture, being upright and being complete are
  different judgments.
- The puzzle fits together in exactly four ways, one for each way to turn it.
- Changing what "complete" requires can change the answer while every piece
  stays where it is.

## The puzzle

One Sunny Day picture, cut into the sun, house, dog and tree pieces. The four
seams inside the picture have four different shapes: round, square, pointed
and double. Pieces are never flipped over.

    A1  A2      sun   house
    B1  B2      dog   tree

These labels are internal; the page does not show them.

## What the participant does

1. Selects a piece by tapping or clicking it, or with the keyboard.
2. Turns it, a quarter turn at a time.
3. Taps an empty place to put it there, in any arrangement.
4. Moves, turns or removes pieces already in the puzzle, or turns the whole puzzle.
5. Reads the five judgments, and chooses what complete requires.

The page never turns a piece on its own. "Assemble it for me" puts the puzzle
together only when asked.

## The judgments

| On the page | Lean | True when |
| --- | --- | --- |
| All the pieces are in the puzzle | `AllPiecesPresent` | For all pieces, there exists at least one place that holds it |
| The sides that touch fit each other | `TouchingSidesFit` | For all touching sides, one is a tab and the other is a socket of the same shape |
| The pieces are joined in one group | `OneJoinedGroup` | Sides that fit link all the pieces on the board |
| The picture makes sense | `PictureMakesSense` | For all pairs of pieces, both are turned the same way and sit as they do in the picture |
| The picture is upright | `PictureIsUpright` | The picture makes sense, and for all pieces, the piece is upright |

`IsCompleteAnyWayUp` joins the first four with "and".
`IsCompleteAndUpright` adds the fifth.

"The picture makes sense" says nothing about which way up the picture is.
All four ways to fit the puzzle together make sense; one is upright.

## Results

Lean decides all five judgments and both definitions for 13,505 arrangements,
from an empty puzzle to a full one. Of the 6,144 with all four pieces:

| Requirement | Arrangements |
| --- | --- |
| The touching sides fit | 4 |
| Complete any way up | 4 |
| Complete and upright | 1 |

`SE/Explore/Jigsaw/FourPieceJigsaw/Results.lean` proves these for every
arrangement in the list:

| Theorem | Says |
| --- | --- |
| `fits_iff_picture` | All the pieces are present and the touching sides fit if and only if it is the picture, turned one of four ways |
| `joined_and_sense_of_fits` | If all the pieces are present and the touching sides fit, then the pieces are joined and the picture makes sense |
| `complete_and_upright_iff` | Complete and upright holds of exactly one arrangement |
| `upright_not_kept` | Turning the whole puzzle can change whether the picture is upright |

Observations:

- **What "fit" means decides the count.** Two flat sides can touch without a gap.
  Counting that as a fit gives 68 full arrangements, and only 4 of them make a
  square. Here two flat sides do not fit: neither has a tab.
- **On a full puzzle, two judgments follow from the others.** Different answers for
  fitting, joining and making sense appear only in unfinished puzzles, such as
  two pieces placed corner to corner.
- **Different seams keep the count at four.** If every seam had the same shape,
  4, 8 or 24 full arrangements would fit, depending on which sides have the tabs.
  Only four of them would make the picture.

The 68 and the same-seam counts come from an exploratory enumeration.
They are not in the Lean model.

## Relation to the SE theories

These results are established in the theory repositories. Applying them to this
puzzle is an interpretation: no theory is imported, and nothing here changes one.

| Established result | Theory | What the puzzle illustrates |
| --- | --- | --- |
| `Classification.invariant_iff_respects_identityRel` | Persistence | If turning the whole puzzle keeps it the same puzzle, then "upright" is not an invariant, because a turn changes it. The other four judgments are not changed by a turn |
| `Classification.NonCollapsing` | Persistence | Counting a turn as identity-preserving, or not, gives different identity relations: the four arrangements are one puzzle, or four |
| `Setting.wholeConditions_iff_isClass`, `BondGenerated` | Individuation | With sides that fit as bonds, each joined group is one whole |

Changing what "complete" requires does not, by itself, change what counts as the
same puzzle. The two questions meet when a definition of complete uses something
that a preserving change can alter.

## Relation to the SBOM explorer

| | `se-explore-sbom` | Here |
| --- | --- | --- |
| Stays the same | The SBOM documents | The pieces and where they are |
| Changes | The evidence admitted | What complete requires |
| Responds | What can be settled | Whether the puzzle is complete |

Both separate what is there from the judgment made about it. They differ in what
is varied: evidence in one, a definition in the other.

## Formal status of what the page shows

| Shown | Status |
| --- | --- |
| Every True and False | Lean's Decidable instances, evaluated by the compiled export and looked up by arrangement. The page decides nothing. |
| The shape of each piece | Drawn from the edges Lean gives it. |
| "These are the only four that fit" | Proved by `fits_iff_picture`. |
| "Not yet" on an empty puzzle | Wording of the page: there is nothing to judge. |
| Correspondence | Tests compare every decision with a separate rule written in Python, and run the page's own JavaScript on every arrangement. |
