# Four-Piece Board Puzzle

Investigation specification for the first SE Explore: Puzzles investigation.

This file explains the investigation. It does not define anything formally:
the Lean source is authoritative, and its parallel English lives in `reference/`.

## Question

> Is the puzzle complete?

The page says, in words, which definition of complete it uses:

> Here, the Sunny Day Puzzle is complete when every piece is in the correct position.
> That is the definition we are using.

The definition is not an authority on what complete should mean.
It is the definition being used.

## Two wooden puzzles

| Puzzle | Pieces |
| --- | --- |
| Sunny Day Puzzle | Sun piece, House piece, Dog piece, Tree piece |
| Zoo Time Puzzle | Elephant piece, Tiger piece, Monkey piece, Giraffe piece |

Each piece has its own shape and fits only its own cut-out in the board.
Puzzle and Piece are both nouns from the start; choosing a puzzle makes
the difference between them tangible.

## Four propositions per puzzle

| English | Lean |
| --- | --- |
| “The sun piece is in the correct position”. | `IsInTheCorrectPosition sunPiece` |
| “The house piece is in the correct position”. | `IsInTheCorrectPosition housePiece` |
| “The dog piece is in the correct position”. | `IsInTheCorrectPosition dogPiece` |
| “The tree piece is in the correct position”. | `IsInTheCorrectPosition treePiece` |

The propositions are already there. Participants do not construct them.

## Definition

“The Sunny Day Puzzle is complete” means:

- “The sun piece is in the correct position” **and**
- “The house piece is in the correct position” **and**
- “The dog piece is in the correct position” **and**
- “The tree piece is in the correct position”.

```lean
def SunnyDayPuzzleIsComplete : Prop :=
  IsInTheCorrectPosition sunPiece ∧
  IsInTheCorrectPosition housePiece ∧
  IsInTheCorrectPosition dogPiece ∧
  IsInTheCorrectPosition treePiece
```

Zoo Time Puzzle has the same pattern with its own pieces.
Four individual
propositions define another proposition, and the English and the Lean
correspond line for line.

## What the participant does

1. Chooses a puzzle: Sunny Day Puzzle or Zoo Time Puzzle.
2. Clicks a piece to take it out of the puzzle, or to put it back.
3. Reads each line of the definition, with its True or False.
4. Answers the question: True or False.
5. Sees the definition's answer beside theirs, and why:
   "You answered True. The definition answers False, because
   “The dog piece is in the correct position” is False."

Answers agree or differ. Neither is called right or wrong.

Every page of the series starts with this same activity: the same board,
the same definition and the same answer. FP7 asks a different question of
the same board.

## The seven pages

| Page | File | Question | Adds |
| --- | --- | --- | --- |
| FP1 | `four-pieces.html` | Is the puzzle complete? | The activity alone, in English. No Lean. |
| FP2 | `four-pieces-2.html` | How do we name things? | `def`, a custom name and its type |
| FP3 | `four-pieces-3.html` | How does a computer check it? | Propositions |
| FP4 | `four-pieces-4.html` | Can we join them with “and”? | ∧, the definition in Lean, the truth table |
| FP5 | `four-pieces-5.html` | What goes in the blank? | Predicate |
| FP6 | `four-pieces-6.html` | One definition for all puzzles? | For all, `IsComplete` |
| FP7 | `four-pieces-7.html` | Is at least one piece out? | There exists at least one, two ways to reason |

Each page embeds only what it teaches: its own text, its own Lean, and the
decisions it shows. The puzzle and its state carry from page to page in the
link (`#p=SunnyDayPuzzle&s=1101`).

### FP1: Is the puzzle complete?

The definition shows English with True and False only. Below the activity,
a folded section titled "Can a Computer Check Our Thinking?" says what Lean
is and why it is in the news: the proof of the Riemann hypothesis, Science's
2026 Breakthrough of the Year, and two teams extending a new result within a
day. "Proof" is allowed for that story. It ends with a question:

> Would you like to learn more about how our exploration translates into
> the Lean language?

A green Yes is the encouraged choice and opens FP2 with the same puzzle and
pieces. No is quieter, gets a friendly note, and stays.

### FP2: How do we name things?

