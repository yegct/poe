# Worklist

## t016: Pit bull body model overhaul

Estimate: 3 h
Depends on: t007

Rebuild Poe's body to match the design's description: a young, muscular,
medium-large pit bull — broad head, deep chest, thin tail tapering to a
point — with the design's coat and markings: warm fawn/red-tan, deepest
orange-tan on the back and sides, a slightly lighter greyer head, a white
blaze down the chest widening into a bib, mostly white paws (a few with a
brown toe), and a faint pale stripe between the eyes. The existing rig,
poses and behaviours keep working on the new body. Done: views show a
muscular pit bull body with the design's colours and markings, coherent
and gap-free when posed; the existing behaviour views still show a posed
dog.

## t017: Face showpiece overhaul

Estimate: 3 h
Depends on: t016

Rebuild Poe's face as the design's showpiece: a well-modelled muzzle in
grey-brown, a large dark slate-grey nose, a grey-tinged lower lip, dark-
grey-rimmed amber-brown eyes with life, folded rose ears (one flopping
while the other stands), whiskers, a few lower teeth showing when relaxed,
and a mouth able to form speech-like shapes for philosopher mode. The
glasses keep sitting properly on the new face. Done: a face close-up view
shows a detailed, good-looking pit bull face matching the design; the
mouth forms speech-like shapes; the glasses fit without floating.

## t009: Napping on the couch

Estimate: 2 h
Depends on: t007, t016

The nap behaviour: Poe climbs onto the couch and settles into a curled or
sprawled pose, snores contentedly with a slow deep-breathing rhythm, and
his ribs rise and fall; paws and ears twitch now and then. He can wake and
climb down with a natural transition. Done: a probe shows behaviour
"nap" with Poe positioned on the couch seat and a breathing amplitude
changing over time; a view shows him lying on the couch.

## t010: Scratching, quiet extras, and activity choice

Estimate: 2.5 h
Depends on: t008, t009

The remaining dog behaviours and the chooser: sitting and scratching
himself with a back leg with a happy shake of the head; quiet extras — a
big stretch, a yawn, a head tilt, and sniffing the rug or floor — which
also serve as transitions between bigger activities. An activity state
machine picks the next activity at random with variety, never the same one
twice in a row, and moves between activities with natural transitions.
Done: a probe recording behaviour names over a long simulated run shows
variety with no immediate repeats; views show the scratch and each extra.

## t011: Directed camera

Estimate: 2 h
Depends on: t008

The directed camera (the viewer can't move it): a slightly raised wide shot
showing couch, ottoman and rug that drifts slowly; smooth glides to and
from a face close-up; a smooth shift that follows Poe when he runs somewhere
the wide shot doesn't show well; and portrait adaptation that widens the
field of view or pulls back when the screen is taller than wide so the main
subject stays in frame. A `__demo.camera()` getter and the static `cam=
sofa|ottoman|body|face` presets already exist (the `cam=face` close-up was
built in t005); add the drifting wide shot (`cam=wide`), which glides to and
from the face preset. Done: probes show the camera drifting over time and
moving to the face preset; views are framed as described.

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
