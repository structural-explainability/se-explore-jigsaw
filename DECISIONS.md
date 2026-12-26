# DECISIONS

<!-- markdownlint-disable MD024 -->

Architectural decisions for `se-explore-jigsaw`.

This document records current load-bearing decisions, rationale, and consequences.

---

## EXJ-D-0001: One-argument proposition about a piece

### Date recorded

2026-12-21

### Decision

Four-Piece Board Puzzle uses `IsInTheCorrectPosition sunPiece`, read as
"The sun piece is in the correct position." Each `Piece` carries its correct
position and its current position, and the proposition compares them.
No puzzle argument and no other hidden context is introduced.

### Rationale

At a table with a four-piece puzzle, "Is the sun piece in the correct position?"
needs no further information. A second argument would need explaining
before it solves any problem the participant has met.

### Consequences

- The domain model is `Position` and `Piece` in
  `SE.Explore.Jigsaw.FourPieces.Domain`.
- Additional arguments or concepts are introduced only when an
  investigation needs them and their educational consequences have been
  discussed.

---

## EXJ-D-0002: Possible future progression to two configurations

### Date recorded

2026-12-21

### Decision

Not adopted now. Recorded as a possible later progression.

When participants want to compare two configurations of the same puzzle,
they meet a new question: is Piece 1 in the correct position before the
move, and after it? At that point an additional argument has a reason:

```lean
PieceIsInTheCorrectPosition beforeMove piece1
PieceIsInTheCorrectPosition afterMove piece1
```

### Rationale

Introduce complexity when it solves a problem the participant already
understands. The more expressive model is not rejected; we have found
when and why it may be needed.

### Consequences

- The Four-Piece Board Puzzle introduction is unchanged.

---

## EXJ-D-0003: Wooden puzzles; a piece is in its place or out

### Date recorded

2026-12-21

### Decision

Four-Piece Board Puzzle uses two wooden shape puzzles, Sunny Day Puzzle (Sun piece, House piece, Dog piece, Tree piece)
and Zoo Time Puzzle (Elephant piece, Tiger piece, Monkey piece, Giraffe piece).
Each piece has its own shape
and fits only its own cut-out, so each piece is either in its correct position
or out of the puzzle. The participant clicks a piece to take it out or put it
back. Each puzzle has 16 states.

### Rationale

Each piece has an unmistakable identity and a designated position, belongs to
a particular puzzle, and moves without affecting any other piece. Correct
positioning needs no rotation, interlocking edges or picture matching.
Traditional jigsaws, and interchangeable pieces, come later, when they
motivate the next concept.

### Consequences

- `currentPosition` is `Option Position`; `none` means out of place.
- Pieces are named: "The sun piece is in the correct position." reads as
  `IsInTheCorrectPosition sunPiece`.
- Puzzle and Piece are both nouns on the page from the start; choosing between
  two puzzles makes the difference tangible. In Lean each puzzle state is
  a namespace; `Puzzle` is a structure holding its pieces (EXJ-D-0008).
- Each state file reads like the drawing: `def dogPiece : Piece :=
  outOfThePuzzle position3`. The page's ⓘ opens the file for the puzzle as
  it is now, with comments for people. Every line of it is checked by Lean.

---

## EXJ-D-0004: Lean decides every state from one definition per puzzle

### Date recorded

2026-12-21

### Decision

Each puzzle's definition is written in `templates/FourPiecesState.lean.template`
with that puzzle's piece names from `reference/four-pieces-puzzles.toml`:

```lean
def SunnyDayPuzzleIsComplete : Prop :=
  IsInTheCorrectPosition sunPiece ∧
  IsInTheCorrectPosition housePiece ∧
  IsInTheCorrectPosition dogPiece ∧
  IsInTheCorrectPosition treePiece
```

`se-explore-jigsaw generate` writes one Lean state for each of the 32 puzzle
states. A state says only where the four pieces are; the definition text is
the same in every state of a puzzle. Lean decides every proposition in every
state (`lake exe four-pieces-export`), and the page looks each value up.

