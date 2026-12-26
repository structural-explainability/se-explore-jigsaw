# Behind the Mask

Investigation specification for the fourth SE Explore: Puzzles investigation.

This file explains the investigation. It does not define anything formally:
the Lean source is authoritative.

## FJ2: Can we establish whether the puzzle is complete?

Page: `docs/en/behind-the-mask.html`

A mask covers part of the Four-Piece Jigsaw Puzzle.
The participant says what they can tell from the part that is visible.
Then the page shows what Z3 found.

What the participant discovers:

- Not seeing a piece is different from seeing that it is missing.
- Two puzzles can look the same and differ behind the mask.
- Sometimes the visible part is enough, and the mask can stay where it is.

## What the participant does

1. Chooses one of three puzzles.
2. Looks at the visible part, and covers or uncovers any place.
3. Chooses "It must be complete", "It cannot be complete" or "I cannot tell yet".
4. Sees Z3's answers to two questions, each with an example when there is one.
5. Uncovers a place that would settle the question.

Moving the mask clears the choice, so each view gets its own prediction.

## The puzzles

| Puzzle | Behind the starting mask | From the visible part |
| --- | --- | --- |
| 1 | The tree piece, in its place | Both are possible |
| 2 | Nothing: the tree piece is missing | Both are possible. The view is the same as in puzzle 1 |
| 3 | The tree piece, in its place | It cannot be complete. The visible house piece is turned |

The page does not name these differences. The participant finds them.

## Why Z3

Lean decided all 13,505 arrangements, so a list could answer these questions too.
The puzzle is small enough to check Z3 against that list.
Z3 becomes useful when the possibilities are too many to list.

> Python asks. Z3 reasons. Python reports.

Z3 is told how the pieces work and what is visible. It is asked two questions:

| Could it be complete? | Could it be incomplete? | Conclusion |
| --- | --- | --- |
| Yes | No | It must be complete |
| No | Yes | It cannot be complete |
| Yes | Yes | We cannot tell yet |

If both answers were No, the facts would contradict each other.
That cannot happen here, because the facts come from an actual board.

"We cannot tell yet" describes what follows from the visible part.
It is different from Z3 answering `unknown`, which means that Z3 did not decide.
The export stops if that happens.

## Relation to the SE theories

Applying this result to the puzzle is an interpretation: no theory is imported.

| Definition | Theory | What the puzzle illustrates |
| --- | --- | --- |
| `decidedTrueAt`, `decidedFalseAt`, `undeterminedAt` | Structural Assurability | The three conclusions. An arrangement is a world, the visible part is the observation, and "the puzzle is complete" is the claim |

## Formal status of what the page shows

| Shown | Status |
| --- | --- |
| The answers | Z3's, exported by `behind_the_mask.py` and looked up by view. The page decides nothing. |
| What complete means | All four pieces are in and the sides that touch fit. Lean proves that the rest of `IsCompleteAnyWayUp` follows for a full puzzle (`joined_and_sense_of_fits`). |
| The shape of each piece | Lean's edges. |
| Correspondence | Tests compare every answer and every example with Lean's decisions. |
