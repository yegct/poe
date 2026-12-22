// Pose targets for Poe's rig (t007), kept apart from the rig mechanics so
// the angles can be tuned without wading through the joint code.

import { SEED } from '../sim.js';

// --- pose table -------------------------------------------------------------
// Joint-angle deltas (radians) and, for the root, a position offset, per
// pose. Unlisted joints rest at zero. Sign convention for pitch (rotation.x):
// positive tips the +z (front) end down; negative lifts it (chest up).

export const POSES = {
  stand: { dur: 1.4, joints: {} },

  sit: {
    dur: 1.5,
    joints: {
      root: { p: [0, -0.3, -0.02], r: [-0.7, 0, 0] },
      spine: { r: [-0.06, 0, 0] },
      neck: { r: [0.4, 0, 0] },
      head: { r: [0.12, 0, 0] },
      hipFL: { r: [0.62, 0, 0] },
      hipFR: { r: [0.62, 0, 0] },
      // Hind legs folded: thigh forward to the stifle at floor height,
      // shank folded back down to a paw behind it; the shank's upper half
      // stays inside the torso.
      hipHL: { r: [-0.9, 0, 0.3] },
      hipHR: { r: [-0.9, 0, -0.3] },
      kneeHL: { r: [2.2, 0, 0] },
      kneeHR: { r: [2.2, 0, 0] },
      tail1: { r: [0.75, 0, -0.9] },
      tail2: { r: [0.2, 0, -0.5] },
      tail3: { r: [0.15, 0, -0.3] },
    },
  },

  lie: {
    dur: 1.8,
    joints: {
      root: { p: [0, -0.31, 0], r: [0.05, 0, 0] },
      neck: { r: [-0.3, 0, 0] },
      head: { r: [-0.08, 0.12, 0] },
      // Front legs stretched forward along the floor (sphinx-like).
      hipFL: { r: [-1.45, 0, 0] },
      hipFR: { r: [-1.45, 0, 0] },
      kneeFL: { r: [0.15, 0, 0] },
      kneeFR: { r: [0.15, 0, 0] },
      // Hind legs folded out to the sides, paws on the floor.
      hipHL: { r: [0, 0, 1.35] },
      hipHR: { r: [0, 0, -1.35] },
      kneeHL: { r: [1.5, 0, 0] },
      kneeHR: { r: [1.5, 0, 0] },
      tail1: { r: [0.5, 0, 0.7] },
      tail2: { r: [0.25, 0, 0.5] },
      tail3: { r: [0.15, 0, 0.3] },
    },
  },

  curl: {
    dur: 2.0,
    joints: {
      root: { p: [0, -0.28, -0.02], r: [0.14, 0, 0] },
      spine: { r: [-0.1, 0, 0] },
      neck: { r: [0.45, 0, 0] },
      head: { r: [0.45, 0.15, 0] },
      hipFL: { r: [-0.3, 0, 0] },
      hipFR: { r: [-0.3, 0, 0] },
      kneeFL: { r: [2.1, 0, 0] },
      kneeFR: { r: [2.1, 0, 0] },
      hipHL: { r: [-0.95, 0, 0.35] },
      hipHR: { r: [-0.95, 0, -0.35] },
      kneeHL: { r: [2.2, 0, 0] },
      kneeHR: { r: [2.2, 0, 0] },
      // Tail wrapped low around the flank instead of sticking up.
      tail1: { r: [0.15, 0, -0.8] },
      tail2: { r: [0.2, 0, -0.7] },
      tail3: { r: [0.2, 0, -0.5] },
    },
  },

  sprawl: {
    dur: 2.0,
    joints: {
      root: { p: [0, -0.25, 0], r: [0, 0, 1.2] },
      neck: { r: [0.15, 0, -0.9] },
      head: { r: [0.1, 0.35, -0.3] },
      // Legs extended out from the body: fronts forward, hinds back,
      // resting near the floor as a sprawled sleeper's do.
      hipFL: { r: [-1.35, 0, -0.35] },
      hipFR: { r: [-1.35, 0, -0.35] },
      kneeFL: { r: [0.1, 0, 0] },
      kneeFR: { r: [0.1, 0, 0] },
      hipHL: { r: [1.35, 0, 0.15] },
      hipHR: { r: [1.35, 0, 0.15] },
      kneeHL: { r: [0.1, 0, 0] },
      kneeHR: { r: [0.1, 0, 0] },
      tail1: { r: [0.2, 0, 0.3] },
      tail2: { r: [0.15, 0, 0.2] },
      tail3: { r: [0.1, 0, 0.1] },
    },
  },
};

export const NAP_POSES = new Set(['lie', 'curl', 'sprawl']);
export const UPRIGHT_POSES = new Set(['stand', 'sit']);

// --- life-layer constants -----------------------------------------------------

export const BREATH_PERIOD = 3.4; // s per breath (~18/min)
export const NAP_BREATH_PERIOD = 5.8; // s per nap breath (~10/min, deep)
export const TWITCH_SEED = (SEED ^ 0x7097) >>> 0;