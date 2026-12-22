# t014 attempt log

## Session 1 (implement, attempt 1)

- Read AGENTS.md, approach.md, LESSONS.md, machine profile refs, plan, locked
  checks. Run history: t001-t013 done, t016/t017 done out of order earlier;
  src/ already has the t016 body and t017 face.
- Plan of the build:
  - `src/ui.js`: `#start` overlay (id `start`, text "Tap to meet Poe"), shown
    when `start=1` or (no harness and not `ui=0`); pointerdown dismisses it and
    sets started. `ui()` -> {started, panelVisible:false, muted}.
  - `src/dog/react.js`: reaction module — woof + snort (wake) / run idle (skid)
    / scratch off (tilt) / extras off (alert), joint overlays composed after the
    behaviours, onDone -> machine picks a new activity (choices grows).
  - machine.js: wire react, `pickAfterReaction`, adopt() guard so an in-progress
    nap wake is not restarted by a pending pick.
  - model.js: `react(t)`, `reaction()`, `hitTest(camera, ndcX, ndcY)` raycasting
    all dog meshes (updateWorldMatrix(true,true) first, per LESSONS).
  - main.js: pointerdown on the canvas (not window — DOM buttons must not
    raycast through), demo.ui(), demo.poe.reaction(); getCamPos -> buildPoe.
  - audio.js: new `woof` one-shot (t013's name-filtered counts stay untouched).
- Check click positions were planned by the planner against this build; verify
  each tap view empirically (reaction probe) before assuming a miss.

## Findings

- First build passed all 7 t014 views on the first run (probes and regions).
- tap-nap screenshot at t=15 (3 s after the tap) looked odd (steep neck) —
  chased it with draft probes: the skeleton at t=15 is numerically identical
  to the accepted idle stand (head world y 0.8046 vs 0.8007 reference, root y
  0.44, neck world rx 0). It is the close side-on cam=sofa perspective, not a
  pose bug. The stretch itself reads well at t=13.1 (play-bow on the couch,
  draft shot scratch draft-mid: stretch-mid).
- skid reads as "stopped and looking at the camera" (skid-mid draft shot);
  tilt reads as a canted head while the scratch pauses (tilt-mid).
- Draft probes truncate long string values in the printed output and in
  result.json; use numeric probes (they print in full) for diagnostics.
- tap-choose screenshot shows an empty couch: the post-tap pick (run here)
  takes him out of the cam=sofa frame. Probes pass; noted for the reviewer.
- Full `harness check` PASS (17 views), then `harness check --all` PASS
  (35 views). Screenshots reviewed: start screen over the dimmed room;
  wake stretch on the couch (t=13.1 draft); skid stopped facing the camera
  (t=7.8 draft); head tilt while the scratch pauses (t=4.1 draft); phone
  taps work. tap-run's own shot at t=8.5 catches him already walking to his
  new activity (rear to camera) — the skid moment itself is 7.0-7.95.
- Done; wrote changes.md.