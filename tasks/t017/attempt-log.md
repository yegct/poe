# t017 attempt log

- Session start. Read AGENTS.md, approach.md, LESSONS.md, machine profile,
  plan, checks, DESIGN.md face section, current face.js/faceparts.js/
  model.js/body.js/rig.js/glasses.js/main.js, t005+t006 locked checks
  (regressions), t016 notes.
- State: face from t005 already has muzzle/nose/lowerLip/eyes/rims/
  highlights/wrinkles/ears/whiskers/teeth/jaw. Missing for t017:
  `face().speechShapes` hook + real speech-like mouth shapes (jaw + lip
  shaping targets), `glassesInfo().seated` hook + re-anchored glasses fit,
  visual overhaul (better-modelled muzzle/nose/eyes), and cam=face preset
  re-aimed so the locked regions land on features.
- Regression constraint: t005 face-closeup (cam=face, no ui=0) keeps
  region x0.30-0.70/y0.14-0.86 warm+textured and differsFrom the dim top-
  right corner by 20; t006 glasses-on keeps frames region x0.33-0.60/
  y0.32-0.47 darker than forehead x0.48-0.62/y0.23-0.31. Re-aiming the
  preset must keep the head inside those boxes.
- Next: baseline run of the three t017 views, look at screenshots.- Rebuild v1: surface-aware wrinkles (skullBump shared with surfaceArc),
  blocky muzzle + mouth-line groove (muzzleBump/muzzlePoint/muzzleArc),
  bigger slate nose, eyes with lid+limbus+rim, reoriented flop ear, speech
  shapes (rest/open/wide/round/press -> jaw + lip scale), glasses seated()
  raycast on 3 contacts. All 3 t017 views passed probes+regions on v1.
- v1 look: eyes good; mouth wrong: mouth-interior sphere poked through the
  muzzle front (dark band), seam floated, teeth buried, wrinkle tubes read
  as wires. Lesson: hand-placed mouth points off the surface look wrong;
  build seam from muzzlePoint on the deformed surface instead.
- v2: mouth floor (dark shell on jawPivot) instead of head-fixed interior:
  open jaw shows dark opening with teeth against it (mouth-speech region
  passes, 30 below); closed shows tooth tips at the lip line. Pulled jaw
  back so the muzzle overhangs. Grey lip band narrowed + darkened.
- v3: wrinkles as deformation creases (frown/forehead grooves in skullBump),
  only brow arcs as half-sunk tubes; deepened mouth groove 0.075.
- Next: full harness check for regressions (t005 face-closeup, t006
  glasses, t016 body views), then look at all shots.
- v4: lip as a thin grey rim tube on the jaw's top front edge (the lower lip
  line) instead of a protruding sphere (which read as a plate/scar); teeth
  pushed into the dark lip line so tips show when relaxed; LIP_GREY darker.
- Draft check (scratch/draft-shapes.json, not locked) confirmed setMouthShape
  holds and wide/round/open look distinct: wide = thin dark slit + teeth,
  round = pursed jaw forward, open = dark opening.
- Final: harness check --all PASS (19 views). Looked at: face-showpiece
  (muzzle/nose/eyes/ears/whiskers/lip line/teeth), mouth-speech (dark
  opening + teeth), face-glasses + t006-glasses-on (frames seated),
  t005-face-closeup (warmth/texture regressions hold).
- Useful scratch crops: scratch/shape-*-mouth.png, scratch/closed-mouth.png
  (mouth zooms used to judge the lip/teeth).
