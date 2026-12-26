# Investigations

The planned series of SE Explore: Puzzles investigations.

Each page teaches one new idea and does one kind of activity.
Lean arrives a little at a time. The series is grouped by puzzle family;
within a family, "Needs" says which pages come first.
Pages are not built until their learning outcomes and a sketch are agreed.

## Four-Piece Board Puzzle

Wooden puzzles: Sunny Day Puzzle (Sun piece, House piece, Dog piece, Tree piece) and
Zoo Time Puzzle (Elephant piece, Tiger piece, Monkey piece, Giraffe piece).

| Page | Question | One new idea | Lean | Opens up | Needs |
| --- | --- | --- | --- | --- | --- |
| FP1 | Is the puzzle complete? | Four sentences, each True or False, joined with "and" | None. Ends with "Can a Computer Check Our Thinking?", which leads to FP2 | | |
| FP2 | How do we name things? | `def` gives a custom name to something | First Lean: `def sunPiece : Piece` | custom name, type | FP1 |
| FP3 | How does a computer check it? | The same puzzle in Lean, a little at a time: the four propositions | `IsInTheCorrectPosition sunPiece` | proposition | FP2 |
| FP4 | Can we join them with “and”? | Four propositions joined with "and" define another proposition with its own name | `Prop`, ∧; the truth table | ∧, ¬ (¬ in the Lean file) | FP3 |
| FP5 | What goes in the blank? | The repeated part is a predicate | `IsInTheCorrectPosition ___` | predicate | FP4 |
| FP6 | One definition for all puzzles? | `IsComplete (puzzle : Puzzle)` with for all (∀, an upside-down A, for All) | `Puzzle`, ∀ | for all, ∀, ↔ | FP5 |
| FP7 | Is at least one piece out? | There exists at least one … that (∃, a backwards E, for Exists); "not complete" exactly when "at least one piece is out": two people reasoning differently, both correctly | ∃, ¬ | there exists, ∃ | FP6 |

## Four-Piece Jigsaw Puzzle

One Sunny Day picture cut into four interlocking pieces that can be turned.
Lean decides every arrangement. Specification:
`03-four-piece-jigsaw/FourPieceJigsaw.md`.

| Page | Question | One new idea | Needs |
| --- | --- | --- | --- |
| FJ1 | How many ways does it fit together? | Fitting, making one picture, being upright and being complete are different judgments; what complete requires is a choice | FP1 |
| FJ2 | Can we establish whether the puzzle is complete? | Part of a puzzle can be enough to settle the question, and sometimes it is not; Z3 looks for possibilities. Specification: `04-behind-the-mask/BehindTheMask.md` | FJ1 |

## 100 Pieces

A traditional jigsaw: a hot-air balloon over rolling hills, 100 interlocking
pieces. Lean decides a set of hand-picked situations. Specification:
`02-hundred-pieces/HundredPieces.md`.

| Page | Question | One new idea | Needs |
| --- | --- | --- | --- |
| HP1 | Is the puzzle complete? (one piece lost, one on the table, all in place) Yes, No, or It depends | We can reason correctly and reach different conclusions: complete using all original pieces; complete using all available pieces | FP6 |
| HP2 | How complete is complete enough? | A definition with a setting (90%? 99%?) and its edge cases | HP1 |
| HP3 | What makes a piece correct? | "In the correct position" becomes its own definition: shape, color, makes sense (DECISIONS EXJ-D-0009, from Bruce Johnson) | FP1 |
| HP4 | What do you mean by complete? | Designing a definition | HP1 |
| HP5 | What can we establish? | What is true versus what can be shown when some information is unavailable | HP1 |

## Interchangeable pieces

| Page | Question | One new idea | Needs |
| --- | --- | --- | --- |
| IP1 | Is it the same piece? | Identity, equivalence, replacement (the SBOM parallel) | HP1 |

## Activities

Keep these apart; each page does one:

- Designing a definition: specifying what we mean.
- Investigating a definition: examining its logical consequences.
- Designing an experiment: a prediction and a procedure to test it.
- Conducting an experiment: running the procedure and recording results.
- Proving a theorem: establishing that a conclusion follows from premises.
