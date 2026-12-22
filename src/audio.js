// Generated sound (t013): every sound in the demo is synthesised here with
// the Web Audio API — nothing is loaded. A faint cosy room tone runs under
// everything once audio has started; the one-shot sounds (snore, paw steps,
// scratching, huffs/yawns/snorts and the quiet mumble woofs of the quotes)
// are requested by the behaviours and the philosopher session as their
// rhythms pass, through emit().
//
// A master gain implements mute. The AudioContext is created and resumed on
// the first pointer interaction (unlock(), from a window-level pointerdown /
// touchend); before that — and while muted — events are still logged from
// sim time, so the rhythm of the sounds is observable without any audio.

const EVENT_CAP = 200; // recent events kept, oldest first
const MASTER_LEVEL = 0.9; // the master gain's value while audible

export function createAudio() {
  let ctx = null; // AudioContext, created on the first pointer interaction
  let master = null; // master gain: everything runs through it
  let white = null; // shared noise buffers (white for one-shots, ...)
  let brown = null; // ...brown (integrated) for the warm room tone
  let roomTone = false; // the ambient layer is running
  let muted = false;
  let events = []; // {name, t} of one-shot sounds, oldest first

  // --- the event log ------------------------------------------------------

  // Log a one-shot sound event at sim time `t` and, once audio has started
  // and is unmuted, play it. Logging happens whether or not a context exists
  // and whether or not muted, so the checks see the sounds' rhythm from sim
  // time; names: snore, paw, scratch, huff, yawn, snort, mumble, woof.
  function emit(name, t) {
    events.push({ name, t });
    if (events.length > EVENT_CAP) events.shift();
    if (ctx && !muted) play(name);
  }

  function setMuted(on) {
    muted = !!on;
    // Immediate: the gain goes to 0 (or back to level) within the call.
    if (master) master.gain.value = muted ? 0 : MASTER_LEVEL;
  }

  function reset() {
    // Sim time rewound (debug.restart): the log goes with it.
    events = [];
  }

  function state() {
    return {
      muted,
      masterGain: master ? master.gain.value : muted ? 0 : MASTER_LEVEL,
      contextState: ctx ? ctx.state : null,
      roomTone,
      events: events.slice(),
    };
  }

  // --- the context --------------------------------------------------------

  // Create and resume the AudioContext; safe to call on every pointer
  // interaction (mouse, touch and pen all fire pointerdown). Wrapped: a
  // browser without Web Audio simply runs the demo silent.
  function unlock() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : MASTER_LEVEL;
        master.connect(ctx.destination);
        makeNoise();
        startRoomTone();
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) {
      ctx = null;
      master = null;
      roomTone = false;
    }
  }

  function makeNoise() {
    const len = Math.floor(ctx.sampleRate * 3);
    white = ctx.createBuffer(1, len, ctx.sampleRate);
    brown = ctx.createBuffer(1, len, ctx.sampleRate);
    const w = white.getChannelData(0);
    const b = brown.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const r = Math.random() * 2 - 1;
      w[i] = r;
      last = (last + 0.02 * r) / 1.02;
      b[i] = last * 3.5;
    }
  }

  // --- the room tone ------------------------------------------------------

  // A faint, cosy bed under everything: brown noise low-passed to a soft
  // rumble, swelling very slowly so it never sits quite still.
  function startRoomTone() {
    const src = ctx.createBufferSource();
    src.buffer = brown;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const g = ctx.createGain();
    g.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const amt = ctx.createGain();
    amt.gain.value = 0.014;
    lfo.connect(amt).connect(g.gain);
    src.connect(lp).connect(g).connect(master);
    src.start();
    lfo.start();
    roomTone = true;
  }

  // --- one-shot sounds ----------------------------------------------------

  // A noise source starting at t0 from a random offset, so repeats never
  // phase together.
  function noiseSrc(t0, rate) {
    const s = ctx.createBufferSource();
    s.buffer = white;
    if (rate) s.playbackRate.value = rate;
    s.start(t0, Math.random() * 1.4);
    return s;
  }

  // A gain envelope: silence, linear attack to `peak`, exponential decay.
  function envGain(t0, attack, decay, peak) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0004, t0 + attack + decay);
    return g;
  }

  function play(name) {
    const t0 = ctx.currentTime + 0.02; // a hair of scheduling slack
    if (name === 'snore') snore(t0);
    else if (name === 'paw') paw(t0);
    else if (name === 'scratch') scratchS(t0);
    else if (name === 'huff') huff(t0);
    else if (name === 'yawn') yawnS(t0);
    else if (name === 'snort') snort(t0);
    else if (name === 'mumble') mumble(t0);
    else if (name === 'woof') woof(t0);
  }

  // A snore: breathy filtered noise swelling and catching over ~2.4 s (the
  // nap's breathing rhythm), with a low growl under it.
  function snore(t0) {
    const dur = 2.4;
    const src = noiseSrc(t0);
    src.loop = true;
    src.stop(t0 + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    lp.Q.value = 0.8;
    const g = envGain(t0, 0.7, 1.5, 0.2);
    // The catch in the breath: a slow wobble over the swell.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 1.3;
    const amt = ctx.createGain();
    amt.gain.value = 0.08;
    lfo.connect(amt).connect(g.gain);
    lfo.start(t0);
    lfo.stop(t0 + dur);
    src.connect(lp).connect(g).connect(master);
    // A low rumble under the noise.
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(56, t0);
    osc.frequency.linearRampToValueAtTime(44, t0 + dur);
    const og = envGain(t0, 0.8, 1.4, 0.06);
    osc.connect(og).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur);
  }

  // A paw step: a soft, short tap on the floor.
  function paw(t0) {
    const src = noiseSrc(t0, 0.9 + Math.random() * 0.25);
    src.stop(t0 + 0.09);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700 + Math.random() * 400;
    const g = envGain(t0, 0.004, 0.06, 0.09 + Math.random() * 0.04);
    src.connect(lp).connect(g).connect(master);
  }

  // A scratch sweep: a dry, fast-scraping burst.
  function scratchS(t0) {
    const dur = 0.3;
    const src = noiseSrc(t0, 0.95 + Math.random() * 0.1);
    src.stop(t0 + dur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1600 + Math.random() * 500;
    bp.Q.value = 0.9;
    const g = envGain(t0, 0.02, 0.26, 0.07);
    // The scrape texture: a fast rattle over the sweep.
    const lfo = ctx.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 26;
    const amt = ctx.createGain();
    amt.gain.value = 0.035;
    lfo.connect(amt).connect(g.gain);
    lfo.start(t0);
    lfo.stop(t0 + dur);
    src.connect(bp).connect(g).connect(master);
  }

  // A small huff: a quick, warm exhale.
  function huff(t0) {
    const src = noiseSrc(t0);
    src.stop(t0 + 0.4);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520 + Math.random() * 120;
    const g = envGain(t0, 0.03, 0.33, 0.13);
    src.connect(lp).connect(g).connect(master);
  }

  // A yawn: a long, falling breath.
  function yawnS(t0) {
    const dur = 1.0;
    const src = noiseSrc(t0);
    src.stop(t0 + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(850, t0);
    lp.frequency.exponentialRampToValueAtTime(260, t0 + dur);
    const g = envGain(t0, 0.35, 0.6, 0.1);
    src.connect(lp).connect(g).connect(master);
  }

  // A snort: two quick nasal bursts.
  function snort(t0) {
    for (const [dt, peak] of [
      [0, 0.14],
      [0.17, 0.1],
    ]) {
      const src = noiseSrc(t0 + dt);
      src.stop(t0 + dt + 0.11);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 640 + Math.random() * 160;
      bp.Q.value = 1.8;
      const g = envGain(t0 + dt, 0.008, 0.09, peak);
      src.connect(bp).connect(g).connect(master);
    }
  }

  // A soft woof: the tap-on-the-body bark — a low, short, warm call, a
  // touch crisper than the mumble.
  function woof(t0) {
    const dur = 0.16;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(148 + Math.random() * 18, t0);
    osc.frequency.exponentialRampToValueAtTime(72, t0 + 0.11);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const g = envGain(t0, 0.01, 0.13, 0.12);
    osc.connect(lp).connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur);
    // The breath of the bark: a soft noise chiff over it.
    const src = noiseSrc(t0);
    src.stop(t0 + dur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 700;
    bp.Q.value = 0.8;
    const ng = envGain(t0, 0.008, 0.1, 0.035);
    src.connect(bp).connect(ng).connect(master);
  }

  // A mumble woof: a quiet, low, soft bark — the sound of him "speaking" a
  // quote, felt more than heard.
  function mumble(t0) {
    const dur = 0.17;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(104 + Math.random() * 14, t0);
    osc.frequency.exponentialRampToValueAtTime(76, t0 + 0.13);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 330;
    const g = envGain(t0, 0.012, 0.14, 0.085);
    osc.connect(lp).connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur);
    // A breath of noise under it so it reads as a woof, not a beep.
    const src = noiseSrc(t0);
    src.stop(t0 + dur);
    const nlp = ctx.createBiquadFilter();
    nlp.type = 'lowpass';
    nlp.frequency.value = 500;
    const ng = envGain(t0, 0.01, 0.12, 0.022);
    src.connect(nlp).connect(ng).connect(master);
  }

  return { emit, setMuted, unlock, reset, state };
}