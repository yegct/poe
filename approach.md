# Approach

Technical plan for the Poe demo, per `DESIGN.md`. Single page, three.js r187,
WebGLRenderer only, nothing loaded from the network; every asset (geometry,
textures, sounds, quotes) is generated in code or is a small file in `src/`.

## Architecture

`src/main.js` is the entry point. Modules live next to it, each under ~400
lines:

- `main.js` — renderer, scene, camera, resize, the animation loop, URL
  parameter parsing, and the test contract (`window.__demo`). A central
  simulation clock: `step(dt)` advances it; all systems update from it.
- `sim.js` — the shared clock and helpers: seeded PRNG (mulberry32, fixed
  seed) so behaviour choice and twitch timing are reproducible under
  `step()`, easing functions, small tween helper.
- `room.js` — the room shell: floor, walls, rug, from primitives with
  procedural canvas textures (colour maps get `colorSpace = SRGBColorSpace`).
- `furniture.js` — couch with cushions and throw, ottoman, small props
  (side table, book, mug, dog ball), from primitives/`RoundedBoxGeometry`/
  `LatheGeometry` with procedural plain-weave canvas textures, UVs
  box-projected by world size; also the static `cam=sofa` / `cam=ottoman`
  camera presets, which the directed camera (t011) later builds on.
- `lighting.js` — evening look: low hemisphere fill, warm lamp point lights
  (one shadow-casting key light, `PCFShadowMap`, 1024 maps), a TV glow light
  off-screen whose colour and intensity drift slowly (the screen itself is
  never in view), `ACESFilmicToneMapping`, a modest environment
  (`RoomEnvironment` + `PMREMGenerator`) so the glasses' metal studs read.
  No fog (interior); background colour set to the room's dark base.
- `dog/model.js` — builds Poe's body from deformed primitives (deep chest,
  tucked waist, tail) and runs the one vertex-colour marking pass over all
  dog meshes, using group-relative world matrices so the nested face meshes
  paint in dog space. Markings (fawn/red-tan coat, white blaze-to-bib,
  white paws, grey-brown muzzle, pale stripe between the eyes, slate nose,
  grey lower lip) on `MeshStandardMaterial` (rough, short-coat look).
- `dog/face.js` + `dog/faceparts.js` — the showpiece face under a `head`
  node (so the rig can pose it): deformed skull with brow/cheek ridges,
  grey-brown muzzle, slate nose with nostril dents, dark-rimmed amber eyes
  with catchlights, wrinkle creases in the deformation plus half-sunk brow
  tubes, folded rose ears (one up, one flopped), whiskers, and a `jaw`
  pivot node carrying the dark mouth floor, grey-tinged lower lip rim and
  lower teeth. Five named speech shapes (rest, open, wide, round, press:
  jaw opening plus lip spread/roundness) for philosopher mode's syllable
  animation.
- `dog/glasses.js` — thick dark rounded-rectangle frames with silver studs
  at the hinges, temples anchored on the sides of the skull, parented to
  the head; a seated-fit measurement raycasts three contacts onto the face
  meshes; appear/disappear with a small settle wobble (spring on
  scale/position).
- `dog/rig.js` — an `Object3D` hierarchy (root → hips → spine → chest →
  neck → head → jaw/ears/glasses; four two-segment legs; three-segment tail)
  posed by joint-angle targets. Poses: stand, sit, lie, curled nap, sprawl
  nap, plus per-behaviour procedural layers (breathing, gait phase, ear
  flap with secondary lag, tail, head idle, twitch events). Poses blend
  with easing; transitions (stand up, lie down, shake-off) are timed
  sequences.
- `dog/behaviours.js` — the run around the ottoman (circular path, speed
  variation, body lean into turns, ear flap, paw skid on corners). The
  activity state machine and its random chooser (never the current
  activity, natural transitions between activities) live in
  `dog/machine.js`; the per-behaviour updates were split into `dog/nap.js`
  (climb up, curl/sprawl, snore rhythm, rib rise, paw/ear twitches),
  `dog/scratch.js` (hind-leg scratch cycle with a happy head shake) and
  `dog/extras.js` (stretch, yawn, head tilt, sniff), each file kept under
  ~400 lines. Philosopher mode's dog state (sits still, mouth animated)
  comes with t012.
