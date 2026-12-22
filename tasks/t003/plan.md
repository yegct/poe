# Plan: t003 — Furniture and small props

## What changes

- `src/room.js` gains the furniture: a grey-green fabric couch with
  cushions and a dark throw blanket against a wall, a round ottoman in
  the middle of the floor (on the rug), and small props — a side table
  with a book and a mug, and a dog ball — all from primitives and
  rounded boxes with procedural canvas fabric textures (sRGB colour
  maps), every mesh `receiveShadow = true`.
- Two static camera presets for checks: `cam=sofa` and `cam=ottoman`
  (the approach.md already lists them; t011 folds them into the
  director later). Unknown values keep the default wide shot.
- The t001 placeholder sphere stays (t004 replaces it); it floats above
  the rug centre and does not intersect the ottoman.

## Result

The default wide shot plainly shows couch, ottoman, rug and props in the
warm evening light; the couch and ottoman read as fabric (visible weave),
not flat colour. Close views frame the couch and the ottoman for the
reviewer. Nothing of t001/t002's kept views is invalidated: the couch
enters t002's "room corner" band still lit and in range, and the floor
bands stay floor. No retirements.

## Hooks the checks use (contract for the implementer)

- `window.__demo.furniture()` → `{couch, cushions, throw, ottoman,
  sideTable, book, mug, ball, couchFabric, ottomanFabric,
  receiveShadows}`: couch present; number of cushion meshes; dark throw
  blanket present; ottoman present; side table, book, mug and dog ball
  present; couch and ottoman materials carry a procedural fabric texture;
  every furniture mesh has `receiveShadow`.
- URL `cam=sofa` — static camera a few metres in front of the couch,
  aimed at it so the couch fills the frame.
- URL `cam=ottoman` — static camera close to the ottoman, aimed at it so
  the ottoman fills the frame.

## Risks

- The wide view measures only the ottoman standing out from the rug (the
  design fixes the ottoman's place at the middle of the floor) plus the
  `furniture()` probes. The t001 placeholder sphere floats in the middle
  of the room until t004, and its shaded body and shadow land exactly
  where a colour comparison for the couch would go, so any wide-view
  couch region would pass on the sphere before the build and keep
  passing without the couch after it; the couch's look is therefore
  measured in the `cam=sofa` view, which is aimed at it, and its presence
  in the wide shot is for the reviewer to judge from the screenshot.
- Fabric-texture thresholds are set from the task's meaning (weave vs
  flat colour), wide; flat smooth shading scores well under 0.5 in the
  texture measure, woven fabric well over it.