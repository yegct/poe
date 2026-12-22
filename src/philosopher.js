// Philosopher mode (t012): every minute or two, after a few dog behaviours,
// the show pauses for a quote. A session: the director glides to the face
// close-up, Poe sits still, the glasses appear with their settle wobble, the
// ticker band fades in and scrolls the quote while his mouth opens and
// closes with the syllables, and when it ends the glasses disappear and the
// camera pulls back to wide. Everything runs off the simulation clock, so a
// replayed step sequence reproduces a session exactly.
//
// The mouth timeline is built from the ticker's geometry-derived word
// timings: each word is spoken while it crosses the reading point, and its
// syllable estimate subdivides the word into shape segments — the first
// syllable of a word opens the mouth (the mumble-woof beat), later syllables
// rotate through the closing shapes, and the spaces between words rest.

// Session tuning (seconds, session-relative): the glasses settle as the face
// fills the screen, the band fades in as they settle, and the session ends a
// short beat after the author's name reaches the reading point.
const T_GLASSES = 1.8;
const T_QUOTE = 2.8;
const TAIL = 1.8;

// Auto-trigger: at least this many dog behaviours between sessions, and a
// gap of 50–80 s (cycling by session count) since the last one ended.
const MIN_PICKS = 3;
const GAP_MIN = 50;
const GAP_STEP = 15;

// Shapes for syllables after a word's opening one (jaw: press .06, wide
// .16, round .3 — the opening 'open' is .55, so the jaw keeps moving).
const ROT = ['press', 'wide', 'round', 'press'];

function hashWord(w) {
  let h = 0;
  for (let i = 0; i < w.length; i++) h = (h * 31 + w.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function createPhilosopher({
  ticker,
  bag,
  setGlasses,
  setMouthShape,
  setPose,
  setShot,
  emit,
}) {
  let session = null;
  let fresh = false; // start's side effects wait for the first update()
  let lastEnd = -1e9;
  let sessions = 0;

  // Mouth-shape segments in absolute sim time, from the ticker's timeline.
  function buildSegments(s) {
    const segs = [];
    const words = s.quote.words;
    const syl = s.quote.syllables;
    const { starts, ends } = s.tl;
    let cursor = 0;
    for (let i = 0; i < words.length; i++) {
      if (starts[i] > cursor) segs.push({ t0: cursor, t1: starts[i], shape: 'rest' });
      const n = syl[i];
      const d = ends[i] - starts[i];
      const h = hashWord(words[i]);
      for (let k = 0; k < n; k++) {
        segs.push({
          t0: starts[i] + (d * k) / n,
          t1: starts[i] + (d * (k + 1)) / n,
          shape: k === 0 ? 'open' : ROT[(h + k) % ROT.length],
        });
      }
      cursor = ends[i];
    }
    segs.push({ t0: cursor, t1: Infinity, shape: 'rest' });
    s.segs = segs;
  }

  function shapeAt(s, t) {
    for (const g of s.segs) {
      if (t < g.t1) return g.shape;
    }
    return 'rest';
  }

  // Start a session at sim time t. `quoteIndex` (0-based, optional) pins the
  // line; otherwise the bag draws one.
  function start(t, quoteIndex) {
    let qi = quoteIndex;
    if (qi == null || qi < 0 || qi >= bag.total()) qi = bag.next();
    const q = bag.get(qi);
    session = {
      quoteIndex: qi,
      quote: q,
      t0: t,
      glassesFired: false,
      quoteFired: false,
      endAt: 0,
      shape: 'rest',
      nextMumble: 0, // word index of the next mumble woof
    };
    ticker.begin(q, t + T_QUOTE);
    session.tl = ticker.timeline();
    session.endAt = session.tl.authorAt + TAIL;
    buildSegments(session);
    fresh = true;
    sessions++;
  }

  // True while an automatic session may begin: enough dog behaviours have
  // run since the last one, and enough quiet time has passed.
  function wantsNow(t, picksSince) {
    if (picksSince < MIN_PICKS) return false;
    return t - lastEnd >= GAP_MIN + GAP_STEP * (sessions % 3);
  }

  // Advance the session; returns true on the frame it ends (the machine then
  // picks the next dog activity).
  function update(t, dt) {
    if (!session) return false;
    const s = session;
    if (fresh) {
      // The first frame after start(): everything the session drives on the
      // scene (the camera, the pose, the mouth) begins here — at build time
      // the director and Poe may not exist yet.
      fresh = false;
      setShot('face');
      setPose('sit');
      setMouthShape('rest');
    }
    if (!s.glassesFired && t >= s.t0 + T_GLASSES) {
      setGlasses(true);
      s.glassesFired = true;
    }
    if (!s.quoteFired && t >= s.t0 + T_QUOTE) {
      ticker.show();
      s.quoteFired = true;
    }
    if (s.quoteFired) {
      ticker.update(t);
      const shape = shapeAt(s, t);
      if (shape !== s.shape) {
        setMouthShape(shape);
        s.shape = shape;
      }
      // Quiet mumble woofs ride the word-opening beats: one every few words
      // (never per syllable), each landing exactly where the mouth opens on
      // a word — no extra mouth motion.
      const words = s.quote.words;
      const starts = s.tl.starts;
      while (s.nextMumble < words.length && t >= starts[s.nextMumble]) {
        if (emit) emit('mumble', t);
        s.nextMumble += 3 + (hashWord(words[s.nextMumble]) % 2);
      }
    }
    if (t >= s.endAt) {
      ticker.hide();
      setGlasses(false);
      setMouthShape('rest');
      setShot('wide');
      session = null;
      lastEnd = t;
      return true;
    }
    return false;
  }

  // The state the checks read (window.__demo.philosophy()).
  function state() {
    const total = bag.total();
    if (!session) {
      return {
        active: false,
        quoteIndex: -1,
        wordIndex: -1,
        wordCount: 0,
        author: '',
        quote: '',
        total,
      };
    }
    const s = session;
    return {
      active: true,
      quoteIndex: s.quoteIndex,
      wordIndex: ticker.wordIndex(),
      wordCount: s.quote.words.length,
      author: s.quote.author,
      quote: s.quote.quote,
      total,
    };
  }

  function reset() {
    const had = !!session;
    session = null;
    fresh = false;
    lastEnd = -1e9;
    sessions = 0;
    ticker.reset();
    bag.reset();
    if (had) {
      setGlasses(false);
      setMouthShape('rest');
    }
  }

  return { start, update, wantsNow, state, reset };
}