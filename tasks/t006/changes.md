# t006 changes: Glasses

## What changed

- New `src/dog/glasses.js`: the philosopher glasses as one group — two thick
  dark rounded-rectangle rims (extruded rounded-rect rings with a bevel,
  toed back at the outer edges to follow the face), a bridge arc pressed onto
  the stop between the eyes, thin temple tubes sweeping from each hinge back
  along the side of the head to just in front of the ears, and one small
  silver stud (metalness 0.95, roughness 0.2, boosted env response) standing
  proud of each rim's outer face at the hinge. Off by default (`visible =
  false`), parented under the head node from `model.js` so it follows the
  head and sits on the muzzle.
- Appear/disappear animation on the sim clock: appearing is a damped spring
  (scale from 0.5 with overshoot, a small drop onto the face and a roll
  wobble, 0.9 s); disappearing shrinks with a shiver (0.55 s). Deterministic
  under `step()`.
- `src/dog/model.js`: builds the glasses, attaches them to the head node,
  updates them each frame; exposes `glasses()`, `glassesInfo()`,
  `setGlasses()`. All glasses meshes cast and receive shadows (t004's
  all-cast probe traverses the whole dog group).
- `src/main.js`: `poe.glasses()`, `poe.glassesInfo()` and
  `debug.setGlasses(on)` on the test contract.

## What the screenshots should show

- `glasses-on` (cam=face): the dark frames seated over both eyes on the
  muzzle bridge, temples running back to the ears, a silver stud glinting at
  each hinge; the eye band clearly darker than the lit forehead above it.
- `glasses-off`: the same close-up with no glasses — identical to t005's
  face close-up (they are hidden by default, so every earlier kept view is
  unchanged).
- `glasses-appear`: mid-settle, the glasses small and still wobbling just
  after the toggle.