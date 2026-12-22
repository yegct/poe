# Plan: t005 — Poe's face

## What changes

- `src/dog/model.js`: the head becomes the showpiece face. The t004 head
  volume (skull + muzzle sphere + nose + dot eyes) is replaced by a
  well-modelled face: grey-brown muzzle, large dark slate nose, grey-tinged
  lower lip, dark-rimmed amber-brown eyes with highlights, brow and wrinkle
  ridges, folded rose ears (one flopped, one up), a faint pale stripe between
  the eyes painted as vertex colour, whiskers, and a mouth whose lower jaw is
  its own `Object3D` pivot (jaw node) carrying the lower lip and a few lower
  teeth that show when the jaw is relaxed. The jaw pivot is parented under
  the head so t007's rig can drive it later. The body, coat markings and
  shadows from t004 stay as they are; `poe.build()`, `markings()`,
  `castsShadow()` keep working (t004's kept views use them).
- A static `cam=face` camera preset (like `cam=body`): a close, slightly
  three-quarter front framing of the face, centred, the face filling most of
  the frame with a little room around it.

## Result

`cam=face` shows a detailed, good-looking pitbull face filling the frame:
modelled muzzle and nose, wrinkled brow, lively rimmed eyes, one flopped and
one upright ear, whiskers, pale stripe, lower teeth at the relaxed mouth.
With the jaw opened the mouth gaps and the teeth show. The reviewer judges
"good-looking" from the close-up screenshots; the checks prove the parts
exist, the jaw moves, and the face is drawn with detail.

## Hooks the checks use (contract for the implementer)

- URL `cam=face` — the static face close-up preset described above.
- `window.__demo.poe.face()` → `{muzzle, nose, lowerLip, eyes, rims,
  highlights, wrinkles, ears: {flopped, up}, stripe, whiskers, teeth}`:
  booleans for each modelled face feature (muzzle, nose, lower lip, eye
  rims, eye highlights, wrinkle ridges, pale stripe), `eyes` = eye mesh
  count, `ears` = count of ears posed flopped / posed up, `whiskers` and
  `teeth` = mesh counts.
- `window.__demo.poe.jaw()` → `{exists, open}`: the jaw node exists; `open`
  is the current jaw opening, 0 closed .. 1 wide open.
- `window.__demo.debug.setJawOpen(x)` — set the jaw target opening (0..1);
  `step()` moves the jaw towards it (blended or instant, either passes).

## Risks

- The face close-up framing is the implementer's aim, so the face regions
  are one wide box around the frame centre (where any reasonable framing
  puts a centred face) with sanity, texture, warm-colour and
  stands-out-from-the-room measures, not point checks on eyes or nose.
- "Detailed" on the screenshot is the region's `minTexture` (flat smooth
  shading stays below ~1, detailed surfaces measure a few levels); the
  threshold is set from that, with margin, not from a prediction of the
  face.
- Teeth-in-a-relaxed-mouth and eye highlights are tiny: they are probes
  plus the close-up screenshot for the reviewer, not predicted regions.
