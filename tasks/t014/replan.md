# Replan after t014

t014 (start screen and tapping Poe) was accepted on attempt 1; its verdict
and attempt log reveal nothing a pending task must handle (the odd-looking
tap-nap frame was a camera perspective, not a bug).

- `worklist.md`: unchanged. The only pending task, t015 (button panel, keys,
  touch layout), is still fully outstanding — the build has the mute *state*
  (t013) and the `ui()` hook, but no panel, buttons, keyboard shortcuts or
  mute button UI (`ui.js` still reports `panelVisible: false`). Its
  dependency on t014 is now done.
- `approach.md`: added the two t014 pieces it was missing — the `dog/react.js`
  module and the `poe.reaction()` getter (`{name, t}`, null before the first
  tap).
- `LESSONS.md`: unchanged; all lessons are platform/harness facts, still
  true, well under the limit.
- `questions.md`: does not exist; no owner notes to apply.