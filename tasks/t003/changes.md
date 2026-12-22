# t003 changes — furniture and small props

- New `src/furniture.js` builds everything the task asks for, from
  primitives, `RoundedBoxGeometry` and one `LatheGeometry`: a grey-green
  fabric couch (base, arms, backrest, two seat and two back cushions, two
  throw pillows, a dark throw draped over the left arm), a round oatmeal
  ottoman on the rug, a wooden side table with a book and a mug, and a green
  dog ball. Every fabric is a procedural plain-weave canvas texture (sRGB
  colour map), with UVs box-projected by world size so the weave keeps the
  same scale on every face. Every furniture mesh casts and receives shadows.
- `src/main.js` builds the furniture, exposes `window.__demo.furniture()`
  (couch, cushion count, throw, ottoman, sideTable, book, mug, ball, fabric
  and shadow flags) and applies two static camera presets: `cam=sofa` frames
  the couch, `cam=ottoman` frames the ottoman; a missing or unknown `cam`
  keeps the default wide shot.
- What the screenshots should show:
  - `furniture-wide` (kept): the wide room shot with the ottoman standing
    out from the rug in the middle of the floor (the region measure), the
    couch against the back wall behind it, the side table with book and mug
    at its right and the dog ball on the rug. The t001 placeholder sphere
    still floats in the middle of the room until t004 and partly covers the
    couch here, as the task plan anticipated.
  - `sofa-close` (kept): the couch filling the frame with its grey-green
    weave visible on seats, backs and arms (the region measure), the cream
    and rust pillows, the dark throw over the left arm, and the table with
    book and mug beside it.
  - `ottoman-close`: the ottoman filling the frame on the rug with its woven
    fabric clearly textured (the region measure), couch and ball behind.
- Layout: the ottoman sits at (0.15, 1.15) on the rug — the middle of the
  floor between couch and camera — and clears the placeholder sphere at
  every check time; the couch stands against the back wall at (0.4, -2.9).
- No earlier task's kept view is invalidated by this change; nothing
  retired. `harness check --all` passes (7 views, frame time ~2 ms).