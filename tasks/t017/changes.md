# t017 changes: Face showpiece overhaul

What changed (all in `src/dog/` plus the `debug` hook in `src/main.js`):

- `faceparts.js`: the skull's brow/stop/cheek/frown/forehead bump field is
  one shared function used by the deformation and the ridge helpers, so
  wrinkle tubes lie half-sunk in the skin instead of floating as wires; the
  muzzle gained a mouth-line groove plus `muzzlePoint`/`muzzleArc` so the
  lip seam is built on the real surface; the nose is larger, nostrils deeper.
- `face.js`: rebuilt showpiece — blocky grey-brown muzzle with whisker pads,
  large dark slate nose, amber-brown eyes with dark-grey rims, lids, limbal
  rings and catchlights, brow creases, one rose ear standing and one flopped
  against the head, curved whiskers, and a jaw-pivot mouth carrying a dark
  mouth floor, a grey-tinged lower lip rim and lower teeth whose tips show
  in the lip line when relaxed. Five speech-like mouth shapes (rest, open,
  wide, round, press): jaw opening plus lip spread/roundness, so philosopher
  mode can animate syllables; `debug.setMouthShape(name)` sets them and
  `poe.face().speechShapes` reports the count.
- `glasses.js`: temples re-anchored onto the sides of the skull; new `seated`
  fit measurement raycasts from three contacts (bridge at the stop, both
  temple hooks) onto the face meshes, true only when every contact meets the
  face — reported by `poe.glassesInfo().seated`.
- `body.js`: coat repainted per the design — greyer-brown muzzle, greyer
  lighter head, darker grey-tinged lower lip. `cam=face` preset unchanged:
  the rebuilt head keeps the same on-screen envelope.

What the screenshots should show:

- `face-showpiece`: a detailed pit bull face — modelled grey-brown muzzle
  and brow creases, large dark slate nose standing out from the lit muzzle,
  dark-rimmed amber eyes with highlights, one ear up and one flopped,
  whiskers, teeth tips at the lip line, grey lower lip edge.
- `mouth-speech`: a genuinely intermediate half-open mouth — a dark opening
  below the lit muzzle with the lower teeth against it.
- `face-glasses`: dark frames resting over the eyes, bridge on the stop,
  temples at the head, no floating gap. t005/t006 kept measures still hold.