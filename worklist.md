# Worklist

## t001: Page skeleton and test contract

Estimate: 1 h
Depends on: none

A minimal page that meets the test contract so every later task can be
checked. `src/index.html` template with the viewport meta, no scrolling,
`touch-action: none` on the canvas, and the `<!-- HARNESS:BUNDLE -->`
marker; `src/main.js` with renderer, camera, resize handling, the
`requestAnimationFrame` loop, a central simulation clock and a seeded RNG
module (`src/sim.js`). Under `harness=1` simulated time moves only through
`step()`; `window.__demo` exposes `ready`, `frame` and `step(seconds)`.
The default view is a simple placeholder subject (a lit sphere or box on a
soft floor) with the project's tone mapping and colour-space setup, so the
page is not blank. Done: the page loads within 15 s, the default view is
not blank, there are no console errors, nothing loads from the network, and
`step()` visibly advances the scene deterministically.

## t002: Room shell and evening light

Estimate: 2 h
Depends on: t001

The living room shell and its lighting: floor, two walls forming a corner,
a rug with a procedural woven pattern, and the evening light — warm lamp
lights, a low hemisphere fill, and an off-screen TV glow light whose colour
and intensity drift slowly to tint the room (the screen itself is never
visible). ACES tone mapping, one shadow-casting key light with PCF shadows,
and a small environment map so future metals read. Done: the default view
shows a softly lit cosy room corner; a probe confirms the TV glow light
exists and its colour/intensity change over simulated time.

## t003: Furniture and small props

Estimate: 2 h
Depends on: t002

The furniture: a grey-green fabric couch with cushions and a dark throw
blanket, a round ottoman in the middle of the floor, and a few small
everyday objects (a side table with a book and a mug, a dog ball). Soft,
stylised looks from primitives and rounded boxes with procedural fabric
textures; everything receives shadows. Done: the wide shot plainly shows
couch, ottoman, rug and props; the couch and ottoman surfaces show fabric
texture rather than flat colour.

## t004: Poe's body

Estimate: 2.5 h
Depends on: t003

Poe's body, standing in the room: deep-chested torso, four legs, thin
tapered tail, and a basic head/neck volume, built from deformed primitives
in `src/dog/model.js`. Coat is a warm fawn/red-tan, deepest on the back and
sides, with the white blaze widening into a chest bib and white paws
painted as smooth vertex-colour regions; he casts shadows on the floor.
Done: a recognisable dog-shaped quadruped stands in the room with the right
build, coat colours and markings; probes expose his position for later
tasks.

## t005: Poe's face

Estimate: 3 h
Depends on: t004

The showpiece face on the existing head: a well-modelled grey-brown muzzle,
large dark slate nose, grey-tinged lower lip, dark-rimmed amber-brown eyes
with highlights, brow and wrinkle ridges, folded rose ears (one flopped,
one up), a faint pale stripe between the eyes, whiskers, and a mouth with a
working jaw and a few lower teeth showing when relaxed. Done: a face
close-up view shows a detailed, good-looking pitbull face; a probe confirms
the jaw node exists and can open.

## t006: Glasses

Estimate: 1.5 h
Depends on: t005

Poe's glasses: thick, dark, rounded-rectangle frames with small silver
studs at the hinges, parented to the head so they sit properly on the
muzzle and ears, with an appear/disappear animation that includes a little
settle or wobble. Done: a probe toggles the glasses and reports them on or
off; a face close-up shows the frames properly seated on the face, and the
studs read as metal.

## t007: Rig and poses

Estimate: 2.5 h
Depends on: t005

A joint hierarchy for Poe (root, spine, chest, neck, head, jaw, ears,
four two-segment legs, three-segment tail) posed by joint-angle targets:
stand, sit, lie, curled nap and sprawl nap poses, with smooth eased
transitions between them (getting up, lying down, a shake-off of sleep).
Procedural life layers on top: breathing ribs, idle head motion, tail
motion, occasional ear and paw twitches, all deterministic under `step()`.
Done: probes report the current pose and a transition completes over
simulated time; views show him standing, sitting and lying naturally.

## t008: Running laps around the ottoman

Estimate: 2.5 h
Depends on: t007

The running behaviour: Poe runs around and around the ottoman with a
procedural quadruped gait, varying speed, body leaning into the turns,
ears flapping with a secondary lag, and paws skidding a little on the
corners; he transitions from standing into the run and back. Done: after
enough simulated steps a probe shows his position has traced a loop around
the ottoman's location, and views show a running pose with lean and ear
flap.

## t009: Napping on the couch

Estimate: 2 h
Depends on: t007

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
subject stays in frame. URL camera presets (`cam=wide|face|sofa|ottoman`)
and a `__demo.camera()` getter. Done: probes show the camera drifting over
time and moving to the face preset; views are framed as described.

## t012: Philosopher mode and the quote ticker

Estimate: 3 h
Depends on: t006, t010, t011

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