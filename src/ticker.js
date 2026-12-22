// The quote ticker (t012): one line of text in a soft translucent band along
// the bottom of the screen, scrolling right to left at a steady reading
// pace. The word being spoken is lightly highlighted (class `spoken`); the
// author's name follows the quote and scrolls in after it.
//
// Timing is geometry-derived and runs on the simulation clock: the band is
// measured once per session (word offsets and widths, font size frozen), and
// a word is "spoken" while its centre crosses a reading point at a constant
// px/s speed, so long words take longer and the highlighted word is exactly
// the word at the reading point. The track offset is recomputed from the
// live band width every frame, so a resize never shifts the timeline.
//
// ui=0 hides the band (opacity 0, layout kept so measurements still work).

const clamp01 = (t) => Math.min(1, Math.max(0, t));

// Reading-pace tuning. SPEED_K: px per second per px of font size (the same
// font-relative speed keeps word durations identical on any screen);
// READ_X: where in the band (fraction of its width) words are "spoken";
// LEAD_S: seconds of scroll between the band appearing and the first word
// reaching the reading point; FADE_S: the band's fade-in.
const SPEED_K = 5.8;
const READ_X = 0.45;
const LEAD_S = 1.2;
const FADE_S = 0.5;

export function createTicker(body) {
  const el = document.createElement('div');
  el.id = 'ticker';
  const track = document.createElement('div');
  track.className = 'track';
  el.appendChild(track);
  body.appendChild(el);

  let uiHidden = false; // ui=0: the band never shows
  let c0 = 0; // word 0's centre offset in the track (px)
  let tl = null; // { t0, starts[], ends[], durs[], authorAt, v }
  let spokenEl = null; // the span currently carrying .spoken
  let curWord = -2;
  let lastTau = 0;

  function fontSizePx() {
    return parseFloat(getComputedStyle(el).fontSize) || 16;
  }

  // Build the line for a quote and measure it. `t0` is the session time the
  // quote timeline starts at (the band fades in then).
  function begin(quoteObj, t0) {
    track.textContent = '';
    spokenEl = null;
    curWord = -2;
    const fs = fontSizePx();
    el.style.fontSize = fs + 'px'; // frozen for the session
    const words = quoteObj.words;
    const spans = [];
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'word';
      s.textContent = w;
      track.appendChild(s);
      spans.push(s);
      if (i < words.length - 1) track.appendChild(document.createTextNode(' '));
    });
    track.appendChild(document.createTextNode('— '));
    const author = document.createElement('span');
    author.className = 'author';
    author.textContent = quoteObj.author;
    track.appendChild(author);

    // Measure (forces layout) and derive the timeline in session time: word
    // i is spoken while its centre crosses the reading point.
    const v = fs * SPEED_K;
    const lead = v * LEAD_S;
    const c = spans.map((s) => s.offsetLeft + s.offsetWidth / 2);
    c0 = c[0];
    const starts = [];
    const ends = [];
    const durs = [];
    for (let i = 0; i < words.length; i++) {
      const cross = t0 + (lead + c[i] - c0) / v;
      const d = spans[i].offsetWidth / v;
      starts.push(cross - d / 2);
      ends.push(cross + d / 2);
      durs.push(d);
    }
    const authorAt = t0 + (lead + author.offsetLeft + author.offsetWidth / 2 - c0) / v;
    sessionSpans = spans;
    tl = { t0, starts, ends, durs, authorAt, v };
    el.style.opacity = '0';
  }

  let sessionSpans = [];

  // Advance the band to session time `tau` (absolute sim time).
  function update(tau) {
    lastTau = tau;
    if (!tl) return;
    const bandW = el.clientWidth || window.innerWidth;
    const lead = tl.v * LEAD_S;
    const x = bandW * READ_X + lead - c0 - tl.v * (tau - tl.t0);
    track.style.transform = `translate(${x}px, -50%)`;
    if (!uiHidden) {
      el.style.opacity = String(clamp01((tau - tl.t0) / FADE_S));
    }
    // Highlight the word being spoken.
    let wi = -1;
    for (let i = 0; i < tl.starts.length; i++) {
      if (tau >= tl.starts[i]) wi = i;
      else break;
    }
    if (wi !== curWord) {
      curWord = wi;
      if (spokenEl) spokenEl.classList.remove('spoken');
      spokenEl = wi >= 0 ? sessionSpans[wi] : null;
      if (spokenEl) spokenEl.classList.add('spoken');
    }
  }

  return {
    el,
    begin,
    update,
    timeline: () => tl,
    wordIndex() {
      if (!tl) return -1;
      let wi = -1;
      for (let i = 0; i < tl.starts.length; i++) {
        if (lastTau >= tl.starts[i]) wi = i;
        else break;
      }
      return wi;
    },
    show() {
      el.classList.remove('off');
    },
    hide() {
      el.style.opacity = '0';
      curWord = -2;
      if (spokenEl) {
        spokenEl.classList.remove('spoken');
        spokenEl = null;
      }
    },
    setUiHidden(on) {
      uiHidden = !!on;
      el.classList.toggle('off', uiHidden);
      if (uiHidden) el.style.opacity = '0';
    },
    reset() {
      tl = null;
      sessionSpans = [];
      lastTau = 0;
      track.textContent = '';
      el.style.fontSize = '';
      el.style.opacity = '0';
      curWord = -2;
      spokenEl = null;
    },
  };
}