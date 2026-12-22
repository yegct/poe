// The behaviour machine (t009 routing, t010 chooser, t012 philosopher):
// routes setBehavior between the activities so they never drive the dog root
// at once, and on the default load picks the next activity by itself — the
// chooser. The run (t008) lives in behaviours.js, the nap (t009) in nap.js,
// the sit-and-scratch and the quiet extras (t010) in scratch.js and extras.js.
// Philosopher mode (t012) rides the chooser's pick rhythm: after a few dog
// behaviours an automatic session may begin (never logged in choices()), and
// `behav=philosophy` / setBehavior('philosophy') start one directly.

import { mulberry32, SEED } from '../sim.js';
import { createRunBehaviour } from './behaviours.js';
import { createNapBehaviour } from './nap.js';
import { createScratchBehaviour } from './scratch.js';
import { createExtrasBehaviour } from './extras.js';
import { createReaction } from './react.js';

// --- the behaviour machine (t009 routing, t010 chooser) ----------------------
// Routes setBehavior between the activities so they never drive the dog root
// at once: leaving the nap wakes and climbs down first, starting the
// requested behaviour only once he is back on the floor. On the default load
// (no `behav=`) the chooser takes over: after ~10 s of standing idle it picks
// the next activity at random, never the one just before, and moves between
// activities with the behaviours' own eased transitions. An activity started
// through `behav=` or `debug.setBehavior()` is never auto-switched away.

export const ACTIVITIES = [
  'nap',
  'run',
  'scratch',
  'stretch',
  'yawn',
  'tilt',
  'sniff',
];
const EXTRA_NAMES = new Set(['stretch', 'yawn', 'tilt', 'sniff']);

// Chooser tuning: how long each activity lasts (base s plus seeded jitter),
// the standing-idle wait before the first pick (the kept default-load views
// step at most ~7 s, so the first pick must land after that), and the seed of
// the pick RNG (re-seeded by reset(), so debug.restart() rewinds the chooser).
const CHOOSER = {
  seed: (SEED ^ 0xc10cea5) >>> 0,
  idleMin: 10.5,
  idleJitter: 3,
  durations: {
    nap: [38, 20],
    run: [18, 14],
    scratch: [9, 6],
    stretch: [5, 3],
    yawn: [5, 3],
    tilt: [5, 3],
    sniff: [6, 4],
  },
};

