# Lessons

- In three.js `Object3D.add()` removes a child from its previous parent:
  adding meshes to a Group that is never added to the scene orphans them
  (they render nothing) while a `mesh.parent` probe still reports truthy.
- `harness check --draft` writes the `<view>-annotated.png` overlay (and
  region zoom crops) only for views that declare region or pixel measures;
  probe-only views get the plain screenshot.
- A check view accepts at most 12 probes; the draft rejects a view with
  more as INVALID before running anything.
- The `minTexture` region measure reports mean neighbouring-pixel
  brightness difference in 0-255 levels, not 0-1: flat smooth shading
  stays below about 1 while a textured surface measures a few levels, so
  thresholds like 0.05 cannot separate textured from flat.
- Vertex-colour painting in a group's local space must use group-relative
  world matrices once meshes are nested under posed nodes: after
  `group.updateMatrixWorld(true)`, transform by `inv(group.matrixWorld) *
  mesh.matrixWorld`; a mesh's own `.matrix` is only its local-parent pose.
- `ExtrudeGeometry`'s bevel extends beyond the extrusion depth on both
  sides (z runs from -bevelThickness to depth+bevelThickness), so deciding
  which face is "inner" must compare against the mid-plane, not 0/depth.
- `harness check --draft <file>` also runs a sample of the regression views
  (the last accepted tasks' plus a rotating selection) and the default view,
  not just the draft's own views; `--all` runs every one.
- When chaining segments under joints with rest rotations, build each
  segment mesh with the cumulative rest orientation (base at the joint,
  extending +y): baking the bend into the mesh instead leaves gaps at the
  joints once the joints rotate.
- A limb mesh centred under a joint (hanging below the knee) detaches from
  the body mass when the hip pitches: only geometry spanning joint-to-
  joint (hip to knee) stays joined in a posed fold.
- Vertex-colour painting writes a `color` attribute per mesh's geometry: two
  meshes sharing one BufferGeometry cannot carry different paint — the later
  pass overwrites the shared attribute, so the first mesh's paint silently
  disappears while vertex counters recorded during its pass still report it.
- Object3D.updateMatrixWorld(force) refreshes an object and its descendants
  but not its ancestors: before raycasting against a nested scene (e.g. a
  fit measurement from an info() hook), call updateWorldMatrix(true, true)
  on the subtree root so parent transforms are current too.
- When a jaw pivot opens, the jaw's own lit top surface faces the camera and
  occludes any dark mouth interior fixed to the head; parenting the dark
  mouth floor to the jaw pivot is what makes an open mouth read dark.
- Polling a state getter at fixed intervals cannot prove "never the same
  state twice in a row": one 40 s stint and two consecutive identical picks
  sample identically, so a no-immediate-repeats rule needs the machine to
  expose its own pick log.
- `harness check --draft` prints each region's measured mean rgb, brightness,
  texture and the measured comparison difference (e.g. "differs by 2 from
  rgb(...)"), so a comparison's baseline is visible from the current build
  before the feature exists.
- (machine) The project has no `node_modules`, so node cannot resolve the
  bare `three` specifier in `src/` modules. The installed library lives at
  `/opt/llm-harness/node_modules/three`; a `module.register()` resolve hook
  mapping `three` to its `build/three.module.js` lets scratch scripts
  unit-test `src/` modules (camera maths, easing) in node without a browser.
- `harness check --view <names>` writes its screenshots to
  `scratch/checks/<task>/partial/shots/` and REPLACES that directory on every
  run; `--all` uses `full/`. To look at several views' shots side by side,
  run them in one invocation.
- A DOM element hidden with `opacity: 0` still lays out: `offsetLeft`,
  `offsetWidth`, `clientWidth` and `getBoundingClientRect()` return real
  values, so UI can stay invisible in screenshots (a `ui=0`-style flag) while
  checks still measure its geometry.
- A failed view action (e.g. `click`/`tap` on a selector that matches no
  element yet) does not abort the view: its probes, screenshot and regions
  still run, so a draft can place and verify regions before the feature
  exists.
- (machine) In the harness's Chromium an AudioContext created inside a
  trusted `pointerdown` handler reports `state === "running"` immediately;
  `ctx.resume()` completes asynchronously, so never gate on the state right
  after calling resume().
- Check probe values are truncated to ~150 characters in the printed output
  and in result.json, so a JSON-string probe hides its tail; numeric probes
  print in full — use those for diagnostics.
- The harness's `click`/`tap` actions deliver real pointer events: a
  `pointerdown` listener on a DOM control fires for both mouse clicks and
  device taps, so pointerdown-only controls work for every input; adding a
  `click` listener too fires a second time from the click synthesised
  after a tap (a toggle would flip twice).
