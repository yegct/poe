# Worklist

## t014: Start screen and tapping Poe

Estimate: 2 h
Depends on: t010, t013

The "Tap to meet Poe" start screen (tapping or clicking it starts the demo
and unlocks audio; under plain `harness=1` it is skipped unless `start=1`
is given). Tapping or clicking Poe on the body gets a soft woof and a
reaction to what he was doing: a sleeping Poe wakes with a startled snort
and a stretch, a running Poe skids to a stop and looks at you, a scratching
Poe pauses and tilts his head; afterwards he picks another activity at
random. Input uses Pointer Events so touch works. Done: probes report the
started state and the reaction behaviour after a tap at his position; a
device view taps the start screen and Poe.

## t015: Button panel, keys, and touch layout

Estimate: 2 h
Depends on: t014

The optional control panel and its layouts: a small unobtrusive panel of
buttons triggering specific behaviours (nap, run, scratch, stretch,
philosophise) plus the mute toggle, which can be hidden and shown; larger
tap targets on coarse pointers; keyboard shortcuts doing the same things on
desktop. The panel, ticker and buttons fit portrait and landscape on a
phone and tablet without overlapping or overflowing the window. Done: a
click on a panel button selector makes Poe perform that behaviour; a device
view shows the panel tappable, hidden/shown by its toggle, and clear of the
ticker.
