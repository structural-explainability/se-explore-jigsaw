# Investigations

The planned series of SE Explore: Jigsaw investigations.

Each page teaches one new idea and does one kind of activity.
Lean arrives a little at a time. The series is grouped by puzzle family;
within a family, "Needs" says which pages come first.
Pages are not built until their learning outcomes and a sketch are agreed.

## Four Pieces

Wooden puzzles: Sunny Day (sun, house, dog, tree) and
Zoo Time (elephant, tiger, monkey, giraffe).

| Page | Question | One new idea | Lean | Opens up | Needs |
| --- | --- | --- | --- | --- | --- |
| FP1 | Is the puzzle complete? | Four sentences, each True or False, joined with "and" | None. Ends with "Can a Computer Check Our Thinking?", which leads to FP2 | | |
| FP2 | How does a computer check it? | The same puzzle in Lean, a little at a time: the four propositions, then the definition | First Lean; the truth table | proposition, ∧, ¬ (¬ in the Lean file) | FP1 |
| FP3 | One definition for all puzzles? | The repeated part is a predicate; `IsComplete (puzzle : Puzzle)` with for all (∀, an upside-down A, for All) | `Puzzle`, ∀ | predicate, for all, ∀, ↔ | FP2 |
| FP4 | Is at least one piece out? | There exists at least one … that (∃, a backwards E, for Exists); "not complete" exactly when "at least one piece is out": two people reasoning differently, both correctly | ∃, ¬ | there exists, ∃ | FP3 |

## 100 Pieces

A traditional jigsaw. Lean decides a set of hand-picked situations,
such as one piece gone, five gone, or ten percent gone.

| Page | Question | One new idea | Needs |
| --- | --- | --- | --- |
| HP1 | One piece was lost last year. Is the puzzle complete? Yes, No, or It depends | Same puzzle, different definitions, different answers: originally complete; complete given what is available | FP3 |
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
