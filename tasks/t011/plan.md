# t011: Directed camera — plan

## What changes

A new `src/camera/director.js` owns the camera from now on: shots are
position+target pairs blended with easing. `main.js` wires it into the sim
loop (so `step()` drives it) and keeps the static `cam=sofa|ottoman|body|
face|side|run` presets as immediate placements (checks rely on them being
instant). The default view (no `cam=`, or `cam=wide`) becomes the director's
wide shot: slightly raised, showing couch, ottoman and rug, drifting slowly.
`debug.cameraShot('face'|'wide')` glides smoothly between the wide shot and
the face close-up. The director also shifts smoothly to keep Poe in frame
when he runs somewhere the wide shot shows poorly, and widens the field of
view (or pulls back) when the viewport is taller than wide.

## Hooks the checks will use (contract)

- `window.__demo.cameraInfo()` → `{shot, fov, following}`: `shot` is the
  director's current shot name (`"wide"` or `"face"`); `fov` the camera's
  vertical field of view in degrees; `following` true while the director is
  smoothly shifting to keep Poe in frame.
- `window.__demo.debug.cameraShot(name)` — begin a smooth glide to the named
  shot (`"wide"` or `"face"`); it completes in a couple of seconds.
- URL parameter `cam=wide` — select the drifting wide shot (also the default
  when `cam=` is absent).
- Existing: `camera()` → position; `poe.worldOf('head')` → head world pose.

The checks (settled): `wide-drift` (kept — drift path plus the couch,
ottoman and rug regions in the default view), `glide-face` (kept — glides in
to the face preset, face fills the frame), `glide-back`, `wide-param`,
`follow-run` (smoothness and the follow-state hook during a long run) and a
`phone-portrait` view (fov not narrower than the landscape default; couch
and rug/ottoman still in frame). The glide views step ≤ 10 s, before the
behaviour machine's first pick (≥ 10.5 s), so Poe stays at his home spot
while the camera moves.

## Risks

- `cam=face` must stay an instant placement: t005's kept `face-closeup` view
  steps only 1 s and must keep framing the face.
- Kept default-view measures (t001 contract, t003 `furniture-wide`) assume
  the current wide framing at step 1: the drift must start near the existing
  base framing and be slow enough that a 1 s step barely moves it.
- With the current behaviours Poe's run loop may stay inside the wide frame,
  so the follow shift may never fire naturally; the checks verify the camera
  stays smooth during a long run and that the hook exists, not a forced
  trigger.
- The drift view samples ~15 s from t=0; a later philosopher mode (t012)
  should not interrupt the camera inside that window (it can retire the
  measure if it must).

## What the result should look like

The default view is the same cosy wide shot as before, but it breathes: the
camera slides slowly around its base pose. Asking for the face shot glides
in over a couple of seconds until Poe's face fills the frame like the
`cam=face` preset, and glides back out again. On a phone held upright the
shot widens or pulls back so couch, ottoman and rug stay in frame.