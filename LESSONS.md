# Lessons

- The `minTexture` region measure reports mean neighbouring-pixel
  brightness difference in 0-255 levels, not 0-1: in this project's
  scenes a mottled wall or the woven rug measures about 3-4, while flat
  smooth shading stays under about 0.5, so a threshold like 0.05 cannot
  separate textured from flat and thresholds belong around 0.5-1.