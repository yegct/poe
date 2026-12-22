// Poe: assembles the body (dog/body.js), the showpiece face (t005, dog/
// face.js), the glasses (t006), the rig (t007) and the behaviours (t008),
// then paints the coat and reports what the checks read: the build
// measures (muscular, deep chest, broad head, thin tapered tail), the
// markings (blaze, bib, white paws, brown toes) and the painted coat
// colours of the back, sides and head.

import * as THREE from 'three';
import { buildFace } from './face.js';
import { buildGlasses } from './glasses.js';
import { buildRig } from './rig.js';
import { createBehaviourMachine } from './machine.js';
import { buildBody, paintMarkings } from './body.js';

// Where Poe stands: on the rug, left of the ottoman so the default wide
// shot shows his whole body (the ottoman would hide his legs from centre).
export const POE_POS = { x: -0.72, y: 0, z: 0.25 };

export function buildPoe(scene, opts = {}) {
  const group = new THREE.Group();
  group.position.set(POE_POS.x, POE_POS.y, POE_POS.z);
  scene.add(group);

  const coatMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0,
  });

  // The face (t005) first: the body's jowl masses hang under its head node.
  const face = buildFace(group, coatMat, POE_POS);

  // Body meshes (t004, overhauled in t016): merged torso with muscle
  // masses, muscular neck, jowls, thin tapered tail, four legs.
  const body = buildBody(group, coatMat, face.headNode);

  // The philosopher glasses (t006): hang under the head node so they sit on
  // the muzzle and follow the head; off until something asks for them. The
  // seated-fit measurement raycasts against the face's fit meshes.
  const glasses = buildGlasses({ headNode: face.headNode, fitMeshes: face.fitMeshes });
  face.headNode.add(glasses.group);

  // --- rig (t007) ------------------------------------------------------------------
  // Pose the body through a joint hierarchy: re-parent the meshes built
  // above (and the face's head node) under posed nodes, before the marking
  // pass, which reads world matrices and so is unaffected at rest.
  const rig = buildRig(group, {
    torso: body.torso,
    neck: body.neck,
    tail: body.tailSegs,
    legs: body.legParts,
    headNode: face.headNode,
    jawPivot: face.jawPivot,
    ears: face.ears,
  });

  // --- behaviours (t008 run, t009 nap, t010 scratch/extras/chooser) ----------
  const behaviours = createBehaviourMachine({
    group,
    joints: rig.joints,
    ears: rig.ears,
    center: opts.ottomanAt || { x: 0.15, z: 1.15 },
    home: POE_POS,
    napSpots: opts.napSpots || {
      seat: { x: 0.4, y: 0.54, z: -2.72 },
      front: { x: 0.4, z: -1.8 },
    },
    setPose: rig.setPose,
    setJawOpen: face.setJawOpen,
    // Philosopher mode (t012): the session's dog side (sit, glasses, mouth)
    // and its automatic trigger live outside; the machine routes and times.
    phil: opts.philosopher || null,
    // Generated sound (t013): the behaviours log their sound events here.
    emit: opts.emit || null,
    // The camera position (t014): what a tap reaction turns towards.
    getCamPos: opts.getCamPos || null,
  });
  behaviours.reset(opts.initialBehavior);

  // --- vertex-colour markings and coat samples ----------------------------------
  const paint = paintMarkings(group);
  const counts = paint.counts;

  // --- tap picking (t014) --------------------------------------------------------
  // Every mesh of the dog, for the pointer raycast: a tap anywhere on the
  // body, head, legs or tail counts as tapping Poe.
  const pickMeshes = [];
  group.traverse((o) => {
    if (o.isMesh) pickMeshes.push(o);
  });
  const _ray = new THREE.Raycaster();
  const _ndc = new THREE.Vector2();

  function hitTest(camera, ndcX, ndcY) {
    if (!pickMeshes.length) return false;
    // The subtree's world matrices must be current (parents included)
    // before raycasting against the posed dog.
    group.updateWorldMatrix(true, true);
    _ndc.set(ndcX, ndcY);
    _ray.setFromCamera(_ndc, camera);
    return _ray.intersectObjects(pickMeshes, false).length > 0;
  }

  // --- build measures ----------------------------------------------------------
  // Real measurements of the built geometry, so the build() booleans report
  // what the body actually is: chest depth at the ribs, the girth of the
  // shoulder and thigh masses and of the neck base (muscular), and the
  // width across the head (broad).
  let chestTop = -1;
  let chestBot = 1;
  {
    const pos = body.torso.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      if (z < 0.1 || z > 0.32) continue;
      const y = pos.getY(i) + 0.47; // the torso mesh sits at y 0.47
      if (y > chestTop) chestTop = y;
      if (y < chestBot) chestBot = y;
    }
  }
  const girth = (geo) => {
    geo.computeBoundingBox();
    return geo.boundingBox.max.x - geo.boundingBox.min.x;
  };
  let legMeshes = 0;
  let tail = false;
  let head = false;
  let allCast = true;
  group.traverse((o) => {
    if (!o.isMesh) return;
    if (!o.castShadow) allCast = false;
    const tag = o.userData.tag;
    if (tag === 'legFront' || tag === 'legHind') legMeshes++;
    if (tag === 'tail') tail = true;
    if (tag === 'head') head = true;
  });
  const build = {
    legs: legMeshes,
    tail,
    head,
    muscular:
      girth(body.legParts.FL.upper.geometry) >= 0.16 &&
      girth(body.legParts.HL.upper.geometry) >= 0.19 &&
      girth(body.neck.geometry) >= 0.24,
    deepChest: chestTop - chestBot >= 0.44,
    broadHead: paint.maxHeadHalfWidth * 2 >= 0.3,
  };

  return {
    group,

    // Static camera presets: body (slightly raised three-quarter front of
    // the whole body, floor and shadow around him) and face (close,
    // slightly three-quarter front centred on the face).
    presets: {
      ...face.presets,
      body: {
        pos: [POE_POS.x + 1.42, 1.25, POE_POS.z + 0.92],
        target: [POE_POS.x - 0.03, 0.3, POE_POS.z - 0.03],
      },
      // Side view for tuning pose silhouettes (not part of the directed
      // camera; checks never use it).
      side: {
        pos: [POE_POS.x + 2.0, 0.5, POE_POS.z + 0.1],
        target: [POE_POS.x, 0.32, POE_POS.z],
      },
      // The run view (t008): static, raised three-quarter shot framing the
      // ottoman and the whole ring Poe runs on, close enough that the gait,
      // the lean and the ears read.
      ...(opts.ottomanAt
        ? {
            run: {
              pos: [opts.ottomanAt.x + 1.7, 1.35, opts.ottomanAt.z + 1.9],
              target: [opts.ottomanAt.x, 0.3, opts.ottomanAt.z],
            },
          }
        : {}),
    },

    position() {
      return { x: group.position.x, y: group.position.y, z: group.position.z };
    },

    build: () => ({ ...build }),

    castsShadow() {
      return allCast;
    },

    markings() {
      return {
        blaze: counts.blaze > 25,
        bib: counts.bib > 25,
        paws: counts.paws > 25,
        brownToes: counts.brownToes,
      };
    },

    coat: () => paint.coat,

    // The face (t005): which features are modelled, and the jaw state.
    face() {
      const f = face.face();
      f.stripe = counts.stripe > 8;
      return f;
    },

    jaw() {
      return face.jaw();
    },

    setJawOpen(x) {
      face.setJawOpen(x);
    },

    setMouthShape(name) {
      face.setMouthShape(name);
    },

    // The glasses (t006): on/off state, info for checks, and the toggle.
    glasses: () => glasses.on(),
    glassesInfo: () => glasses.info(),
    setGlasses: (on) => glasses.setGlasses(on),

    // The rig (t007): current pose, joint hierarchy, procedural life
    // layers, and the pose transition setter.
    pose: () => rig.pose(),
    rigInfo: () => rig.rigInfo(),
    life: () => rig.life(),
    setPose: (name) => rig.setPose(name),
    worldOf: (name) => rig.worldOf(name),

    // The behaviours (t008): current activity, run state, setter. The
    // scratch (t010), the quiet extras (t010) and the chooser's pick log.
    behavior: () => behaviours.behavior(),
    run: () => behaviours.runInfo(),
    scratch: () => behaviours.scratchInfo(),
    extra: () => behaviours.extraInfo(),
    choices: () => behaviours.choices(),
    setBehavior: (name) => behaviours.setBehavior(name),

    // The tap reaction (t014): fire it at sim time t (from a pointer tap on
    // the body), and read the most recent one back for the checks.
    react: (t) => behaviours.react(t),
    reaction: () => behaviours.reaction(),
    hitTest,

    reset() {
      rig.reset();
      face.resetJaw();
      behaviours.reset(opts.initialBehavior);
    },

    update(t, dt) {
      face.updateJaw(dt);
      glasses.update(dt);
      rig.update(t);
      behaviours.update(t, dt);
    },
  };
}