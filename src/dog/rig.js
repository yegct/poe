// Poe's rig (t007): a joint hierarchy over the t004/t005 meshes — root at
// the pelvis, spine, chest, neck and the face's head node (with its jaw and
// ears), four two-segment legs and a three-segment tail — posed by
// joint-angle targets (stand, sit, lie, curled nap, sprawl nap) blended
// with easing, plus procedural life layers: breathing ribs, idle head
// motion, tail motion and occasional seeded ear/paw twitches. Everything
// is a pure function of the simulation clock, so a replayed step sequence
// reproduces the scene exactly.

import * as THREE from 'three';
import { mulberry32 } from '../sim.js';
import {
  POSES,
  NAP_POSES,
  UPRIGHT_POSES,
  BREATH_PERIOD,
  NAP_BREATH_PERIOD,
  TWITCH_SEED,
} from './poses.js';

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth01 = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

// --- build --------------------------------------------------------------------

const _m4 = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _axis = new THREE.Vector3();

// Move obj under parent keeping its world transform (joints start at rest,
// so posed joints later rotate their subtrees from here).
function reparent(obj, parent) {
  obj.updateWorldMatrix(true, false);
  parent.updateWorldMatrix(true, false);
  _m4.copy(parent.matrixWorld).invert().multiply(obj.matrixWorld);
  parent.add(obj);
  _m4.decompose(obj.position, obj.quaternion, obj.scale);
}

