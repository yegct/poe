# t007: Rig and poses

## What changed

- **New `src/dog/rig.js`**: the joint hierarchy over the existing t004/t005
  meshes (root at the pelvis, spine, chest, neck, the face's head node with
  jaw and ears, four two-segment legs, a three-segment tail). Meshes are
  re-parented world-preserving at rest, so the standing look and the
  vertex-colour marking pass are untouched. Posed by per-joint angle deltas
  blended with smoothstep over per-pose durations; a shake-off shiver plays
  when rising from a nap pose. Life layers (breathing, tail sway, idle head,
  seeded ear/paw twitches) are pure functions of sim time, so a replayed
  step sequence reproduces the scene exactly.
- **New `src/dog/poses.js`**: the pose table (stand, sit, lie, curl, sprawl)
  and life-layer constants, kept apart from the rig mechanics.
- **`src/dog/model.js`**: tail rebuilt as three chained tapered segments
  under tail joints; neck lengthened into the chest so posed necks never
  open a gap at the withers; tapered thigh cylinders hip-to-knee so posed
  hind-leg folds stay joined; `update(t, dt)` drives the rig; `cam=side`
  camera preset used for pose tuning.
- **`src/dog/face.js`**: exposes the ear nodes and a jaw reset so the rig
  can own jaw and ear poses.
- **`src/main.js`**: `poe.pose()`, `poe.rig()`, `poe.life()`,
  `poe.worldOf(name)` (debug getter for joint world transforms),
  `debug.setPose(name)`, and `debug.restart()` resetting pose, life and the
  twitch schedule.

## Checks

`harness check` and `harness check --all` both PASS. The seven t007 views
cover stand/sit/lie/curl/sprawl silhouettes, eased transition timing,
restart determinism and the life layers over a long simulated run; the kept
sit and lie views are re-run by later tasks.