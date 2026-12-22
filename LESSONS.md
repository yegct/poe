# Lessons

- In three.js `Object3D.add()` removes a child from its previous parent:
  adding meshes to a Group that is never added to the scene orphans them
  (they render nothing) while a `mesh.parent` probe still reports truthy.
- `harness check --draft` writes the `<view>-annotated.png` overlay (and
  region zoom crops) only for views that declare region or pixel measures;
  probe-only views get the plain screenshot.
- The `minTexture` region measure reports mean neighbouring-pixel
  brightness difference in 0-255 levels, not 0-1: in this project's
  scenes a mottled wall or the woven rug measures about 3-4, while flat
  smooth shading stays under about 0.5, so a threshold like 0.05 cannot
  separate textured from flat and thresholds belong around 0.5-1.