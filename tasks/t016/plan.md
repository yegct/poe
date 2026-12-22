# t016 plan: Pit bull body model overhaul

## Intent

Rebuild the body meshes in `src/dog/model.js` (and the marking/coat pass over
them) so the dog reads as the design's pit bull: young, muscular,
medium-large, broad head, deep chest, tucked waist, thin tail tapering to a
point. Repaint the coat per the design: warm fawn/red-tan overall, deepest
orange-tan on back and sides, slightly lighter greyer head; white blaze down
the chest widening into a bib; mostly white paws, a few with a brown toe;
keep the faint pale stripe between the eyes. The rig, poses, behaviours,
face and glasses hang off the existing node hierarchy and keep working
unchanged; only the body meshes, their proportions and their vertex colours
change.

## What the result should look like

- `cam=body` (three-quarter front): a broad-chested, muscular dog standing on
  four legs, white blaze/bib on the chest front, white paws, warm tan back.
- `cam=side`: deep chest, tucked waist, level back, thin tail tapering to a
  point; no gaps at the joints in stand, sit or lie.
- Posed (`lie`): the body stays coherent — no torn or floating segments.
- The face, glasses and room are untouched; behaviour views still show a
  posed, running dog on the new body.

## Risks

- The body gets bigger/muscularer: the `cam=body` / `cam=side` / `cam=face`
  presets must keep framing the dog and the face inside the regions that
  earlier locked checks use (t004 torso coat, t007 pose boxes, t005/t006 face
  boxes). The implementer may re-aim the presets, not the locked regions.
- A "slightly lighter greyer head" must not cool the face close-up's warmth
  measure (t005, min red-blue 15) below its threshold; keep the head's cast
  subtle.
- No earlier kept measure is invalidated by this task (the coat stays warm
  fawn, the markings stay, the poses stay), so no `retire.json`.

## Hook contract (new, used by the checks)

- `poe.build()` gains booleans `muscular`, `deepChest`, `broadHead` (true
  when the rebuilt body matches the design's build); `legs`, `tail`, `head`
  stay as they are.
- `poe.markings()` gains `brownToes`: number of paws painted with a brown
  toe (design: a few paws have one).
- `poe.coat()` (new getter): representative albedo colours of the painted
  coat areas, `{back: {r,g,b}, side: {r,g,b}, head: {r,g,b}}`, 0-255.
- No new URL parameters, debug setters, buttons or keys.