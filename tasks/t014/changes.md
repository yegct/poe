# t014 changes: start screen and tapping Poe

What changed:

- New `src/ui.js`: the "Tap to meet Poe" start screen — a full-viewport DOM
  overlay (id `start`, serif title plus an italic hint) over the dimmed room.
  Any tap or click on it (Pointer Events, plus a touchend edge for Safari)
  hides it, sets the started state and unlocks audio. Under plain
  `harness=1` the screen is skipped and the demo runs at once; `start=1`
  forces it; `ui=0` hides it like the rest of the UI.
- New `src/dog/react.js`: the tap reaction. A pointerdown on the canvas
  raycasts into every dog mesh; a hit logs a `woof` and reacts to what Poe
  was doing: napping → startled `snort`, wake-up and a stretch over the
  stand-up; running → the gait fades out (skid to a stop, speed to 0) and he
  turns to face the camera; scratching → the scratch stops and he tilts his
  head; anything else → he pauses and looks. When the reaction ends the
  activity machine picks a new activity at random (never the current one,
  never cutting a philosopher quote short).
- `src/dog/machine.js`: routes the reaction, adds the post-tap pick, and no
  longer restarts a wake already under way when a pending activity arrives.
- `src/dog/model.js`: `react(t)`, `reaction()` and the tap raycast
  (`hitTest`); `src/main.js`: the canvas pointerdown handler, `__demo.ui()`
  and `__demo.poe.reaction()`; `src/audio.js`: the synthesised soft woof.
- `src/index.html`: the start screen's CSS (fixed overlay, clamp()-sized
  text, `touch-action: none`).

What the screenshots should show:

- `start-show`: the overlay's title over the dimmed room, demo not started.
- `start-tap`: after the click the overlay is gone, audio running, the room
  drawn behind where it was.
- `tap-nap` / `tap-choose`: a tap on the napping Poe wakes him (the stretch
  plays over the first seconds; at the shot time he is up and moving on to a
  new activity — in `tap-choose` that took him out of the couch frame).
- `tap-run`: the running Poe stopped on the rug (speed 0) by shot time.
- `tap-scratch`: the scratching Poe sitting with his head tilted, scratch
  paused.
- `tap-device`: the same two taps (start screen, then Poe) working by touch
  on a phone in portrait.

Checks: `harness check` and `harness check --all` both PASS (35 views).