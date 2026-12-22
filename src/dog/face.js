// Poe's face (t005, overhauled in t017), the showpiece: a well-modelled
// skull with brow ridges, a stop and frown creases; a blocky grey-brown
// muzzle with whisker pads; a large dark slate nose with nostril dents;
// amber-brown eyes rimmed in dark grey with catchlights and a lid; folded
// rose ears (one flopped, one up); whiskers; and a mouth whose jaw pivot
// carries the grey-tinged lower lip, a few lower teeth that show when
// relaxed, and a tongue. The mouth forms speech-like shapes: a small set of
// targets (rest, open, wide, round, press) the jaw and the lip shaping take,
// so philosopher mode can animate syllables. Everything hangs under a head
// node so the rig can pose it. Coated parts use the shared vertex-colour
// coat material and are painted by model.js's marking pass; the ears paint
// themselves.

import * as THREE from 'three';
import {
  deformSkull,
  deformMuzzle,
  deformNose,
  surfaceArc,
  muzzleArc,
  orientEar,
  earGeometry,
} from './faceparts.js';

const clamp01 = (t) => Math.min(1, Math.max(0, t));

// --- speech-like mouth shapes ---------------------------------------------------
// Each target: jaw opening 0..1, lip spread (-1 pursed .. 1 wide) and how
// round the lip opening is. The jaw blends towards the shape's opening and
// the lip shaping scales the jaw and lower lip.
const SHAPES = {
  rest: { jaw: 0, wide: 0, round: 0 },
  open: { jaw: 0.55, wide: 0, round: 0 },
  wide: { jaw: 0.16, wide: 1, round: 0 },
  round: { jaw: 0.3, wide: 0, round: 1 },
  press: { jaw: 0.06, wide: 0.5, round: 0.4 },
};

// --- build -------------------------------------------------------------------

