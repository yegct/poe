// Behaviours (t008): what Poe does between poses. The first activity is the
// run: Poe eases from a stand into a procedural trot around the ottoman,
// circling it at a room-scale radius with a slow speed variation, banking his
// body into the turn, ears flapping a beat behind the gait (a secondary lag
// that composes with, rather than fights, the t007 twitch layer), front paws
// skidding a little as they land on the corners, and a tail streamed out.
// Leaving the run fades the gait out so he stands back up where he stops.
//
// Everything is applied on top of the rig's pose each frame (after
// rig.update), and all state advances only with step(), so a replayed step
// sequence reproduces the run exactly.
//
// The nap (t009) lives in dog/nap.js; createBehaviourMachine below routes
// setBehavior between the run and the nap so the two never fight over the
// dog root: asking for the nap stops the run, and leaving the nap wakes and
// climbs down first, starting the requested behaviour (e.g. the run) only
// once he is back on the floor.

import * as THREE from 'three';
import { createNapBehaviour } from './nap.js';

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth01 = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};

// Run tuning. The ring radius keeps him clear of the ottoman (r 0.5) and on
// the rug; the ramp times set how the stand and the run blend together.
export const RUN = {
  radius: 1.05, // ring radius around the ottoman centre (m)
  rampIn: 1.05, // stand -> run ease (s)
  rampOut: 0.7, // run -> stand ease (s)
  baseSpeed: 1.25, // cruising speed (m/s)
  wobble: 0.22, // fractional speed variation
  wobblePeriod: 6.5, // s per speed swell
  stride: 0.55, // metres per gait cycle
  bob: 0.06, // body rise per stride (m)
  leanScale: 0.85, // fraction of the physical bank angle
  earLag: 0.55, // rad of gait phase the ears lag by
  earAmp: 0.38, // ear flap amplitude (rad)
  earStream: -0.2, // steady ear lift at speed (rad, sign tuned visually)
};

const AX_X = new THREE.Vector3(1, 0, 0);
const AX_Y = new THREE.Vector3(0, 1, 0);
const AX_Z = new THREE.Vector3(0, 0, 1);

// Skid strength just after a paw's touchdown (p near 0 of its gait cycle):
// a smooth wrapped bump peaking slightly after landing and gone by 0.36.
function skidPulse(p) {
  let d = p - 0.06;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;
  const u = 1 - Math.abs(d) / 0.3;
  return u > 0 ? u * u * (3 - 2 * u) : 0;
}

