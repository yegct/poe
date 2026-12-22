# t008 attempt log

## Setup (read phase)

- Read AGENTS.md, approach.md, LESSONS.md, machine profile, plan, checks.
- Key facts gathered:
  - Rig (t007) poses all joints from a pose table every frame in `rig.update(t)`;
    a behaviour layer must apply its offsets *after* rig.update (additive), which
    composes cleanly with the twitch layer (twitch resets ears to baseQuat).
  - `poe.position()` is the dog group's position; the group's transform is free
    for the behaviour to drive (rig only touches the `root` joint inside it).
  - Ottoman at (0.15, 1.15) r=0.5; rug spans x [-1.71, 2.01], z [-0.54, 2.24]
    (rotated -0.05); Poe's home POE_POS (-0.72, 0.25) is ~1.25 m from the
    ottoman, a natural start point on the ring.
  - Dog ball at (1.0, 1.8) sits ~1.07 m from the ottoman — right on a ~1.05 m
    ring; t003 only probes ball existence, so the ball can move a little.
  - kneeFL world y moves via hip pitch + body bob + group pitch; needs > 0.05
    swing over the trace — hip amp ~0.6 rad + bob 0.06 + pitch wobble gives ~0.1.
  - t001 "scene advanced" measure was retired in t004; default load stays idle
    so all kept views (default, cam=body, cam=sofa, cam=ottoman) are untouched.
- Design: ring centre = ottoman centre, R = 1.05 m, counter-clockwise (theta
  increasing), heading yaw = -theta, lean = positive roll about local +z (tips
  toward ring centre — verified by hand), trot gait with diagonal pairs,
  ear flap = post-multiplied quaternion on the ear nodes lagging the gait phase,
  skid pulse on front paws just after touchdown.
- Speeds: base 1.25 m/s +-22% slow wobble; ramp-in 1.05 s smoothstep. Checked
  against the locked transition probe times (t=0.05 < 0.8, t=0.9 > 0.8,
  t=4.9 > 0.5) with margin.

## Implementation

- First build passed every locked probe on the first run (run-loop 11/11,
  run-transition 5/5, run-pose region: texture 4.0, brightness 51).
- Looked at the screenshots: gait, streaming tail and stride read well; the
  "open mouth with teeth" in the run crop is the face's established closed-mouth
  look (same teeth peek in t005's accepted face close-up), not a jaw bug.
- Scratch draft checks (scratch/look.json, scratch/exit.json) sampled the ring
  at t=5..15 and exercised run->stand: the fade-out settles to a clean stand
  (speed 0, blend 0, lean 0) where he stops; no clipping of ottoman, rug edge
  or ball anywhere on the lap.
- Camera: first run preset (ox+1.9, 1.5, oz+2.05) framed the ring with the dog
  a little small; pulled in to (ox+1.7, 1.35, oz+1.9). Region measure still
  passes (texture 4.0) and the dog reads bigger at t=7.
- Ball moved (1.0, 1.8) -> (1.6, 0.125, 1.85): the 1.05 m ring around the
  ottoman passed within 2 cm of the old spot. t003 only probes ball existence.
- `harness check`: RESULT: PASS (13 views). `harness check --all`: PASS,
  all 15 views, no failures. Frame time 2.13 ms at 1920x1200.
- No LESSONS.md additions: nothing platform-level new this session (the
  behaviour-layer-after-rig-update ordering is project architecture, not a
  platform fact).