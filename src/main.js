// Entry point: renderer, scene, camera, resize, the animation loop and
// the test contract on window.__demo.
//
// Under harness=1 simulated time moves only through __demo.step(); the
// rAF loop keeps rendering but never advances the clock from real time.

import * as THREE from 'three';
import { Clock } from './sim.js';
import { buildRoom } from './room.js';
import { buildLighting } from './lighting.js';
import { buildFurniture } from './furniture.js';
import { buildPoe } from './dog/model.js';
import { createDirector } from './camera/director.js';
import { parseQuotes, createQuoteBag } from './quotes.js';
import { createTicker } from './ticker.js';
import { createPhilosopher } from './philosopher.js';
import { createAudio } from './audio.js';
import { createUI } from './ui.js';
import QUOTES_TEXT from './quotes.txt';

const params = new URLSearchParams(window.location.search);
const harness = params.has('harness');

// The generated sound (t013): everything synthesised, a master gain for
// mute. The AudioContext is created and resumed on the first pointer
// interaction (mouse, touch and pen all fire pointerdown; touchend covers
// Safari's tap edge) — before that the demo simply runs silent.
const audio = createAudio();
window.addEventListener('pointerdown', () => audio.unlock());
window.addEventListener('touchend', () => audio.unlock());

// The start screen (t014): "Tap to meet Poe" over the dimmed room; under a
// plain harness run it is skipped (the demo runs straight away) unless
// start=1 forces it. The control panel (t015) lives in the same module;
// getPoe wires its buttons to the behaviour machine once Poe exists.
const ui = createUI({ harness, params, audio, getPoe: () => poe });

// --- renderer -----------------------------------------------------------

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// --- scene --------------------------------------------------------------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101216);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 2.0, 5.5);
camera.lookAt(0, 0.9, 0);

// The room shell, the evening lighting (t002) and the furniture (t003).
const room = buildRoom(scene, renderer);
const lighting = buildLighting(scene, renderer);
const furniture = buildFurniture(scene, renderer);

// Philosopher mode (t012): the quotes, the ticker band and the session
// driver. The hooks into Poe and the director are lazy — a session can start
// during buildPoe (behav=philosophy), before either exists; the session's
// scene side effects wait for its first update() instead.
const quotes = parseQuotes(QUOTES_TEXT);
const bag = createQuoteBag(quotes);
const quoteParam = parseInt(params.get('quote'), 10);
if (quoteParam >= 0) bag.pin(quoteParam);
const ticker = createTicker(document.body);
if (params.get('ui') === '0') ticker.setUiHidden(true);

let poe;
let director;

const philosopher = createPhilosopher({
  ticker,
  bag,
  setGlasses: (on) => poe.setGlasses(on),
  setMouthShape: (name) => poe.setMouthShape(name),
  setPose: (name) => poe.setPose(name),
  setShot: (name) => director.setShot(name),
  emit: (name, t) => audio.emit(name, t),
});

// Poe's body (t004), standing in the room; the run behaviour (t008) needs
// the ottoman's centre to lap around, and the nap (t009) the couch spots.
poe = buildPoe(scene, {
  ottomanAt: furniture.ottomanAt(),
  napSpots: furniture.napSpots(),
  initialBehavior: params.get('behav') || 'idle',
  philosopher,
  emit: (name, t) => audio.emit(name, t),
  getCamPos: () => camera.position,
});

// Static camera presets for checks (cam=sofa, cam=ottoman, cam=body, ...):
// placed instantly, and the directed camera stands down while they hold.
// A missing, unknown or "wide" value selects the directed wide shot, the
// default view.
const presets = { ...furniture.presets, ...poe.presets };
const camParam = params.get('cam');
const camPreset = camParam && camParam !== 'wide' ? presets[camParam] : null;
if (camPreset) {
  camera.position.set(...camPreset.pos);
  camera.lookAt(...camPreset.target);
}

// The directed camera (t011): the drifting wide shot, the glide to the face
// close-up (which frames Poe's head wherever he is), the follow shift and
// the portrait field-of-view adaptation.
director = createDirector(camera, {
  wide: { pos: [0, 2.0, 5.5], target: [0, 0.9, 0] },
  face: presets.face,
  getSubject: () => poe.position(),
  getHead: () => poe.worldOf('head'),
});
director.setStatic(!!camPreset);

function applySim() {
  const t = clock.t;
  const dt = Math.max(0, t - lastT);
  lastT = t;
  lighting.update(t);
  poe.update(t, dt);
  director.update(t, dt);
}

// --- simulation clock ---------------------------------------------------

const clock = new Clock();
let lastT = 0;
applySim();

// Tapping Poe (t014): a pointerdown on the canvas raycasts into the dog; a
// hit fires the tap reaction (a soft woof plus a reaction to what he was
// doing). The listener sits on the canvas, not the window, so clicks on
// DOM controls never raycast through them into the scene.
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (!ui.started()) return;
  const r = renderer.domElement.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
  const ny = -((e.clientY - r.top) / r.height) * 2 + 1;
  if (poe.hitTest(camera, nx, ny)) poe.react(clock.t);
});

// --- resize -------------------------------------------------------------

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onResize);

