# Changes: t005 — Poe's face

- New `src/dog/face.js` + `src/dog/faceparts.js`: the showpiece face under
  a `head` node (so a later rig can pose it). Modelled parts: deformed
  skull with brow/cheek ridges and a flat crown; grey-brown muzzle with
  whisker pads; large dark slate nose with nostril dents; dark-rimmed
  amber-brown eyes with pupils, dark grey rims and catchlight highlights;
  brow and forehead wrinkle ridges as thin tubes lying on the skull;
  folded rose ears built from curled, cupped extruded petals — one stands
  up with the tip folded over, one flops down against the near side of the
  head; whisker tubes; a mouth with a dark interior, upper lip seam and a
  jaw pivot node (`jaw`) carrying the lower jaw, grey-tinged lower lip,
  four lower teeth whose tips show in the mouth line when relaxed, and a
  tongue.
- Coat markings extended in `src/dog/model.js`: the same one vertex-colour
  pass now paints the grey-brown muzzle, grey lower lip, greyer chin and a
  faint pale stripe between the eyes (counted, so `face().stripe` is
  honest). The pass uses group-relative world matrices so the nested face
  meshes paint in dog space; the ears paint their own inner/outer colours.
- Jaw dynamics: `debug.setJawOpen(x)` sets a target and `step()` blends
  the jaw pivot towards it (0 closed .. 1 wide open); the jaw rests closed.
- New `cam=face` camera preset: close, slightly three-quarter front
  close-up centred on the face on the lamp-lit side, with room around it.
- `window.__demo.poe` gains `face()` (which features are modelled, eye /
  whisker / tooth counts, ear poses) and `jaw()` (`{exists, open}`).
- Screenshots: `face-closeup` shows a detailed pitbull face — muzzle,
  slate nose, rimmed amber eyes with highlights, wrinkled brow, pale
  stripe, one flopped and one up rose ear, whiskers and lower teeth at the
  relaxed mouth, warm against the dim room; `jaw-open` shows the mouth
  gapping with the teeth riding on the dropped jaw. Body and wide views
  still read as Poe with the new face in frame.
- `harness check` and `harness check --all`: PASS; frame time 2.1 ms.