// The quiet extras (t010): a big stretch, a yawn, a head tilt and sniffing
// the rug — short activities Poe does in place, which also serve as the
// small transitions between the bigger ones. Each loops its cycle with a
// brief pause between passes, so under `behav=<name>` any ~6 s window
// catches it in motion; the activity machine ends the extra after its
// duration and the pose eases back to what the next activity needs.
//
// The yawn drives the face's jaw (setJawOpen): it opens wide at the peak and
// closes again before the pause. Everything composes on top of the rig's
// pose each frame and advances only with step().

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth01 = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};

// Extra tuning: cycle period and the brief pause between passes, in s.
export const EXTRAS = {
  stretch: { period: 4.6, pause: 1.2 },
  yawn: { period: 4.4, pause: 1.4 },
  tilt: { period: 4.2, pause: 1.3 },
  sniff: { period: 3.8, pause: 1.0 },
};

const YAWN_PEAK = 0.68; // jaw opening at the yawn's peak

// The quiet sound each extra makes (audio.js), and the cycle phase it lands
// on: the yawn as the jaw opens wide, the huff at the stretch's and tilt's
// peak, the snort as the sniffing starts.
const EXTRA_SOUND = { stretch: 'huff', yawn: 'yawn', tilt: 'huff', sniff: 'snort' };
const EXTRA_AT = { stretch: 0.5, yawn: 0.35, tilt: 0.5, sniff: 0.3 };

// A smooth 0..1..0 pass over one period.
const cosinePulse = (phase) => 0.5 - 0.5 * Math.cos(2 * Math.PI * clamp01(phase));

// Rise, hold, fall: the head tilt and the yawn hold their shape for a beat
// instead of swinging straight back.
const holdPulse = (phase) => {
  phase = clamp01(phase);
  return Math.min(1, Math.min(phase, 1 - phase) / 0.2);
};

// The yawn's jaw curve: opens by a third of the period, holds, closes again.
const yawnJaw = (phase) =>
  smooth01(phase / 0.3) * (1 - smooth01((phase - 0.5) / 0.5));

// `joints`, `ears` and `setPose` come from the rig; `setJawOpen` from the
// face; `emit` (audio.js) logs one quiet sound per extra pass.
export function createExtrasBehaviour({ joints, ears, setPose, setJawOpen, emit }) {
  let state = 'off'; // off | on
  let name = null; // stretch | yawn | tilt | sniff
  let t = 0; // s into the current cycle
  let passes = 0; // completed cycles (the tilt flips side each one)
  let amount = 0; // 0..1, the current extra's cycle amount
  let prevPhase = 0; // last frame's cycle phase (for the sound's mark)

  function start(n) {
    if (!EXTRAS[n]) return;
    name = n;
    t = 0;
    passes = 0;
    prevPhase = 0;
    state = 'on';
    setPose('stand'); // the extras happen from a stand, in place
  }

  function setBehavior(n) {
    if (EXTRAS[n]) {
      if (state === 'off' || name !== n) start(n);
    } else {
      stop();
    }
  }

  function stop() {
    state = 'off';
    amount = 0;
    setJawOpen(0);
  }

  function reset() {
    state = 'off';
    name = null;
    t = 0;
    passes = 0;
    amount = 0;
    prevPhase = 0;
  }

  function update(tNow, dt) {
    if (state !== 'on') return;
    const cfg = EXTRAS[name];
    t += dt;
    const total = cfg.period + cfg.pause;
    if (t >= total) {
      t -= total;
      passes++;
    }
    const phase = t / cfg.period;
    // One quiet sound per pass, as the extra reaches its mark.
    const mark = EXTRA_AT[name];
    if (prevPhase < mark && phase >= mark && emit) emit(EXTRA_SOUND[name], tNow);
    prevPhase = phase;
    amount = t < cfg.period ? amountOf(name, phase) : 0;
    apply(name, amount, phase, t);
  }

  function amountOf(n, phase) {
    return n === 'tilt' ? holdPulse(phase) : cosinePulse(phase);
  }

  function apply(n, a, phase, t) {
    if (n === 'stretch') {
      // A big stretch: the front end pitches down, the front legs reach far
      // forward, the head follows towards the floor and the tail lifts.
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
    } else if (n === 'yawn') {
      // The jaw opens wide (the face blends towards the target), the head
      // tips back a little and the chest lifts with the breath of it.
      setJawOpen(YAWN_PEAK * yawnJaw(phase));
      const j = yawnJaw(phase);
      joints.neck.rotation.x += -0.16 * j;
      joints.head.rotation.x += -0.1 * j;
      joints.chest.rotation.x += -0.05 * j;
    } else if (n === 'tilt') {
      // A curious head tilt: the head rolls to one side (flipping side each
      // pass) with a slight turn, the neck follows, one ear perks.
      const dir = passes % 2 === 0 ? 1 : -1;
      joints.head.rotation.z += 0.5 * a * dir;
      joints.head.rotation.y += 0.18 * a * dir;
      joints.neck.rotation.z += 0.12 * a * dir;
      joints.neck.rotation.y += 0.08 * a * dir;
      // One ear perks with the tilt.
      for (const e of ears) e.rotation.z += 0.18 * a;
    } else if (n === 'sniff') {
      // The muzzle goes down to the rug: the front end pitches over the legs
      // (which stay vertical underneath), the spine and chest follow a
      // little so the topline covers the neck joint, and the neck and head
      // fold down to the floor, with quick little sniffing bobs and a slow
      // searching sway on top.
      joints.root.rotation.x += 0.36 * a;
      joints.root.position.y -= 0.1 * a;
      joints.spine.rotation.x += 0.2 * a;
      joints.chest.rotation.x += 0.1 * a;
      joints.neck.rotation.x += 0.7 * a;
      joints.head.rotation.x += 1.0 * a;
      for (const f of ['FL', 'FR', 'HL', 'HR']) {
        joints['hip' + f].rotation.x += -0.36 * a;
        joints['knee' + f].rotation.x += 0.1 * a;
      }
      joints.head.rotation.x += 0.07 * Math.sin(2 * Math.PI * 6.5 * t) * a;
      joints.head.rotation.y += 0.1 * Math.sin((2 * Math.PI * t) / 1.3) * a;
    }
  }

  return {
    setBehavior,
    update,
    reset,
    start,
    stop,
    active: () => state === 'on',
    info: () => ({ name: state === 'on' ? name : null, amount }),
  };
}