export function buildRig(group, parts) {
  const joints = {};

  function joint(name, parent, pos, rest) {
    const o = new THREE.Object3D();
    o.name = name;
    o.position.set(...pos);
    o.userData.rest = rest ? [...rest] : [0, 0, 0];
    if (rest) o.rotation.set(...rest);
    (parent || group).add(o);
    joints[name] = o;
    return o;
  }

  // Body chain: pelvis -> waist -> chest -> neck -> (face head node).
  const root = joint('root', null, [0, 0.44, -0.26]);
  const spine = joint('spine', root, [0, 0.03, 0.12]);
  const chest = joint('chest', spine, [0, 0, 0.24]);
  // The neck joint sits a little inside the chest so posed necks pivot
  // from within the torso and never open a gap at the withers.
  const neck = joint('neck', chest, [0, 0.17, 0.19]);

  // Tail: three segments chained back-down from the rump. Joint positions
  // are parent-relative; the tail base sits 0.105 above and 0.04 behind
  // the pelvis (root), then each segment continues along the previous one's
  // +y (which the rest rotation points back-down).
  // The rest rotations curve the straight segments into the old tail's
  // down-and-back droop (each joint bends a little further down).
  const tail1 = joint('tail1', root, [0, 0.105, -0.04], [-2.05, 0, 0]);
  const tail2 = joint('tail2', tail1, [0, 0.19, 0], [-0.3, 0, 0]);
  const tail3 = joint('tail3', tail2, [0, 0.17, 0], [-0.35, 0, 0]);

  // Legs: a hip joint at the shoulder/thigh mass, a knee joint partway
  // down; the lower leg and paw hang under the knee. Pivots are given in
  // group space and made parent-relative here (root sits at [0,0.44,-0.26]).
  const ROOT = [0, 0.44, -0.26];
  const legDefs = [
    ['FL', [0.15, 0.4, 0.26], [0.15, 0.25, 0.27]],
    ['FR', [-0.15, 0.4, 0.26], [-0.15, 0.25, 0.27]],
    ['HL', [0.165, 0.38, -0.26], [0.165, 0.17, -0.29]],
    ['HR', [-0.165, 0.38, -0.26], [-0.165, 0.17, -0.29]],
  ];
  const legs = {};
  for (const [name, hipW, kneeW] of legDefs) {
    const hj = joint('hip' + name, root, [
      hipW[0] - ROOT[0],
      hipW[1] - ROOT[1],
      hipW[2] - ROOT[2],
    ]);
    const kj = joint('knee' + name, hj, [
      kneeW[0] - hipW[0],
      kneeW[1] - hipW[1],
      kneeW[2] - hipW[2],
    ]);
    legs[name] = { hip: hj, knee: kj };
  }

  group.updateMatrixWorld(true);
  reparent(parts.torso, chest);
  reparent(parts.neck, neck);
  reparent(parts.headNode, neck);
  reparent(parts.tail[0], tail1);
  reparent(parts.tail[1], tail2);
  reparent(parts.tail[2], tail3);
  for (const name of Object.keys(legs)) {
    const p = parts.legs[name];
    reparent(p.upper, legs[name].hip);
    if (p.thigh) reparent(p.thigh, legs[name].hip);
    reparent(p.shank, legs[name].knee);
    reparent(p.paw, legs[name].knee);
  }

  // The face's head node is the rig's head joint; the jaw and ears hang
  // under it and are driven elsewhere (jaw by face.js, ears by twitches).
  joints.head = parts.headNode;
  joints.head.userData.rest = [0, 0, 0];

  // Ears keep their built orientation; twitches compose on top of it.
  const ears = [parts.ears.up, parts.ears.flop];
  for (const e of ears) e.userData.baseQuat = e.quaternion.clone();

  // --- pose state ---------------------------------------------------------------

  let poseName = 'stand';
  let fromName = 'stand';
  let tStart = -10; // transition began (blend is 1 at t = 0)
  let lastT = 0;

  // Latest procedural-layer values, refreshed each update(); life() copies
  // them into a fresh object so probes never hold a live reference.
  const lifeVals = { breathing: 0, tail: 0, head: 0, twitches: 0 };

  const ZERO = [0, 0, 0];
  const deltaOf = (pose, name) => {
    const j = POSES[pose].joints[name];
    return j || {};
  };

  function setPose(name) {
    if (!POSES[name] || name === poseName) return;
    fromName = poseName;
    poseName = name;
    tStart = lastT;
  }

  function reset() {
    poseName = 'stand';
    fromName = 'stand';
    tStart = -10;
    lastT = 0;
    buildTwitchSchedule();
  }

  // --- twitch schedule (seeded, so replays match) ---------------------------------

  let twitchTimes = [];
  let twitchKinds = [];

  function buildTwitchSchedule() {
    const rng = mulberry32(TWITCH_SEED);
    twitchTimes = [];
    twitchKinds = [];
    let t = 2 + rng() * 2;
    while (t < 3600) {
      twitchTimes.push(t);
      twitchKinds.push({
        ear: rng() < 0.5,
        side: rng() < 0.5 ? 0 : 1,
        leg: rng() < 0.5 ? 0 : 1, // 0 front, 1 hind
        flip: rng() < 0.5 ? -1 : 1,
      });
      t += 3.5 + rng() * 8;
    }
  }
  buildTwitchSchedule();

  const twitchCount = (t) => {
    let n = 0;
    for (const tt of twitchTimes) {
      if (tt <= t) n++;
      else break;
    }
    return n;
  };

  // --- life layers (pure functions of sim time) ------------------------------------

  const breathAt = (t, period) =>
    0.5 + 0.5 * Math.sin((2 * Math.PI * t) / period - Math.PI / 2);
  const tailSwayAt = (t) =>
    Math.sin((2 * Math.PI * t) / 2.9) * 0.6 + Math.sin((2 * Math.PI * t) / 1.13 + 1.7) * 0.25;
  const headIdleYawAt = (t) =>
    Math.sin((2 * Math.PI * t) / 7.1) * 0.022 + Math.sin((2 * Math.PI * t) / 2.9 + 0.8) * 0.013;
  const headIdlePitchAt = (t) => Math.sin((2 * Math.PI * t) / 5.3 + 2.1) * 0.008;

  // --- per-frame update ---------------------------------------------------------------

  function update(t) {
    lastT = t;

    // Pose blend.
    const dur = POSES[poseName].dur;
    const blend = smooth01((t - tStart) / dur);
    const transitioning = blend < 1;

    // Shake-off of sleep: a quick shiver while rising from a nap pose.
    let shake = 0;
    if (
      transitioning &&
      NAP_POSES.has(fromName) &&
      UPRIGHT_POSES.has(poseName)
    ) {
      const u = t - tStart;
      if (u < 0.8) shake = Math.sin(2 * Math.PI * 5 * u) * (1 - u / 0.8);
    }

    // Apply blended joint deltas on top of each joint's rest rotation.
    for (const name of Object.keys(joints)) {
      const j = joints[name];
      const rest = j.userData.rest;
      const from = deltaOf(fromName, name).r || ZERO;
      const to = deltaOf(poseName, name).r || ZERO;
      j.rotation.set(
        rest[0] + lerp(from[0], to[0], blend),
        rest[1] + lerp(from[1], to[1], blend),
        rest[2] + lerp(from[2], to[2], blend)
      );
    }
    const fromP = deltaOf(fromName, 'root').p || ZERO;
    const toP = deltaOf(poseName, 'root').p || ZERO;
    root.position.set(
      ROOT[0] + lerp(fromP[0], toP[0], blend),
      ROOT[1] + lerp(fromP[1], toP[1], blend),
      ROOT[2] + lerp(fromP[2], toP[2], blend)
    );
    root.rotation.z += shake * 0.045;

    // Breathing: the ribcage swells and the chest lifts a touch. Napped
    // (curled or sprawled on the couch) the breath is slower and deeper —
    // the sleeping rhythm the ribs rise and fall with.
    const napping = poseName === 'curl' || poseName === 'sprawl';
    const b = breathAt(t, napping ? NAP_BREATH_PERIOD : BREATH_PERIOD);
    const deep = napping ? 1 : 0;
    chest.position.y = (0.005 + 0.006 * deep) * b;
    parts.torso.scale.set(
      1 + (0.02 + 0.015 * deep) * b,
      1 + (0.035 + 0.05 * deep) * b,
      1 + (0.012 + 0.02 * deep) * b
    );

    // Tail: a slow sway with a quicker flick, calmer when lying down.
    const sway = tailSwayAt(t);
    const nap =
      poseName === 'lie' || poseName === 'curl' || poseName === 'sprawl';
    const tailAmp = nap ? 0.35 : poseName === 'sit' ? 0.7 : 1.0;
    tail1.rotation.z += sway * 0.16 * tailAmp;
    tail2.rotation.y += Math.sin((2 * Math.PI * t) / 1.13 + 1.7) * 0.22 * tailAmp;
    tail3.rotation.y += Math.sin((2 * Math.PI * t) / 0.9 + 3.1) * 0.18 * tailAmp;

    // Head idle: a small slow drift, plus the shake-off.
    const headYaw = headIdleYawAt(t) + shake * 0.2;
    neck.rotation.y += headYaw * 0.4;
    parts.headNode.rotation.y += headYaw * 0.6;
    parts.headNode.rotation.x += headIdlePitchAt(t);

    // Ear and paw twitches.
    for (let i = 0; i < twitchTimes.length; i++) {
      const u = t - twitchTimes[i];
      if (u < 0 || u > 0.4) continue;
      const k = twitchKinds[i];
      const env = 1 - u / 0.4;
      if (k.ear) {
        const e = ears[k.side];
        const ang = 0.3 * env * Math.sin(2 * Math.PI * 7 * u) * k.flip;
        _axis.set(0, 0, 1);
        _q.setFromAxisAngle(_axis, ang);
        e.quaternion.copy(e.userData.baseQuat).multiply(_q);
      } else {
        const knee = legs[(k.leg ? 'H' : 'F') + (k.side ? 'L' : 'R')].knee;
        knee.rotation.x += 0.28 * env * Math.sin(2 * Math.PI * 8 * u) * k.flip;
      }
    }
    // Ears not twitching this frame rest on their base orientation.
    for (let i = 0; i < ears.length; i++) {
      if (!twitchingEar(i, t)) ears[i].quaternion.copy(ears[i].userData.baseQuat);
    }

    lifeVals.breathing = b;
    lifeVals.tail = sway;
    lifeVals.head = headYaw;
    lifeVals.twitches = twitchCount(t);
  }

  function twitchingEar(side, t) {
    for (let i = 0; i < twitchTimes.length; i++) {
      const u = t - twitchTimes[i];
      if (u >= 0 && u <= 0.4 && twitchKinds[i].ear && twitchKinds[i].side === side)
        return true;
    }
    return false;
  }

  // --- info ---------------------------------------------------------------------------

  function pose() {
    const dur = POSES[poseName].dur;
    return { name: poseName, blend: smooth01((lastT - tStart) / dur) };
  }

  function rigInfo() {
    return {
      legs: 4,
      legSegments: 2,
      tailSegments: 3,
      spine: !!joints.spine,
      chest: !!joints.chest,
      neck: !!joints.neck,
      head: !!parts.headNode,
      jaw: !!parts.jawPivot,
      ears: ears.every((e) => e.userData.baseQuat),
    };
  }

  return {
    joints,
    ears,
    setPose,
    reset,
    update,
    pose,
    rigInfo,
    life: () => ({ ...lifeVals }),
    // TEMP (tuning): world position + orientation of key joints.
    worldOf: (name) => {
      const o = joints[name];
      if (!o) return null;
      const v = new THREE.Vector3();
      o.getWorldPosition(v);
      const e = new THREE.Euler().setFromQuaternion(
        o.getWorldQuaternion(new THREE.Quaternion())
      );
      return {
        x: v.x,
        y: v.y,
        z: v.z,
        rx: e.x,
        ry: e.y,
        rz: e.z,
        lx: o.position.x,
        ly: o.position.y,
        lz: o.position.z,
      };
    },
  };
}