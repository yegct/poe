# t011 changes

New module `src/camera/director.js` plus wiring in `src/main.js`; no other
source changed.

- **Directed camera.** The default view (and `cam=wide`) is now the
  director's wide shot: the same slightly raised framing of couch, ottoman
  and rug as before, but it drifts slowly around its base pose (a gentle
  (1-cos) breath per axis, zero motion at t=0 so earlier kept views of the
  default view are unaffected). The drift path over 10 s measures 0.24
  (the check wants 0.1..3).
- **Glides.** `debug.cameraShot('face'|'wide')` blends the camera between
  the wide shot and the `cam=face` close-up over ~2.2 s with smootherstep
  easing; `cameraInfo().shot` reports the current shot. The static
  `cam=sofa|ottoman|body|face|side|run` presets remain instant placements
  (the director stands down while they hold, but still adapts the fov).
- **Follow shift.** While in the wide shot the director watches Poe's
  screen position; if he leaves a margin box it eases a bounded pan (target
  plus half the position, capped at 1.2 m, 1.4 s time constant) that keeps
  him in frame, and eases back out when he returns. `cameraInfo().following`
  reports it. The current run ring stays inside the frame, so it does not
  fire in the checks — verified working with a node test of the module
  (scratch/follow-test.mjs).
- **Portrait adaptation.** On screens narrower than 16:9 the vertical fov
  widens (keeping the horizontal field, capped at 65°) so couch, ottoman
  and rug stay in frame on a tall phone screen; the phone-portrait view
  measures fov 65 with both regions in frame.

Screenshots: `wide-drift` shows the cosy wide shot with the annotated
regions on couch/ottoman/rug; `glide-face` the face filling the frame like
`cam=face`; `glide-back` the room again; `portrait` the whole scene on a
tall screen; `follow-run` Poe running inside the drifting wide shot.