# Plan: t002 — Room shell and evening light

## What changes

- New `src/room.js`: the floor, two walls forming a corner, and a rug with
  a procedural woven canvas texture, replacing t001's disc-floor
  placeholder surface.
- New `src/lighting.js`: the evening look — warm lamp point lights, a low
  hemisphere fill, and an off-screen TV glow light whose colour and
  intensity drift slowly over simulated time (screen never visible).
  `renderer.shadowMap` on with exactly one shadow-casting key light
  (`PCFShadowMap`); floor/walls/rug receive shadows. A small environment
  map (`RoomEnvironment` + `PMREMGenerator`) so future metals read. ACES
  tone mapping is already set by t001 and stays.
- t001's placeholder subject (bobbing sphere) and its getters
  (`subject()`, `time()`, `debug.restart()`) stay until t004 replaces the
  sphere with Poe, so t001's kept `contract` and `determinism` views keep
  passing; nothing of theirs is retired.

## Result

The default view is a softly lit cosy room corner: warm lamp light with a
low fill over floor, two walls and the rug, tinted by the drifting TV
glow. Nothing blank, nothing blown out. Probes confirm the TV glow light
exists and that its colour and intensity change over simulated time.

## Hooks the checks use (contract for the implementer)

New read-only `window.__demo` getters; no new URL parameters (checks use
the default view):

- `tvLight()` → `{r, g, b, intensity}` — colour channels 0..1 and intensity
  of the off-screen TV glow light, or `null` when there is none.
- `room()` → `{floor, walls, rug, rugTextured}` — floor present; number of
  wall meshes (2); rug present; rug material carries a procedural texture.
- `lighting()` → `{aces, shadows, pcf, env, hemi, shadowCasters, lamps}` —
  ACES tone mapping on; shadow map enabled; shadow type PCF; environment
  map set; hemisphere fill present; count of shadow-casting lights; count
  of warm lamp lights.

## Risks

- The draft runs against t001's placeholder, so the room regions (lit
  centre band, floor band, floor surface-detail band) are placed from the
  task's meaning and the current framing, not from a screenshot of the
  room; they are sanity bands that also fail on a blank or black room, and
  the reviewer judges the real look from the locked-check screenshots.
- Corner geometry and the woven rug are checked by the `room()` probes;
  their look on screen is the reviewer's to judge.