# t005 attempt log (attempt 1)

- Started: read prompt, plan, checks, approach.md, DESIGN.md, machine
  profile, LESSONS.md, existing src (model/main/lighting/room/furniture/sim).
- Plan: new src/dog/face.js builds the showpiece face under a head node
  (skull with brow/cheek deformation, muzzle, big slate nose with nostril
  dents, amber eyes with rims+catchlights, extruded-petal rose ears one
  flopped one up, whisker tubes, jaw pivot with lower lip/teeth/tongue,
  dark mouth interior). model.js keeps body + one vertex-colour pass
  (extended with muzzle/lower-lip/jaw/stripe rules, now via group-relative
  world matrices so nested meshes paint correctly). main.js adds
  poe.face()/poe.jaw()/debug.setJawOpen + dt-driven jaw blend in applySim.
- Checks to satisfy: 12 probes on face parts (eyes>=2, whiskers>=2,
  teeth>=2, ears flopped>=1 and up>=1, jaw closed <=0.25), face region
  warm+textured (minTexture 0.8, r-b>=15, mean 10..250) and stands out
  from the dim room corner by 20; jaw-open view: open>=0.5 after 1 s.
- Lighting note: key lamp and lamp2 are behind/above Poe, TV glow lights
  his +x flank; the face front is mostly fill+env. cam=face should sit on
  the +x (TV-lit) side; check brightness in screenshots and re-aim if the
  face reads too dark for the region means.- Build 1: all 12+3 probes and both regions passed first try; screenshots
  showed the real problems (that is the point of looking): wrinkle torus
  arcs floated above the skull, ears posed by guessed Eulers lay flat /
  stuck up, nostril blobs protruded, framing cropped the muzzle.
- Fixes round 1: wrinkles and brows as surface-hugging tube arcs
  (surfaceArc helper sweeps directions around a centre dir on the skull
  ellipsoid); ears oriented by basis vectors (orientEar: L = point
  direction, I = inner-face direction, orthogonalised, makeBasis);
  camera pulled back and centred.
- Round 2 fixes after looking: closed mouth had a fat dark gap with teeth
  floating (jaw/lip ellipsoids curve away from the muzzle underside at the
  front): raised jaw top plateau into the muzzle, lower lip top just under
  the muzzle underside, teeth in front of the lip with tips in the thin
  dark line. Flopped ear's fold flipped its tip up (curl rotated the tip
  towards an I pointing up): I now points forward-down-out, curl 0.8.
  Forehead wrinkles lowered from crown to brow. Nose flatter/wider, less
  shiny.
- Round 3: swapped the ears (flopped on the +x camera side so it is fully
  visible in cam=face, up on the far side silhouetted above the head);
  narrowed the petal (geo.scale 0.82 in x) and re-aimed both ears with
  orientEar basis vectors; the side profile then read as a proper rose
  ear. Flopped ear first stood off the head like a wing (attachment
  inside the skull but L angled out): moved the attachment onto the
  surface and angled L mostly down.
- Added a temporary faceside preset + scratch/dbg.json draft views to
  look at the head in profile while iterating the ears (--draft also
  runs every regression view, ~17 s). Preset removed again at the end.
- Mouth: teeth were beads on the lip; roots them in the jaw with tips in
  the dark line, seam tube thinner (0.0022) and inside the gap. Jaw
  opening widened to 0.68 rad so the gap reads in the close-up.
- Split face.js (468 lines) into face.js (build/info/jaw, 303) +
  faceparts.js (deformations, surfaceArc, orientEar, ear petal, 174).
- `harness check`: PASS; `harness check --all`: PASS. Regressions
  t001-t004 all green with the new face in frame; frame time 2.1 ms.
- Screenshots checked by eye: face close-up shows muzzle/nose/eyes/
  brows/wrinkles/stripe/ears/whiskers/teeth; jaw-open shows the gap;
  body and wide views still read as Poe.
