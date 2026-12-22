# Plan: t006 — Glasses

## What changes

- New `src/dog/glasses.js`: thick, dark, rounded-rectangle frames (two lens
  rims, a bridge, temple arms reaching back toward the ears) with small
  silver studs at the hinges, built as one group parented under the head
  node so it sits on the muzzle bridge and in front of the eyes and follows
  the head. No lenses are required by the design; frames + studs.
- Appear/disappear animation: a short settle/wobble (spring or eased tween
  on scale/position) driven by the sim clock, so it plays under `step()`
  and is deterministic.
- `window.__demo` hooks below. Face, body, room and lighting are untouched;
  the glasses are off by default, so earlier kept views (t005's face
  close-up) keep seeing exactly what they see now.

## Risks

- The studs are tiny: their metal look needs the environment map (present,
  `environmentIntensity` 0.16); the implementer may raise the stud
  material's `envMapIntensity`. The reviewer judges "reads as metal" from
  the close-up screenshots; checks only prove the material is metallic.
- The eye-band region assumes the frames sit over the eyes, which t005's
  face layout fixes; it uses a moderate darker-than comparison, never an
  absolute colour.

## Result

`cam=face` with the glasses on shows dark rounded frames seated over the
eyes on the muzzle bridge, silver studs glinting at the hinges; toggling
them off removes them; appearing/disappearing settles with a small wobble.

## Hooks the checks use (contract for the implementer)

- `window.__demo.poe.glasses()` → boolean: true from the moment the appear
  animation starts, false from the moment the disappear starts (already
  listed in approach.md).
- `window.__demo.poe.glassesInfo()` → `{animating, parentedToHead, studs,
  studMetal}`: `animating` true while the settle/wobble animation plays;
  `parentedToHead` true when the glasses group hangs under the head node;
  `studs` = number of hinge stud meshes; `studMetal` true when the stud
  material's metalness is ≥ 0.7.
- `window.__demo.debug.setGlasses(on)` — js-action setter: starts the
  appear (`on`) or disappear (`off`) animation.