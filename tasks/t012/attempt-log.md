# Attempt log — t012 (attempt 1)

## Setup reading

- Task: philosopher mode + quote ticker. Checks: philosophy-band (desktop,
  `behav=philosophy&quote=0`, kept), philosophy-cycle (1200 s of sim time,
  `ui=0`, kept), ticker-phone (phone-portrait device), author-tail.
- Existing hooks to reuse: `poe.setGlasses`, `poe.setMouthShape` (t017 speech
  shapes: rest/open/wide/round/press), `rig.setPose('sit')`,
  `director.setShot('face'|'wide')`, `poe.worldOf('head')`.
- quotes.txt: 111 lines, `quote | author`, no double spaces, word counts
  3..31. Line 0 is Marcus Aurelius (check pins `quote=0`).

## Design decisions (before building)

- New modules: `quotes.js` (parse + Fisher-Yates bag + syllable estimate),
  `ticker.js` (DOM band, geometry-measured scroll timeline), `philosopher.js`
  (session lifecycle: camera glide, glasses, sit, mouth timeline, end).
- Ticker timing is geometry-derived: words are "spoken" while their centre
  crosses a reading point at a constant px/s speed (`fontSize * K`), so the
  highlighted word is exactly the word at the reading point and long words
  take longer. Word duration = width / speed; syllable segments subdivide it.
- The face shot must frame Poe wherever he is when a session triggers (he may
  be mid-room). Plan: the director's face shot follows the head's world
  position, with the offset to the existing preset measured once at build
  time (dog at home, standing), so `cameraShot('face')` at home reproduces
  the t011 framing exactly.
- Auto trigger rides the machine's pick rhythm: ≥3 dog picks since the last
  session, ≥50–80 s since the last session ended, never while napping.
  Sessions are NOT logged in `poe.choices()`. `behav=philosophy` keeps the
  chooser on duty (auto=true) so the cycle view sees repeat sessions.
- `quote=<n>` pins the next session and marks line n used in the bag's
  current cycle, so the cycle view's no-repeat probe cannot collide.
- Mouth: syllable 0 of every word → 'open' (jaw .55), later syllables rotate
  press/wide/round/press; gaps between words → 'rest'. Jaw range over 4 s
  should far exceed the check's 0.3.
- Side effects at session start (shot/pose/mouth) are deferred to the first
  `phil.update()` because `reset('philosophy')` runs inside `buildPoe`,
  before `director` exists in main.js.

## Progress

- First build: all four task views passed every probe/region on the first
  run (word index +11 over 4 s, jaw range 0.55, 13 sessions in 1200 s with no
  repeat, quote duration 12.5 s, phone font 16 px).
- Looked at the shots: ticker band, highlight at the reading point and the
  author tail all read well. Two framing problems:
  1. phone portrait cropped the face (the wide-shot fov widening does not
     help the face shot);
  2. the seated head pitches down (sit pose) while the face offset was in
     world space, so the camera saw the face from an odd angle.
- Fix: the director's face shot now rides the head's world orientation
  (offsets rotated by the head quaternion; at the home stand pose the
  quaternion is identity, so the t011 framing is unchanged) and pulls back on
  narrow screens so the horizontal field keeps ~0.5 m of head width.
  After the fix both shots frame the face well (checked).
- Remaining: full `harness check --all` for regressions (the long-step kept
  views t007/t010 and the t011 face-glide view are the ones to watch).

## Final

- `harness check --all`: RESULT: PASS — all 28 views (every regression view
  plus the four task views), frame time 2.14 ms at 1920x1200. The long-step
  views (t007 pose-life, t010 choose-variety) survived the automatic
  sessions: choices stay dog-only and their probes do not land mid-session.
- Looked at: philosophy-band (face close-up, glasses, open mouth, band with
  the spoken word lit at the reading point, author tail entering),
  ticker-phone (whole head framed, 16 px band), philosophy-cycle (wide shot,
  dog running again after 1200 s, no band under ui=0), t011-glide-face
  (standing face framing unchanged by the head-follow), default view (clean,
  no band or glasses).
- Wrote changes.md; added two LESSONS (partial-shot dir replacement,
  opacity-0 DOM still lays out). No questions for the owner.