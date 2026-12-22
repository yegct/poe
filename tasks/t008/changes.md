# t008 changes: Running laps around the ottoman

New `src/dog/behaviours.js`: the run activity. Poe eases from a stand into a
procedural trot (diagonal-pair leg phases with knee fold through swing),
circling the ottoman on a 1.05 m ring at a slowly varying speed, banking into
the turn by the physical lean angle for his speed and radius, ears flapping on
a gait phase lag with a steady stream at speed (composed after the rig, so it
does not fight the t007 twitches), front paws skidding a little as they land
on the corners, tail streamed out and a slight crouch. Leaving the run fades
the gait out over 0.7 s so he stands back up where he stops. All state advances
only through `step()`, so a replayed step sequence reproduces the lap exactly.

Wiring: `rig.js` exposes the ear nodes; `model.js` builds the behaviour on top
of the rig, adds the static `cam=run` preset (raised three-quarter shot framing
the ottoman and the whole ring) and exposes `behavior()`, `run()` and
`setBehavior()`; `furniture.js` exposes the ottoman centre (`ottomanAt`) and
moves the dog ball to (1.6, 1.85) — the ring passed within 2 cm of its old spot;
`main.js` adds the `behav=` URL parameter (default load untouched: without it
Poe still stands idle) plus `poe.behavior()`, `poe.run()` and
`debug.setBehavior(name)`.

What the screenshots show:

- `run-loop` (wide shot, 40 s trace): his path sweeps a round loop around the
  ottoman's centre on the rug — long, room-scale, centre within 1 m of the
  ottoman — with varying speed, lean, ear flap, skid pulses and a knee swinging
  through the gait (all probes pass).
- `run-transition`: he takes over from standing near rest, eases past running
  speed within a second and is still running seconds later.
- `run-pose` (`cam=run`, kept): close view at t=7 s — mid-stride trot with a
  reaching front paw, body banked into the turn, ears flapping, tail streamed;
  the ottoman and the woven rug of the ring fill the measured region.
- Run-to-stand (checked in a scratch draft view): after `setBehavior('stand')`
  the gait fades and he stands cleanly where he stopped.

`harness check` and `harness check --all` both end in RESULT: PASS (15 views,
frame time 2.13 ms at 1920x1200); every earlier kept view still passes
unchanged.