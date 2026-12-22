# t004 attempt log (attempt 1)

- Started: read prompt, plan, checks, approach.md, DESIGN.md, machine
  profile, existing src (room/lighting/furniture/main/sim).
- Built src/dog/model.js: deformed-sphere torso (gaussian waist tuck,
  deep chest), cylinder neck, skull+muzzle+nose+eyes head volume, bent
  tapered cylinder tail, 12 leg meshes (shoulder/thigh, lower leg, paw),
  one vertexColors MeshStandardMaterial. Markings painted per-vertex in
  group space: depth from topness+sideness (back/sides deepest), white
  blaze->bib on torso front only (neck stays fawn), paw white below y 0.15.
  markings() booleans come from counted painted vertices (honest).
- main.js: removed t001's bobbing sphere; poe.position()/build()/
  castsShadow()/markings() on __demo.poe; subject() returns poe.position();
  presets merged furniture+dog so cam=body works.
- Poe stands at (-0.72, 0, 0.25) on the rug left of the ottoman: from the
  default camera the ottoman (top y 0.51, between camera and rug centre)
  hides the legs of anything at the rug centre; left of it the whole dog
  is visible (verified in screenshot).
- cam=body framing took three tries:
  1. front-right low (1.02,0.98,1.62)+... : torso box diluted by head and
     wall; differsFrom failed by 1 (19 vs 20).
  2. mirrored front-left: passes (33) but the open side of the room shell
     shows as a dark void behind the dog - ugly for the reviewer.
  3. front-left more frontal: fails (13): shadow-side flank vs lit rug are
     both mid warm tones.
  Chosen: front-right raised (1.42,1.25,0.92) target y 0.30: wall-corner
  background, tail and shadow visible, comparison area lands on the rug
  with the dog's shadow band, passes with 30.
- Tail first version (r 0.032->0.006, len 0.46, rot -2.0) was hidden
  behind the rump from every view; longer (0.5), len 0.5 curve 0.14,
  rot -2.05 so it hangs down-back and reads from the side.
- Both t004 views pass all probes/regions; screenshots checked by eye.
- `harness check --all`: RESULT PASS (16 s). Regressions t001-contract,
  t001-determinism, t002-room, t002-tvglow, t003-furniture-wide,
  t003-sofa-close all green with the dog in frame; the retired t001
  "scene advanced" probe fails as expected (not counted). Frame time
  2 ms. Default view and t002-room screenshots checked by eye: dog whole,
  lit, shadowed; bands still drawn/textured.
- Wrote changes.md; no LESSONS.md entries (nothing new about the
  platform; the framing iterations were project-specific, logged above).