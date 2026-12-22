// The nap behaviour (t009): Poe leaves whatever he was doing, turns to the
// couch, walks up to it and hops onto the seat, settling into the curled
// pose (compact enough to read as a sleeper on the seat; the sprawl's
// outstretched legs overhang the cushion). While napped the rig's layers
// carry the sleeping: a slow deep breath (rig.js, keyed to the nap poses)
// and the seeded ear/paw twitches. Any other behaviour wakes him: he stands
// up where he lies (the rig's shake-off of sleep plays over that), then hops
// down to the floor in front of the couch.
//
// Every phase is eased and advances only with step(), so a replayed step
// sequence reproduces the climb, the nap and the wake exactly.

import * as THREE from 'three';
import { mulberry32 } from '../sim.js';
import { NAP_BREATH_PERIOD } from './poses.js';

const smooth01 = (t) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

// Nap tuning. `seat` is a spot on the couch cushion top (world), `front` a
// spot on the floor in front of the couch; the couch itself sits at COUCH
// (furniture.js). Phase times set how the climb and the wake read: a turn,
// a walk, a hop with a slight arc, a settle; then the stand-up and the hop
// down. The hop lifts a little above the seat before landing, and the dog
// sinks into the cushion once settled.
export const NAP = {
  approach: 2.1, // s: turn to the couch and walk up to it
  turn: 0.55, // s of the approach spent turning first
  hop: 1.15, // s: the hop onto the seat
  settle: 1.5, // s: turn to face the room, sink into the cushion
  rise: 1.7, // s: stand up on the seat (shake-off plays inside)
  drop: 1.15, // s: hop down to the floor
  hopLift: 0.13, // m the hop arcs above the seat line
  sink: 0.015, // m the settled body sinks into the cushion
  yawSeat: Math.PI / 2, // rad: lying along the couch, head to one arm
  poseSeed: 0x4ea9, // seeded jitter of the seat yaw
};

// Snoring (t013): once per nap breath (the rig's sleeping rhythm,
// NAP_BREATH_PERIOD), the first coming a beat after he has settled.
const SNORE_DELAY = 1.2;

const AX_Y = new THREE.Vector3(0, 1, 0);
const _euler = new THREE.Euler();