export function createBehaviourMachine({
  group,
  joints,
  ears,
  center,
  home,
  napSpots,
  setPose,
  setJawOpen,
  phil,
  emit,
  getCamPos,
}) {
  const run = createRunBehaviour({ group, joints, ears, center, home, setPose, emit });
  const nap = createNapBehaviour({ group, joints, setPose, ...napSpots, emit });
  const scratch = createScratchBehaviour({ group, joints, setPose, emit });
  const extras = createExtrasBehaviour({ joints, ears, setPose, setJawOpen, emit });

  // Tapping Poe (t014): the woof and the reaction to his current activity,
  // composed over the behaviours; once it plays the machine picks on again.
  const reaction = createReaction({
    group,
    joints,
    ears,
    run,
    nap,
    scratch,
    extras,
    emit,
    getCamPos,
    onDone: (t) => pickAfterReaction(t),
  });

  let rng = mulberry32(CHOOSER.seed);
  let current = 'idle'; // the activity the machine reports
  let auto = true; // the chooser is on duty (default load, nothing explicit)
  let choices = []; // the picks, in order (for poe.choices())
  let pending = null; // behaviour to start once a wake finishes
  let idleDelay = CHOOSER.idleMin;
  let tIdle = 0; // s stood idle on the default load
  let tIn = 0; // s in the current activity
  let duration = 0; // s the current activity lasts before the next pick
  let tNow = 0; // latest sim time (update sets it)
  let sinceSession = 0; // dog picks since the last philosopher session

  // Stop whatever runs, then start the named activity.
  function startNow(name) {
    if (name === 'nap') {
      run.setBehavior('idle');
      scratch.setBehavior('off');
      extras.setBehavior('off');
      setPose('stand'); // stand up before walking to the couch
      nap.start();
    } else if (name === 'run') {
      scratch.setBehavior('off');
      extras.setBehavior('off');
      run.setBehavior('run');
    } else if (name === 'scratch') {
      run.setBehavior('idle');
      extras.setBehavior('off');
      scratch.setBehavior('scratch');
    } else if (name === 'philosophy') {
      // The session itself poses him (sit) and drives the camera, glasses
      // and mouth from its first update.
      run.setBehavior('idle');
      scratch.setBehavior('off');
      extras.setBehavior('off');
    } else if (EXTRA_NAMES.has(name)) {
      run.setBehavior('idle');
      scratch.setBehavior('off');
      extras.setBehavior(name);
    } else {
      // idle or unknown: everything eases out, back to a stand.
      run.setBehavior('idle');
      scratch.setBehavior('off');
      extras.setBehavior('off');
      setPose('stand');
    }
  }

  // Begin a philosopher session at sim time t.
  function beginPhilosophy(t) {
    current = 'philosophy';
    tIn = 0;
    startNow('philosophy');
    if (phil) {
      sinceSession = 0;
      phil.start(t);
    }
  }

  // Adopt an activity: report it from now (its transition starts here) and,
  // if he is napping, wake and climb down before starting it.
  function adopt(name) {
    if (name === 'philosophy') {
      if (nap.active()) {
        current = 'philosophy';
        tIn = 0;
        pending = name;
        nap.leave();
        return;
      }
      beginPhilosophy(tNow);
      return;
    }
    current = name;
    tIn = 0;
    if (nap.active()) {
      if (name === 'nap') return;
      pending = name;
      // A wake already under way (a tap reaction, say) is not restarted:
      // the pending activity begins when it finishes.
      if (nap.info().state !== 'wake') nap.leave();
    } else {
      pending = null;
      startNow(name);
    }
  }

  function setBehavior(name) {
    name = name || 'idle';
    // An explicit request takes the chooser off duty — except philosophising,
    // which leaves the show running: after the quote he picks on his own.
    if (name !== 'philosophy') auto = false;
    adopt(name);
  }

  function pick(t) {
    // An automatic philosopher session may take this pick slot instead of a
    // dog activity (never logged in choices()).
    if (phil && auto && !nap.active() && phil.wantsNow(t, sinceSession)) {
      beginPhilosophy(t);
      return;
    }
    pickActivity(t);
  }

  // Pick the next activity at random (never the one just before) and adopt
  // it; shared by the chooser and the post-tap pick.
  function pickActivity(t) {
    const pool = ACTIVITIES.filter((a) => a !== current);
    const name = pool[Math.floor(rng() * pool.length)];
    choices.push(name);
    sinceSession++;
    adopt(name);
    const [base, jitter] = CHOOSER.durations[name];
    duration = base + rng() * jitter;
  }

  // After a tap reaction he picks another activity at random — except
  // mid-quote, where a tap must not cut the session short.
  function pickAfterReaction(t) {
    if (current === 'philosophy') return;
    pickActivity(t);
  }

  function update(t, dt) {
    tNow = t;
    run.update(t, dt);
    const waking = nap.info().state === 'wake';
    nap.update(t, dt);
    scratch.update(t, dt);
    extras.update(t, dt);
    reaction.update(t, dt);
    if (waking && nap.info().state !== 'wake' && pending) {
      const name = pending;
      pending = null;
      if (name === 'philosophy') beginPhilosophy(t);
      else startNow(name);
    }
    if (current === 'philosophy') {
      // The session runs to its end; when it does, he is a dog again and the
      // chooser picks straight away.
      if (phil && phil.update(t, dt)) pick(t);
      return;
    }
    if (!auto || pending) return;
    if (current === 'idle') {
      tIdle += dt;
      if (tIdle >= idleDelay) pick(t);
    } else {
      tIn += dt;
      if (tIn >= duration) pick(t);
    }
  }

  function reset(initial) {
    rng = mulberry32(CHOOSER.seed);
    current = initial || 'idle';
    auto = !initial || initial === 'idle' || initial === 'philosophy';
    choices = [];
    pending = null;
    idleDelay = CHOOSER.idleMin + rng() * CHOOSER.idleJitter;
    tIdle = 0;
    tIn = 0;
    duration = 0;
    sinceSession = 0;
    nap.reset();
    scratch.reset();
    extras.reset();
    reaction.reset();
    if (phil) phil.reset();
    if (initial === 'philosophy') {
      run.reset('idle');
      beginPhilosophy(0); // the session starts with the clock at zero
    } else if (initial === 'nap') {
      run.reset('idle');
      nap.start(); // from the home spot run.reset() just restored
    } else if (initial && initial !== 'idle' && initial !== 'run') {
      run.reset(initial);
      startNow(initial); // scratch / an extra, from the home spot
    } else {
      run.reset(initial);
    }
  }

  return {
    setBehavior,
    update,
    reset,
    behavior: () => current,
    runInfo: () => run.runInfo(),
    napInfo: () => nap.info(),
    scratchInfo: () => scratch.info(),
    extraInfo: () => extras.info(),
    choices: () => choices.slice(),
    // The tap reaction (t014): fire it at sim time t, and read the most
    // recent one back.
    react: (t) => reaction.react(t),
    reaction: () => reaction.info(),
  };
}
