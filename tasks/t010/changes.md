# t010 changes: scratching, quiet extras, and activity choice

## What changed

- `src/dog/scratch.js` (new): the sit-and-scratch behaviour. Poe eases into
  the rig's sit, then one back leg (alternating L/R per session, starting
  left) sweeps in a ~0.87 s cycle — paw up along the chest at one end, swung
  out behind off the floor at the other — with a body wobble against it and a
  happy head shake (~0.5 s period) over the top. `poe.scratch()` reports
  `{active, leg, cycle, shake}`; under `behav=scratch` it never stops.
- `src/dog/extras.js` (new): the quiet extras — big stretch (front end down,
  front legs reaching, tail up), yawn (jaw opens to 0.68 via the face's jaw
  target, head tipped back), head tilt (roll with a hold, flipping side each
  pass), sniff (front end pitched over vertical legs, neck and head folded
  to the rug, quick sniffing bobs). Each loops its cycle with a brief pause,
  in place. `poe.extra()` reports `{name, amount}`.
- `src/dog/machine.js` (new, split out of behaviours.js to keep it under
  ~400 lines): the machine now routes all seven activities (nap wake hands
  over to any of them), and the chooser: on the default load it stands idle
  ~10.5-13.5 s, then picks at random from the seven activities, never the
  current one, on a seeded RNG, each for a seeded duration (naps longest,
  extras shortest), `poe.choices()` logging every pick. An activity from
  `behav=` or `debug.setBehavior()` takes the chooser off duty;
  `debug.restart()` rewinds it and its RNG.
- `src/dog/model.js`, `src/main.js`: expose `poe.scratch()`, `poe.extra()`,
  `poe.choices()`; the machine now gets the face's jaw setter.

## What the screenshots show

- `scratch-sit`: Poe sitting on the rug, one back leg swept out mid-scratch,
  head turned mid-shake.
- `extra-stretch` / `extra-yawn` / `extra-tilt` / `extra-sniff`: the stretch
  arched with front legs forward, the yawn with the jaw wide open, the tilt
  rolled to one side, the sniff with the muzzle folded down to the rug.
- `choose-variety` (900 s of simulated time): the probe log shows 48 picks
  over all seven activities with no two alike in a row and no teleporting;
  the frame shows Poe settled on the couch after a nap.