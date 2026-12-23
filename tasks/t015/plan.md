# t015 plan: Button panel, keys, and touch layout

## What changes

`src/ui.js` grows the control panel: a small unobtrusive panel of buttons for
the behaviours (nap, run, scratch, stretch, philosophise) plus a mute toggle
and a show/hide toggle. Keyboard shortcuts do the same things on desktop. On
coarse pointers the buttons get larger tap targets (approach.md: ≥44 px) and
the panel sits clear of the ticker; CSS in `src/index.html` keeps panel,
ticker and buttons inside the window in portrait and landscape, with no
scrolling. `ui().panelVisible` becomes real (today it is a stub `false`), and
`main.js` gains a `debug.setPanelVisible(bool)` setter so checks can show the
panel regardless of the default state (the default — visible-but-unobtrusive
or collapsed — is the implementer's choice; the checks do not assume either).

## Risks

- The panel is new DOM over the scene: it must not cover the spot where
  t014's kept phone view taps Poe, nor block taps on Poe in general (a tap
  on a panel button must not leak to the canvas raycast). Kept views using
  `ui=0` are unaffected; `start-tap`/`tap-device` show the post-start UI, so
  panel placement is the implementer's to keep clear. No retirement: this
  task adds UI, it does not change what earlier measures see on purpose.
- Tapping a button while Poe runs must not also raycast a tap on him (the
  reaction would re-pick the activity and break the "button makes him run"
  probes). Button handlers stop propagation.
- Philosopher mode on a phone shows the ticker; the panel must stay clear of
  it — measured by rect comparison, not by predicted positions.

## What the result should look like

A small translucent panel in a corner (behaviour buttons + mute + toggle),
hidden when toggled, keys 1–5 and M doing the same on desktop; on a phone or
tablet the buttons are thumb-sized and the panel, ticker and buttons all fit
the window either way up.

## Hooks the checks use that the build doesn't have yet

- `#panel` — the panel container element; `#panel button[data-action=X]` for
  X in `nap`, `run`, `scratch`, `stretch`, `philosophy` — each click/tap
  makes Poe perform that behaviour (same path as `debug.setBehavior`).
- `#panel-toggle` — the show/hide button; always visible and clickable,
  whether the panel is shown or hidden.
- `#mute` — the mute toggle button; always visible and clickable; toggles
  `ui().muted`.
- `window.__demo.ui().panelVisible` — already exists (stub `false`); must
  become the real panel visibility.
- `window.__demo.debug.setPanelVisible(bool)` — new debug setter: shows or
  hides the panel immediately (used by checks so they never depend on the
  default state).
- Keyboard shortcuts (KeyboardEvent codes): `Digit1` nap, `Digit2` run,
  `Digit3` scratch, `Digit4` stretch, `Digit5` philosophise, `KeyM` mute.
- On the device views the checks measure that every visible `#panel button`
  is at least 44x44 px (the coarse-pointer tap targets), that `#panel`'s
  rect stays inside the window, and that `#panel` does not intersect
  `#ticker`'s rect while a quote is scrolling.