export function buildFace(group, coatMat, poePos) {
  const headNode = new THREE.Object3D();
  headNode.name = 'head';
  headNode.position.set(0, 0.8, 0.46);
  group.add(headNode);

  const meshes = [];
  function part(geo, mat, tag, parent, pos, rot) {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.tag = tag;
    parent.add(m);
    meshes.push(m);
    return m;
  }

  const noseMat = new THREE.MeshStandardMaterial({
    color: 0x474c54, // dark slate-grey
    roughness: 0.38,
  });
  const nostrilMat = new THREE.MeshStandardMaterial({
    color: 0x101216,
    roughness: 0.6,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x9a6a28, // amber-brown iris
    roughness: 0.1,
    metalness: 0,
    emissive: 0x2a1808,
    emissiveIntensity: 0.7,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x0a0806,
    roughness: 0.1,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x2c2925, // dark grey eyelid rim
    roughness: 0.85,
  });
  const highlightMat = new THREE.MeshBasicMaterial({ color: 0xfff6e8 });
  const seamMat = new THREE.MeshStandardMaterial({
    color: 0x2a2019,
    roughness: 0.9,
  });
  const mouthMat = new THREE.MeshStandardMaterial({
    color: 0x1c0e12,
    roughness: 1,
  });
  const toothMat = new THREE.MeshStandardMaterial({
    color: 0xe9e4d8,
    roughness: 0.35,
  });
  const tongueMat = new THREE.MeshStandardMaterial({
    color: 0x8a5a52,
    roughness: 0.45,
  });
  const whiskerMat = new THREE.MeshStandardMaterial({
    color: 0xc9c2b4,
    roughness: 0.5,
  });
  const earMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
  });

  // Skull, with brow ridges arcing over the eyes: the ridges themselves are
  // modelled in the deformation (brow, frown creases and a forehead crease);
  // the tubes here lie half-sunk in the skin, so they read as folds, not
  // wires.
  const skullGeo = new THREE.SphereGeometry(1, 48, 32);
  deformSkull(skullGeo);
  const skull = part(skullGeo, coatMat, 'head', headNode);
  for (const sx of [-1, 1]) {
    const brow = surfaceArc([sx * 0.42, 0.44, 0.78], 0.3, -0.0005);
    part(new THREE.TubeGeometry(brow, 10, 0.0022, 6), coatMat, 'wrinkle', headNode);
  }

  // Muzzle with whisker pads: blocky, broad at the nose.
  const muzzleGeo = new THREE.SphereGeometry(1, 32, 24);
  deformMuzzle(muzzleGeo);
  const muzzle = part(muzzleGeo, coatMat, 'muzzle', headNode, [0, -0.038, 0.155]);
  const pads = [];
  for (const sx of [-1, 1]) {
    const padGeo = new THREE.SphereGeometry(1, 14, 10);
    padGeo.scale(0.024, 0.017, 0.03);
    pads.push(part(padGeo, coatMat, 'muzzle', headNode, [sx * 0.056, -0.055, 0.19]));
  }

  // Large slate nose with nostrils sitting in their dents.
  const noseGeo = new THREE.SphereGeometry(1, 28, 20);
  deformNose(noseGeo);
  const nose = part(noseGeo, noseMat, 'nose', headNode, [0, 0.004, 0.252]);
  for (const sx of [-1, 1]) {
    const nGeo = new THREE.SphereGeometry(1, 10, 8);
    nGeo.scale(0.008, 0.011, 0.006);
    part(nGeo, nostrilMat, 'nose', headNode, [sx * 0.02, -0.008, 0.286], [0, 0, sx * -0.3]);
  }

  // Upper lip seam: a thin dark line lying in the muzzle's mouth-line
  // groove, from under the nose back to each mouth corner, dipping slightly
  // at the corner.
  for (const sx of [-1, 1]) {
    const seam = muzzleArc(
      [
        [sx * 0.02, -0.78, 0.62],
        [sx * 0.25, -0.8, 0.55],
        [sx * 0.45, -0.82, 0.4],
        [sx * 0.55, -0.84, 0.26],
      ],
      0.0
    );
    part(new THREE.TubeGeometry(seam, 12, 0.002, 5), seamMat, 'lipSeam', headNode);
  }

  // Eyes: amber eyeball, pupil with a dark limbal ring, dark grey rim and
  // upper lid, catchlight. Each eye is a group oriented along its gaze.
  for (const sx of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(sx * 0.06, 0.032, 0.118);
    const gaze = new THREE.Vector3(sx * 0.3, 0.06, 1).normalize();
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), gaze);
    headNode.add(g);
    part(new THREE.SphereGeometry(0.027, 20, 16), eyeMat, 'eye', g);
    part(new THREE.SphereGeometry(0.012, 12, 10), pupilMat, 'pupil', g, [0, 0, 0.018]);
    part(new THREE.TorusGeometry(0.0145, 0.0025, 8, 20), pupilMat, 'limbus', g, [0, 0, 0.0205]);
    part(new THREE.TorusGeometry(0.028, 0.0075, 8, 24), rimMat, 'eyeRim', g, [0, 0, 0.002]);
    // Upper lid: a dark shell capping the top of the eyeball.
    const lidGeo = new THREE.SphereGeometry(0.0295, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42);
    part(lidGeo, rimMat, 'eyeLid', g, [0, 0.001, 0], [-0.65, 0, 0]);
    part(
      new THREE.SphereGeometry(0.0038, 8, 8),
      highlightMat,
      'eyeHighlight',
      g,
      [sx * -0.006, 0.009, 0.023]
    );
  }

  // Folded rose ears: one stands up with the tip folded over (on the far
  // side from the face camera, silhouetted above the head), one flops down
  // and forward against the near side of the head.
  const upEar = new THREE.Group();
  upEar.position.set(-0.12, 0.06, -0.01);
  orientEar(upEar, [-0.3, 0.95, -0.15], [-0.45, 0.1, 0.88]);
  upEar.userData.earPose = 'up';
  headNode.add(upEar);
  part(earGeometry(0.9, 0.6), earMat, 'ear', upEar);

  const flopEar = new THREE.Group();
  flopEar.position.set(0.13, 0.05, 0.02);
  orientEar(flopEar, [0.5, -0.78, 0.42], [0.15, 0.3, 0.94]);
  flopEar.userData.earPose = 'flopped';
  headNode.add(flopEar);
  part(earGeometry(0.75, 0.7), earMat, 'ear', flopEar);

  // Whiskers: four thin curved tubes per side, swept back and down from the
  // whisker pads.
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * 0.062, -0.048 + t * 0.02, 0.21 - t * 0.015),
        new THREE.Vector3(sx * 0.105, -0.04 + t * 0.035, 0.17 - t * 0.045),
        new THREE.Vector3(sx * 0.145, -0.025 + t * 0.06, 0.1 - t * 0.07)
      );
      part(new THREE.TubeGeometry(curve, 10, 0.0009, 4), whiskerMat, 'whisker', headNode);
    }
  }

  // Jaw: its own pivot node under the head, hinged below the back of the
  // muzzle. Carries the lower jaw mass, the grey-tinged lower lip, the
  // lower teeth (tips showing in the mouth line when relaxed) and the
  // tongue.
  const jawPivot = new THREE.Object3D();
  jawPivot.name = 'jaw';
  jawPivot.position.set(0, -0.088, 0.045);
  headNode.add(jawPivot);

  const jawGeo = new THREE.SphereGeometry(1, 24, 18);
  jawGeo.scale(0.056, 0.046, 0.102);
  const jawMesh = part(jawGeo, coatMat, 'jaw', jawPivot, [0, -0.04, 0.095]);

  // Dark mouth floor: a dark shell on top of the lower jaw. Closed, it hides
  // inside the muzzle and behind the jaw's front; opened, it rotates into
  // view and forms the dark opening between muzzle and jaw, with the tongue
  // resting on it.
  const mouthGeo = new THREE.SphereGeometry(1, 18, 14);
  mouthGeo.scale(0.046, 0.035, 0.075);
  part(mouthGeo, mouthMat, 'mouth', jawPivot, [0, 0, 0.09]);

  // Grey-tinged lower lip: a thin rim hugging the top front edge of the jaw
  // (the lower lip line), half-sunk so it reads as a lip edge, painted
  // grey by the marking pass.
  const lipPts = [];
  for (let i = 0; i <= 8; i++) {
    const a = -1.15 + (2.3 * i) / 8;
    const u = new THREE.Vector3(Math.sin(a) * 0.85, 0.75, Math.cos(a)).normalize();
    lipPts.push(
      new THREE.Vector3(u.x * 0.056, -0.04 + u.y * 0.046, 0.095 + u.z * 0.102)
    );
  }
  const lipRim = part(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lipPts), 16, 0.003, 6),
    coatMat,
    'lowerLip',
    jawPivot
  );

  // Lower teeth: two incisors and two canines with their tips just at the
  // lip line when the mouth is relaxed, rooted in the jaw.
  for (const sx of [-1, 1]) {
    const incGeo = new THREE.SphereGeometry(1, 10, 8);
    incGeo.scale(0.004, 0.0075, 0.0045);
    part(incGeo, toothMat, 'tooth', jawPivot, [sx * 0.009, -0.01, 0.167]);
    const canGeo = new THREE.SphereGeometry(1, 10, 8);
    canGeo.scale(0.005, 0.0095, 0.005);
    part(canGeo, toothMat, 'tooth', jawPivot, [sx * 0.022, -0.009, 0.16], [0, 0, sx * -0.12]);
  }

  const tongueGeo = new THREE.SphereGeometry(1, 14, 10);
  tongueGeo.scale(0.024, 0.008, 0.045);
  part(tongueGeo, tongueMat, 'tongue', jawPivot, [0, 0.03, 0.09]);

  // --- jaw and mouth-shape state ----------------------------------------------

  const JAW_MAX = 0.68; // rad of pivot rotation at full open
  let jawTarget = 0;
  let jawOpen = 0;
  let wideTarget = 0;
  let roundTarget = 0;
  let wide = 0;
  let round = 0;
  let shapeName = 'rest';

  function updateJaw(dt) {
    const d = jawTarget - jawOpen;
    jawOpen += Math.sign(d) * Math.min(Math.abs(d), 8 * dt);
    jawPivot.rotation.x = jawOpen * JAW_MAX;
    // Lip shaping blends towards the shape's spread and roundness: the jaw
    // and the lip rim widen or purse together, the rim staying on the jaw's
    // surface as it scales.
    const w = wideTarget - wide;
    wide += Math.sign(w) * Math.min(Math.abs(w), 6 * dt);
    const r = roundTarget - round;
    round += Math.sign(r) * Math.min(Math.abs(r), 6 * dt);
    const sx = 1 + 0.2 * wide - 0.16 * round;
    const sz = 1 - 0.08 * wide + 0.1 * round;
    jawMesh.scale.set(sx, 1, sz);
    jawMesh.position.z = 0.095 + 0.006 * round;
    lipRim.scale.set(sx, 1, sz);
    lipRim.position.set(0, -0.04 * (sx - 1), 0.095 * (sz - 1) + 0.006 * round);
  }

  function setJawOpen(x) {
    jawTarget = clamp01(x);
  }

  function setMouthShape(name) {
    const s = SHAPES[name];
    if (!s) return;
    shapeName = name;
    jawTarget = s.jaw;
    wideTarget = s.wide;
    roundTarget = s.round;
  }

  // --- info ---------------------------------------------------------------------

  function face() {
    let eyes = 0;
    let rims = false;
    let highlights = false;
    let wrinkles = false;
    let whiskers = 0;
    let teeth = 0;
    let muzzle = false;
    let nose = false;
    let lowerLip = false;
    const ears = { flopped: 0, up: 0 };
    for (const m of meshes) {
      switch (m.userData.tag) {
        case 'eye': eyes++; break;
        case 'eyeRim': rims = true; break;
        case 'eyeHighlight': highlights = true; break;
        case 'wrinkle': wrinkles = true; break;
        case 'whisker': whiskers++; break;
        case 'tooth': teeth++; break;
        case 'muzzle': muzzle = true; break;
        case 'nose': nose = true; break;
        case 'lowerLip': lowerLip = true; break;
      }
    }
    headNode.traverse((o) => {
      if (o.userData.earPose === 'flopped') ears.flopped++;
      if (o.userData.earPose === 'up') ears.up++;
    });
    return {
      muzzle, nose, lowerLip, eyes, rims, highlights, wrinkles, ears, whiskers, teeth,
      speechShapes: Object.keys(SHAPES).length,
      mouthShape: shapeName,
    };
  }

  return {
    headNode,
    jawPivot,
    ears: { up: upEar, flop: flopEar },
    // Meshes the glasses' fit measurement raycasts against (head space).
    fitMeshes: [skull, muzzle, nose, ...pads],
    face,
    updateJaw,
    setJawOpen,
    setMouthShape,
    resetJaw() {
      jawTarget = 0;
      jawOpen = 0;
      wideTarget = roundTarget = wide = round = 0;
      shapeName = 'rest';
      jawPivot.rotation.x = 0;
    },
    jaw: () => ({ exists: !!jawPivot, open: jawOpen }),

    // Static camera preset: close, slightly three-quarter front of the
    // face, centred, on the lamp-lit (+x) side, with room around it.
    presets: {
      face: {
        pos: [poePos.x + 0.23, 0.887, poePos.z + 0.93],
        target: [poePos.x + 0.01, 0.785, poePos.z + 0.545],
      },
    },
  };
}