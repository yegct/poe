# t011 replan

No worklist changes. t011 (directed camera) was accepted with all views
passing and no regressions; the follow-pan caveat was verified by the
implementer's node test and judged consistent with the design, so nothing a
pending task must handle was revealed. No owner notes, no skipped tasks.

Pending tasks t012–t015 remain valid and correctly ordered; their dependencies
(t006, t009, t010, t011, t017) are all done and their estimates are in range.

`questions.md` does not exist, so there was nothing to mark answered.
`LESSONS.md` (3620 chars) contains only platform facts, nothing to prune.

Only `approach.md` was updated: it already described `camera/director.js`, but
its `window.__demo` surface section predated t011, so I added the two new hooks
t011 introduced — `cameraInfo()` (getter) and `debug.cameraShot(name)` (setter)
— and noted that `debug.restart()` also resets the director. This keeps the
documented API accurate for t012, which will drive the face/wide glides for
philosopher mode. No code changed.
