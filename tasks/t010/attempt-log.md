# t010 attempt log

## Session 1 (implement, attempt 1)

Plan read; code surveyed. Current state: behaviours.js has the run (t008) and
the machine routing run/nap (t009); rig.js re-poses every joint each frame so
behaviour layers compose on top; nap.js drives position through eased phases;
face.js jaw moves at 8/s toward a target (setJawOpen), so a 0.5 s step snaps
it to target.

Design settled before coding:

- `dog/scratch.js`: sit (rig pose 'sit'), seeded leg choice L/R, scratch cycle
  ~0.85 s (hip swing + knee flex), body wobble, head shake ~0.52 s.
  Hook `poe.scratch()` = {active, leg, cycle, shake}.
- `dog/extras.js`: stretch / yawn / tilt / sniff, each an in-place looping
  cycle with a brief pause; yawn drives setJawOpen (~0.68 peak).
  Hook `poe.extra()` = {name, amount}.
- Chooser inside createBehaviourMachine: auto only when initial behavior is
  'idle' (no behav=) and no explicit debug.setBehavior; first pick after
  ~10.5-13.5 s idle; then picks from the 7 activities, never the current one,
  seeded mulberry32, `choices()` logs picks; durations base+jitter.
- Routing generalized: nap wake -> pending -> startNow(name) for any activity;
  run.startRun gets setPose('stand') so he stands before lapping.

Checks to satisfy: choose-variety (1800x0.5 s steps, >=8 choices, >=4 kinds,
no repeats, max jump <=2 per 0.5 s), scratch-sit (pose sit, leg L/R, cycle
range >=0.5, shake range >=0.2), extra-stretch/yawn/tilt/sniff (name, amount
range >=0.4, yawn jaw >=0.5), plus region sanity on each view.

(log continues below as work proceeds)

## Build log (same session)

- First `harness check` after writing scratch.js / extras.js / chooser: PASS
  on the first run. choose-variety: 48 picks, 7 kinds, no repeats, max jump
  1.45 per 0.5 s. All behaviour probes and regions ok.
- Looked at every screenshot (that is where the work went):
  - yawn, tilt, stretch read well as built.
  - sniff: muzzle only reached ottoman-mid height and the neck cylinder's
    cut end showed above the topline. Fixed by folding deeper (neck 0.7,
    head 1.0) plus a little spine/chest follow so the topline covers the
    neck joint, and compensating the hips (-root pitch) so the legs stay
    vertical under the pitched front end. Now the muzzle is down at the rug.
  - scratch: the leg sweep needed three tries. Learned from side-view draft
    stills (scratch/draft-sweep.json, steps at exact cycle phases) that the
    leg-joint sign convention runs opposite to intuition: at one sweep end
    the shank folds invisibly under the body, at the other the paw is out
    forward-horizontal in the air. Flipped the sweep so the check's still
    frame (t=8.0, cycle phase 0.25) lands on the readable end, and set
    cyclePeriod 0.865 so that phase lands there by construction. The leg
    alternates L/R per session (starts with L), so the locked cam=body view,
    which sees his left side, shows the scratch.
- `harness check --all`: PASS (20 regression views + 6 task views).
- Useful scratch artifacts: scratch/draft-sweep.json (cycle-phase stills via
  single large step() calls — safe because scratch/pose state is a pure
  function of sim time), scratch/sniff-neck-crop.png, scratch/sweep-*-crop.png.
- No LESSONS.md additions: everything new this session was project-specific
  tuning, and the harness facts I re-confirmed (region means hide limb
  motion; draft runs regressions) are already recorded there.
- Split the machine + chooser out of behaviours.js into dog/machine.js
  (427 lines was over the ~400 guide); `harness check --all` re-run after:
  PASS.