The four pieces, each with its name and its type, such as `def sunPiece : Piece`,
read "Define the custom name sunPiece of the type Piece". The letters after
`def` are chosen by the author; Lean would accept Banana.

### FP3: How does a computer check it?

Four propositions: each sentence is True or False, and a sentence that is
True or False is called a proposition. English, Lean and Lean's value,
row by row. Each proposition stands by itself, without symbols.

### FP4: Can we join them with “and”?

A green "Join them with and" button reveals the definition in Lean, and the
Lean column appears beside the English above. ∧ is how Lean writes and.
`def` now gives a custom name to a proposition, read "Define the custom name … of
the type … as …". A folded guide reads the definition one part at a time.

Then the truth table of the puzzle's 16 states (folded), and an ⓘ that
opens the Lean file for the puzzle as it is now, without the parts that
belong to FP6 and FP7.

### FP5: What goes in the blank?

The repeated part: both puzzles' definitions side by side, the repeated
`IsInTheCorrectPosition` highlighted and the piece in its blank
underlined. A sentence with a blank is called a predicate.

### FP6: One definition for all puzzles?

For all pieces in the puzzle. ∀ is an upside-down A, for All, read
"for all":

```lean
def IsComplete (puzzle : Puzzle) : Prop :=
  ∀ piece ∈ puzzle.pieces,
    IsInTheCorrectPosition piece
```

Both definitions' answers for the puzzle as it is now, and Lean's check that
they agree in every state (DECISIONS EXJ-D-0008). The truth table has both
columns.

### FP7: Is at least one piece out?

The question changes; the board does not. ∃ is a backwards E, for Exists,
read "there exists at least one … that". The answer is compared with
Lean's decision of:

```lean
def AtLeastOnePieceIsOut (puzzle : Puzzle) : Prop :=
  ∃ piece ∈ puzzle.pieces,
    ¬ IsInTheCorrectPosition piece
```

Two ways to reason, with no named characters, each written so it applies
whether or not the puzzle is complete: "One way: ask whether every piece is
in the correct position…" and "Another way: ask whether at least one piece
is out…". Beside them, both sides of the equivalence with Lean's values:
"Every piece is in the correct position." (`IsComplete puzzle`) and "It is
not the case that at least one piece is out." (`¬ AtLeastOnePieceIsOut
puzzle`), which agree in every state. Lean checks
`IsComplete puzzle ↔ ¬ AtLeastOnePieceIsOut puzzle` in every state, and the
export carries `¬ AtLeastOnePieceIsOut` as its own decision. The truth table
shows complete, at least one piece out, and not at least one piece out.
FP7 leads on to Hundred Pieces (`investigations/02-hundred-pieces/HundredPieces.md`).

## Scope

Four-Piece Board Puzzle is a series of seven pages (see `investigations/README.md`).
Each page may use the words of its own page and earlier pages, and none of
the words a later page introduces. Checked by `tests/test_curriculum.py`
against everything each page embeds and shows.

Reserved for later investigations; no Four-Piece Board Puzzle page uses these:

<!-- reserved:begin -->
- forall
- missing
- available
- original
- evidence
- mask
- hidden
- theorem
- lemma
- prove
- Alloy
- Z3
- Refinery
<!-- reserved:end -->

Introduced by a page, so reserved on every earlier page:

<!-- introduced:begin -->
- fp3: proposition, propositions
- fp4: ∧, ¬
- fp5: predicate, predicates
- fp6: for all, ∀, ↔
- fp7: there exists, exists, ∃
<!-- introduced:end -->

FP4's Lean file explains ¬ in a comment, because its checks of the puzzle
as it is now say which propositions are not True. FP7 then uses ¬ on the
page itself.

## Formal status of what the page shows

| Shown | Status |
| --- | --- |
| Lean declarations and the definition | The Lean source itself, built by `lake build`. |
| The 32 puzzle states | Generated from one template; each puzzle's definition text is identical in all its states. |
| Every True and False | Lean's Decidable instances, evaluated by the compiled export and looked up by puzzle state. The page decides nothing. |
| Lean checks | Each state file checks its own 5 answers, that both definitions agree, that complete is exactly not at least one piece out, and the at-least-one answer: 256 checks with `decide`. |
| Correspondence | Tests run the page's own inlined JavaScript in Node against every Lean decision. |
