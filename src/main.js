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

const params = new URLSearchParams(window.location.search);
const harness = params.has('harness');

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

// Static camera presets for checks (cam=sofa, cam=ottoman); a missing or
// unknown value keeps the default wide shot.
const camPreset = furniture.presets[params.get('cam')];
if (camPreset) {
  camera.position.set(...camPreset.pos);
  camera.lookAt(...camPreset.target);
}

// Placeholder subject: a lit sphere that bobs gently. Its position is a
// pure function of sim time, so step() advances it deterministically.
const subject = new THREE.Mesh(
  new THREE.SphereGeometry(0.7, 48, 32),
  new THREE.MeshStandardMaterial({ color: 0xd98e4a, roughness: 0.5 })
);
subject.castShadow = true;
scene.add(subject);

function subjectPosition(t) {
  return {
    x: Math.sin(t * 0.5) * 0.4,
    y: 1.0 + Math.sin(t * 1.3) * 0.35,
    z: Math.cos(t * 0.5) * 0.4,
  };
}

function applySim() {
  const p = subjectPosition(clock.t);
  subject.position.set(p.x, p.y, p.z);
  lighting.update(clock.t);
}

// --- simulation clock ---------------------------------------------------

const clock = new Clock();
applySim();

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

  // World position of the placeholder subject.
  subject() {
    return subjectPosition(clock.t);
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

  debug: {
    // Rewind to the initial state: time 0, RNG re-seeded, scene re-posed.
    restart() {
      clock.reset();
      applySim();
    },
  },
};

window.__demo = demo;