# Replan after t012

No changes to `worklist.md`. t012 was accepted on attempt 1 (`harness check
--all` passed, 28 views); there are no owner notes and no skipped tasks. The
verdict's minor notes (band reads darker than "translucent", a loose
description in `changes.md`) are explicitly not send-backs and no pending
task depends on them; t013/t014/t015 still match the design and their
dependencies (t009–t012) are all done. t012's mouth-during-quotes animation
is exactly what t013's mumble sounds ride on, so its description stands.

No new tasks: nothing t012 revealed that a pending task must handle, and the
auto-trigger's interaction with later checks is an implementation concern for
those tasks' own plan sessions.

`LESSONS.md` left as is (4121/8000 chars): every entry is a platform,
three.js or harness fact; no check-strategy lessons to prune.

`approach.md`: one fix — the `philosophy()` getter's documented shape was
missing the `total` field t012 actually returns (confirmed in
`src/philosopher.js`). `questions.md` does not exist and no notes arrived,
so there are no questions to mark answered.