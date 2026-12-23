# Run report

- Models: implementation `aillm/qwen4-35b` (per-step output limit 64,000 tokens); every other session `aillm/qwen4-35b` (64,000 tokens)
- Branch `qwen4-35b/run-1`; machine profile `framework13-strix-point`
- Harness: 789cb9b (from the start)
- Started 2026-12-21 18:00 MDT; finished 2026-12-22 19:17 MDT
- Preflight: gpu ANGLE (AMD, AMD Radeon 890M Graphics (radeonsi gfx1150 LLVM 20.1.2), OpenGL ES 3.2), text ok, image ok, ocSecs 6, tgTps 43.1, ppTps 558, ppTokens 981, nCtx 524288, ocOutput 64000, ocContext 300000
- Model time (sessions): 25.1 h; budget 67.0 h
- Tokens: 2,857,847 in, 2,344,676 out

## Outcome

- Initial plan: 15 tasks, 33.5 h estimated
- Tasks: 17 done, 0 skipped, 0 split; 2 added after planning (growth to 1.13x)
- Done tasks: 39.5 h estimated, 24.6 h actual in all sessions (ratio 0.62), of which 14.5 h implementation
- Send-backs by the reviewer: 0; rethinks: 0; checks corrected: 0; changes reverted by the guard: 0
- Earlier checks retired: t001-determinism "the scene advanced over 3 s of sim time" (by t004)
- Reaching for earlier runs' work (archive, other runs' git history): none seen
- Rewinds requested by notes: none
- Final reviews: round 1: done
- Time in checks: 45 min in all: 36 min in sessions (205 runs), 9 min by the runner (20 runs); the runner's longest 1 min (final-review, 32 views)
- Phones and tablets: the phone pass found no problems (a phone upright and turned, a tablet sideways and turned, touch input; WebKit, 7.4 s); screenshots in `scratch/checks/final-build/shots/mobile-*.png` (in this run's archive)
- Final build: frame time 2.05 ms median at 1920x1200 (limit 16.7 ms); startup 0.7 s (limit 15 s); all regression views pass

## Tasks

| Task | Title | Outcome | Estimate | Actual, all sessions | Implementation | Attempts | Send-backs | Notes |
|---|---|---|---|---|---|---|---|---|
| t001 | Page skeleton and test contract | done | 1 h | 30 min | 6 min | 1 | 0 |  |
| t002 | Room shell and evening light | done | 2 h | 1 h 7 min | 32 min | 1 | 0 |  |
| t003 | Furniture and small props | done | 2 h | 1 h 23 min | 51 min | 1 | 0 |  |
| t004 | Poe's body | done | 2.5 h | 1 h 14 min | 38 min | 1 | 0 |  |
| t005 | Poe's face | done | 3 h | 1 h 41 min | 1 h 12 min | 1 | 0 |  |
| t006 | Glasses | done | 1.5 h | 57 min | 22 min | 1 | 0 |  |
| t007 | Rig and poses | done | 2.5 h | 2 h 42 min | 2 h 14 min | 1 | 0 |  |
| t008 | Running laps around the ottoman | done | 2.5 h | 1 h 21 min | 47 min | 1 | 0 |  |
| t016 | Pit bull body model overhaul | done | 3 h | 1 h 41 min | 57 min | 1 | 0 |  |
| t017 | Face showpiece overhaul | done | 3 h | 1 h 47 min | 1 h 13 min | 1 | 0 |  |
| t009 | Napping on the couch | done | 2 h | 1 h 36 min | 1 h 3 min | 1 | 0 |  |
| t010 | Scratching, quiet extras, and activity choice | done | 2.5 h | 1 h 47 min | 1 h 2 min | 1 | 0 |  |
| t011 | Directed camera | done | 2 h | 1 h 6 min | 31 min | 1 | 0 |  |
| t012 | Philosopher mode and the quote ticker | done | 3 h | 1 h 50 min | 1 h 4 min | 1 | 0 |  |
| t013 | Generated sound | done | 3 h | 1 h 16 min | 33 min | 1 | 0 |  |
| t014 | Start screen and tapping Poe | done | 2 h | 1 h 28 min | 50 min | 1 | 0 |  |
| t015 | Button panel, keys, and touch layout | done | 2 h | 1 h 9 min | 34 min | 1 | 0 |  |

## Sessions by phase

| Phase | Sessions | Time | Tokens in | Tokens out | Timeouts | Overflows | Capped steps |
|---|---|---|---|---|---|---|---|
| initial-planning | 1 | 13 min | 14,557 | 21,906 | 0 | 0 | 0 |
| plan | 17 | 7 h 20 min | 650,751 | 672,968 | 0 | 0 | 0 |
| implement | 17 | 14 h 28 min | 1,345,953 | 1,377,258 | 0 | 0 | 0 |
| verdict | 17 | 1 h 45 min | 320,870 | 159,526 | 0 | 0 | 0 |
| replan | 17 | 1 h | 433,665 | 86,556 | 0 | 0 | 0 |
| final-review | 1 | 7 min | 34,528 | 9,802 | 0 | 0 | 0 |
| showcase | 1 | 13 min | 57,523 | 16,660 | 0 | 0 | 0 |

"Capped steps" hit the model's per-step output limit (opencode's `limit.output`: 64,000 tokens for implementation, 64,000 tokens for every other session): one long stretch of reasoning cut off before any action.

