# t002 changes

New files:

- `src/room.js` — the room shell: an 18x18 m wood-plank floor, two 6 m
  walls meeting in a corner at (-3.5, -3.5), and a thin-box rug with a
  procedural basket-weave canvas texture (ochre border, pinstripes, fibre
  noise). Floor and plaster textures are painted on canvases at load
  (sRGB colour space, repeating, max anisotropy); planks tile seamlessly
  because a plank crossing the tile edge is drawn from a per-plank seed.
  Floor, walls and rug all receive shadows.
- `src/lighting.js` — the evening look: low hemisphere fill (cool dusk sky,
  warm dark ground), two warm lamp point lights (the key one at
  (-1.2, 3.0, -1.6) is the single shadow caster: 1024 PCF shadow map), and
  an off-screen TV glow point light at TV height on the right whose colour
  (three drifting anchors: cool blue, amber, teal) and intensity are pure
  sine functions of sim time, so `step()` reproduces the drift exactly.
  `RoomEnvironment` through `PMREMGenerator` at `environmentIntensity`
  0.16 gives metals something to read without lifting the mood. ACES tone
  mapping (from t001) stays.

`src/main.js` drops t001's placeholder lights and disc floor in favour of
these modules; the bobbing placeholder sphere stays (t004 replaces it) and
now casts shadows. New read-only getters: `room()`, `lighting()`,
`tvLight()`.

Screenshots: the default view shows a softly lit cosy corner — a warm lamp
pool on the left wall and corner, a darker warm floor with the woven rug,
the sphere's soft shadow falling across the rug, and a faint cool-to-warm
TV tint on the right-hand wall that visibly changes colour and strength
between the t=1 and t=30 screenshots. Probes confirm floor/two walls/rug
with a textured rug, ACES + PCF shadows with exactly one shadow caster,
the environment map, the hemisphere fill, two lamps, and the drifting TV
glow. Frame time 1.8 ms at 1920x1200; t001's contract and determinism
views still pass.