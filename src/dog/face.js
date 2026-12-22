// Poe's face (t005), the showpiece: a well-modelled skull with brow and
// cheek ridges, a grey-brown muzzle with whisker pads, a large dark slate
// nose with nostril dents, dark-rimmed amber eyes with catchlights, folded
// rose ears (one flopped, one up), whiskers, and a mouth whose lower jaw
// is its own pivot node carrying the grey-tinged lower lip, a few lower
// teeth that show when relaxed, and a tongue. Everything hangs under a
// head node so a later rig can pose the head; the jaw pivot hangs under
// that. Coated parts use the shared vertex-colour coat material and are
// painted by model.js's marking pass; the ears paint themselves.

import * as THREE from 'three';
import {
  deformSkull,
  deformMuzzle,
  deformNose,
  surfaceArc,
  orientEar,
  earGeometry,
} from './faceparts.js';

const clamp01 = (t) => Math.min(1, Math.max(0, t));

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
    color: 0x40444a,
    roughness: 0.42,
  });
  const nostrilMat = new THREE.MeshStandardMaterial({
    color: 0x14161a,
    roughness: 0.6,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x8a5a22, // amber-brown iris
    roughness: 0.12,
    metalness: 0,
    emissive: 0x241406,
    emissiveIntensity: 0.6,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x0a0806,
    roughness: 0.1,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x33302c, // dark grey eyelid rim
    roughness: 0.85,
  });
  const highlightMat = new THREE.MeshBasicMaterial({ color: 0xfff6e8 });
  const seamMat = new THREE.MeshStandardMaterial({
    color: 0x3d3128,
    roughness: 0.9,
  });
  const mouthMat = new THREE.MeshStandardMaterial({
    color: 0x201014,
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

  // Skull, brow ridges arcing over the eyes and forehead wrinkle ridges,
  // all as thin tubes lying on the skull surface.
  const skullGeo = new THREE.SphereGeometry(1, 48, 32);
  deformSkull(skullGeo);
  part(skullGeo, coatMat, 'head', headNode);
  for (const sx of [-1, 1]) {
    const brow = surfaceArc([sx * 0.4, 0.42, 0.78], 0.32, 1.045);
    part(new THREE.TubeGeometry(brow, 10, 0.0045, 6), coatMat, 'wrinkle', headNode);
  }
  for (const [cy, cz, spread, r] of [
    [0.62, 0.78, 0.5, 0.005],
    [0.5, 0.86, 0.42, 0.0045],
  ]) {
    const w = surfaceArc([0, cy, cz], spread, 1.0);
    part(new THREE.TubeGeometry(w, 10, r, 6), coatMat, 'wrinkle', headNode);
  }

  // Muzzle with whisker pads.
  const muzzleGeo = new THREE.SphereGeometry(1, 32, 24);
  deformMuzzle(muzzleGeo);
  part(muzzleGeo, coatMat, 'muzzle', headNode, [0, -0.038, 0.155]);
  for (const sx of [-1, 1]) {
    const padGeo = new THREE.SphereGeometry(1, 14, 10);
    padGeo.scale(0.026, 0.02, 0.032);
    part(padGeo, coatMat, 'muzzle', headNode, [sx * 0.05, -0.052, 0.195]);
  }

  // Large slate nose with nostrils sitting in their dents.
  const noseGeo = new THREE.SphereGeometry(1, 28, 20);
  deformNose(noseGeo);
  part(noseGeo, noseMat, 'nose', headNode, [0, 0.0, 0.255]);
  for (const sx of [-1, 1]) {
    const nGeo = new THREE.SphereGeometry(1, 10, 8);
    nGeo.scale(0.007, 0.01, 0.006);
    part(nGeo, nostrilMat, 'nose', headNode, [sx * 0.019, -0.009, 0.288], [0, 0, sx * -0.3]);
  }

  // Upper lip seam: a thin dark line in the mouth gap, from under the
  // nose back to each mouth corner, dipping slightly at the corner.
  for (const sx of [-1, 1]) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx * 0.014, -0.094, 0.246),
      new THREE.Vector3(sx * 0.05, -0.101, 0.22),
      new THREE.Vector3(sx * 0.066, -0.097, 0.163)
    );
    part(new THREE.TubeGeometry(curve, 12, 0.0022, 5), seamMat, 'lipSeam', headNode);
  }

  // Dark mouth interior, attached to the head: shows through the gap
  // when the jaw drops.
  const mouthGeo = new THREE.SphereGeometry(1, 18, 14);
  mouthGeo.scale(0.052, 0.048, 0.095);
  part(mouthGeo, mouthMat, 'mouth', headNode, [0, -0.088, 0.15]);

  // Eyes: amber eyeball, pupil, dark rim, catchlight. Each eye is a group
  // oriented along its gaze (forward, slightly outward).
  for (const sx of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(sx * 0.06, 0.032, 0.118);
    const gaze = new THREE.Vector3(sx * 0.3, 0.06, 1).normalize();
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), gaze);
    headNode.add(g);
    part(new THREE.SphereGeometry(0.0255, 20, 16), eyeMat, 'eye', g);
    part(new THREE.SphereGeometry(0.0115, 12, 10), pupilMat, 'pupil', g, [0, 0, 0.0175]);
    part(new THREE.TorusGeometry(0.026, 0.0068, 8, 24), rimMat, 'eyeRim', g, [0, 0, 0.003]);
    part(
      new THREE.SphereGeometry(0.0036, 8, 8),
      highlightMat,
      'eyeHighlight',
      g,
      [sx * -0.006, 0.008, 0.0215]
    );
  }

  // Folded rose ears: one stands up with the tip folded over (on the far
  // side from the face camera, silhouetted above the head), one flops down
  // against the near side of the head.
  const upEar = new THREE.Group();
  upEar.position.set(-0.12, 0.06, -0.01);
  orientEar(upEar, [-0.3, 0.95, -0.15], [-0.45, 0.1, 0.88]);
  upEar.userData.earPose = 'up';
  headNode.add(upEar);
  part(earGeometry(0.9, 0.6), earMat, 'ear', upEar);

  const flopEar = new THREE.Group();
  flopEar.position.set(0.135, 0.045, 0.02);
  orientEar(flopEar, [0.25, -0.9, 0.35], [0.55, -0.2, 0.8]);
  flopEar.userData.earPose = 'flopped';
  headNode.add(flopEar);
  part(earGeometry(0.75, 0.7), earMat, 'ear', flopEar);

  // Whiskers: four thin curved tubes per side, swept back and down from
  // the whisker pads.
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * 0.066, -0.05 + t * 0.018, 0.2 - t * 0.02),
        new THREE.Vector3(sx * 0.1, -0.045 + t * 0.03, 0.16 - t * 0.04),
        new THREE.Vector3(sx * 0.135, -0.03 + t * 0.05, 0.1 - t * 0.06)
      );
      part(
        new THREE.TubeGeometry(curve, 10, 0.0009, 4),
        whiskerMat,
        'whisker',
        headNode
      );
    }
  }

  // Jaw: its own pivot node under the head, hinged below the back of the
  // muzzle. Carries the lower jaw mass, the grey-tinged lower lip, the
  // lower teeth (showing when relaxed) and the tongue.
  const jawPivot = new THREE.Object3D();
  jawPivot.name = 'jaw';
  jawPivot.position.set(0, -0.088, 0.045);
  headNode.add(jawPivot);

  // Lower jaw: its top plateau overlaps into the muzzle so the closed
  // mouth leaves only a thin dark line at the front.
  const jawGeo = new THREE.SphereGeometry(1, 24, 18);
  jawGeo.scale(0.055, 0.045, 0.105);
  part(jawGeo, coatMat, 'jaw', jawPivot, [0, -0.04, 0.1]);

  // Grey-tinged lower lip wrapping the front of the jaw, its top edge
  // just under the muzzle's underside.
  const lipGeo = new THREE.SphereGeometry(1, 20, 14);
  lipGeo.scale(0.048, 0.024, 0.045);
  part(lipGeo, coatMat, 'lowerLip', jawPivot, [0, -0.03, 0.155]);

  // Lower teeth: two incisors and two canines with their tips in the dark
  // mouth line, rooted in the jaw behind the lower lip.
  for (const sx of [-1, 1]) {
    const incGeo = new THREE.SphereGeometry(1, 10, 8);
    incGeo.scale(0.005, 0.008, 0.0045);
    part(incGeo, toothMat, 'tooth', jawPivot, [sx * 0.011, -0.01, 0.19]);
    const canGeo = new THREE.SphereGeometry(1, 10, 8);
    canGeo.scale(0.006, 0.0095, 0.005);
    part(canGeo, toothMat, 'tooth', jawPivot, [sx * 0.031, -0.009, 0.185], [0, 0, sx * -0.15]);
  }

  const tongueGeo = new THREE.SphereGeometry(1, 14, 10);
  tongueGeo.scale(0.028, 0.01, 0.05);
  part(tongueGeo, tongueMat, 'tongue', jawPivot, [0, -0.012, 0.1]);

  // --- jaw state ----------------------------------------------------------------

  const JAW_MAX = 0.68; // rad of pivot rotation at full open
  let jawTarget = 0;
  let jawOpen = 0;

  function updateJaw(dt) {
    const d = jawTarget - jawOpen;
    jawOpen += Math.sign(d) * Math.min(Math.abs(d), 8 * dt);
    jawPivot.rotation.x = jawOpen * JAW_MAX;
  }

  function setJawOpen(x) {
    jawTarget = clamp01(x);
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
    return { muzzle, nose, lowerLip, eyes, rims, highlights, wrinkles, ears, whiskers, teeth };
  }

  return {
    headNode,
    jawPivot,
    ears: { up: upEar, flop: flopEar },
    face,
    updateJaw,
    setJawOpen,
    resetJaw() {
      jawTarget = 0;
      jawOpen = 0;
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