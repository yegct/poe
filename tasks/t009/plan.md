# t009 plan: Napping on the couch

## Intent

Give the behaviour machine its second activity: nap. With `behav=nap` (or
`debug.setBehavior('nap')`) Poe leaves his standing spot, climbs onto the couch
seat and settles into a `curl` or `sprawl` pose (both exist from t007). While
napping: a slow, deep breathing rhythm drives the rib rise/fall (deeper and
slower than the standing breath layer — the implementer picks the constants),
snoring contentedly (the sound itself is t013; here only the visible rhythm
matters), and paw/ear twitches now and then (the t007 twitch layer continues).
Leaving the nap — any `debug.setBehavior(...)` away from `'nap'` — plays a wake
and climb-down transition (eased, like the other pose transitions; the shake-off
from t007 may be part of it) and ends with him standing on the floor.

The nap is driven from `behaviours.js` on top of the rig pose, advancing only
with `step()`, so replayed step sequences stay deterministic (as t007/t008
already are).

## Checks

Two views, both kept:

- `nap-couch` (`behav=nap&cam=sofa&ui=0`): after ~12 s he is on the seat —
  probes for behaviour `'nap'`, position on the couch seat, pose `curl`/
  `sprawl`, breathing range over a 6 s sampling window, twitch count. A region
  over the seat compares with the couch backrest (same view, stays): the warm
  coat standing out from the grey-green fabric.
- `nap-wake` (`behav=nap&ui=0`, default wide shot): settle into the nap, then
  `debug.setBehavior('idle')`; after the transition he is back on the floor
  (position y near 0), no longer napping, out of the nap pose. Probe-only —
  where he ends up on the floor is the implementation's choice.

## Risks

- The seat region can't be placed on the dog before it exists, so it is a wide
  box over the seat compared with the backrest, with a wide threshold; if the
  dog lands at an extreme end of the seat the box still catches most of him.
- Later tasks (t010's chooser) may auto-leave the nap; the kept probes are
  written to survive that (behaviour "not nap" rather than "idle" in the wake
  view; generous step counts).

## Hook contract (what the build must gain; nothing new on `__demo` beyond these)

- `behav=nap` / `debug.setBehavior('nap')` starts the nap: climb onto the
  couch seat, settle into `curl` or `sprawl`; `poe.behavior()` reports
  `'nap'` for the whole nap.
- While napped on the seat, `poe.position()` reports the world position on the
  seat: y at seat height or above (~0.5+), z within the couch depth band
  (~-3.4..-2.2), x within the couch width (~-0.8..1.6). The checks read
  exactly these bounds.
- `poe.life().breathing` oscillates through the nap with a slow, deep rhythm:
  over any 6 s window the value spans a wide range (checks ask > 0.3).
- `debug.setBehavior(name)` with a name other than `'nap'` plays the wake and
  climb-down transition; once complete, `poe.position().y` is back near the
  floor (< 0.25) and `poe.behavior()` is no longer `'nap'`. The transition is
  eased over roughly a second or more (natural, not a teleport).