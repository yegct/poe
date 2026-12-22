# Plan t012: Philosopher mode and the quote ticker

## What changes

- New `src/quotes.js`: imports `src/quotes.txt` (text import), splits each
  line on `|` into quote + author, Fisher–Yates bag that shows all 111 with
  no repeat before refilling, and a syllable estimate per word (vowel-group
  count) for mouth timing.
- New `src/ticker.js`: the DOM band — one line of text scrolling right to
  left at a steady reading pace in a soft translucent band at the bottom,
  the spoken word lightly highlighted, the author's name after the quote.
  Font scales with the viewport so it stays readable on a phone; hidden by
  `ui=0`.
- Philosopher mode in the behaviour machine: after a few dog behaviours
  (about every minute or two) the director glides to the face shot, the
  glasses appear with their settle wobble (t006/t017 machinery), Poe sits
  still and his mouth opens and closes with the syllables (t017 speech
  shapes), and when the quote ends (about 10–20 s) the glasses disappear
  and the camera glides back to wide. `behav=philosophy` enters the mode
  immediately; `quote=<n>` pins the next session to line n of quotes.txt.
- `window.__demo.philosophy()` getter (already sketched in approach.md).

## Risks

- The auto-trigger fires during the long kept views that step simulated
  time (t010 choose-variety steps 900 s, t007 pose-life 480 s, t008
  run-loop 40 s). Philosopher sessions must **not** be logged in
  `poe.choices()` (that probe requires every choice to be a dog activity),
  and the first automatic trigger should wait long enough (about a minute)
  that the short views never see one.
- The ticker must advance with the simulation clock (inside `step()`), so
  at probe time the highlighted word matches `philosophy().wordIndex`
  exactly; a ticker driven by real time would desync under `harness=1`.
- The band is DOM: a screenshot region cannot predict *where* in the band
  the scrolling text sits at a given moment, and a draft run showed the
  scene's own vertical light gradient differs by more than any sane
  comparison threshold with no band at all. So the band's presence,
  position, text content and the highlighted word are checked with probes
  on the DOM, the screenshot regions are wide sanity bounds (not black,
  not blown out), and the kept views' screenshots are what the reviewer
  sees for the band's look.

## What the result should look like

Default view unchanged; once in a while the camera glides in to Poe's face,
glasses settle on his nose, a translucent band scrolls a quote along the
bottom with one word lit as his mouth forms it, then the camera pulls back
and the glasses are gone.

## Hook contract (what the checks use that the build lacks)

- `window.__demo.philosophy()` →
  `{active, quoteIndex, wordIndex, wordCount, author, quote, total}`:
  `active` while a quote plays; `quoteIndex` the 0-based quotes.txt line in
  play; `wordIndex` the word being spoken now (`wordCount` the words in the
  quote); `quote`/`author` the parsed line text; `total` the number of
  parsed quotes (111).
- `behav=philosophy` URL parameter: enter philosopher mode immediately.
- `quote=<n>` URL parameter: the next philosopher session uses line n of
  `quotes.txt` instead of the shuffle.
- Ticker DOM: the band element has id `ticker` (fixed to the bottom,
  spanning the viewport width); the word being spoken is wrapped in an
  element with class `spoken` inside it, whose text equals
  `philosophy().quote` split on spaces at `wordIndex`; the band's text
  contains the full quote text throughout the quote, and the author's
  name by the quote's end (it may sit in the DOM from the start or be
  added as the quote ends); scrolling and highlighting advance with
  `step()`; `ui=0` hides the whole band.
- Existing hooks reused: `poe.jaw().open`, `poe.glasses()`,
  `cameraInfo().shot`, `poe.choices()`.