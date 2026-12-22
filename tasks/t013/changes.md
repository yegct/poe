# t013 changes: Generated sound

All sound is now generated in code with the Web Audio API (new `src/audio.js`);
nothing is loaded and nothing on screen changes.

What was built:

- A faint cosy room tone (brown noise, low-passed, slow swell) runs under
  everything once audio has started.
- One-shot sounds, synthesised per event: snore (filtered noise with a slow
  LFO and a low growl, once per nap breath), paw steps (soft taps, one per
  footfall of the run's trot), scratching (dry scrapes, one per sweep), and
  huffs/yawns/snorts for the quiet extras (one per pass: yawn sounds as the
  jaw opens, huff at the stretch/tilt peak, snort as the sniff starts), plus
  quiet low mumble woofs during quotes — one every few words, each landing
  exactly on the word-opening mouth beat t012 already drives (no extra mouth
  motion).
- A master gain implements mute: `debug.setMuted(bool)` sets it to 0 / 0.9
  immediately (the t015 mute button will reuse it).
- The AudioContext is created and resumed on the first pointer interaction
  (window-level `pointerdown`/`touchend`, so mouse, touch and pen all work);
  before that, and while muted, sound events are still logged from sim time.
- `window.__demo.audio()` reports `{muted, masterGain, contextState,
  roomTone, events}`; events are `{name, t}` with names snore, paw, scratch,
  huff, yawn, snort, mumble.

What the screenshots should show: nothing new — the task is audio-only, so
every view looks as before (Poe napping on the couch, mid-trot on the run
view, standing in the default view). The sound is verified by probes: 3
snores across a 20 s nap, 104 paw steps while running (none while
scratching), 13 scratch scrapes, 3 yawn sounds, 7 mumbles spread over the
quote, master gain 0 when muted and 0.9 when not, and the context "running"
with the room tone on after the first click. Frame time stays ~2.1 ms with
the room tone running.