- `dog/react.js` (t014) — the tap reaction: a raycast hit on a dog mesh
  logs a soft woof and reacts to the current activity (napping → startled
  snort, wake-up and stretch; running → gait fades to a skid and he faces
  the camera; scratching → the scratch pauses with a head tilt; anything
  else → pause and look), composed as joint overlays after the behaviour;
  when it ends the machine picks a new activity.
- `camera/director.js` — directed camera, no user control: a slightly
  raised wide shot of couch/ottoman/rug with a slow drift, a glide to a
  face close-up and back, and a smooth shift that follows Poe when he goes
  somewhere the wide shot doesn't show well. Shots are position+target
  pairs blended with easing over time.
- `quotes.js` — imports `src/quotes.txt` (text import), splits `quote |
  author`, Fisher–Yates shuffle with a bag that never repeats a quote until
  all 111 have shown; estimates syllables per word (vowel-group count) for
  mouth timing.
- `ticker.js` — the DOM quote band: one line scrolling right to left at a
  steady reading pace in a soft translucent band; the spoken word lightly
  highlighted; author's name after the quote. Styled to stay readable on a
  phone (font scales with viewport, band spans the width).
- `audio.js` — Web Audio, everything synthesised: cosy room tone, snore
  (filtered noise with a slow LFO), paw steps, scratching, huffs/yawns/
  snorts, and quiet low "mumble" woofs/huffs during quotes (one every few
  words, mouth opens on each). Master gain for mute; context created and
  resumed on the first `pointerdown` (start screen tap, or any later tap).
- `ui.js` — start screen ("Tap to meet Poe"), pointer/touch input: raycast
  tap/click on Poe for reactions, keyboard shortcuts (desktop), the
  optional behaviour button panel (hideable, unobtrusive by default), and
  the mute button.

`src/index.html` is the page template: viewport meta, canvas host, ticker
band, start-screen overlay, button panel, mute button, CSS (no scrolling,
`touch-action: none` on the canvas, panel/ticker sized in relative units so
they fit a phone), and the `<!-- HARNESS:BUNDLE -->` marker.

### How it fits together

Each frame, `main.js` advances the simulation clock (real delta normally,
`step()` under `harness=1`), then updates the systems in order: behaviours
state machine → rig poses → camera director → ticker → audio envelopes,
and finally renders. Input never touches the scene directly: `ui.js`
turns pointer/key events into calls on the state machine (tap Poe, trigger
behaviour, mute), so the same code path serves mouse, touch and the
`debug.*` setters used by checks.

### Test contract

- `window.__demo.ready` set `true` after the first drawn frame; `frame`
  counts rendered frames; `step(seconds)` advances the simulation clock by
  that much (animation, physics-free but all time-based state: behaviours,
  camera, ticker, audio envelopes scheduled off sim time).
- With `harness=1` in the URL, real time never advances the simulation:
  `requestAnimationFrame` keeps rendering, but nothing moves except through
  `step()`. Without it, the clock runs on the real-time delta.
- Rendering is driven per frame regardless; all motion is a pure function
  of (sim time, behaviour state), so repeated `step()` sequences are
  deterministic (seeded PRNG).

## URL parameters (for checks)

All optional; the default view has no parameters beyond `harness=1`.

- `cam=wide` (default) — the drifting wide shot.
- `cam=face` — a static close-up framing of Poe's face on the lamp-lit side
  (for face/glasses/mouth checks; added by t005).
- `cam=sofa`, `cam=ottoman` — static views of those areas.
- `cam=body` — a static three-quarter view of Poe's whole body (added by
  t004).
- `cam=side` — a static side-on view of Poe, for pose and gait tuning
  (added by t007).
- `behav=<name>` — start in a specific activity: `nap`, `run`, `scratch`,
  `stretch`, `yawn`, `tilt`, `sniff`, or `philosophy` (enter philosopher
  mode immediately).
- `quote=<n>` — 0-based line index in `quotes.txt` to use for the next
  philosopher session instead of the shuffle (deterministic ticker checks).
- `ui=0` — hide the start screen, panel and ticker (clean scene shots).
- `start=1` — force the start screen to show even under `harness=1` (so its
  tap-to-start can be checked). Under plain `harness=1` the start screen is
  skipped automatically and the scene runs (audio context is allowed to run
  in the harness's Chromium; in a real browser the start-screen tap resumes
  it).

## `window.__demo` surface (beyond the contract)

