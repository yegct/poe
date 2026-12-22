# t001 changes

Built the page skeleton and test contract from an empty `src/` (only
`quotes.txt` existed before).

New files:

- `src/index.html` — page template: viewport meta, no scrolling
  (`overflow: hidden` on html/body), `touch-action: none` on the canvas,
  dark page background, and the single `<!-- HARNESS:BUNDLE -->` marker.
- `src/sim.js` — the shared simulation clock (`Clock` with `advance`/
  `reset`) and a seeded mulberry32 RNG, so time-based state is
  reproducible under `step()`.
- `src/main.js` — `WebGLRenderer` with ACES filmic tone mapping and sRGB
  output, pixel ratio capped at 2, resize handling, the rAF loop, and the
  placeholder scene: a warm-lit sphere bobbing gently over a soft disc
  floor, lit by a hemisphere fill plus a warm directional key.

Test contract on `window.__demo`: `ready` (after the first drawn frame),
`frame` counter, `step(seconds)`, plus `time()`, `subject()`, `camera()`
and `debug.restart()` (rewinds time to 0 and re-seeds the RNG). Under
`harness=1` the loop renders every frame but never advances the clock
from real time; without it the clock runs on the real-time delta. The
subject's position is a pure function of sim time, so identical step
sequences reproduce the scene exactly.

Screenshots: every view shows the lit sphere on the soft floor against a
dark background — not blank, well-lit (centre region mean rgb(84,62,43)),
and the phone-portrait view fits the window with no scroll. Startup 0.1 s,
frame time 0.51 ms at 1920x1200, no console errors, nothing from the
network.