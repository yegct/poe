// The start screen (t014): a full-viewport overlay reading "Tap to meet
// Poe" over the dimmed room. Tapping or clicking it starts the demo and
// unlocks the audio (the window-level pointerdown in main.js already
// unlocks; begin() does too, so a tap that never reaches the window still
// starts the sound). Under plain `harness=1` the screen is skipped — the
// demo runs straight away — unless `start=1` forces it; `ui=0` hides it
// like the rest of the UI.
//
// The overlay is a DOM element (id `start`) so the checks can click or tap
// it by selector; it never scrolls and never catches browser gestures
// (touch-action: none, fixed to the viewport).

export function createUI({ harness, params, audio }) {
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

  return {
    // Whether the demo is running (the start screen never blocks a plain
    // harness run).
    started: () => started,
    // The ui() hook: started, the (future) panel's visibility and the mute
    // state the audio layer reports.
    state: () => ({
      started,
      panelVisible: false,
      muted: audio ? audio.state().muted : false,
    }),
  };
}