## Session statistics

- Sessions with statistics: 71; model requests (steps): 1,743; tool calls: 2,387; check runs: 205
- Reasoning: about 82% of the output (by characters)
- Largest context: 253,313 tokens; compactions: 1; longest single step: 20 min
- Generation speed, median of sessions: 29.3 tokens/s as the server measured it; 29.2 tokens/s of step time; prompt processing 487 tokens/s
- Speculative decoding (MTP): 59% of 2,458,719 drafted tokens accepted
- Implementation sessions: median time to the first code edit 23 min

## Open questions

None.

## Final LESSONS.md

> # Lessons
> 
> - In three.js `Object3D.add()` removes a child from its previous parent:
>   adding meshes to a Group that is never added to the scene orphans them
>   (they render nothing) while a `mesh.parent` probe still reports truthy.
> - `harness check --draft` writes the `<view>-annotated.png` overlay (and
>   region zoom crops) only for views that declare region or pixel measures;
>   probe-only views get the plain screenshot.
> - A check view accepts at most 12 probes; the draft rejects a view with
>   more as INVALID before running anything.
> - The `minTexture` region measure reports mean neighbouring-pixel
>   brightness difference in 0-255 levels, not 0-1: flat smooth shading
>   stays below about 1 while a textured surface measures a few levels, so
>   thresholds like 0.05 cannot separate textured from flat.
> - Vertex-colour painting in a group's local space must use group-relative
>   world matrices once meshes are nested under posed nodes: after
>   `group.updateMatrixWorld(true)`, transform by `inv(group.matrixWorld) *
>   mesh.matrixWorld`; a mesh's own `.matrix` is only its local-parent pose.
> - `ExtrudeGeometry`'s bevel extends beyond the extrusion depth on both
>   sides (z runs from -bevelThickness to depth+bevelThickness), so deciding
>   which face is "inner" must compare against the mid-plane, not 0/depth.
> - `harness check --draft <file>` also runs a sample of the regression views
>   (the last accepted tasks' plus a rotating selection) and the default view,
>   not just the draft's own views; `--all` runs every one.
> - When chaining segments under joints with rest rotations, build each
>   segment mesh with the cumulative rest orientation (base at the joint,
>   extending +y): baking the bend into the mesh instead leaves gaps at the
>   joints once the joints rotate.
> - A limb mesh centred under a joint (hanging below the knee) detaches from
>   the body mass when the hip pitches: only geometry spanning joint-to-
>   joint (hip to knee) stays joined in a posed fold.
> - Vertex-colour painting writes a `color` attribute per mesh's geometry: two
>   meshes sharing one BufferGeometry cannot carry different paint — the later
>   pass overwrites the shared attribute, so the first mesh's paint silently
>   disappears while vertex counters recorded during its pass still report it.
> - Object3D.updateMatrixWorld(force) refreshes an object and its descendants
>   but not its ancestors: before raycasting against a nested scene (e.g. a
>   fit measurement from an info() hook), call updateWorldMatrix(true, true)
>   on the subtree root so parent transforms are current too.
> - When a jaw pivot opens, the jaw's own lit top surface faces the camera and
>   occludes any dark mouth interior fixed to the head; parenting the dark
>   mouth floor to the jaw pivot is what makes an open mouth read dark.
> - Polling a state getter at fixed intervals cannot prove "never the same
>   state twice in a row": one 40 s stint and two consecutive identical picks
>   sample identically, so a no-immediate-repeats rule needs the machine to
>   expose its own pick log.
> - `harness check --draft` prints each region's measured mean rgb, brightness,
>   texture and the measured comparison difference (e.g. "differs by 2 from
>   rgb(...)"), so a comparison's baseline is visible from the current build
>   before the feature exists.
> - (machine) The project has no `node_modules`, so node cannot resolve the
>   bare `three` specifier in `src/` modules. The installed library lives at
>   `/opt/llm-harness/node_modules/three`; a `module.register()` resolve hook
>   mapping `three` to its `build/three.module.js` lets scratch scripts
>   unit-test `src/` modules (camera maths, easing) in node without a browser.
> - `harness check --view <names>` writes its screenshots to
>   `scratch/checks/<task>/partial/shots/` and REPLACES that directory on every
>   run; `--all` uses `full/`. To look at several views' shots side by side,
>   run them in one invocation.
> - A DOM element hidden with `opacity: 0` still lays out: `offsetLeft`,
>   `offsetWidth`, `clientWidth` and `getBoundingClientRect()` return real
>   values, so UI can stay invisible in screenshots (a `ui=0`-style flag) while
>   checks still measure its geometry.
> - A failed view action (e.g. `click`/`tap` on a selector that matches no
>   element yet) does not abort the view: its probes, screenshot and regions
>   still run, so a draft can place and verify regions before the feature
>   exists.
> - (machine) In the harness's Chromium an AudioContext created inside a
>   trusted `pointerdown` handler reports `state === "running"` immediately;
>   `ctx.resume()` completes asynchronously, so never gate on the state right
>   after calling resume().
> - Check probe values are truncated to ~150 characters in the printed output
>   and in result.json, so a JSON-string probe hides its tail; numeric probes
>   print in full — use those for diagnostics.
> - The harness's `click`/`tap` actions deliver real pointer events: a
>   `pointerdown` listener on a DOM control fires for both mouse clicks and
>   device taps, so pointerdown-only controls work for every input; adding a
>   `click` listener too fires a second time from the click synthesised
>   after a tap (a toggle would flip twice).

## Candidates for the machine profile

Lessons the model marked `(machine)`: facts about this machine, its driver or the pinned three.js version. They are also in [`run/lessons-to-add.md`](lessons-to-add.md), ready to paste: copy the ones that hold into the machine profile by hand (see "Promoting machine facts" in the harness INSTRUCTIONS.md).

- The project has no `node_modules`, so node cannot resolve the bare `three` specifier in `src/` modules. The installed library lives at `/opt/llm-harness/node_modules/three`; a `module.register()` resolve hook mapping `three` to its `build/three.module.js` lets scratch scripts unit-test `src/` modules (camera maths, easing) in node without a browser.
- In the harness's Chromium an AudioContext created inside a trusted `pointerdown` handler reports `state === "running"` immediately; `ctx.resume()` completes asynchronously, so never gate on the state right after calling resume().

## Files

- Final build: [`build/index.html`](../build/index.html)
- Smaller copy for sharing, loading three.js from a CDN: [`build/cdn/index.html`](../build/cdn/index.html) (146 KB instead of 1.4 MB; smoke-checked against the final build in 2.8 s).
- Showcase: [`showcase/notes.md`](../showcase/notes.md); [big-stretch.png](../showcase/shots/big-stretch.png), [body-markings.png](../showcase/shots/body-markings.png), [face-showpiece.png](../showcase/shots/face-showpiece.png), [nap-couch.png](../showcase/shots/nap-couch.png), [philosopher-quote.png](../showcase/shots/philosopher-quote.png), [phone-philosopher.png](../showcase/shots/phone-philosopher.png), [room-evening.png](../showcase/shots/room-evening.png), [run-laps.png](../showcase/shots/run-laps.png), [scratch-sit.png](../showcase/shots/scratch-sit.png), [start-screen.png](../showcase/shots/start-screen.png)
- Final reviews: [round 1](final-review-1.md)
- Per-task files (plans, checks, attempt logs, patches, verdicts, screenshots): `tasks/<id>/`
