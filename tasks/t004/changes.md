# Changes: t004 — Poe's body

- New `src/dog/model.js`: Poe's body from deformed primitives — a
  deep-chested torso with a gaussian waist tuck and rounded rump, a
  muscular neck, a basic head/neck volume (skull, muzzle, slate nose,
  simple eyes), a thin tapered tail that hangs down and back with a
  curve, and four legs (shoulder/thigh mass, tapered lower leg, paw).
  One rough `MeshStandardMaterial` with vertex colours.
- Coat markings painted per vertex in the dog's local space: warm
  fawn/red-tan deepest on the back and sides, lighter fawn below; a
  white blaze down the front of the chest widening into a bib; white
  paws fading in below mid-shin; the head a touch lighter and greyer.
  `poe.markings()` reports blaze/bib/paws from counted painted vertices.
- `src/main.js`: t001's bobbing placeholder sphere is removed. Poe stands
  at (-0.72, 0, 0.25) on the rug, left of the ottoman, so the default
  wide shot shows his whole body (from the rug centre the ottoman hides
  his legs). `__demo.poe` exposes `position()`, `build()`,
  `castsShadow()`, `markings()`; `subject()` returns his position and
  `debug.restart()` still works for t001's determinism view.
- New `cam=body` camera preset: static, slightly raised three-quarter
  front-right view framing the whole body with the floor and his shadow
  around him, for the reviewer.
- Every dog mesh casts shadows; the floor and rug receive them.
- Screenshots: the default view shows a recognisable quadruped standing
  on the rug with his white bib, paws and shadow on the floor;
  `cam=body` shows the deep chest, tucked waist, four legs, tapered
  tail and the fawn coat with white markings up close.
- `harness check --all`: PASS. All regression views of t001–t003 stay
  green with the dog in frame; t001-determinism's "the scene advanced"
  measure is retired by this task (the dog stands still; movement comes
  with the rig in t007).