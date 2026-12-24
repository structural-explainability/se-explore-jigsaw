/-
Copyright (c) 2026 Denise M. Case. All rights reserved.
Released under Apache 2.0 license as described in the file LICENSE.
Authors: Denise M. Case
-/

import Batteries.Tactic.Lint
import SE.Explore.Jigsaw

/-!
# Structural Explainability Lint Driver

Runs the Batteries environment linters
over declarations in this module hierarchy.

CUSTOM: Plain imports. The puzzle files are ordinary Lean files without
`module`, so participants see only what the puzzle needs.

CUSTOM: No documentation linter. The puzzle files explain each definition
in plain `--` comments that participants read.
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
