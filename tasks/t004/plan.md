# Plan: t004 — Poe's body

## What changes

- New `src/dog/model.js`: Poe's body from deformed primitives — deep-chested
  torso with a tucked waist, four legs, a thin tapered tail and a basic
  head/neck volume, one rough coat material with vertex colours: warm
  fawn/red-tan deepest on the back and sides, a white blaze widening into a
  chest bib, white paws. It replaces t001's placeholder sphere, which stood
  in the middle of the room; the sphere is removed.
- Poe stands still in the middle of the room (where the sphere was), placed
  so the default wide shot shows the whole dog and not just his back above
  the ottoman. No rig or behaviours yet: a static standing pose; t007/t008
  animate him later. Every dog mesh casts shadows; the floor already
  receives them.
- Keeps t001's `subject()` and `debug.restart()` working (`subject()` may
  simply return the dog's position) so the kept determinism view's
  reproduction probe keeps passing.

## Result

The default shot shows a dog-shaped quadruped standing on the rug in the
middle of the room. `cam=body` is a close, slightly raised three-quarter
view of his whole body with floor around him: deep chest, four legs,
tapered tail, head/neck volume, fawn coat with the white bib and paws, and
his shadow on the floor — all for the reviewer to judge.

## Hooks the checks use (contract for the implementer)

- URL `cam=body` — static camera preset framing Poe's whole body, centred
  with margin, slightly raised three-quarter front so chest, legs, tail and
  the floor around him (his shadow) are in frame. Like the existing
  `cam=sofa`/`cam=ottoman` presets.
- `window.__demo.poe.position()` → `{x, y, z}` world position (already in
  approach.md).
- `window.__demo.poe.build()` → `{legs, tail, head}`: number of leg meshes,
  tail mesh present, head/neck volume present.
- `window.__demo.poe.castsShadow()` → boolean, true when every dog mesh has
  `castShadow`.
- `window.__demo.poe.markings()` → `{blaze, bib, paws}` booleans: white
  blaze, chest bib and white paws painted as smooth vertex-colour regions.
- `window.__demo.subject()` and `window.__demo.debug.restart()` keep
  working (t001's kept views use them).

## Risks

- The dog's on-screen placement in `cam=body` is the implementer's aim, so
  the body regions sit around the frame centre with wide margins and the
  whole-body-centred intent keeps him there; the standing view's region is
  a wide sanity box over the middle of the room.
- In this warm-lit room colour-family checks are weak alone: the coat is
  checked as red-over-blue with a wide margin, plus a "stands out from the
  room" comparison against the floor/wall margin beside the dog, which
  later tasks keep.
- t004 removes the bobbing placeholder sphere, so t001's kept determinism
  probe "the scene advanced over 3 s of sim time" cannot pass for a
  standing dog; it is retired in `retire.json`. Everything else in that
  view still passes and is kept (plan requires `subject()` to keep
  working). The other earlier measures that overlap this task's standing
  region (t001-contract "the scene is drawn, not black", t002-room "the
  room corner is drawn and softly lit" and "the floor in front of the
  corner shows surface detail") are left in place: the dog is lit and
  stands on the textured floor, so those bands stay drawn, lit and
  textured with him in them.