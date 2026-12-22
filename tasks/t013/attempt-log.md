# t013 attempt log

## Attempt 1

Plan: new `src/audio.js` (Web Audio synthesis + event log + master-gain mute +
unlock on first pointer interaction); behaviours emit events from sim time
(nap snore, run paw steps, scratch per sweep, extras per pass, philosopher
mumble on word-opening beats); `window.__demo.audio()` + `debug.setMuted`.

Key timings worked out from the locked checks:

- sound-nap: 80x0.25 = 20 s; nap state starts at t=4.75 (approach 2.1 + hop
  1.15 + settle 1.5). Snore period = NAP_BREATH_PERIOD (5.8 s), first snore
  1.2 s after settling -> events at ~5.95/11.75/17.55: 3 events, span ~11.6
  (min 2, span min 4). Syncing to the rig's absolute breath phase instead
  would give only 2 events in the window — too tight for a kept view.
- sound-run: 12 s; gait period = stride/speed ~ 0.44 s at speed -> ~4 paw
  events/cycle (one per leg landing, detected by gait-phase wrap). ~90 events,
  min 4.
- sound-scratch: 12 s; sweep period 0.865 s, gated on scratch ramp > 0.1
  (after the sit blend) -> ~12 events, min 3.
- sound-extra (yawn): 14 s; cycle 4.4+1.4; sound at phase 0.35 (jaw open) ->
  events at ~1.75/7.55/13.35, min 1.
- quote-mumble: quote 0 has 23 words; mumble every 3-4 words on word-opening
  beats (starts[i]) -> ~6-7 events, span ~12 s (min 5), count <= wc+3 ok.
- mute-gain: masterGain reported even without a context (muted ? 0 : 0.9);
  setMuted sets .value directly (immediate, probe reads within ms).
- pointer-start: context created in the pointerdown handler (user activation
  -> state "running" synchronously in Chromium); roomTone flag set
  synchronously in unlock().

Notes:

- scratch.update/extras.update only get dt; changed to (t, dt) so events can
  carry sim time (internal modules only, no checks call them directly).
- Event log must work with no AudioContext and while muted (checks never
  click except pointer-start).

## Result (attempt 1)

`harness check` and `harness check --all`: RESULT: PASS, first try, no
tuning needed. Measured: sound-nap 3 snores spanning 12 s; sound-run 104 paw
steps, 0 snores; sound-scratch 13 scratches, 0 paws; sound-extra 3 yawn
sounds; quote-mumble 7 mumbles spanning 7.25 s (quote 0 = 23 words);
mute-gain 0 when muted / 0.9 when unmuted; pointer-start context "running"
and room tone on after the click, frame time 2.09 ms with the room tone
running. Screenshots show the healthy scene (no visual change expected):
Poe napping on the couch, mid-trot on the run view, standing in the default
view; the quote-mumble shot (36 s in) shows him back on the couch because
the session had ended and the chooser picked a nap.