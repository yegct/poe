# Attempt log: t006 glasses

- Session start: read AGENTS/approach/LESSONS/machine profile/plan/checks,
  src (main, model, face, faceparts, sim, lighting) and the t005 face
  close-up shot. Eyes sit at ~(0.37,0.38) and ~(0.54,0.40) on screen in
  cam=face; the locked check's eye-band region (0.33-0.60, 0.32-0.47) and
  forehead compare region (0.48-0.62, 0.23-0.31) match that layout.
- Built src/dog/glasses.js: extruded rounded-rect rims (toed back ±0.4 rad
  about y), tube bridge on the stop, tube temples sweeping back to the ears,
  two silver sphere studs at the hinges (metalness 0.95, envMapIntensity
  2.2). Appear = damped spring on scale/position/roll (0.9 s), disappear =
  shrinking shiver (0.55 s), both off the sim clock. Parented under
  face.headNode from model.js; all meshes castShadow (t004's all-cast probe
  traverses the whole dog group).
- Wired poe.glasses()/glassesInfo()/debug.setGlasses in model.js + main.js.
- Next: run the three t006 views, look at annotated shots, tune seating.
- First run of the three views: all probes/regions passed, but the zoomed
  crop showed two seating faults: the hinge studs were buried inside the rim
  band volume (invisible, though the mesh-count probe passed), and the bridge
  floated above the stop. Studs moved onto the rim outer faces (half proud),
  bridge lowered onto the stop, rim toe 0.4 -> 0.35 rad.
- Re-run + crop: silver stud reads as metal at the near hinge, bridge seated.
- `harness check`: PASS (banked). `harness check --all`: PASS, all kept
  regression views unchanged (t005 face close-up mean rgb identical: glasses
  are hidden by default). Wrote changes.md. No new platform lessons: nothing
  about three.js/browser/harness behaved unexpectedly.