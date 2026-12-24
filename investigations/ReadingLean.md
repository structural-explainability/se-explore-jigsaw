# Reading Lean Aloud

DRAFT for review. Nothing on the pages uses these rules yet.

Every Lean definition a page shows should come with one English sentence that
reads it aloud, built by rule from the Lean itself, so the sentence and the
Lean cannot drift apart. This file sketches the rules, which page introduces
each piece of notation, and what the rules produce for every definition the
pages show today.

## How the reading is built

Three kinds of rule, applied from the outside in:

1. Shape rules: one per Lean shape (quantifiers, connectives, definitions).
   General; the same on every page.
2. Predicate rules: one per proposition about a piece, with a positive and a
   NOT form. These extend the existing `english_pattern` in
   `reference/four-pieces-propositions.toml`.
3. Name rules: how a definition's name or a puzzle value is said, such as
   `IsComplete x` as "x is complete" and `sunnyDayPuzzle` as "Sunny Day Puzzle".

If a page shows a Lean shape no rule covers, the build stops and says so.
It never guesses.

## Shape rules

| Lean shape | Read aloud |
| --- | --- |
| `def N : Prop := B` | N means: B |
| `def N (x : T) : Prop := B` | N means: B (said of any x) |
| `∀ x ∈ C, P` | For all x that are elements of the C collection, P |
| `∃ x ∈ C, P` | There exists (at least one) x that is an element of the C collection and P |
| `P ∧ Q` | P and Q |
| `A ↔ B` | A exactly when B |
| `¬ A` (A a definition) | it is NOT the case that A |
| `C.filter fun x => P` | the elements of the C collection, keeping each x where P |
| `a != b` | a is NOT b |

The comma after ∀ or ∃ is part of the quantifier's shape: it ends "which
pieces" and begins "what we say about them". It reads as nothing on its own.
After ∃ the rule supplies "and", which is also what Lean means underneath:
`∃ x ∈ C, P` is `∃ x, x ∈ C ∧ P`. After ∀, Lean means "if … then":
`∀ x ∈ C, P` is `∀ x, x ∈ C → P`. The rule reads it as "for all x that are
elements of …", which says the same thing without introducing "if … then".

## Predicate rules

| Lean | Read aloud | NOT form |
| --- | --- | --- |
| `IsInTheCorrectPosition x` | the x is in the correct position | the x is NOT in the correct position |
| `PieceIsInTheCorrectPosition x` | the x is in the correct position | the x is NOT in the correct position |

When x is a named piece, "the x" becomes its English: "the sun piece", "the elephant piece".

## Name rules

| Lean | Read aloud |
| --- | --- |
| `SunnyDayPuzzleIsComplete` | Sunny Day Puzzle is complete |
| `IsComplete x` | x is complete |
| `AtLeastOnePieceIsOut x` | at least one piece is out of x |
| `IsCompleteUsingOriginalPieces x` | x is complete using all original pieces |
| `IsCompleteUsingAvailablePieces x` | x is complete using all available pieces |
| `sunnyDayPuzzle`, `zooTimePuzzle`, `hotAirBalloon` | Sunny Day Puzzle, Zoo Time Puzzle, the Hot-Air Balloon puzzle |
| `puzzle.pieces` | the puzzle.pieces collection |

## What the rules produce

FP4, `SunnyDayPuzzleIsComplete`:

> “The Sunny Day Puzzle is complete” means: “The sun piece is in the correct position” **and**
> “The house piece is in the correct position” **and**
> “The dog piece is in the correct position” **and**
> “The tree piece is in the correct position”.

FP6, `IsComplete`:

> A puzzle is complete means: for all pieces that are elements of the
> puzzle.pieces collection, the piece is in the correct position.

FP7, `AtLeastOnePieceIsOut`:

> At least one piece is out of a puzzle means: there exists (at least one)
> piece that is an element of the puzzle.pieces collection and the piece is
> NOT in the correct position.

FP7, the two ways:

> Sunny Day Puzzle is complete exactly when it is NOT the case that at least one
> piece is out of Sunny Day Puzzle.

HP1, the two definitions, differing in one phrase:

> A puzzle is complete using all original pieces means: for all pieces that
> are elements of the puzzle.originalPieces collection, the piece is in the
> correct position.
>
> A puzzle is complete using all available pieces means: for all pieces that
> are elements of the puzzle.availablePieces collection, the piece is in the
> correct position.

HP1, `availablePieces`:

> The puzzle.availablePieces collection means: the elements of the
> puzzle.originalPieces collection, keeping each piece where the piece's
> state is NOT lost.

## Notation, by the page that introduces it

A page may show notation introduced on that page or an earlier one. A test
would check every page's shown Lean against this list, as the reserved-word
check does for words.

| Notation | Introduced | Read as | Memory hook |
| --- | --- | --- | --- |
| `def` … `:=` | FP2 (`def`), FP4 (`:=`) | means | |
| `: Prop` | FP4 | is a proposition | |
| `∧` | FP4 | and | |
| `¬` | FP4 (in the Lean file), FP7 (on the page) | NOT | |
| `(puzzle : Puzzle)` | FP6 | said of any puzzle | |
| `puzzle.pieces` | FP6 | the puzzle.pieces collection | |
| `∀` | FP6 | for all | an upside-down A, for All |
| `∈` | FP6 | is an element of | looks like an E, for Element |
| `,` after ∀ or ∃ | FP6 | part of the quantifier | |
| `↔` | FP6 (in the Lean file), FP7 (on the page) | exactly when | |
| `∃` | FP7 | there exists (at least one) | a backwards E, for "there exists" |
| `List Piece` | HP1 | a collection of pieces, in order, possibly repeated | |
| `.filter fun x =>` | HP1 | keeping each x where | |
| `!=` | HP1 | is NOT | |

The Lean files behind each ⓘ also show `import`, `namespace`, `instance`,
`example … := by decide` and `end`. Those are for the curious: each gets a
comment in the file, and none needs a reading on the page.

## Open questions

1. `:=` is read "means", as the pages already say ("Sunny Day Puzzle is complete
   means:"). The reference files use "is defined as". One reading for both?
2. Caps: only NOT, as in the latest FP7 wording, or every symbol word (THERE
   EXISTS, ELEMENT, FOR ALL, NOT)?
3. `¬` before a definition reads "it is NOT the case that"; before a
   predicate it uses the predicate's NOT form. Keep both?
4. FP6's English changes from "For all pieces in the puzzle's pieces" to the
   "element of the puzzle.pieces collection" form. Agreed?
5. Where do the rules live: a new `reference/reading.toml` for shape and name
   rules, with the predicate NOT forms added beside the existing
   `english_pattern`?
