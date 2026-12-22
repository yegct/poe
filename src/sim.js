// Shared simulation helpers: a central clock and a seeded RNG, so every
// time-based system is reproducible under step().

export const SEED = 0x5eed1e;

// mulberry32: small, fast, well-distributed seeded PRNG.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The simulation clock. Simulated time moves only through advance();
// reset() rewinds it and re-seeds the RNG so a repeated step sequence
// reproduces the scene exactly.
export class Clock {
  constructor() {
    this.t = 0;
    this.rng = mulberry32(SEED);
  }

  advance(dt) {
    this.t += dt;
  }

  reset() {
    this.t = 0;
    this.rng = mulberry32(SEED);
  }
}