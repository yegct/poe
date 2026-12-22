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