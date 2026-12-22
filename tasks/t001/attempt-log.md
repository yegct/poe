# t001 attempt log (attempt 1)

- Started: read prompt, plan, checks, approach.md, DESIGN.md, machine profile.
  src/ only had quotes.txt; nothing built yet.
- Plan: index.html (viewport meta, no-scroll CSS, canvas touch-action:none,
  HARNESS:BUNDLE marker); sim.js (mulberry32 + Clock with reset);
  main.js (ACES + sRGB renderer, hemisphere + directional light, circle
  floor, bobbing sphere subject; harness=1 -> time only via step();
  __demo: ready, frame, step, time, subject, camera, debug.restart).
- Subject position is a pure function of sim time so the determinism and
  movement checks pass by construction.
- First build passed all four locked views on the first `harness check`
  run (startup 0.1 s, frame time 0.51 ms); screenshots verified by eye:
  lit sphere on soft floor, region mean rgb(84,62,43), phone layout fits.
- `harness check --all` also PASS (no earlier tasks to regress).
- Wrote tasks/t001/changes.md and stopped. No LESSONS.md entries: nothing
  surprised me beyond AGENTS.md and the machine profile.