// `group` is the dog root the nap moves; `joints` and `setPose` come from
// the rig; `seat` and `front` are {x, y, z} / {x, z} world spots; `emit`
// (audio.js) logs the snore sounds as they pass.
export function createNapBehaviour({ group, joints, setPose, seat, front, emit }) {
  const rng = mulberry32(NAP.poseSeed);
  let state = 'off'; // off | climb | nap | wake
  let tPhase = 0; // s in the current state
  let posed = false; // the nap pose transition has been started
  let napPose = 'curl';
  let yawSeat = 0; // the yaw he settles at on the seat
  let from = { x: 0, y: 0, z: 0, yaw: 0 }; // where a wake started
  let snoreAt = -1; // sim time of the next snore (-1: none due)

  const yawOf = () => _euler.setFromQuaternion(group.quaternion).y;
  const setYaw = (y) => group.quaternion.setFromAxisAngle(AX_Y, y);

  // The sleeping tuck, composed on top of the rig's curled pose (the rig
  // re-poses every joint each frame, so these offsets never accumulate):
  // the head folds down towards the chest and the legs fold in under the
  // body, so the sleeper reads compact on the narrow seat instead of a
  // sprawled lounger with paws over the cushion edge. `s` ramps in while he
  // settles and back out as he wakes.
  function applyTuck(s) {
    if (s <= 0) return;
    // The head folds down towards the chest (the neck joint keeps its curl
    // angle: pitching it further would swing the neck's buried base out of
    // the back line).
    joints.head.rotation.x += 0.45 * s;
    for (const n of ['FL', 'FR']) {
      joints['hip' + n].rotation.x += 0.4 * s;
      joints['knee' + n].rotation.x += 0.6 * s;
    }
    // Hind legs: fold the thighs in under the body. The curl pose rolls the
    // two hips to opposite sides (one roll swings a paw towards the seat
    // front), so the fold has to oppose each hip's own roll.
    joints.hipHL.rotation.x += 0.25 * s;
    joints.hipHL.rotation.z -= 0.45 * s;
    joints.hipHR.rotation.x += 0.25 * s;
    joints.hipHR.rotation.z += 0.45 * s;
    joints.kneeHL.rotation.x += 0.4 * s;
    joints.kneeHR.rotation.x += 0.4 * s;
  }

  function start() {
    if (state !== 'off') return;
    // The curled pose: compact enough to read as a sleeper on the seat
    // (the sprawl's outstretched legs overhang the cushion); the seat yaw
    // still jitters from the seed so replays match.
    napPose = 'curl';
    yawSeat = NAP.yawSeat + (rng() - 0.5) * 0.24;
    from = {
      x: group.position.x,
      y: group.position.y,
      z: group.position.z,
      yaw: yawOf(),
    };
    tPhase = 0;
    posed = false;
    state = 'climb';
  }

  // Wake and climb down from whatever state he is in.
  function leave() {
    if (state === 'off') return;
    from = {
      x: group.position.x,
      y: group.position.y,
      z: group.position.z,
      yaw: yawOf(),
    };
    tPhase = 0;
    state = 'wake';
    snoreAt = -1;
    setPose('stand'); // the rig blends up, with its shake-off of sleep
  }

  function update(t, dt) {
    if (state === 'off') return;
    tPhase += dt;
    let tuck = 0;

    if (state === 'climb') {
      if (tPhase < NAP.approach) {
        // Turn to face the couch, then walk up to it (the turn leads, so he
        // never moonwalks).
        const u = smooth01(tPhase / NAP.approach);
        const uy = smooth01(tPhase / NAP.turn);
        group.position.set(
          lerp(from.x, front.x, u),
          0,
          lerp(from.z, front.z, u)
        );
        setYaw(lerp(from.yaw, Math.PI, uy));
      } else if (tPhase < NAP.approach + NAP.hop) {
        // The hop onto the seat: an eased climb with a slight arc above the
        // cushion line; the nap pose starts blending in as he launches.
        if (!posed) {
          posed = true;
          setPose(napPose);
        }
        const u = (tPhase - NAP.approach) / NAP.hop;
        const e = smooth01(u);
        group.position.set(
          lerp(front.x, seat.x, e),
          lerp(0, seat.y, e) + NAP.hopLift * Math.sin(Math.PI * u),
          lerp(front.z, seat.z, e)
        );
        setYaw(Math.PI);
      } else if (tPhase < NAP.approach + NAP.hop + NAP.settle) {
        // Settle: circle from facing the couch to facing the room, sinking
        // into the cushion as the pose blend finishes and the tuck folds in.
        const u = smooth01((tPhase - NAP.approach - NAP.hop) / NAP.settle);
        group.position.set(seat.x, seat.y - NAP.sink * u, seat.z);
        setYaw(lerp(Math.PI, yawSeat, u));
        tuck = u;
      } else {
        state = 'nap';
        group.position.set(seat.x, seat.y - NAP.sink, seat.z);
        setYaw(yawSeat);
        tuck = 1;
        snoreAt = t + SNORE_DELAY; // he settles, then the snoring starts
      }
    } else if (state === 'nap') {
      // Held on the seat; the rig's nap breath and twitches play over this.
      group.position.set(seat.x, seat.y - NAP.sink, seat.z);
      setYaw(yawSeat);
      tuck = 1;
      // A snore per nap breath, on the breathing rhythm.
      if (snoreAt >= 0 && t >= snoreAt) {
        if (emit) emit('snore', t);
        snoreAt = t + NAP_BREATH_PERIOD;
      }
    } else {
      // wake
      if (tPhase < NAP.rise) {
        // Stand up where he lies (position held; the rig's shake-off plays),
        // unfolding the tuck as he rises.
        group.position.set(from.x, from.y, from.z);
        setYaw(from.yaw);
        tuck = Math.max(0, 1 - tPhase / 0.7);
      } else {
        const u = (tPhase - NAP.rise) / NAP.drop;
        if (u >= 1) {
          state = 'off';
          group.position.set(front.x, 0, front.z);
          setYaw(0);
          return;
        }
        const e = smooth01(u);
        group.position.set(
          lerp(from.x, front.x, e),
          lerp(from.y, 0, e),
          lerp(from.z, front.z, e)
        );
        setYaw(lerp(from.yaw, 0, e));
      }
    }
    applyTuck(tuck);
  }

  function reset() {
    state = 'off';
    tPhase = 0;
    posed = false;
    snoreAt = -1;
  }

  return {
    start,
    leave,
    reset,
    update,
    active: () => state !== 'off',
    napping: () => state === 'nap',
    info: () => ({ state, pose: napPose }),
  };
}