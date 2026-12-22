# t009 attempt log (attempt 1)

- Read AGENTS.md, approach.md, LESSONS.md, machine profile, plan.md,
  checks.json, and the existing src (model.js, rig.js, poses.js,
  behaviours.js, furniture.js, body.js, main.js).
- Design: new `src/dog/nap.js` state machine (off -> climb -> nap -> wake);
  a compositor in behaviours.js routes setBehavior between run and nap so
  t008's run flows are untouched. Rig gets a slow deep nap breathing layer
  (period ~5.8 s, deeper torso scale) while the pose is curl/sprawl; the
  t007 twitch layer already covers paw/ear twitches.
- Climb: turn to face the couch, walk to a front point, hop onto the seat
  (arc over the cushion) while the rig blends into curl/sprawl, then turn
  to face the room and sink. Wake: stand up (rig's shake-off plays), hop
  down to the floor in front of the couch.
- Seat target: couch at (0.4, -2.9), cushion top y ~0.54; dog group at
  (0.4, 0.525, -2.72), facing +z. Checks want y > 0.3, z -3.5..-2.1,
  x -1.0..1.8.

## Findings

(append as I learn things)
## What happened (attempt 1)

- First build passed every locked measure immediately (both views, big
  margins: differsFrom 42 vs 12+). The work was all in the screenshots.
- Seeded pose pick chose `sprawl`: on the 0.66 m-deep seat the outstretched
  legs overhang and the dog read as fallen, not sleeping -> nap pose is now
  always `curl` (the design allows curled or sprawled).
- Curl facing the camera (yaw ~0) read as a sitting loaf with paws over the
  seat front edge. Yaw experiments: 0.9 rad (leg still over the edge),
  pi/2 along the couch (nose visually into the red pillow, hind paw through
  the cushion seam), pi/2-0.35 (front paw over the front edge again).
- Fixed the pose, not just the placement: a "tuck" layer in nap.js composed
  on top of the rig's curl (head joint folds down; hind hips roll inward to
  cancel the pose's outward roll; front legs fold under the chest). Lessons
  learned the hard way: pitching the *neck* joint further exposes the neck
  mesh's buried base cap above the back line (tuck the head joint only);
  the hind-leg tuck must oppose each hip's own roll sign; a front-leg shank
  left hanging shows through the V-groove between the seat cushions.
- Final placement: seat (0.22, 0.55, -2.75) world, yaw pi/2 + seeded
  jitter; dog lies along the couch, head tucked down, all paws on the
  cushions. One faint tan sliver remains visible through the cushion seam
  groove (a folded leg behind it); subtle at full size, accepted.
- `harness check` PASS (banked f64253cb98), `harness check --all` PASS
  (banked 1bf603852c). No regression view broke: the run flows, poses and
  life layers are untouched; the machine routes non-nap behaviour straight
  to the t008 run module as before.