// `group` is the dog root the behaviour moves; `joints` and `ears` come from
// the rig (rig.joints, rig.ears); `center` is the ottoman's world centre and
// `home` the standing spot the run starts (and reset) from.
export function createRunBehaviour({ group, joints, ears, center, home }) {
  const cx = center.x;
  const cz = center.z;

  let mode = 'idle'; // current behaviour name (behavior())
  let running = false; // the run layer is driving
  let exiting = false; // fading out of a run
  let tRun = 0; // s since the run started
  let exitBlend = 0; // gait blend while fading out
  let blend = 0; // 0 stand .. 1 full run
  let theta = 0; // angle on the ring
  let r = RUN.radius; // current ring radius
  let rStart = RUN.radius; // radius eased from at run start
  let phase = 0; // gait phase 0..1
  let speed = 0; // m/s along the path
  let lean = 0; // body roll into the turn (rad)
  let earAng = 0; // current ear-flap offset (rad)
  let skid = 0; // 0..1 front-paw skid amount

  const _qy = new THREE.Quaternion();
  const _qz = new THREE.Quaternion();
  const _qx = new THREE.Quaternion();
  const _qf = new THREE.Quaternion();

  function startRun() {
    // Begin from wherever he stands: project the current position onto the
    // ring and ease the radius out to the run ring from there.
    const dx = group.position.x - cx;
    const dz = group.position.z - cz;
    theta = Math.atan2(dz, dx);
    rStart = Math.max(0.5, Math.hypot(dx, dz));
    r = rStart;
    phase = 0;
    tRun = 0;
    blend = 0;
    speed = 0;
    running = true;
    exiting = false;
    mode = 'run';
  }

  function setBehavior(name) {
    if (name === 'run') {
      if (running) return;
      startRun();
    } else {
      mode = name || 'idle';
      if (running || exiting) {
        exiting = true;
        running = false;
        exitBlend = blend;
      }
    }
  }

  function reset(initial) {
    group.position.set(home.x, 0, home.z);
    group.quaternion.identity();
    mode = initial || 'idle';
    running = false;
    exiting = false;
    tRun = 0;
    exitBlend = 0;
    blend = 0;
    speed = 0;
    lean = 0;
    earAng = 0;
    skid = 0;
    theta = Math.atan2(home.z - cz, home.x - cx);
    r = rStart = Math.max(0.5, Math.hypot(home.x - cx, home.z - cz));
    phase = 0;
    if (mode === 'run') startRun();
  }

  function update(t, dt) {
    if (!running && !exiting) return;

    // Gait blend: ease out of the stand, or decay back into it.
    if (running) {
      tRun += dt;
      blend = smooth01(tRun / RUN.rampIn);
    } else {
      exitBlend = Math.max(0, exitBlend - dt / RUN.rampOut);
      blend = exitBlend;
      if (exitBlend === 0) exiting = false;
    }

    // Speed: a slow swell on top of the ramp, so the pace varies over a lap.
    const target =
      RUN.baseSpeed *
      (1 + RUN.wobble * Math.sin((2 * Math.PI * t) / RUN.wobblePeriod));
    speed = target * blend;

    // Advance along the ring (radius eases onto the run ring while ramping).
    if (running) r = rStart + (RUN.radius - rStart) * blend;
    theta += (speed / Math.max(0.3, r)) * dt;
    phase = (phase + (speed / RUN.stride) * dt) % 1;

    // Position on the ring, with the stride's body bob.
    const bob = RUN.bob * blend * Math.sin(2 * Math.PI * phase) ** 2;
    group.position.set(cx + r * Math.cos(theta), bob, cz + r * Math.sin(theta));

    // Bank into the turn: the physical lean angle for this speed and radius,
    // scaled, plus a small gait-coupled wobble.
    lean =
      RUN.leanScale *
        Math.atan2(speed * speed, RUN.radius * 9.81) * blend +
      0.02 * blend * Math.sin(2 * Math.PI * phase + 0.5);

    // Orientation: face along the path (theta increasing => yaw = -theta),
    // then roll about the forward axis into the turn, then a slight pitch
    // wobble from the gait.
    const yaw = -theta + 0.05 * blend * Math.sin(2 * Math.PI * phase + 2.2);
    const pitch = 0.045 * blend * Math.sin(2 * Math.PI * phase + 0.9);
    group.quaternion.setFromAxisAngle(AX_Y, yaw);
    _qz.setFromAxisAngle(AX_Z, lean);
    group.quaternion.multiply(_qz);
    _qx.setFromAxisAngle(AX_X, pitch);
    group.quaternion.multiply(_qx);

    // --- legs: a trot, diagonal pairs in phase ----------------------------
    const turnFactor = clamp01(Math.abs(lean) / 0.1);
    let skidMax = 0;
    for (const name of ['FL', 'FR', 'HL', 'HR']) {
      const front = name[0] === 'F';
      // Diagonal pairs in phase: FL/HR at `phase`, FR/HL half a cycle off.
      const pp = (phase + (name === 'FL' || name === 'HR' ? 0 : 0.5)) % 1;
      const hipA = (front ? 0.55 : 0.62) * blend;
      const hip = joints['hip' + name];
      const knee = joints['knee' + name];
      hip.rotation.x += -hipA * Math.cos(2 * Math.PI * pp);
      // Knee: a little flex through stance, a deep fold through swing.
      const stance = pp < 0.5 ? Math.sin((Math.PI * pp) / 0.5) : 0;
      const swing = pp >= 0.5 ? Math.sin((Math.PI * (pp - 0.5)) / 0.5) : 0;
      knee.rotation.x += blend * (0.1 * stance + (front ? 1.05 : 1.25) * swing);
      // Front paws skid a little as they land and brake on the turn.
      if (front) {
        const sk = skidPulse(pp) * blend * turnFactor;
        if (sk > skidMax) skidMax = sk;
        hip.rotation.x += 0.24 * sk;
        knee.rotation.x -= 0.14 * sk;
      }
    }
    skid = skidMax;

    // --- ears: a flap lagging the gait, streaming a little at speed -------
    earAng = RUN.earAmp * blend * Math.sin(2 * Math.PI * phase - RUN.earLag);
    const stream = RUN.earStream * blend;
    for (let i = 0; i < ears.length; i++) {
      // The flopped ear flaps harder than the up one.
      const a = earAng * (i === 0 ? 1 : 1.35) + stream;
      _qx.setFromAxisAngle(AX_X, a);
      _qz.setFromAxisAngle(AX_Z, a * 0.4);
      _qf.multiplyQuaternions(_qx, _qz);
      ears[i].quaternion.multiply(_qf);
    }

    // --- head, tail and posture -------------------------------------------
    joints.neck.rotation.x += 0.14 * blend;
    joints.head.rotation.x += -0.1 * blend + 0.05 * blend * Math.sin(2 * Math.PI * phase);
    joints.spine.rotation.x += 0.05 * blend * Math.sin(2 * Math.PI * phase + 0.7);
    joints.tail1.rotation.x += 0.5 * blend;
    joints.tail2.rotation.x += 0.28 * blend;
    joints.tail3.rotation.x += 0.22 * blend;
    joints.tail2.rotation.y += 0.12 * blend * Math.sin(2 * Math.PI * phase + 1.2);
    joints.root.position.y -= 0.035 * blend; // a slight crouch into the run
  }

  return {
    setBehavior,
    update,
    reset,
    behavior: () => mode,
    runInfo: () => ({ active: running, blend, speed, lean, ear: earAng, skid }),
  };
}
// --- the behaviour machine (t009) ------------------------------------------
// Routes setBehavior between the run (t008) and the nap (t009) so the two
// never drive the dog root at once: asking for the nap stops the run, and
// leaving the nap wakes and climbs down first, starting the requested
// behaviour (e.g. the run) only once he is back on the floor.
export function createBehaviourMachine({
  group,
  joints,
  ears,
  center,
  home,
  napSpots,
  setPose,
}) {
  const run = createRunBehaviour({ group, joints, ears, center, home });
  const nap = createNapBehaviour({ group, joints, setPose, ...napSpots });
  let pending = null; // behaviour to start once a wake finishes

  function setBehavior(name) {
    name = name || 'idle';
    if (name === 'nap') {
      if (nap.active()) return;
      run.setBehavior('idle');
      pending = null;
      nap.start();
    } else if (nap.active()) {
      pending = name;
      nap.leave();
    } else {
      run.setBehavior(name);
    }
  }

  function update(t, dt) {
    run.update(t, dt);
    const waking = nap.info().state === 'wake';
    nap.update(t, dt);
    if (waking && nap.info().state !== 'wake' && pending) {
      const name = pending;
      pending = null;
      run.setBehavior(name);
    }
  }

  function reset(initial) {
    pending = null;
    nap.reset();
    if (initial === 'nap') {
      run.reset('idle');
      nap.start(); // from the home spot run.reset() just restored
    } else {
      run.reset(initial);
    }
  }

  return {
    setBehavior,
    update,
    reset,
    behavior: () => (nap.active() ? 'nap' : run.behavior()),
    runInfo: () => run.runInfo(),
    napInfo: () => nap.info(),
  };
}
