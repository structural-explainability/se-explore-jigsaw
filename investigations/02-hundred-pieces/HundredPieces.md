# Hundred Pieces

Investigation specification for the second SE Explore: Puzzles investigation.

This file explains the investigation. It does not define anything formally:
the Lean source is authoritative.

## HP1: Is the puzzle complete?

The question is exactly the one from Four-Piece Board Puzzle. Four-Piece Board Puzzle taught how to
answer it precisely; HP1 shows that the question was not yet fully specified.

| Page | What the participant discovers |
| --- | --- |
| FP1 | We can specify what we mean. |
| FP2 | We can choose a name for each thing. |
| FP3 | A computer can check our reasoning. |
| FP4 | We can join propositions to define another. |
| FP5 | We can see what repeats and what changes. |
| FP6 | We can express the same definition more generally. |
| FP7 | We can reason differently and reach the same conclusion. |
| HP1 | We can reason correctly and reach different conclusions. |

### The puzzle and its situations

One 100-piece jigsaw, 10 rows by 10 columns: a hot-air balloon over rolling
hills, drawn by the page as real interlocking pieces. Each original piece is
in its correct position, on the table, or lost.

| Situation | In place | On the table | Lost | Using original pieces | Using available pieces |
| --- | ---: | ---: | ---: | --- | --- |
| One piece lost | 99 | 0 | 1 | False | True |
| One piece on the table | 99 | 1 | 0 | False | False |
| All pieces in place | 100 | 0 | 0 | True | True |

The page begins with the lost piece. The first two situations look the same
on the board: in one we still have the piece, in the other we do not.
Situations are chosen from a list; HP1 has no free piece moving, and the
board does not change while definitions are compared.

### What the participant does

1. Reads the story: "This puzzle came with 100 pieces. We lost one piece.
   We have put all 99 pieces we still have in their correct positions."
2. Answers "Is the puzzle complete?" with Yes, No or It depends. All three
   are reasonable starting interpretations; none is designated correct.

   | Answer | What the participant may mean |
   | --- | --- |
   | Yes | Every piece we have is in its correct position. |
   | No | A complete puzzle has all of its pieces in their correct positions. |
   | It depends | We first need to agree on what complete means. |

3. Meets two named definitions, beside the board, and predicts True or False
   under each. Lean's answer follows with its reason, as agreeing or
   differing, never right or wrong.
4. Presses "Show these pieces" to see, on the same board, the collection each
   definition reasons about: 100 original pieces, or the available pieces.

### Two definitions

```lean
def IsCompleteUsingOriginalPieces (puzzle : Puzzle) : Prop :=
  ∀ piece ∈ puzzle.originalPieces,
    PieceIsInTheCorrectPosition piece

def IsCompleteUsingAvailablePieces (puzzle : Puzzle) : Prop :=
  ∀ piece ∈ puzzle.availablePieces,
    PieceIsInTheCorrectPosition piece
```

The predicate is the same as in Four-Piece Board Puzzle. For all is the same. The puzzle
is the same. Only the collection of pieces each definition reasons about
changes. The available pieces are derived from the one list of original
pieces, so the two collections cannot disagree:

```lean
def Puzzle.availablePieces (puzzle : Puzzle) : List Piece :=
  puzzle.originalPieces.filter fun piece => piece.state != lost
```

### Lost is known

In HP1 we know the piece is lost. Lost pieces are kept distinct from pieces
whose whereabouts we cannot see; what can be established from partial
evidence belongs to a later investigation.

| Investigation | What remains unsettled? |
| --- | --- |
| HP1 | What do we mean by complete? |
| Later | What can we establish from our evidence? |

## Scope

Reserved for later pages and investigations; HP1 does not use these
(checked by `tests/test_curriculum.py`):

<!-- reserved:begin -->
- forall
- missing
- evidence
- mask
- hidden
- unknown
- unobserved
- percent
- enough
- theorem
- lemma
- prove
- Alloy
- Z3
- Refinery
<!-- reserved:end -->

## Formal status of what the page shows

| Shown | Status |
| --- | --- |
| Lean declarations | The Lean source itself, built by `lake build`. |
| The three situations | Generated from one template and `reference/hundred-pieces-situations.toml`. |
| Every True and False, and where every piece is | Lean's Decidable instances, evaluated by the compiled `hundred-pieces-export` and looked up by situation. The page decides nothing. |
| Lean checks | Each situation file checks its piece counts and both answers with `decide`. |
