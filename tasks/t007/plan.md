# t007 plan: Rig and poses

What changes:

- New `src/dog/rig.js`: an `Object3D` joint hierarchy (root → spine → chest →
  neck → head → jaw/ears; four two-segment legs; three-segment tail) that
  re-parents the existing t004/t005 body and face meshes under posed nodes.
  The marking pass already handles nested meshes; the face/glasses/jaw keep
  their parenting under the head joint.
- A pose table of joint-angle targets — stand, sit, lie, curled nap, sprawl
  nap — blended with easing. `debug.setPose(name)` starts an eased transition;
  the default state stays "stand" so t004/t005 kept views are untouched
  (no retirements expected).
- Procedural life layers driven only by the sim clock: breathing (rib/chest
  rise), idle head motion, tail motion, and occasional seeded ear/paw
  twitches. Poe stays in place across poses, so the static camera presets
  keep framing him.

Risks:

- Re-parenting meshes under joints can detach or double-transform the face,
  glasses or jaw; the draft's face kept view will catch it.
- Idle motion must stay small so the face close-up kept view does not drift
  out of its regions.
- Poses must read as natural silhouettes (sit = upright chest, rear on the
  floor; lie = low horizontal body); the screenshots are the judge.

Result: he stands by default, eases between stand/sit/lie/curl/sprawl when
asked, and ribs/tail/head keep moving with occasional twitches, all
reproducible under `step()`.

## Hook contract for the checks (not yet in the build)

- `window.__demo.poe.pose()` → fresh snapshot `{name, blend}`: `name` is the
  current pose target, one of `"stand" | "sit" | "lie" | "curl" | "sprawl"`;
  `blend` is 0..1 progress toward it (1 = settled). Initial: stand, 1.
- `window.__demo.debug.setPose(name)` — begin an eased transition to the
  named pose; `pose().name` becomes the target at once and `blend` runs 0→1.
- `window.__demo.poe.rig()` → fresh snapshot `{legs, legSegments,
  tailSegments, spine, chest, neck, head, jaw, ears}`: leg count, segments
  per leg and per tail segment, and booleans for the spine/chest/neck/head/
  jaw/ear joints.
- `window.__demo.poe.life()` → fresh snapshot (new object per call, never a
  live reference) `{breathing, tail, head, twitches}`: current values of the
  procedural layers — `breathing` rib rise, `tail` tail motion, `head` idle
  head motion (all numbers that vary continuously with sim time), and
  `twitches` the cumulative count of ear/paw twitch events (grows over time,
  in any pose).
- `debug.restart()` (exists) must also reset pose to stand/blend 1 and the
  life layers to their t=0 values, so a replayed step sequence reproduces
  identical values.