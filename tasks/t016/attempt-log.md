# t016 attempt log

- Baseline (`harness check --view body-front,body-side,body-pose,run-body`):
  every region measure passes on the old body, so the locked regions sit on
  the old framing; the rebuild must keep the dog in roughly the same screen
  envelope. Failing: only the new hooks (muscular/deepChest/broadHead,
  brownToes, coat warmth/lightness).
- Wrote the rebuilt body into src/dog/model.js: merged torso (sphere +
  scapula + pectoral masses via mergeGeometries), deeper chest (bottom
  y 0.215 vs 0.24), tucked waist, thicker neck/legs/paws, jowl masses under
  the head node, slightly thicker tapered tail; repainted coat (HEAD_TINT
  0xbfa38b at 0.42), brown toes on FL and HR paws; build() booleans
  measured from the geometry; coat() samples the painted vertices (linear
  accumulated, reported as 0-255 sRGB).
- Next: run the four views, look at annotated shots, tune.- Mass bug: muscle masses translated in torso-local space but the torso mesh
  sits at dog y 0.47 — first attempt floated them above the head. Fixed by
  using local offsets; then sunk/widened them so they bulge the ribcage
  instead of sitting on it as balls.
- Brown-toe bug (cost some time): the two front paws shared one SphereGeometry
  and so did the two hind paws; the marking pass paints per mesh, so the
  second paw's pass erased the first's brown toe (counts still reported 2).
  Gave each paw its own geometry. Also the shank cylinder's bottom cap (y 0.07)
  hides paint on the paw top: the toe patch must sit below y 0.07, on the
  outer-front of the paw.
- Current state: all four t016 views pass probes and regions; brown toe
  visible in body-front and body-side crops.
- Shared-geometry bug found and fixed (per-paw geometry); brown toe now
  visible on FL and HR in body-front/body-side crops.
- `harness check` PASS, then `harness check --all` PASS (18 views). Looked
  at: body-front/side/pose, run-body, default, t004 body close, t005 face
  close-up (jowls read as cheeks, framing intact), t007 sit/lie, t008 run
  pose — all coherent, no gaps at joints.
- Final: body.js 354 lines, model.js 212; no debug code left in src/.
