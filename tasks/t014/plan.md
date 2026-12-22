# Plan t014: Start screen and tapping Poe

## What changes

- New `src/ui.js` (per approach.md): the "Tap to meet Poe" start screen as a
  full-viewport DOM overlay, and pointer input via Pointer Events. Tapping or
  clicking the overlay starts the demo and unlocks audio; under plain
  `harness=1` the overlay is skipped (demo runs immediately) unless `start=1`
  forces it; `ui=0` hides it like the rest of the UI.
- Tapping or clicking Poe on the body (raycast from the pointer position, so
  mouse, touch and pen all work) gets a soft woof and a reaction to his
  current activity: sleeping → startled snort and stretch; running → skids to
  a stop and looks at the camera; scratching → pauses and tilts his head;
  anything else → he pauses and looks. Afterwards the activity machine picks
  another activity at random.
- No visual change to the room or Poe himself; the only new pixels are the
  start-screen overlay.

## Risks

- The reaction must not break the kept behaviour views (t008–t013): they
  never tap, and the start screen is skipped under plain `harness=1`, so they
  see exactly what they see now. The only earlier view that clicks is t013's
  `pointer-start` (click at mid-screen on the rug/ottoman, not on Poe): it
  must still unlock audio and must not gain a reaction.
- The woof is a new audio event name; t013's checks filter by name, so adding
  one must not disturb their counts.
- Tapping Poe while he runs means clicking a moving target: the checks place
  the click from a scout screenshot at the exact sim time, and the run stop
  is probed with `poe.run().speed`, not pixels.

## What the result should look like

On load with `start=1`: a full-screen overlay reading "Tap to meet Poe" over
the dimmed room. One tap or click: the overlay is gone, the room runs, audio
is unlocked. Tapping Poe's body: a woof and a visible reaction (wake stretch,
skid stop, head tilt), then he carries on with a new random activity. On a
phone the same two taps work with a finger.

## Hook contract (what the checks use that the build lacks)

- `window.__demo.ui()` → `{started: boolean, ...}`: `started` is true once
  the demo is running — after the start screen is tapped/clicked, or
  immediately under plain `harness=1` where the screen is skipped. False only
  while the start screen blocks input (`start=1` before a tap).
- The start screen is a DOM element with id `start` (so checks can
  `click`/`tap` it by selector); while shown it covers most of the viewport
  and its rendered text contains "Tap to meet Poe" (case-insensitive).
- `window.__demo.audio().events` gains the event name `woof`: one entry per
  tap/click that hits Poe, logged with sim time whether or not an
  AudioContext exists (same rule as t013's events).
- `window.__demo.poe.reaction()` → `{name, t}` or `null`: the most recent
  tap reaction; `name` is one of `wake` (he was napping), `skid` (he was
  running), `tilt` (he was scratching) or `alert` (any other activity: he
  pauses and looks); `t` is the sim time of the tap. `null` until Poe is
  first tapped. Reaction semantics: `wake` includes a startled snort (a
  `snort` sound event) and a stretch; `skid` brings `poe.run().speed` to ~0
  and turns him toward the camera; `tilt` ends the scratch
  (`poe.scratch().active` false) and tilts his head; after any reaction the
  machine picks a new activity (its `poe.choices()` log grows).
- `start=1` URL parameter (already in approach.md): force the start screen
  under `harness=1`.