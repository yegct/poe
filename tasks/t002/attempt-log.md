# t002 attempt log (attempt 1)

- Read prompt, AGENTS.md, approach.md, machine profile, plan.md, checks.json.
  LESSONS.md did not exist. t001 left: index.html, main.js (placeholder
  sphere + disc floor + hemi/dir lights), sim.js, quotes.txt.
- Plan for this task: new `src/room.js` (floor, 2 walls in a corner, woven
  rug, all canvas textures) and `src/lighting.js` (hemi fill, 2 warm lamp
  point lights, one shadow-casting; drifting TV glow point light off-screen;
  RoomEnvironment via PMREM at low `scene.environmentIntensity`). Keep the
  placeholder sphere and all t001 getters. Add `room()`, `lighting()`,
  `tvLight()` getters. TV drift = pure function of sim time (sums of sines,
  incommensurate frequencies) so step() reproduces it.
- Verified in the r187 reference: `RoomEnvironment` constructor takes no
  arguments; `Scene.environmentIntensity` exists; PCFShadowMap is the
  default shadow type.
- First build passed all probes and regions immediately. Screenshots showed
  the corner, rug and plank floor but: (a) no visible sphere shadow, (b)
  look too bright/flat for "evening".
- Diagnosed (a) by cropping the screenshot: the TV point light sat ~1.3 m
  from the floor area where the key light's shadow falls, so its ~14
  irradiance drowned the key's ~0.3 — the shadow existed but was washed
  out. Fix: moved the TV glow to the right side of the room at TV height
  (6.5, 1.0, 1.0) with lower intensity (base 12) so it tints the right wall
  and spills at the frame edge instead of pooling mid-room; raised the key
  lamp (24, at (-1.2, 3.0, -1.6)) so it dominates the middle of the room.
- Also for mood: hemi 0.5 -> 0.3, environmentIntensity 0.25 -> 0.16,
  lamp2 7 -> 4; floor planks: 8 rows, smaller shade variation, darker
  base; wall blotches and tooth reduced.
- Result after tuning: soft key-lamp shadow of the sphere clearly visible
  on rug/floor; warm pool on the left wall; cool/warm TV tint visible on
  the right wall and it drifts between t=1 and t=30 screenshots.
- `harness check` and `harness check --all` both PASS (t001 contract +
  determinism regressions included); frame time 1.8 ms at 1920x1200.
  Annotated regions sit on the corner, the rug/floor band and the bottom
  floor band as intended. Wrote changes.md; attempt done.