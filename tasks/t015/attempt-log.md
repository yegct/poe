# t015 attempt log

## Attempt 1

Plan from the locked checks:

- `#panel` with `button[data-action=nap|run|scratch|stretch|philosophy]`;
  click/tap makes Poe do that behaviour (same path as `debug.setBehavior`).
- `#panel-toggle` and `#mute` must be visible in EVERY state (panel-mute
  clicks `#mute` without showing the panel first; the toggle is clicked
  while the panel is hidden) → both live in an always-visible dock OUTSIDE
  `#panel`, top-right corner.
- `ui().panelVisible` real; new `debug.setPanelVisible(bool)`.
- Keys Digit1-5 = the five behaviours, KeyM = mute.
- Device views: every visible `#panel button` >= 44x44, `#panel` rect inside
  the window, no page scroll, panel clear of `#ticker`.

Decisions:

- Corner: top-right. Checked every kept view's regions (scratch/
  kept-regions.mjs): none reaches x>0.75 & y<0.25, so the cluster cannot
  intersect a kept region; it is also clear of the bottom ticker band.
- Button handlers on `pointerdown` ONLY (proven pattern: t014's `#start`
  uses pointerdown and its click/tap actions pass). A click listener too
  would double-fire mute (pointerdown + synthesised click) and break
  panel-mute's two sequential clicks. Keyboard activation falls to the
  number keys / M, which the task provides.
- No time-based dedup: panel-mute clicks `#mute` twice ~tens of ms apart
  (steps are sim time, real time between actions is tiny) — any dedup
  window would eat the second click.
- Panel buttons min 46px base, 52px under `@media (pointer: coarse)` —
  passes the >=44 probe whether or not emulated WebKit matches the media
  query.
- Panel default: visible (small, translucent, cornered). Checks show it
  explicitly via setPanelVisible anyway.
- Philosophy button = `poe.setBehavior('philosophy')` (machine handles
  wake-then-session); ticker probe timing verified against T_QUOTE=2.8:
  phone-ticker probes at sim ~5.0 s, ticker fades in 2.8-3.3 s, session
  ends >= 7.6 s even for a short quote.

- Built panel + dock + keys; wired `getPoe` and `debug.setPanelVisible`.
- First run: all 8 t015 views passed (5 desktop + 3 WebKit device views).
  Screenshots checked: panel buttons legible and thumb-sized, dock
  SVG icons render, panel clear of the ticker on the phone, fits phone
  portrait and tablet landscape, philosopher view shows ticker + panel.
- `harness check`: PASS (saved). `harness check --all`: PASS, all 38
  regression views included; t014-tap-device still shows the tap landing
  on Poe with the panel default-visible in the corner.
- Done: changes.md written.