// Tapping Poe (t014): a soft woof and a reaction to what he was doing.
// A sleeping Poe wakes with a startled snort and a stretch; a running Poe
// skids to a stop and turns to look at the camera; a scratching Poe pauses
// and tilts his head; anything else pauses and looks. The reaction is a
// short overlay composed on top of the rig after the behaviours (like the
// scratch/extras layers), and when it ends the machine picks another
// activity at random.
//
// Everything advances only with step(), so a replayed step sequence
// reproduces the reaction exactly.

import * as THREE from 'three';

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth01 = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};

// Wrap an angle difference into [-PI, PI] (the short way round).
const wrapPi = (a) => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};

// Rise, hold, fall over `dur`: the overlay eases in, is held, eases out.
const holdPulse = (u, dur) => clamp01(Math.min(u, dur - u) / 0.4);

// How long each reaction lasts before the machine picks on again (s). The
// wake covers the nap's stand-up (1.7 s) plus a beat of the hop down.
export const REACT_DUR = { wake: 3.0, skid: 0.95, tilt: 2.2, alert: 1.7 };

const AX_Y = new THREE.Vector3(0, 1, 0);

// `group` is the dog root; `joints`/`ears` from the rig; `run`, `nap`,
// `scratch`, `extras` the behaviour layers the tap reacts to; `emit`
// (audio.js) logs the woof and the snort; `getCamPos` the camera position
// the skid and the alert look turn towards; `onDone` the machine's hook to
// pick another activity once the reaction has played.
export function createReaction({
  group,
  joints,
  ears,
  run,
  nap,
  scratch,
  extras,
  emit,
  getCamPos,
  onDone,
}) {
  let last = null; // {name, t} of the most recent tap reaction
  let act = null; // the reaction playing: {name, t0, dur, yaw0, dir}
  let taps = 0; // taps so far: the head tilt flips side each one

  const yawOf = () => {
    // The group's yaw only (the run's lean and pitch ride on top).
    const m = group.quaternion;
    return Math.atan2(2 * (m.w * m.y + m.x * m.z), 1 - 2 * (m.y * m.y + m.x * m.x));
  };

  // Azimuth (same convention as the run's yaw) from Poe to the camera.
  function camAzimuth() {
    const cam = getCamPos ? getCamPos() : null;
    if (!cam) return null;
    const p = group.position;
    return Math.atan2(cam.x - p.x, cam.z - p.z);
  }

  function react(t) {
    let name = 'alert';
    if (nap.active()) name = 'wake';
    else if (run.runInfo().active) name = 'skid';
    else if (scratch.active()) name = 'tilt';

    if (emit) emit('woof', t);
    if (name === 'wake') {
      if (emit) emit('snort', t); // the startled snort
      nap.leave(); // he wakes and climbs down; the stretch plays over it
    } else if (name === 'skid') {
      run.setBehavior('idle'); // the gait fades out: he brakes to a stop
    } else if (name === 'tilt') {
      scratch.setBehavior('off'); // the scratching pauses
    } else if (extras.active()) {
      extras.setBehavior('off'); // a quiet extra pauses
    }

    last = { name, t };
    act = {
      name,
      t0: t,
      dur: REACT_DUR[name],
      yaw0: yawOf(),
      dir: taps++ % 2 === 0 ? 1 : -1,
    };
  }

  // --- the overlays ---------------------------------------------------------

  // The startled stretch of waking: the front end reaches down and forward
  // over the stand-up, the tail lifts (the extras' stretch shape, pressed
  // into one breath).
  function wakeOverlay(u) {
    const a = Math.sin(Math.PI * clamp01(u / 1.7));
    if (a <= 0) return;
    joints.root.rotation.x += 0.3 * a;
    joints.root.position.y -= 0.05 * a;
    joints.spine.rotation.x += 0.07 * a;
    joints.neck.rotation.x += 0.3 * a;
    for (const f of ['FL', 'FR']) {
      joints['hip' + f].rotation.x += -1.15 * a;
      joints['knee' + f].rotation.x += 0.3 * a;
    }
    joints.tail1.rotation.x += 0.35 * a;
    joints.tail2.rotation.x += 0.2 * a;
  }

  // The skid: the front end squares up and rises a touch as the gait fades,
  // then he turns to look at the camera (the run's own yaw is overwritten
  // here, after run.update, for the length of the reaction).
  function skidOverlay(u) {
    const a = 1 - smooth01(u / 0.6);
    if (a > 0) {
      joints.root.rotation.x -= 0.12 * a;
      joints.head.rotation.x -= 0.18 * a;
      joints.tail1.rotation.x -= 0.25 * a;
    }
    const az = camAzimuth();
    if (az !== null) {
      const e = smooth01(u / 0.55);
      const yaw = act.yaw0 + wrapPi(az - act.yaw0) * e;
      group.quaternion.setFromAxisAngle(AX_Y, yaw);
    }
  }

  // The head tilt of the paused scratch: the head rolls to one side (the
  // side flips each tap) with a slight turn, one ear perks.
  function tiltOverlay(u) {
    const a = holdPulse(u, act.dur);
    const d = act.dir;
    joints.head.rotation.z += 0.55 * a * d;
    joints.head.rotation.y += 0.16 * a * d;
    joints.neck.rotation.z += 0.13 * a * d;
    if (ears[1]) ears[1].rotation.z += 0.2 * a;
  }

  // The pause-and-look of any other tap: the head turns towards the camera
  // and lifts a touch.
  function alertOverlay(u) {
    const a = holdPulse(u, act.dur);
    const az = camAzimuth();
    const turn = az === null ? 0 : Math.max(-1, Math.min(1, wrapPi(az - act.yaw0))) * 0.7;
    const w = turn * a;
    joints.neck.rotation.y += w * 0.4;
    joints.head.rotation.y += w * 0.6;
    joints.head.rotation.x -= 0.06 * a;
  }

  function update(t, dt) {
    if (!act) return;
    const u = t - act.t0;
    if (u >= act.dur) {
      act = null;
      if (onDone) onDone(t);
      return;
    }
    if (act.name === 'wake') wakeOverlay(u);
    else if (act.name === 'skid') skidOverlay(u);
    else if (act.name === 'tilt') tiltOverlay(u);
    else alertOverlay(u);
  }

  function reset() {
    last = null;
    act = null;
    taps = 0;
  }

  return {
    react,
    update,
    reset,
    // The most recent tap reaction {name, t}, or null before the first tap.
    info: () => (last ? { name: last.name, t: last.t } : null),
  };
}