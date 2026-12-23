# t015 changes: button panel, keys, and touch layout

What changed:

- `src/ui.js` — the control panel. An always-visible dock in the top-right
  corner holds `#panel-toggle` (show/hide) and `#mute` (speaker icon,
  toggles the master gain); below it `#panel` holds one button per
  behaviour (`data-action`: nap, run, scratch, stretch, philosophy), each
  calling `poe.setBehavior` — the same path as `debug.setBehavior`, so a
  button press never double-fires as a tap on Poe. Keys `Digit1`-`Digit5`
  trigger the same behaviours and `KeyM` mutes. Buttons act on
  `pointerdown` (mouse, touch and pen alike); `ui=0` hides the whole
  cluster. `ui().panelVisible` is now the real visibility.
- `src/index.html` — CSS for the cluster: translucent serif buttons fixed
  top-right (clear of the bottom ticker band), min 46 px, thumb-sized
  (52 px) under `@media (pointer: coarse)`; the panel hides with
  `display: none`. Everything stays inside the window in portrait and
  landscape; the page never scrolls.
- `src/main.js` — wires the panel's buttons to the behaviour machine
  (`getPoe`) and adds `debug.setPanelVisible(bool)` so checks never depend
  on the default state (the panel is visible by default).

What the screenshots show:

- `panel-run` / `panel-keys`: the panel and the run key make Poe run; the
  room is still drawn in the middle.
- `panel-toggle` / `panel-mute`: the toggle hides and re-shows the panel;
  the mute button mutes and unmutes (icon flips).
- `panel-philosophy`: the philosophise button enters philosopher mode —
  face close-up, glasses, ticker band at the bottom, panel clear of it.
- `phone-panel` / `tablet-fit` (WebKit device views): tapping the run
  button makes Poe run; every visible panel button is at least 44 px, the
  panel fits inside the window, the page does not scroll.
- `phone-ticker`: during a quote on a phone the panel toggles hide/show
  and stays clear of the ticker band.