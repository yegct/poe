# t011 attempt log

## Attempt 1

- Read task, plan, checks, AGENTS.md, approach.md, LESSONS.md, machine
  profile. Baseline `harness check --view wide-drift,portrait` on the old
  build: all regions already pass on the current framing (couch differs by
  67-71, ottoman by 41, rug texture ~5); only the two new probes fail
  (drift path 0, no `cameraInfo`). So the drift had to keep the base
  framing for the first seconds and stay slow.
- Built `src/camera/director.js`: wide shot = base pose (0,2,5.5)->(0,0.9,0)
  plus a (1-cos) drift per axis (zero offset *and* zero velocity at t=0, so
  the kept 1 s views barely move; periods 47/61/83 s for pos, 53/71 for
  target); eased 2.2 s glides between wide and the `cam=face` preset pose;
  damped follow shift (margin |ndc| 0.72, tau 1.4 s, capped at 1.2 m) that
  pans target + half position; portrait fov = keep-horizontal-fov capped at
  65 deg (phone portrait measures 65).
- Wired into `main.js`: `cam=` presets stay instant (director `setStatic`,
  still adapts fov); missing/unknown/`cam=wide` selects the director; added
  `cameraInfo()`, `debug.cameraShot(name)`, `director.reset()` in
  `debug.restart()`.
- First build passed all six t011 views and then `harness check --all`
  (28 views) — RESULT: PASS, 24 min in. Drift path over 10 s measured
  0.2386 (want 0.1..3); glide probes 0.53 / 4.49 / 5.08; follow-run max
  jump 0.021; portrait fov 65.
- Looked at the screenshots: wide shot shows couch/ottoman/rug (annotated
  regions sit on them), glide-face reproduces the `cam=face` framing,
  glide-back returns to the room, portrait keeps couch+rug+ottoman in
  frame, follow-run shows Poe running inside the wide shot.
- The follow shift never fires in any check (the run ring stays inside the
  frame, as the plan predicted), so I verified the mechanism with a node
  scratch test: `scratch/follow-test.mjs` with `scratch/three-resolve.mjs`
  + `scratch/register-hook.mjs` (resolve hook maps bare `three` to
  /opt/llm-harness/node_modules/three). It shows: idle following=false;
  subject at ndc.x 1.15 -> follow engages, pans the right way (ndc 0.86,
  bounded by maxShift); subject home -> following=false and camera back to
  drift-only; face glide stands the follow down; wide glide resumes it.
- No check disputes; no regressions broken; no retirements needed.