### Rationale

The definition has no extra arguments. `sunPiece` names the piece as it is in one
puzzle state, so each state is its own small Lean namespace.

### Consequences

- Tests check the generated Lean is current, each definition is identical in
  every state of its puzzle, and the page's own inlined JavaScript shows every
  Lean decision.
- The page builds each English line of a definition from its Lean line.
- The truth table on the page is Lean's exported table; nothing runs Lean
  in the browser.

---

## EXJ-D-0008: One definition for every puzzle

### Date recorded

2026-12-21

### Decision

After the four concrete propositions and the "and" definition, the page
explains one definition that says the same for any puzzle:

```lean
def IsComplete (puzzle : Puzzle) : Prop :=
  ∀ piece ∈ puzzle.pieces,
    IsInTheCorrectPosition piece
```

For all pieces in the puzzle's pieces, the piece is in the correct position.
The name `IsComplete` is deliberate: we are explicitly defining what we mean
by complete, and refining or replacing that definition later is the point.

Every state file checks `SunnyDayPuzzleIsComplete ↔ IsComplete sunnyDayPuzzle` (or the
Zoo Time Puzzle equivalent) with `decide`, and the export carries both answers.
The participant's answer is compared with the puzzle's own "and" definition.

### Rationale

Two puzzles with the same four-line pattern give `∀` a reason: one definition
for every puzzle instead of one per puzzle. `∀ piece ∈ puzzle.pieces` names
the puzzle's own pieces; in this model `∀ piece : Piece` would range over
every `Piece` value, including pieces of no puzzle.

---

## EXJ-D-0009: Future progression: what "in the correct position" means

### Date recorded

2026-12-21

### Decision

Not built. Recorded for the traditional jigsaw step. Idea from Bruce Johnson,
working a jigsaw.

In a wooden shape puzzle, "the piece is in the correct position" is a single
fact. In a traditional jigsaw it can become a definition of its own:

- (a) the shape matches, and
- (b) the coloring is not inconsistent, and perhaps
- (c) it makes sense.

For example, rainbow colors may fit at every edge while orange sits next to
violet, which is not how a rainbow goes. (c) reaches beyond what the pieces
alone show, and that is the point: completeness depends on the definition
being used, and definitions can be refined.

### Rationale

This continues the progression after `IsComplete`: one proposition becomes a
definition built from smaller propositions, and different definitions can
give different answers about the same puzzle.

---

## EXJ-D-0010: One reading for each symbol

### Date recorded

2026-12-21

### Decision

Every page, Lean comment and reference reading says each symbol the same way:

| Symbol | Read as | Memory hook |
| --- | --- | --- |
| ∀ | for all | an upside-down A, for All |
| ∃ | there exists at least one … that | a backwards E, for Exists |

"For all" replaces the earlier "for every", including FP6's title,
"One definition for all puzzles?". The opening line, "complete when every
piece is in the correct position", stays: it is plain English, and FP6
shows that it says the same as "for all pieces".

### Rationale

Decided by the user. A symbol with one fixed reading, tied to its letter,
is something a newcomer can say aloud and remember.

---

## EXJ-D-0011: HP1 model: original pieces, available pieces, lost is known

### Date recorded

2026-12-21

### Decision

