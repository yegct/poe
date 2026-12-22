# Worklist

## t012: Philosopher mode and the quote ticker

Estimate: 3 h
Depends on: t006, t010, t011, t017

Philosopher mode: `src/quotes.txt` is imported and parsed (`quote |
author`), shown in shuffled order with no repeat until all 111 have been
shown; after a few dog behaviours (about every minute or two) the camera
glides to a face close-up, the glasses appear with a settle wobble, a soft
translucent band at the bottom scrolls the quote right to left at a steady
reading pace with the spoken word lightly highlighted and the author's name
after it, and his mouth opens and closes in time with the syllables; when
the quote ends the camera pulls back and the glasses disappear. Each quote
takes about 10–20 s. The ticker text scales to stay readable on a phone.
Done: probes expose the active quote, its word index and the jaw state in
sync; a view with `quote=` and `behav=philosophy` shows the band and the
highlighted word.

## t013: Generated sound

Estimate: 3 h
Depends on: t009, t012

All sound generated in code with the Web Audio API: a faint cosy room tone,
snoring while he naps, paws on the floor while he runs, scratching sounds,
small huffs, yawns and snorts for the quiet extras, and quiet low barks,
woofs and huffs during quotes (roughly one every few words, each opening
his mouth, quiet enough to feel like mumbling). A master gain implements
mute, and the audio context is created and resumed on the first pointer
interaction. Done: a probe reports the mute state and that sound events
fire for the right behaviours; muting silences the master gain.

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
