/-
SE.Explore.Jigsaw.FourPieceJigsaw.Results

What holds of every assembly of the Four-Piece Jigsaw Puzzle.

`fitting_assemblies` is the one exhaustive check: Lean's kernel goes through
`Assembly.all`, every way to put pieces on the board. The other results
follow from it, or are checks of the four assemblies it finds.
-/

import SE.Explore.Jigsaw.FourPieceJigsaw.Propositions

namespace SE.Explore.Jigsaw.FourPieceJigsaw

/-- The picture, turned each of the four ways. -/
def pictures : List Assembly := Turn.all.map Assembly.picture

/-- Of every assembly, the touching sides fit and all the pieces are present in
exactly these four, listed in the order of `Assembly.all`. -/
theorem fitting_assemblies :
    (Assembly.all.filter fun a => TouchingSidesFit a ∧ AllPiecesPresent a) =
      [.picture .upright, .picture .facingLeft, .picture .facingRight, .picture .upsideDown] := by
  decide +kernel

/-- All the pieces are present and the touching sides fit if and only if the
assembly is the picture, turned one of the four ways. -/
theorem fits_iff_picture {a : Assembly} (ha : a ∈ Assembly.all) :
    (AllPiecesPresent a ∧ TouchingSidesFit a) ↔ a ∈ pictures := by
  have h : a ∈ (Assembly.all.filter fun a => TouchingSidesFit a ∧ AllPiecesPresent a) ↔
      TouchingSidesFit a ∧ AllPiecesPresent a := by
    simp [List.mem_filter, ha]
  rw [and_comm, ← h, fitting_assemblies]
  simp only [pictures, Turn.all, List.map, List.mem_cons, List.not_mem_nil, or_false]
  constructor
  · rintro (h | h | h | h) <;> simp [h]
  · rintro (h | h | h | h) <;> simp [h]

/-- The four assemblies are four different assemblies. -/
theorem pictures_differ : pictures.Nodup := by
  decide +kernel

/-- If all the pieces are present and the touching sides fit, then the pieces
form one joined group and the picture makes sense. -/
theorem joined_and_sense_of_fits {a : Assembly} (ha : a ∈ Assembly.all)
    (hf : AllPiecesPresent a ∧ TouchingSidesFit a) :
    OneJoinedGroup a ∧ PictureMakesSense a := by
  have h : ∀ p ∈ pictures, OneJoinedGroup p ∧ PictureMakesSense p := by decide +kernel
  exact h a ((fits_iff_picture ha).1 hf)

/-- Complete any way up holds of exactly the four assemblies. -/
theorem complete_any_way_up_iff {a : Assembly} (ha : a ∈ Assembly.all) :
    IsCompleteAnyWayUp a ↔ a ∈ pictures := by
  rw [← fits_iff_picture ha]
  constructor
  · intro h
    exact ⟨h.1, h.2.1⟩
  · intro h
    exact ⟨h.1, h.2, joined_and_sense_of_fits ha h⟩

/-- Complete and upright holds of exactly one assembly. -/
theorem complete_and_upright_iff {a : Assembly} (ha : a ∈ Assembly.all) :
    IsCompleteAndUpright a ↔ a = .picture .upright := by
  have h : ∀ p ∈ pictures, PictureIsUpright p → p = .picture .upright := by decide +kernel
  constructor
  · intro hc
    exact h a ((fits_iff_picture ha).1 ⟨hc.1, hc.2.1⟩) hc.2.2.2.2
  · rintro rfl
    decide +kernel

/-- Turning the whole puzzle turns each of the four assemblies into one of the four. -/
theorem pictures_turnWhole : ∀ p ∈ pictures, p.turnWhole ∈ pictures := by
  decide +kernel

/-- Turning the whole puzzle can change whether the picture is upright. -/
theorem upright_not_kept :
    PictureIsUpright (.picture .upright) ∧
      ¬ PictureIsUpright (Assembly.picture .upright).turnWhole := by
  decide +kernel

end SE.Explore.Jigsaw.FourPieceJigsaw
