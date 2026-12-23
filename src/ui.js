// The start screen (t014): a full-viewport overlay reading "Tap to meet
// Poe" over the dimmed room. Tapping or clicking it starts the demo and
// unlocks the audio (the window-level pointerdown in main.js already
// unlocks; begin() does too, so a tap that never reaches the window still
// starts the sound). Under plain `harness=1` the screen is skipped — the
// demo runs straight away — unless `start=1` forces it; `ui=0` hides it
// like the rest of the UI.
//
// The control panel (t015): a small unobtrusive cluster fixed to the top
// right, clear of the ticker band along the bottom. An always-visible dock
// holds the show/hide toggle and the mute button; the panel below it holds
// one button per behaviour (nap, run, scratch, stretch, philosophise). The
// number keys 1-5 trigger the same behaviours and M mutes, so desktop
// needs no pointer at all. Under `ui=0` the whole cluster is hidden (clean
// scene shots); on coarse pointers the CSS in index.html gives the buttons
// thumb-sized targets.
//
// The buttons act on `pointerdown` — the one event mouse, touch and pen
// all fire, and the pattern the start screen and the canvas raycast use.
// A tap's synthesised click is therefore not listened for (a second toggle
// would flip mute twice). A button press can never reach the canvas
// listener as a tap on Poe: the buttons are not inside the canvas, so the
// raycast cannot see them; the window-level audio unlock still hears them
// bubble, which is wanted.
//
// The overlay is a DOM element (id `start`) so the checks can click or tap
// it by selector; it never scrolls and never catches browser gestures
// (touch-action: none, fixed to the viewport).

export function createUI({ harness, params, audio, getPoe }) {
  const uiHidden = params.get('ui') === '0';
  // Show when forced (start=1) or in a real browser; skipped under a plain
  // harness run, and hidden entirely with ui=0.
  const wantStart = !uiHidden && (params.get('start') === '1' || !harness);
  let started = !wantStart;
  let el = null;

  if (wantStart) {
    el = document.createElement('div');
    el.id = 'start';
    const title = document.createElement('h1');
    title.textContent = 'Tap to meet Poe';
    const hint = document.createElement('p');
    hint.textContent = 'a small dog with big thoughts';
    el.append(title, hint);
    el.addEventListener('pointerdown', begin);
    // Safari's tap edge: a touchend that followed no pointerdown still
    // starts the demo (begin() is idempotent).
    el.addEventListener('touchend', begin);
    document.body.appendChild(el);
  }

  function begin() {
    if (started) return;
    started = true;
    if (el) el.style.display = 'none';
    if (audio) audio.unlock();
  }

  // --- the control panel (t015) -------------------------------------------

  // The behaviours the buttons and the number keys trigger, in key order
  // (Digit1..Digit5); each panel button carries its name as data-action.
  const ACTIONS = ['nap', 'run', 'scratch', 'stretch', 'philosophy'];
  const LABELS = {
    nap: 'Nap',
    run: 'Run',
    scratch: 'Scratch',
    stretch: 'Stretch',
    philosophy: 'Philosophise',
  };
  const KEYS = {
    Digit1: 'nap',
    Digit2: 'run',
    Digit3: 'scratch',
    Digit4: 'stretch',
    Digit5: 'philosophy',
  };

  const ICON_MENU =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const ICON_SOUND_ON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.7a4.6 4.6 0 0 1 0 6.6M19 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const ICON_SOUND_OFF =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  let panelVisible = false;
  let panelEl = null;
  let toggleEl = null;
  let muteEl = null;

  if (!uiHidden) {
    // The dock: the two buttons that stay visible whatever the panel does.
    const dock = document.createElement('div');
    dock.id = 'dock';

    toggleEl = document.createElement('button');
    toggleEl.id = 'panel-toggle';
    toggleEl.type = 'button';
    toggleEl.setAttribute('aria-label', 'Show or hide the control panel');
    toggleEl.innerHTML = ICON_MENU;

    muteEl = document.createElement('button');
    muteEl.id = 'mute';
    muteEl.type = 'button';
    muteEl.setAttribute('aria-label', 'Mute the sound');

    dock.append(toggleEl, muteEl);

    // The panel: one button per behaviour.
    panelEl = document.createElement('div');
    panelEl.id = 'panel';
    for (const name of ACTIONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.action = name;
      b.textContent = LABELS[name];
      panelEl.appendChild(b);
    }

    document.body.append(dock, panelEl);

    const act = (name) => () => {
      const poe = getPoe && getPoe();
      if (poe) poe.setBehavior(name);
    };
    const flipPanel = () => setPanelVisible(!panelVisible);
    const flipMute = () => {
      if (!audio) return;
      audio.setMuted(!audio.state().muted);
      renderMute();
    };

    for (const b of panelEl.querySelectorAll('button')) {
      const fire = act(b.dataset.action);
      b.addEventListener('pointerdown', fire);
    }
    toggleEl.addEventListener('pointerdown', flipPanel);
    muteEl.addEventListener('pointerdown', flipMute);

    // The same things from the keyboard on desktop.
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const name = KEYS[e.code];
      if (name) {
        e.preventDefault();
        act(name)();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        flipMute();
      }
    });

    renderMute();
    setPanelVisible(true); // shown by default: small, translucent, cornered
  }

  function renderMute() {
    if (!muteEl) return;
    const muted = audio ? audio.state().muted : false;
    muteEl.innerHTML = muted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    muteEl.setAttribute('aria-pressed', String(muted));
    muteEl.setAttribute('aria-label', muted ? 'Unmute the sound' : 'Mute the sound');
  }

  function setPanelVisible(on) {
    panelVisible = !!on;
    if (panelEl) panelEl.classList.toggle('hidden', !panelVisible);
    if (toggleEl) toggleEl.setAttribute('aria-expanded', String(panelVisible));
  }

  return {
    // Whether the demo is running (the start screen never blocks a plain
    // harness run).
    started: () => started,
    // Show or hide the control panel immediately (debug.setPanelVisible in
    // main.js), whatever its default state was.
    setPanelVisible,
    // The ui() hook: whether the demo has started, the panel's real
    // visibility, and the mute state the audio layer reports.
    state: () => ({
      started,
      panelVisible,
      muted: audio ? audio.state().muted : false,
    }),
  };
}