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
- `harness check --draft <file>` also runs every regression view and the
  default view, not just the draft's own views (useful, but slower than
  expecting draft-only).
