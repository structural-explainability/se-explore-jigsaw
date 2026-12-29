/-
Copyright (c) 2026 Denise M. Case. All rights reserved.
Released under Apache 2.0 license as described in the file LICENSE.
Authors: Denise M. Case
-/

import Batteries.Linter
import SE.Explore.Jigsaw

/-!
# Structural Explainability Lint Driver

Runs the Batteries environment linters
over declarations in this module hierarchy.

CUSTOM: Plain imports. The puzzle files are ordinary Lean files without
`module`, so participants see only what the puzzle needs.

CUSTOM: No documentation linter. The puzzle files explain each definition
in plain `--` comments that participants read.

OBS: `unusedHavesSuffices` finds nothing at present. Batteries v4.37.0 has
turned its test off because of false positives. It stays in the list so that
it works again when Batteries restores it.
-/

#lint- only
  unusedArguments
  checkType
  synTaut
  unusedHavesSuffices
  impossibleInstance
  nonClassInstance
  simpNF
  simpComm
  in SE

def main : IO Unit :=
  pure ()