Hundred Pieces has one 100-piece puzzle. Each original piece is in its
correct position, on the table, or lost. The puzzle holds one list, its
original pieces; its available pieces are derived as the original pieces
that are not lost. `PieceIsInTheCorrectPosition` reads exactly as in Four
Pieces (`currentPosition` is derived from the piece's state). The two
definitions follow the FP6 pattern and differ only in the collection:

- `IsCompleteUsingOriginalPieces`: for all pieces in the original pieces.
- `IsCompleteUsingAvailablePieces`: for all pieces in the available pieces.

HP1 offers three hand-picked, Lean-decided situations (one piece lost, one
on the table, all in place), beginning with the lost piece, and no free piece
moving. The opening answer is Yes, No or It depends; all three are reasonable
starting interpretations and none is designated correct. Predictions under
each named definition are True or False.

### Rationale

Decided by the user. One list with a derived collection means the two
collections cannot disagree, and keeping the predicate, the quantifier and
the puzzle the same protects the lesson: only the collection changes. In
HP1 the piece is known to be lost; pieces whose whereabouts cannot be seen,
and what partial evidence can establish, belong to a later investigation.

---

## EXJ-D-0012: Four-Piece Board Puzzle has seven parts

### Date recorded

2026-12-23

### Decision

Four-Piece Board Puzzle is a series of seven pages, each with one new idea:
the activity in English, naming the pieces, propositions, joining with "and", the sentence with
a blank, for all, and there exists at least one.

`def` is read "Define the custom name … of the type … as …".

### Rationale

Decided by the user. `def` comes early, so a newcomer sees that every name
is chosen before any proposition uses it, and meets propositions before
any symbol. A definition says what a chosen name stands
for; it does not say that the proposition is True.

---

## EXJ-D-0013: Four-Piece Jigsaw keeps five judgments apart

### Date recorded

2026-12-26

### Decision

Four-Piece Jigsaw Puzzle shows five judgments of any arrangement: all the pieces
are present, the touching sides fit, the pieces are joined in one group, the
picture makes sense, and the picture is upright. The participant chooses
between two definitions of complete, which differ only in requiring upright.

Two sides fit when one is a tab and the other is a socket of the same shape.
Two flat sides that touch do not fit. Pieces are turned, never flipped.

### Rationale

A picture can make sense and be upside down, so sense and upright are separate.
If two flat sides counted as a fit, full arrangements that do not form a square
would fit too.

### Consequences

- Lean decides all 13,505 arrangements, and the page looks them up. The model is
  written by hand; `generate` is not involved.
- Pieces are drawn from the edges Lean gives them, so the drawing and the
  decisions cannot disagree.
- The page's own styles are in `four-piece-jigsaw.css`, which no other page embeds.

---

## EXJ-D-0014: Z3 is introduced when part of the puzzle is hidden

### Date recorded

2026-12-26

### Decision

Behind the Mask (FJ2) introduces Z3, using the Four-Piece Jigsaw Puzzle.
Z3 is not mentioned on the earlier pages.
Python asks Z3 about every view when the data is exported, and the page looks up
the answers. Building the pages does not need Z3.

### Rationale

Decided by the user: Z3 belongs where we cannot see everything.
The familiar puzzle lets the new idea be the only new thing.

### Consequences

- `z3-solver` is a development dependency.
- The tests compare Z3's answers with Lean's decisions, so the two cannot disagree.
- Alloy and Refinery are not introduced here.

---

## EXJ-D-0007: The participant answers; the definition answers; we compare

### Date recorded

2026-12-21

### Decision

The four propositions are given; participants do not construct them.
The page states which definition of complete it uses for the chosen puzzle. The participant
answers "Is the puzzle complete?" with True or False, and the page shows the
definition's answer beside theirs, with the False propositions that explain it.
Answers agree or differ; neither is called right or wrong.

### Rationale

The definition is not an authority on what complete should mean.
It is the definition being used. That is the beginning of the larger lesson.

---

## EXJ-D-0005: Standalone HTML, no frontend framework

### Date recorded

2026-12-21

### Decision

Python (standard library only) builds one standalone HTML page with
inline CSS, JavaScript and data, following the MathOps and illuminator
pattern. No framework, bundler or server. The project is not published
to PyPI (`Private :: Do Not Upload`).

### Consequences

- Shared Explore capabilities are not extracted to a kit until a second
  Explore project uses them. Candidates: theme tokens, the proposition
  card, the predict-and-record flow.

---

## EXJ-D-0006: No SE_MANIFEST.toml until Explore is a recognized class

### Date recorded

2026-12-21

### Decision

`se-manifest-schema` 0.7.0 has no class for Explore projects.
This repository has no `SE_MANIFEST.toml` until a schema change
is approved, rather than declaring an unsupported value.

<!-- markdownlint-enable MD024 -->
