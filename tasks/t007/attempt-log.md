# t007 attempt log (attempt 1)

## Setup

- Read AGENTS.md, approach.md, plan.md, checks.json, LESSONS.md, machine
  profile, src (main.js, sim.js, dog/model.js, dog/face.js, dog/faceparts.js,
  dog/glasses.js), earlier tasks' kept views (t004 poe-body-close, t005
  face-closeup, t006 glasses-on/off — all cam=body|face, all step 1 s).
- Kept views all sample at t = 1 s, so idle motion at t = 1 must stay small
  (head idle kept to ~2 deg, breathing subtle).

## Plan

- New `src/dog/rig.js`: joint hierarchy (root@pelvis → spine → chest → neck →
  headNode(from face) → jaw/ears; 4 two-segment legs hip+knee; 3-segment tail
  chain), re-parenting the t004/t005 meshes at rest so world transforms (and
  the marking pass) are untouched.
- model.js: tail rebuilt as 3 chained segment meshes; collect part refs;
  build rig after parts, before the marking pass; expose pose/rig/life/setPose/
  reset; update(t, dt).
- main.js: pass t into poe.update; add __demo.poe.pose/rig/life,
  debug.setPose; debug.restart also resets the rig and the jaw.
- Poses as joint-angle delta tables (stand/sit/lie/curl/sprawl), smoothstep
  blend over ~1.4-2 s; shake-off overlay when rising from a nap pose.
- Life layers pure functions of sim time t: breathing (chest lift + torso
  mesh scale), tail sway (sum of sines), head idle (small sines), twitches
  (seeded schedule, count of events ≤ t). Determinism: restart reseeds the
  twitch schedule; everything else derives from t.

## Log

- (start) Writing rig.js + model.js changes; first build, then measure with
  `harness check --view pose-*` and tune pose angles from the screenshots.
- First build: all t007 probes/regions passed but screenshots showed the real
  problems: sit/lie had broken hind legs (shank stubs through the floor),
  the tail was three disconnected fragments, and t005 face-closeup regressed.
- Tail fix: per-segment baked bends left gaps at the joints (each segment's
  tip was offset but the next joint sat at the unbent end). Now straight
  segments whose rest orientations chain (bends -2.05/-0.3/-0.35); the joints
  carry the same rest rotations, so the chain stays joined and bendable.
- Face regression cause: update() overwrote root.position with only the pose
  offset, dropping the root's rest z (-0.26) and sliding the whole dog 0.26
  forward; the face camera ended up almost inside the skull. Fixed by adding
  the rest position. Diagnosed with a temporary `poe.worldOf(name)` getter
  (world pos + euler + local pos per joint) - kept in the build as a small
  debug getter; it made the joint chain measurable and is useful for later
  gait work.
- Re-parenting: joints must be placed parent-relative (I first wrote
  group-space positions for hips/tail). reparent() preserves world
  transforms, so meshes keep their t004 look at rest; joint rest rotations
  are NOT cancelled by it only if the meshes are created with matching
  rest orientations (tail) - otherwise the rest bend is absorbed into the
  mesh local transform.
- Pose tuning loop: scratch/tune.json draft views at cam=side (a tuning-only
  preset I added to poe.presets) show silhouettes; iterate angles, look.
  Findings: hind shank cylinders are centred on the knee, so both rays of
  the axis show - a "tuck" needs the lower ray on the floor and the upper
  ray buried in the torso (sit: hip -0.9, knee +2.2); lie folds hind legs
  out to the sides (hip z +-1.35, knee +1.5) with fronts stretched forward
  (hip -1.45, knee +0.15); sprawl rolls the root z +1.2 with legs extended
  horizontally (fronts hip -1.35, hinds +1.35); curl tucks head (neck +0.45,
  head +0.45) and wraps the tail low (small x, strong z deltas).
- Neck gap at the withers in pitched poses: neck cylinder now 0.34 long with
  its base running into the chest, and the neck joint moved 0.03 deeper into
  the chest.
- After these: all five side-view poses read naturally; tune draft and every
  regression view pass. Next: the real t007 views from cam=body.
- First full `harness check`: PASS, but the body-camera sit showed a stub:
  the folded shank+paw floated in front of the rump with a gap. Cause: the
  hind leg had no mesh between hip joint and knee joint (at rest the shank's
  top overlapped the hip sphere, but a pitched hip separates them). Added a
  tapered thigh cylinder hip->knee under each hip joint (hidden inside the
  hip sphere and shank top at rest; t004 close-up unaffected). Sit, lie,
  curl and sprawl all read as connected folds/extensions now.
- Split the pose table + life constants into src/dog/poses.js so rig.js stays
  under 400 lines (346 now). No behaviour change.
- Final `harness check` and `harness check --all`: both PASS; default view
  and all regression screenshots reviewed and correct.