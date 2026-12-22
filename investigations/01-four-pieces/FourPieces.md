# Four Pieces

Investigation specification for the first SE Explore: Jigsaw investigation.

This file explains the investigation. It does not define anything formally:
the Lean source is authoritative, and its parallel English lives in `reference/`.

## Question

> Is the puzzle complete?

The page says, in words, which definition of complete it uses:

> Here, the Sunny Day puzzle is complete when every piece is in the correct position.
> That is the definition we are using.

The definition is not an authority on what complete should mean.
It is the definition being used.

## Two wooden puzzles

| Puzzle | Pieces |
| --- | --- |
| Sunny Day | sun, house, dog, tree |
| Zoo Time | elephant, tiger, monkey, giraffe |

Each piece has its own shape and fits only its own cut-out in the board.
Puzzle and Piece are both nouns from the start; choosing a puzzle makes
the difference between them tangible.

## Four propositions per puzzle

| English | Lean |
| --- | --- |
| The sun is in the correct position. | `PieceIsInTheCorrectPosition sun` |
| The house is in the correct position. | `PieceIsInTheCorrectPosition house` |
| The dog is in the correct position. | `PieceIsInTheCorrectPosition dog` |
| The tree is in the correct position. | `PieceIsInTheCorrectPosition tree` |

The propositions are already there. Participants do not construct them.

## Definition

Sunny Day is complete means:

- The sun is in the correct position and
- The house is in the correct position and
- The dog is in the correct position and
- The tree is in the correct position.

```lean
def SunnyDayIsComplete : Prop :=
  PieceIsInTheCorrectPosition sun ∧
  PieceIsInTheCorrectPosition house ∧
  PieceIsInTheCorrectPosition dog ∧
  PieceIsInTheCorrectPosition tree
```

Zoo Time has the same pattern with its own pieces. Four individual
propositions define another proposition, and the English and the Lean
correspond line for line.

## What the participant does

1. Chooses a puzzle: Sunny Day or Zoo Time.
2. Clicks a piece to take it out of the puzzle, or to put it back.
3. Reads each line of the definition, with its True or False.
4. Answers the question: True or False.
5. Sees the definition's answer beside theirs, and why:
   "You answered True. The definition answers False, because
   “The dog is in the correct position” is False."

Answers agree or differ. Neither is called right or wrong.

The truth table of the puzzle's 16 states, with the current state
highlighted, appears after the reader says Yes to learning about Lean.

## Introducing Lean

The definition shows English with True and False only. Lean appears when
the reader asks for it.

The first folded section below the activity is titled
"Can a Computer Check Our Thinking?". It says what Lean is and why it is in
the news: the proof of the Riemann hypothesis, Science's 2026 Breakthrough
of the Year, and two teams extending a new result within a day. "Proof" is
allowed for that story. It ends with a question:

> Would you like to learn more about how our exploration translates into
> the Lean language?

A green Yes is the encouraged choice; No is quieter and gets a friendly
note. Either answer can be changed.

On Yes, the Lean column appears beside the English, with an ⓘ, and two
folded sections appear below: the truth table and the Lean steps.

## Our puzzle, written in Lean

The final folded section explains the Lean in three steps, each with Lean's
True or False for the puzzle as it is now:

1. Four propositions: one sentence, four times, with a different piece.
2. Joined with and: four propositions make one definition.
3. The same idea, said once for any puzzle:

```lean
def IsComplete (puzzle : Puzzle) : Prop :=
  ∀ piece ∈ puzzle.pieces,
    PieceIsInTheCorrectPosition piece
```

For every piece in the puzzle's pieces, the piece is in the correct position
(DECISIONS EXJ-D-0008).

An ⓘ beside the Lean opens the Lean file for the puzzle as it is now:
where each piece is (`inItsPlace` or `outOfThePuzzle`), the definitions,
and Lean's checks, with comments for people.

## Scope

Reserved for later investigations. Participant-facing text in this
investigation must not use these words (checked by `tests/test_curriculum.py`):

<!-- reserved:begin -->
- there exists
- forall
- exists
- ∃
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

## Formal status of what the page shows

| Shown | Status |
| --- | --- |
| Lean declarations and the definition | The Lean source itself, built by `lake build`. |
| The 32 puzzle states | Generated from one template; each puzzle's definition text is identical in all its states. |
| Every True and False | Lean's Decidable instances, evaluated by the compiled export and looked up by puzzle state. The page decides nothing. |
| Lean checks | Each state file checks its own 5 answers and that both definitions agree: 192 checks with `decide`. |
| Correspondence | Tests run the page's own inlined JavaScript in Node against every Lean decision. |
