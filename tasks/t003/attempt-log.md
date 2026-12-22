# t003 attempt log (implement 1)

- Built `src/furniture.js` (couch, ottoman, table+book+mug, ball, procedural
  weave textures, world-scaled box-projected UVs via `weaveUV`) and wired
  `cam=sofa` / `cam=ottoman` presets + `__demo.furniture()` into `main.js`.
  First check: all probes pass; sofa-close and ottoman-close texture regions
  pass (~7); furniture-wide ottoman-vs-rug `differsFrom` FAILS by 18 (want
  25): dim mustard ottoman front (87,54,24) vs dark red rug (105,43,26).
- Bug found in sofa-close screenshot: throw meshes were added to a
  `throwBlanket` group that was never added to the scene, so three.js
  re-parented them out of the couch and they never rendered. Removed the
  group (meshes stay on the couch).
- Fix for the wide-view contrast: ottoman albedo mustard -> light oatmeal
  (0xcdbd97); on its dim front face it should now beat the rug by 35-40 in
  green/blue. Ottoman camera moved to front-right (0.9,0.95,2.9) so the
  open +x side of the room shell (dark background wedge) stays out of frame.
- Note: the t001 placeholder sphere hovers ~1 m above and 0.8 m behind the
  ottoman, so it appears at the top of any ottoman-centred frame and in the
  wide shot in front of the couch. The plan keeps it until t004 and leaves
  its wide-shot presence to the reviewer; the check regions avoid it.
- Weave polish: 8 px cells on a 256 px tile read as a coarse checkerboard
  at ~2 m; switched to 40 threads per 240 px tile with softer per-cell
  contrast (texture measures stayed 4.5-7.9, limit 0.8).
- Throw polish: an inner flap box read as a dark block beside the pillow,
  and the first drape panels had their thickness on the wrong axis (the arm
  sides face +/-x). Final throw: pad on the arm top plus one panel hanging
  down the outside, thin in x, wide in z.
- `harness check` and `harness check --all` both PASS (7 views; frame time
  ~2 ms at 1920x1200). Regression shots inspected: t002 corner and floor
  bands still lit/floor; no retirements needed.