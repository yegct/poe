# Plan: t001 — Page skeleton and test contract

## What changes

`src/index.html` (viewport meta, no scrolling, `touch-action: none` on the
canvas, `<!-- HARNESS:BUNDLE -->` marker), `src/main.js` (WebGLRenderer,
camera, resize, rAF loop, sim clock, `window.__demo`), `src/sim.js` (sim
clock + seeded mulberry32 RNG). The default view gets a simple placeholder
subject — a lit object on a soft floor, ACES tone mapping and sRGB output —
whose position is a pure function of sim time (it must animate, e.g. a
gentle bob), so `step()` visibly advances the scene and an identical step
sequence reproduces it exactly. Under `harness=1` nothing advances except
through `step()`.

## Result

A non-blank, deterministic page: the harness contract (`ready`, `frame`,
`step`) works, the placeholder visibly moves under `step()`, and repeating
the same steps from a restart lands on the same state. The generic checks
(loads <15 s, not blank, no console errors, no network, frame time) cover
the rest of the "done" list.

## Hooks the checks use (contract for the implementer)

Beyond `ready`, `frame`, `step(seconds)`:

- `__demo.time()` → sim time in seconds (number); moves only via `step()`
  under `harness=1`.
- `__demo.subject()` → `{x, y, z}` world position of the placeholder
  subject; a pure function of sim time (it must animate, so stepping
  changes the position by a visible amount).
- `__demo.debug.restart()` → resets sim time to 0 and re-seeds the RNG, so
  a `js` action can repeat an identical step sequence for the determinism
  check.

## Views

1. `contract` (kept): ready probe; frame counter grows across actions;
   after two `step(1)`s `time()` is 2.0 (bound 1.9–2.1, catching any
   real-time leak); a loose centre region, "not black".
2. `determinism` (kept): record subject at t=0, `step(3)`, record at t=3
   plus `debug.restart()`, `step(3)` again → same state (probe: all three
   coordinates within 0.001); plus the scene moved over those 3 s.
3. `placeholder`: subject position changes after `step(3)`; centre region
   not black. Not kept — t002/t003 replace the placeholder.
4. `phone-skeleton` (device `phone-portrait`): ready; canvas
   `touch-action` is `none`; viewport meta present; the page does not
   scroll (scroll size fits the window).

Walk-through as a correct implementation: view 1 ends at sim time 2 with
frames drawn after each step, so all probes pass; view 2's two runs of
`step(3)` from a restart give identical positions; view 3's subject moved;
view 4's template CSS satisfies all four probes. No measure contradicts
another.

## Risks

- There is no build yet, so `harness check --draft` stops at "src/main.js
  does not exist": the checks cannot be scouted or visually placed until
  the implementation lands. Region boxes are the loose centre of the view
  (0.3–0.7) with wide bounds, robust to where the implementer puts the
  subject.
- Without a `wait` action (reserved for loading), the time-leak window in
  view 1 is the harness's own load-to-probe time; any realistic leak
  (≳0.1 s) still fails the 2.1 bound, and a correct implementation reads
  exactly 2.0.