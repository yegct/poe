// The sit-and-scratch behaviour (t010): Poe sits and scratches himself with
// a back leg, a happy shake of the head over it. He eases into the sit (the
// rig's blend), the scratch layers ramp in over it, then the chosen leg
// swings from the hip with the knee flexing through the sweep, the body
// wobbles a little against it and the head shakes side to side. Under
// `behav=scratch` it runs for as long as asked; the activity machine ends it
// after its duration.
//
// Everything composes on top of the rig's pose each frame (after rig.update)
// and advances only with step(), so a replayed step sequence reproduces it
// exactly.

import { POSES } from './poses.js';

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth01 = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};

// Scratch tuning. The scratch waits for the sit to be most of the way in,
// then the leg sweeps at `cyclePeriod` and the head shakes at its own,
// livelier rate.
export const SCRATCH = {
  rampStart: 0.55, // fraction of the sit blend before the layers ease in
  ramp: 0.7, // s the scratch layers take to ease in
  cyclePeriod: 0.865, // s per scratch sweep
  shakePeriod: 0.52, // s per head-shake swing
  shakeAmp: 0.38, // rad of head yaw per shake swing
};

// `group` is the dog root; `joints` and `setPose` come from the rig; `emit`
// (audio.js) logs a scratch sound per sweep once the layers have eased in.
export function createScratchBehaviour({ group, joints, setPose, emit }) {
  let state = 'off'; // off | active
  let t = 0; // s since the scratch started
  let starts = 0; // sessions so far: he alternates which back leg he uses
  let leg = null; // 'L' | 'R', the scratching back leg
  let cycle = 0; // 0..1, the scratch-leg cycle amount
  let shake = 0; // 0..1, the head-shake amount
  let lastCycle = -1; // sweep index the last sound covered

  function start() {
    if (state !== 'off') return;
    leg = starts % 2 === 0 ? 'L' : 'R';
    starts++;
    t = 0;
    state = 'active';
    setPose('sit');
  }

  function setBehavior(name) {
    if (name === 'scratch') start();
    else stop();
  }

  function stop() {
    state = 'off';
  }

  function reset() {
    state = 'off';
    t = 0;
    starts = 0;
    leg = null;
    cycle = 0;
    shake = 0;
    lastCycle = -1;
  }

  function update(tNow, dt) {
    if (state !== 'active') return;
    t += dt;

    // Ramp in over the tail of the sit transition, then run on.
    const ramp = smooth01(
      (t - POSES.sit.dur * SCRATCH.rampStart) / SCRATCH.ramp
    );
    // A scratch sound per sweep, once the layers have eased in.
    const cyc = Math.floor(t / SCRATCH.cyclePeriod);
    if (cyc > lastCycle) {
      if (ramp > 0.1 && emit) emit('scratch', tNow);
      lastCycle = cyc;
    }
    const p = (t / SCRATCH.cyclePeriod) % 1;
    const osc = Math.sin(2 * Math.PI * p);
    cycle = 0.5 - 0.5 * Math.cos(2 * Math.PI * p);
    shake = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / SCRATCH.shakePeriod);

    // The scratching leg sweeps between two shapes: folded up so the paw
    // rides the side of the chest, and swung back so the paw reaches behind
    // off the floor (the classic scratch), pumping through the middle; the
    // thigh drives the swing and the knee trails it, with the leg held out
    // from the body.
    const s = leg === 'L' ? 'HL' : 'HR';
    const side = s === 'HL' ? 1 : -1;
    const hip = joints['hip' + s];
    const knee = joints['knee' + s];
    hip.rotation.x += ramp * (0.05 - 0.55 * osc);
    hip.rotation.z += ramp * side * (0.14 + 0.06 * osc);
    knee.rotation.x += ramp * (-2.125 - 2.675 * osc);

    // The body wobbles a little against the scratching.
    joints.spine.rotation.z += ramp * 0.05 * osc;
    joints.root.rotation.z += ramp * 0.03 * osc;

    // The happy head shake: the head swings side to side, the neck follows a
    // beat lighter, the tail adds a small flick.
    const hs = Math.sin((2 * Math.PI * t) / SCRATCH.shakePeriod - Math.PI / 2);
    joints.head.rotation.y += SCRATCH.shakeAmp * ramp * hs;
    joints.neck.rotation.y += 0.14 * ramp * hs;
    joints.tail2.rotation.y += 0.1 * ramp * osc;
  }

  return {
    setBehavior,
    update,
    reset,
    start,
    stop,
    active: () => state === 'active',
    info: () => ({ active: state === 'active', leg, cycle, shake }),
  };
}