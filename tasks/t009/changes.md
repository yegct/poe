# t009 changes: napping on the couch

What changed in `src/`:

- `dog/nap.js` (new): the nap state machine. `behav=nap` or
  `debug.setBehavior('nap')` starts it: Poe turns to the couch, walks up,
  hops onto the seat with a slight arc and settles into the curled pose
  (eased phases, ~4.7 s, all under `step()`). While napped he holds the
  seat with a slow deep breathing rhythm and the existing twitch layer
  keeps paws and ears moving. Any other behaviour wakes him: he stands up
  where he lies (the rig's shake-off of sleep plays over that), then hops
  down to the floor in front of the couch (~2.9 s, eased, no teleport).
  A sleeping "tuck" folds the head towards the chest and the legs in under
  the body, composed on top of the rig's curl so the sleeper reads compact
  on the narrow seat; it ramps in while settling and out while waking.
- `dog/behaviours.js`: a small behaviour machine routes `setBehavior`
  between the t008 run and the nap so the two never drive the dog root at
  once; leaving the nap starts the requested behaviour (e.g. the run) only
  once he is back on the floor. Non-nap flows are unchanged.
- `dog/rig.js`, `dog/poses.js`: the breathing layer is slower and deeper
  while the pose is a nap pose (5.8 s period, fuller rib swell and chest
  lift than the standing breath), so the ribs visibly rise and fall.
- `furniture.js`: exposes the nap spots (a point on the seat-cushion top
  and a floor spot in front of the couch); `main.js`/`model.js` wire them
  plus the rig's pose setter into the nap.

What the screenshots should show:

- `nap-couch` (kept): Poe lying along the couch seat, head folded down
  towards his chest, legs tucked, ribs breathing; the warm coat stands out
  from the grey-green fabric behind him.
- `nap-wake` (kept): after the wake transition he is standing on the floor
  in front of the couch, out of the nap pose, behaviour no longer "nap".

Checks: `harness check` and `harness check --all` both PASS; no earlier
task's view regressed.