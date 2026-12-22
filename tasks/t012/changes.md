# Changes — t012: Philosopher mode and the quote ticker

What changed:

- New `src/quotes.js`: parses `src/quotes.txt` (111 `quote | author` lines,
  text untouched), draws them in Fisher–Yates bag order with no repeat until
  all have shown, estimates syllables per word (vowel groups) for mouth
  timing. `quote=<n>` pins the next session to line n and marks that line
  shown in the current cycle so it cannot collide with a bag draw.
- New `src/ticker.js`: the `#ticker` band — one line scrolling right to left
  at a steady font-relative reading pace, the spoken word wrapped in
  `.spoken` and lightly highlighted (amber), the author's name after the
  quote scrolling in behind it. Word timings come from the measured word
  geometry (a word is spoken while its centre crosses the reading point), so
  long words take longer and the lit word is exactly the one being spoken.
  Font scales with the viewport (16 px on a phone); `ui=0` hides the band;
  everything advances with `step()`.
- New `src/philosopher.js`: the session — camera glides to the face, Poe sits
  still, glasses appear with their settle wobble as the face fills the
  screen, the band fades in, his mouth opens on each word and closes with
  the syllables between, and when the quote ends the glasses disappear, the
  mouth rests and the camera pulls back to wide. Auto-triggers after at
  least three dog behaviours and a 50–80 s gap, never while napping, and is
  never logged in `poe.choices()`.
- `src/dog/machine.js`: routes `philosophy` as an activity (including via the
  nap wake path); `behav=philosophy` / `setBehavior('philosophy')` /
  `debug.startPhilosophy(n)` start one and leave the chooser on duty, so the
  show continues; when a quote ends he picks his next dog activity.
- `src/camera/director.js`: the face shot now rides the head's position and
  orientation, so the face is framed front-on wherever a session finds him
  (identical to the old preset at the home stand pose), and pulls back on
  narrow screens so the head keeps its margins in portrait.
- `src/main.js`: wires quotes, bag, ticker and philosopher; adds
  `window.__demo.philosophy()` (active, quoteIndex, wordIndex, wordCount,
  author, quote, total) and `debug.startPhilosophy`; `quote=` parameter.
- `src/index.html`: the band's CSS (translucent gradient, clamp()-scaled
  serif text, no pointer events, no page scrolling).

What the screenshots should show:

- philosophy-band / author-tail: seated Poe in face close-up with his
  glasses and mouth open mid-word; the translucent band along the bottom
  with the quote scrolling and the word being spoken lit amber; the author's
  name trailing the quote.
- ticker-phone: the same session on a 393 px phone — whole head in frame,
  band readable at 16 px along the bottom.
- philosophy-cycle: after 1200 s of sim time (ui=0), a clean wide shot with
  Poe running again — the mode repeated many times with no repeated quote.
- Default view unchanged: no band, no glasses until a session comes.