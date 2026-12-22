# t016 changes: Pit bull body model overhaul

What changed (all in `src/dog/`; face, glasses, room untouched):

- New module `src/dog/body.js` holds the rebuilt body meshes and the coat
  painting pass; `model.js` assembles them with the face, rig, behaviours.
- Torso rebuilt as one merged mesh (ribcage + shoulder-blade and pectoral
  muscle masses): deeper chest (under-line y 0.215 vs 0.24, chest depth
  ~0.47), broader chest over a hard-tucked waist, level topline with a
  withers bump, rounded rump.
- Neck thickened (muscular), legs given thicker shoulder/thigh masses,
  shanks and paws; jowl masses added under the head node for the broad,
  full-cheeked pit bull head; tail stays three thin segments tapering to a
  point (slightly thicker at the base).
- Coat repainted per the design: warm fawn/red-tan base, deepest orange-tan
  on back and sides, head slightly lighter and greyer (subtle tint so the
  face close-up keeps its warmth); white blaze down the chest widening into
  a bib; mostly white paws with one brown toe on two of them (FL, HR); the
  faint pale stripe between the eyes and the grey-brown muzzle kept.
- New hooks: `poe.build()` gains `muscular`, `deepChest`, `broadHead`
  (measured from the built geometry: chest depth at the ribs, girth of the
  shoulder/thigh masses and neck base, width across the head);
  `poe.markings()` gains `brownToes`; new `poe.coat()` returns the painted
  albedo of back, side and head as 0-255 sRGB.

What the screenshots should show:

- `body-front` / `body-side`: a standing stocky young pit bull — deep chest,
  tucked waist, level back, thin tapered tail — warm tan back and sides,
  lighter greyer head, white blaze/bib on the chest front, white paws with a
  brown toe on the near front paw.
- `body-pose`: the lie pose coherent on the new body, white blaze bright
  against the rug.
- `run-body`: the trot around the ottoman on the new body, chest blaze
  bright against the rug.
- Regression views unchanged in spirit: face close-up still framed with the
  jowls reading as cheeks; sit/lie/run poses joined, no gaps.