// --- animation loop -----------------------------------------------------

let last = performance.now();

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (!harness) clock.advance(dt);
  applySim();
  renderer.render(scene, camera);
  demo.frame++;
  if (!demo.ready) demo.ready = true;
}
requestAnimationFrame(loop);

// --- test contract ------------------------------------------------------

const demo = {
  ready: false,
  frame: 0,

  // Advance simulated time by `seconds` (only way time moves under
  // harness=1).
  step(seconds) {
    clock.advance(seconds);
    applySim();
  },

  // Simulated time in seconds.
  time() {
    return clock.t;
  },

  // World position of Poe (the subject the checks follow).
  subject() {
    return poe.position();
  },

  // Poe himself (t004 body, t005 face, t007 rig, t008 behaviours): position,
  // build, shadows, coat markings, modelled face features, jaw state, pose,
  // life layers and the current behaviour/run state.
  poe: {
    position: () => poe.position(),
    build: () => poe.build(),
    castsShadow: () => poe.castsShadow(),
    markings: () => poe.markings(),
    coat: () => poe.coat(),
    face: () => poe.face(),
    jaw: () => poe.jaw(),
    glasses: () => poe.glasses(),
    glassesInfo: () => poe.glassesInfo(),
    pose: () => poe.pose(),
    rig: () => poe.rigInfo(),
    life: () => poe.life(),
    worldOf: (name) => poe.worldOf(name),
    behavior: () => poe.behavior(),
    run: () => poe.run(),
    // The sit-and-scratch state, the quiet extra's state and the activity
    // chooser's pick log (t010).
    scratch: () => poe.scratch(),
    extra: () => poe.extra(),
    choices: () => poe.choices(),
    // The tap reaction (t014): {name, t} of the most recent tap on the
    // body, or null before the first tap.
    reaction: () => poe.reaction(),
  },

  // The room shell: floor, walls, rug (t002).
  room() {
    return room.info();
  },

  // The evening lighting setup (t002).
  lighting() {
    return lighting.info();
  },

  // The furniture and small props (t003).
  furniture() {
    return furniture.info();
  },

  // Colour and intensity of the off-screen TV glow light (t002).
  tvLight() {
    return lighting.tvLight();
  },

  camera() {
    return { x: camera.position.x, y: camera.position.y, z: camera.position.z };
  },

  // The directed camera's state (t011): the current shot name ("wide" or
  // "face", "static" while a cam= preset holds), the vertical field of view
  // in degrees and whether the follow shift is active.
  cameraInfo() {
    return director.info();
  },

  // Philosopher mode (t012): the active quote's session state — whether a
  // quote plays, its 0-based line in quotes.txt, the word being spoken, the
  // parsed quote and author, and how many quotes were parsed in total.
  philosophy() {
    return philosopher.state();
  },

  // The generated sound (t013): mute state, the master gain's value, the
  // AudioContext's state (null before the first pointer interaction),
  // whether the room tone runs, and the recent sound events {name, t}.
  audio() {
    return audio.state();
  },

  // The UI state (t014): whether the demo has started (the start screen
  // tapped or skipped), the button panel's visibility and the mute state.
  ui() {
    return ui.state();
  },

  debug: {
    // Rewind to the initial state: time 0, RNG re-seeded, scene re-posed.
    restart() {
      clock.reset();
      lastT = 0;
      poe.reset();
      director.reset();
      audio.reset();
      applySim();
    },

    // Begin a smooth glide to the named shot (t011): "wide" or "face".
    cameraShot(name) {
      director.setShot(name);
    },

    // Set the jaw's target opening, 0 closed .. 1 wide open; step() moves
    // the jaw towards it (t005).
    setJawOpen(x) {
      poe.setJawOpen(x);
    },

    // Set the mouth's speech-like shape by name (t017): rest, open, wide,
    // round or press; step() blends the jaw and lip shaping towards it.
    setMouthShape(name) {
      poe.setMouthShape(name);
    },

    // Start the glasses' appear (true) or disappear (false) animation (t006).
    setGlasses(on) {
      poe.setGlasses(on);
    },

    // Begin an eased transition to the named pose (t007): stand, sit, lie,
    // curl or sprawl. pose().name becomes the target at once.
    setPose(name) {
      poe.setPose(name);
    },

    // Start the named behaviour (t008), same names as the behav= URL
    // parameter; anything but "run" eases back out of the run to a stand.
    setBehavior(name) {
      poe.setBehavior(name);
    },

    // Begin a philosopher session (t012) now, optionally pinning its quote
    // to line `quoteIndex` of quotes.txt.
    startPhilosophy(quoteIndex) {
      if (quoteIndex != null && quoteIndex >= 0) bag.pin(quoteIndex);
      poe.setBehavior('philosophy');
    },

    // Mute/unmute the sound (t013) through the master gain; the mute button
    // (t015) reuses this.
    setMuted(on) {
      audio.setMuted(on);
    },

    // Show or hide the control panel immediately (t015): the checks use it
    // so they never depend on the panel's default state.
    setPanelVisible(on) {
      ui.setPanelVisible(on);
    },
  },
};

window.__demo = demo;