# t017 plan: Face showpiece overhaul

## Intent

Rebuild the face under `src/dog/face.js` / `faceparts.js` as the design's
showpiece: a well-modelled grey-brown muzzle, a large dark slate-grey nose
with nostrils, a grey-tinged lower lip, amber-brown eyes rimmed in dark grey
with catchlights and life, folded rose ears (one flopping, one standing),
whiskers, and lower teeth showing when the jaw rests. The mouth gains the
ability to form speech-like shapes (a small set of mouth targets the jaw and
lip shaping can take, so philosopher mode in t012 can animate it). The
glasses are re-anchored to the new face so they sit on it without floating.

## What the result should look like

- `cam=face`: a detailed, warm, good-looking pit bull face — modelled muzzle
  and brow wrinkles, a dark nose standing out from the muzzle, lively
  dark-rimmed eyes, one ear up and one flopped, whiskers, teeth at the mouth
  line.
- A half-open jaw (0.5) shows a genuinely intermediate mouth shape, not a
  binary open/closed; the mouth can form several speech-like shapes.
- Glasses on: the dark frames rest over the eyes, touching the face.

## Risks

- The `cam=face` preset must keep the head inside the screen areas earlier
  locked views measure (t005/t006 regions, e.g. x0 0.30–0.70): the
  implementer re-aims the preset, not those regions.
- t005's kept face measures (warmth red−blue ≥ 15, texture ≥ 0.8,
  differsFrom 20) must keep passing: the head stays warm fawn, the muzzle
  grey-*brown* (not grey), the face lit.
- The jaw pivot stays under the muzzle where earlier views expect it; the
  glasses' anchor points (nose bridge, ear/temples) exist on the new face.
- The face gets more geometry: keep it moderate so the frame-time budget is
  safe.

## Checks (three views, all `cam=face&ui=0`)

- `face-showpiece` (kept): the design's face features as probes plus drawn
  measures — face warm and detailed, dark nose vs the lit grey-brown muzzle,
  dark-rimmed eye vs the lit top of the head, whiskered muzzle side textured.
- `mouth-speech` (kept): `debug.setJawOpen(0.5)` then a drawn dark opening
  below the lit muzzle, and the jaw probe holding an intermediate value.
- `face-glasses`: `debug.setGlasses(true)`, frames dark over the eyes and
  the new `seated` hook; t006's kept glasses views regress the fit.

## Hook contract (new, used by the checks)

- `poe.face().speechShapes` — integer: how many distinct speech-like mouth
  shapes the mouth can form (e.g. closed, open, wide, rounded). Checks use
  ≥ 2.
- `poe.glassesInfo().seated` — boolean: true when the frames rest on the
  face (bridge on the nose, temples at the head) with no floating gap.
- No new URL parameters, buttons or keys (`cam=face`, `ui=0`,
  `debug.setJawOpen(x)`, `debug.setGlasses(bool)` already exist).