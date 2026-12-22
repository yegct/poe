# t010 plan: Scratching, quiet extras, and activity choice

## Intent

Three things on top of the run (t008) and nap (t009):

- **Sit-and-scratch**: Poe sits and scratches himself with a back leg, with a
  happy head shake — a real activity on the t007 rig, driven over `step()`.
- **Quiet extras**: a big stretch, a yawn (the jaw opens wide), a head tilt
  and sniffing the rug/floor (muzzle down to the floor, in place). They also
  serve as transitions between the bigger activities.
- **The chooser**: an activity state machine. On the default load (no `behav=`)
  it picks the next activity at random from the dog activities, never the same
  one twice in a row, moving between them with eased, natural transitions.

## Risks

- The chooser must not break the kept default-load views (t001–t007, t016,
  t017): they step at most ~7 s on the default load, so the first auto-choice
  must happen only after ~10 s of standing idle; and `behav=`/`setBehavior`
  activities must not be auto-switched away (t008's run-loop traces 42 s,
  t009's nap views settle at 12 s+).
- The chooser stays seeded and reset by `debug.restart()`, so t001's
  determinism view keeps holding.
- Later, t012 adds philosopher mode to the chooser; the kept variety view's
  "activities are dog activities" measure may then be retired by that task.

## What the result looks like

From the wide shot Poe now lives on his own: he stands a while, then eases
into a run, naps, sits and scratches with a back leg and a happy head shake,
stretches, yawns, tilts his head, sniffs the rug — each change an eased
transition, no two picks the same in a row.

## Hook contract (new in this task; the checks rely on it)

- `poe.scratch()` → `{active, leg, cycle, shake}`: `active` true while the
  scratch behaviour runs; `leg` `'L'` or `'R'` (which back leg scratches);
  `cycle` 0..1, the scratch-leg cycle amount, swinging continuously while
  active; `shake` 0..1, the head-shake amount, varying while active. The
  scratch and the shake keep running for as long as the behaviour is active
  (under `behav=scratch` they never stop).
- `poe.extra()` → `{name, amount}`: `name` is `stretch`, `yawn`, `tilt` or
  `sniff`; `amount` 0..1, the current extra's cycle amount, swinging through
  most of its range while active. Under `behav=<extra>` an extra repeats with
  at most a brief pause, so any ~6 s window catches it in motion. A yawn
  opens the jaw to at least 0.6 (`poe.jaw().open`) at its peak; sniffing
  lowers the muzzle to the rug/floor beneath or beside him (extras happen in
  place — he does not leave his spot). While scratching, `poe.pose()` reports
  `sit`.
- `poe.choices()` → array of activity names in the order the machine chose
  them (one entry per pick, transitions belonging to the picked activity;
  the standing start is not a pick). Sampling `behavior()` cannot show
  "never the same twice in a row" (a 40 s scratch and two scratch picks look
  identical in samples), so the machine logs its own picks.
- Chooser semantics (`poe.behavior()` gains the names `scratch`, `stretch`,
  `yawn`, `tilt`, `sniff` alongside `nap`, `run`, `idle`): on the default
  load, with no `behav=`, Poe stands idle for at
  least ~10 s of simulated time, then the machine picks at random from
  `{nap, run, scratch, stretch, yawn, tilt, sniff}`, never the activity
  immediately before, with eased transitions (never a teleport). `poe.
  behavior()` reports the new name from the start of its transition. An
  activity started via `behav=` or `debug.setBehavior()` is not interrupted
  by the chooser. `debug.restart()` resets the chooser and its seeded RNG.
- No new URL parameters (`behav=scratch|stretch|yawn|tilt|sniff` already
  exist), buttons or keys.