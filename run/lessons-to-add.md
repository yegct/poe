# Lessons to add to the machine profile

The model marked these lessons `(machine)` in `LESSONS.md`: facts about this
machine, its driver or the pinned three.js version. Check each one; paste
those that hold into the machine profile,
`machines/framework13-strix-point.md`, under the section that fits, and
leave out the others (see "Promoting machine facts" in the harness
INSTRUCTIONS.md).

- The project has no `node_modules`, so node cannot resolve the bare `three`
  specifier in `src/` modules. The installed library lives at
  `/opt/llm-harness/node_modules/three`; a `module.register()` resolve hook
  mapping `three` to its `build/three.module.js` lets scratch scripts
  unit-test `src/` modules (camera maths, easing) in node without a browser.
- In the harness's Chromium an AudioContext created inside a trusted
  `pointerdown` handler reports `state === "running"` immediately;
  `ctx.resume()` completes asynchronously, so never gate on the state right
  after calling resume().
