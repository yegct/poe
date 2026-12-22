# t008 plan: Running laps around the ottoman

## What changes

- New `src/dog/behaviours.js`: the run behaviour — circular laps around the
  ottoman driven over the t007 rig: a procedural quadruped gait (leg phase),
  varying speed, body lean into the turns, ear flap with a secondary lag
  (a behaviour-driven layer on the ear nodes, beside the t007 twitch
  system), paw skid a little on the corners, and eased stand→run and
  run→stand transitions.
- `src/main.js`: URL `behav=` (start in a named activity),
  `debug.setBehavior(name)`, the getters below; `src/furniture.js` exposes
  the ottoman centre; a new static `cam=run` camera preset.
- The default load state is untouched: without `behav=` Poe still stands
  idle (the random chooser is t010), so earlier kept views see no change.

## Risks

- A running Poe leaves the static body/side presets, so the pose view needs
  its own preset that frames the whole ring — he must be in frame anywhere
  on his lap — rather than borrowing one.
- The ear flap must not fight the t007 twitch layer; flap is a separate
  behaviour-driven offset with its own lag.
- All motion stays a pure function of sim time (seeded), so the 40 s
  position trace a check takes is reproducible.

## What the result looks like

From the wide shot Poe eases from a stand into a run and circles the
ottoman on the rug, banked into the turn with ears streaming a beat behind
the gait; in `cam=run` his gait, lean and ear flap read close up.

## Hook contract (new in this task; the checks rely on it)

- `poe.behavior()` → current activity name (`"run"` once running).
- `poe.run()` → `{active, blend, speed, lean, ear, skid}`: `active` bool;
  `blend` 0..1 stand↔run transition progress; `speed` m/s; `lean` radians
  of body roll into the turn (nonzero while turning); `ear` radians of the
  current ear-flap offset (varies over time while running); `skid` 0..1
  paw-skid amount.
- URL `behav=run` starts the run behaviour at load from standing;
  `debug.setBehavior(name)` takes the same names as `behav=`.
- URL `cam=run`: static preset framing the ottoman and the whole running
  ring, close enough that gait, lean and ears read in a screenshot.
- `furniture().ottomanAt` → `{x, z}` world centre of the ottoman.