# Plan t013: Generated sound

## What changes

- New `src/audio.js`: everything synthesised with the Web Audio API — a faint
  cosy room tone (continuous layer), snore (filtered noise with a slow LFO,
  on the nap's breathing rhythm), paw steps (on the run's gait), scratching
  sounds (per scratch sweep), small huffs/yawns/snorts (one per quiet-extra
  pass), and quiet low mumble woofs/huffs during philosopher quotes (roughly
  one every few words, on the word-opening beats t012 already gives the
  mouth). A master gain node implements mute; the AudioContext is created and
  resumed on the first pointer interaction (a window-level `pointerdown`).
- Wiring: the behaviour modules (nap, run, scratch, extras) and the
  philosopher session request sounds from `audio.js` as their rhythms pass;
  `main.js` exposes `window.__demo.audio()` and `debug.setMuted(bool)`.
- No visual change: no regions can see sound, so this task is checked with
  probes on the audio hook. No earlier kept view measures anything this task
  changes, so no retirements.

## Risks

- The check views for nap/run/scratch/extras never click, so sound events
  must be **logged from sim time even when no AudioContext exists yet** (the
  contract says so); if event logging were gated on a running context, every
  behaviour view would see an empty log.
- Mumble sounds must ride the existing word-opening mouth beats, not add new
  mouth motion — t012/t017 kept views measure the jaw, and the mouth must
  not change.
- Muting must reach zero gain promptly (the probe reads the gain right
  after muting, with only a few small steps in between).

## What the result should look like

Nothing on screen changes. Audibly: a faint room tone under everything;
snoring while Poe naps on the couch; paw steps while he runs; scratching
while he scratches; a huff/yawn/snort per quiet extra; and quiet mumbles
every few words while he "speaks" a quote. The mute button (t015) will call
the same path this task wires.

## Hook contract (what the checks use that the build lacks)

- `window.__demo.audio()` → `{muted, masterGain, contextState, roomTone, events}`:
  - `muted`: boolean, current mute state (starts `false`).
  - `masterGain`: number, the master gain's current value — `0` when muted,
    `> 0` when audible. Muting takes effect immediately (set the gain to 0
    within the `setMuted` call or a few ms; no long fade).
  - `contextState`: the AudioContext's `state` string, or `null` before the
    first pointer interaction has created it.
  - `roomTone`: `true` once the ambient room-tone layer is running (after
    the context exists); `false` before.
  - `events`: recent one-shot sound events, oldest first, capped (~200).
    Each is `{name, t}` with `t` the sim time in seconds, and `name` one of
    exactly: `snore`, `paw`, `scratch`, `huff`, `yawn`, `snort`, `mumble`.
    Events are logged when the sim schedules them, **whether or not an
    AudioContext exists and whether or not muted**.
- Event granularity: `snore` once per snore breath while napping; `paw` once
  per footfall while running; `scratch` once per scratch sweep; one of
  `huff`/`yawn`/`snort` per quiet-extra pass (which one per extra is the
  implementer's choice); `mumble` roughly once every few words of a quote
  (not once per syllable).
- `window.__demo.debug.setMuted(bool)` — toggles mute via the master gain
  (already listed in approach.md; the t015 button will reuse it).
- First `pointerdown` anywhere on the page creates and resumes the
  AudioContext (works for mouse, touch and pen; under `harness=1` the
  context is allowed to run).