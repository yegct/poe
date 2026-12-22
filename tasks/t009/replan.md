# t009 replan

Reviewed after t009 (napping on the couch) was accepted on attempt 1.

No changes to the plan. Reasons:

- No new owner notes, and no task was skipped (all tasks so far are done,
  attempt 1).
- The verdict is clean and the attempt log shows no regressions; nothing t009
  revealed that a pending task must handle. The nap state machine
  (`dog/nap.js`) and the behaviour compositor in `behaviours.js` are exactly
  what the pending tasks build on: t010 extends the activity machine over the
  compositor, and t013/t014 use the nap-wake transition that now exists.
- `worklist.md` is left as it is (t010–t015, dependencies intact).
- `approach.md` already describes the nap behaviour and the behaviour machine;
  t009's split into `dog/nap.js` is an implementation detail, not a change of
  approach, so it is unchanged.
- `LESSONS.md` (2998 chars) holds only platform/harness/modeling facts — none
  are check-passing strategies and none are stale — so no pruning.
- No questions answered (no notes arrived), so `questions.md` is unchanged.
