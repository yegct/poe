// The quotes (t012): src/quotes.txt is the page's only source — 111 short
// public-domain lines of `quote | author`. Parsed once at load; a bag draws
// them in Fisher-Yates order with no repeat until all have shown, then
// refills. A pinned index (the `quote=` URL parameter) is used for the next
// session instead and is marked shown in the current cycle, so a pinned
// quote never collides with the bag's draws.
//
// Each word also carries a syllable estimate (vowel-group count, min 1) —
// philosopher mode uses it to time the mouth against the ticker's words.

import { mulberry32, SEED } from './sim.js';

export function syllablesOf(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 1;
  const groups = w.match(/[aeiouy]+/g);
  return groups ? groups.length : 1;
}

// Split the file into { quote, author, words, syllables } records. Text is
// never changed: only whitespace around the two halves is trimmed.
export function parseQuotes(text) {
  const out = [];
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (!t) continue;
    const bar = t.lastIndexOf('|');
    if (bar < 0) continue;
    const quote = t.slice(0, bar).trim();
    const author = t.slice(bar + 1).trim();
    if (!quote || !author) continue;
    const words = quote.split(/\s+/);
    out.push({
      quote,
      author,
      words,
      syllables: words.map(syllablesOf),
    });
  }
  return out;
}

// The bag: draws each quote once per cycle of all of them.
export function createQuoteBag(quotes, seed) {
  const total = quotes.length;
  let rng = mulberry32((seed == null ? SEED : seed) >>> 0);
  let order = []; // indices, shuffled per cycle
  let pos = 0; // next slot in the current cycle
  let used = new Set(); // indices already shown this cycle
  let pinned = null; // index the next draw must take

  function refill() {
    order = quotes.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = order[i];
      order[i] = order[j];
      order[j] = t;
    }
    pos = 0;
    used = new Set();
  }
  refill();

  return {
    total: () => total,
    get: (i) => quotes[i],

    // Use index n for the next draw and mark it shown this cycle.
    pin(n) {
      if (n >= 0 && n < total) {
        pinned = n;
        used.add(n);
      }
    },

    next() {
      if (pinned != null) {
        const n = pinned;
        pinned = null;
        return n;
      }
      while (pos < order.length && used.has(order[pos])) pos++;
      if (pos >= order.length) {
        refill();
        pos = 0;
      }
      const n = order[pos++];
      used.add(n);
      return n;
    },

    // Rewind to a fresh cycle (debug.restart()). A pin survives: it waits
    // for the next session to consume it, and its line stays marked shown
    // in the fresh cycle so it cannot be drawn twice before the refill.
    reset() {
      rng = mulberry32((seed == null ? SEED : seed) >>> 0);
      refill();
      if (pinned != null) used.add(pinned);
    },
  };
}