Read-only getters used by probes:

- `camera()` → `{x, y, z}`.
- `cameraInfo()` (t011) → `{shot, fov, following}`: the director's current
  shot name (`"wide"` or `"face"`), the camera's vertical fov in degrees, and
  whether the follow shift is easing Poe back into frame.
- `furniture()` → counts and state of the furniture pieces (couch, cushions,
  throw, ottoman, side table, book, mug, ball) and their fabric/shadow flags.
- `poe.position()` → `{x, y, z}` (t004); `poe.build()`,
  `poe.castsShadow()`, `poe.markings()` (t004: mesh count, shadow flag,
  blaze/bib/paws booleans); `poe.face()` (t005: which face features are
  modelled, eye/whisker/tooth counts, ear poses; t017 adds
  `speechShapes`); `poe.jaw()` →
  `{exists, open}` (t005); `poe.behavior()` → current activity name;
  `poe.glasses()` → boolean; `poe.glassesInfo()` (t017:
  `{parentedToHead, seated, animating}` — the seated fit and whether the
  settle wobble is still running). t007 adds `poe.pose()` → `{name, blend}`
  (current pose and its transition progress), `poe.rig()` (joint and
  segment counts), `poe.life()` (latest breathing, tail, idle and twitch
  values) and `poe.worldOf(name)` (world position and orientation of a
  named joint, for gait work). t010 adds `poe.scratch()` →
  `{active, leg, cycle, shake}`, `poe.extra()` → `{name, amount}` and
  `poe.choices()` (the chooser's picks, in order). t014 adds
  `poe.reaction()` → `{name, t}` of the most recent tap reaction (null if
  never tapped).
- `philosophy()` → `{active, quoteIndex, wordIndex, wordCount, author,
  quote, total}` (wordIndex is the word being "spoken", for ticker/mouth
  sync; total is the number of parsed quotes).
- `ui()` → `{started, panelVisible, muted}`.

Debug setters, for `js` actions in checks (never by probes):

- `debug.setBehavior(name)` — same names as `behav=`.
- `debug.startPhilosophy(quoteIndex)` — enter philosopher mode with a
  chosen quote.
- `debug.setJawOpen(x)` (t005) — jaw target opening 0..1; `step()` blends
  the jaw pivot towards it.
- `debug.setMouthShape(name)` (t017) — set one of the five speech shapes
  (rest, open, wide, round, press); blends the jaw and lip shaping towards
  it.
- `debug.setPose(name)` (t007) — begin an eased transition to stand, sit,
  lie, curl or sprawl.
- `debug.setMuted(bool)`.
- `debug.cameraShot(name)` (t011) — begin a smooth glide to the named shot
  (`"face"` or `"wide"`); completes in ~2 s. Philosopher mode (t012) uses the
  face glide to move in for the quote and the wide glide to pull back.
- `debug.restart()` (t010) — rewind the behaviour machine and its pick RNG;
  also resets the camera director to the wide shot.

## Key technical choices

- **Procedural stylised model, no external assets.** Deformed spheres,
  capsules, lathes and rounded boxes with smooth vertex-colour markings fit
  the "soft and stylised, not photorealistic" look and keep everything in
  code. The face gets the most geometry and care because it is the
  showpiece.
- **Vertex colours for markings** rather than textures: smooth, resolution-
  independent, and cheap; one material for the coat keeps draw calls low.
- **Poses as joint targets + procedural layers** instead of a skinned
  mesh or imported animation: fully code-generated, deterministic under
  `step()`, and easy to blend for transitions.
- **DOM for the ticker and buttons** (not in-scene text): crisp and
  readable at any size including a small phone, styleable for the
  translucent band, and testable with CSS selectors.
- **One shadow-casting light** and no post-processing: the frame-time
  budget (16.7 ms median at 1920x1200) stays comfortable on the integrated
  GPU; ACES tone mapping and an environment map give the cosy look.
- **Metals only on tiny studs**, lit by the environment map (the machine
  profile warns metals go black without one).
- **Audio is opt-in by gesture in real browsers** (start screen), but the
  page never blocks on it; mute is a master gain.

## Phones and tablets

- Input is Pointer Events throughout (`pointerdown/move/up`), so mouse,
  touch and pen all work; tapping Poe is a raycast from the pointer.
- The button panel uses large tap targets (≥44 px) on coarse pointers
  (`matchMedia('(pointer: coarse)')` and after first touch), sits in the
  top-right corner clear of the bottom ticker band, and hides behind a
  small always-visible toggle (with the mute button) in the same corner;
  keyboard shortcuts simply don't exist on touch.
- The ticker band spans the viewport width with `clamp()`-sized text so a
  long quote stays readable on a 393 px-wide phone; the author's name wraps
  onto the line only if it fits.
- The renderer sizes from `innerWidth/innerHeight` and follows `resize`
  (device rotation swaps them); `setPixelRatio(min(dpr, 2))`.
- The camera adapts to portrait: when the viewport is taller than wide the
  field of view widens (or the shot pulls back) so couch, ottoman and rug
  stay in frame on a tall narrow screen; the face close-up re-frames so the
  head stays centred with room for the ticker band.
- Nothing overflows the window; the page never scrolls; `touch-action:
  none` on the canvas so drags and pinches never trigger browser gestures.
- Sound starts from a tap (`pointerdown`/`touchend`) via the start screen
  or the first interaction, per Safari's rule.
- Touch and the phone layout are built inside the tasks that create each
  control and screen part (start screen, ticker, panel), not as a separate
  end task; those tasks check themselves with `"device"` views.

## Definition of done

The finished demo, checkable against `DESIGN.md`:

1. A "Tap to meet Poe" start screen comes first; tapping it starts the demo
   and unlocks audio. The scene is a cosy, softly lit evening living room:
   grey-green couch with cushions and a dark throw, round ottoman, rug, a
   few small props, lamp light, and an off-screen TV whose soft shifting
   glow tints the room (the screen is never visible).
2. Poe is a recognisable young pitbull: muscular medium-large build, broad
   head, deep chest, thin tapered tail; warm fawn/red-tan coat deepest on
   back and sides, lighter greyer head; white blaze widening to a chest
   bib, mostly white paws, faint pale stripe between the eyes; grey-brown
   muzzle, large slate nose, grey-tinged lower lip, dark-rimmed amber eyes;
   folded rose ears, one often flopped. The face close-up is detailed:
   well-modelled muzzle, nose, wrinkles, lively eyes, ears, whiskers, and a
   mouth that forms speech-like shapes.
3. The default view is a slowly drifting, slightly raised wide shot showing
   couch, ottoman and rug. The camera is directed only; it glides in and
   out for close-ups and shifts to follow Poe when needed.
4. Poe chooses activities at random, never the same twice in a row, with
   natural transitions (getting up, shaking off sleep): napping on the
   couch (curled or sprawled, snoring, ribs rising, paw/ear twitches),
   running laps around the ottoman (ears flapping, leaning into turns, paw
   skids), sitting and scratching with a back leg plus a head shake, and
   quiet extras (big stretch, yawn, head tilt, sniffing).
5. Every minute or two of dog behaviour, philosopher mode runs: the camera
   glides to a face close-up, glasses with silver studs appear on his face
   with a small settle wobble, a quote scrolls right-to-left in a soft
   translucent band at the bottom with the spoken word highlighted and the
   author's name after it, his mouth opens and closes with the syllables,
   and quiet mumble woofs sound roughly every few words. Each quote takes
   about 10–20 s. When it ends the camera pulls back and the glasses
   disappear. Quotes come only from `src/quotes.txt`, shuffled, none
   repeating until all 111 have shown, text unchanged.
6. Tapping or clicking Poe gets a soft woof and a reaction to his current
   activity (sleeping: startled snort and stretch; running: skid to a stop
   and look at you; scratching: pause and head tilt), then he picks another
   activity at random.
7. An unobtrusive, hideable button panel triggers specific behaviours
   (nap, run, scratch, stretch, philosophise, …); keys do the same on
   desktop. A mute button toggles sound.
8. All sound is generated in code: room tone, snoring, paws, scratching,
   huffs/yawns/snorts, mumbles during quotes. No words are ever spoken
   aloud.
9. It works on phones and tablets: touch-only controls, large tappable
   buttons that can be hidden, layout adapted to portrait and landscape,
   ticker readable on a small screen, no browser gestures or scrolling on
   the canvas.
10. Performance and contract: median frame time ≤ 16.7 ms at 1920x1200, no
    console errors, nothing loaded from the network, `window.__demo`
    contract met, deterministic under `harness=1` + `step()`.