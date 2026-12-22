// Poe's philosopher glasses (t006): thick, dark, rounded-rectangle frames
// with small silver studs at the hinges, built as one group so it can hang
// under the head node and sit on the muzzle bridge with the temples
// reaching back toward the ears. Appearing and disappearing play a short
// settle/wobble (a damped spring on scale, position and roll) driven by the
// sim clock, so the animation is deterministic under step().

import * as THREE from 'three';

// Rounded-rectangle outline as a Shape (ccw) or Path (cw when reversed,
// for use as a hole).
function roundedRect(w, h, r, reverse) {
  const x = w / 2;
  const y = h / 2;
  const p = reverse ? new THREE.Path() : new THREE.Shape();
  if (!reverse) {
    p.moveTo(-x + r, -y);
    p.lineTo(x - r, -y);
    p.quadraticCurveTo(x, -y, x, -y + r);
    p.lineTo(x, y - r);
    p.quadraticCurveTo(x, y, x - r, y);
    p.lineTo(-x + r, y);
    p.quadraticCurveTo(-x, y, -x, y - r);
    p.lineTo(-x, -y + r);
    p.quadraticCurveTo(-x, -y, -x + r, -y);
  } else {
    p.moveTo(-x + r, -y);
    p.quadraticCurveTo(-x, -y, -x, -y + r);
    p.lineTo(-x, y - r);
    p.quadraticCurveTo(-x, y, -x + r, y);
    p.lineTo(x - r, y);
    p.quadraticCurveTo(x, y, x, y - r);
    p.lineTo(x, -y + r);
    p.quadraticCurveTo(x, -y, x - r, -y);
  }
  return p;
}

// --- build -------------------------------------------------------------------

// opts: { headNode, fitMeshes } — the head node the glasses hang under and
// the face meshes the seated-fit measurement raycasts against.
export function buildGlasses(opts = {}) {
  const group = new THREE.Group();
  group.name = 'glasses';
  group.visible = false; // off until something asks for them

  // Thick dark acetate: near-black, softly glossy.
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1d1a17,
    roughness: 0.28,
    metalness: 0.05,
  });
  // Small silver studs: bright metal, boosted environment response so they
  // glint under the room's low environment intensity.
  const studMat = new THREE.MeshStandardMaterial({
    color: 0xdfe3e8,
    roughness: 0.2,
    metalness: 0.95,
    envMapIntensity: 2.2,
  });

  const meshes = [];
  function part(geo, mat, tag) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.tag = tag;
    group.add(m);
    meshes.push(m);
    return m;
  }

  // Lens rims: rounded-rectangle rings, extruded thick with a bevel so the
  // frames read as chunky acetate, angled back at the outer edges to follow
  // the curve of the face.
  const DEPTH = 0.011;
  const rimGeo = new THREE.ExtrudeGeometry(
    (() => {
      const s = roundedRect(0.066, 0.056, 0.021, false);
      s.holes.push(roundedRect(0.048, 0.038, 0.014, true));
      return s;
    })(),
    {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.0035,
      bevelSize: 0.0035,
      bevelSegments: 2,
      curveSegments: 10,
    }
  );
  rimGeo.translate(0, 0, -DEPTH / 2); // centre the extrusion on z = 0

  const studs = [];
  for (const sx of [-1, 1]) {
    const rim = part(rimGeo, frameMat, 'rim');
    rim.position.set(sx * 0.062, 0.036, 0.152);
    rim.rotation.y = sx * 0.35; // outer edge swings back toward the ear
  }

  // Bridge: a shallow arc pressed onto the stop between the eyes, its ends
  // meeting the rims at mid-height.
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.03, 0.037, 0.145),
    new THREE.Vector3(0, 0.043, 0.15),
    new THREE.Vector3(0.03, 0.037, 0.145),
  ]);
  part(new THREE.TubeGeometry(bridgeCurve, 10, 0.006, 8), frameMat, 'bridge');

  // Temple arms: thin tubes sweeping back from each hinge along the side of
  // the head to just in front of the ears, ending in a short ear hook that
  // rests on the side of the skull.
  for (const sx of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.09, 0.042, 0.14),
      new THREE.Vector3(sx * 0.126, 0.05, 0.08),
      new THREE.Vector3(sx * 0.142, 0.052, 0.025),
      new THREE.Vector3(sx * 0.14, 0.048, -0.008),
    ]);
    part(new THREE.TubeGeometry(curve, 14, 0.0042, 6), frameMat, 'temple');
  }

  // Silver studs at the hinges, where the temples meet the rims: set on the
  // outer face of each rim corner so half of each sphere stands proud.
  const studGeo = new THREE.SphereGeometry(0.0068, 12, 10);
  for (const sx of [-1, 1]) {
    const s = part(studGeo, studMat, 'stud');
    s.position.set(sx * 0.0955, 0.045, 0.14);
    studs.push(s);
  }

  // --- appear / disappear with a settle wobble --------------------------------

  const APPEAR_DUR = 0.9;
  const DISAPPEAR_DUR = 0.55;
  let mode = 'off'; // off | appearing | on | disappearing
  let at = 0;

  function setGlasses(on) {
    if (on) {
      if (mode === 'off' || mode === 'disappearing') {
        mode = 'appearing';
        at = 0;
        group.visible = true;
      }
    } else if (mode === 'on' || mode === 'appearing') {
      mode = 'disappearing';
      at = 0;
    }
  }

  function update(dt) {
    if (mode === 'appearing') {
      at += dt;
      const e = Math.exp(-5.5 * at); // damped spring settling onto the face
      group.scale.setScalar(1 - 0.5 * e * Math.cos(9.5 * at));
      const drop = 0.028 * e * Math.cos(9.5 * at + 0.6);
      group.position.set(0, drop * 0.35, drop);
      group.rotation.z = 0.09 * e * Math.sin(8 * at);
      if (at >= APPEAR_DUR) {
        mode = 'on';
        group.scale.setScalar(1);
        group.position.set(0, 0, 0);
        group.rotation.z = 0;
      }
    } else if (mode === 'disappearing') {
      at += dt;
      const u = Math.min(1, at / DISAPPEAR_DUR);
      const shiver = 1 + 0.16 * Math.sin(11 * u) * (1 - u);
      group.scale.setScalar(Math.max(0.0001, (1 - u) * shiver));
      group.rotation.z = 0.1 * Math.sin(12 * u) * (1 - u);
      if (u >= 1) {
        mode = 'off';
        group.visible = false;
      }
    }
  }

  // --- info -------------------------------------------------------------------

  // Contact points (head space, glasses at rest): the bridge's underside at
  // the stop between the eyes and the two temple hooks at the sides of the
  // skull. seated() raycasts from each onto the face meshes: the frames are
  // seated when every contact meets the face (touching or barely pressed),
  // not floating in front of it or sunk in deep.
  const CONTACTS = [
    [0, 0.036, 0.143],
    [-0.14, 0.048, -0.008],
    [0.14, 0.048, -0.008],
  ];
  const ray = new THREE.Raycaster();
  let seatedVal = null;

  function computeSeated() {
    const { headNode, fitMeshes } = opts;
    if (!headNode || !fitMeshes || !fitMeshes.length) return false;
    headNode.updateWorldMatrix(true, true);
    const centre = new THREE.Vector3(0, 0, 0.02).applyMatrix4(headNode.matrixWorld);
    const p = new THREE.Vector3();
    const out = new THREE.Vector3();
    for (const c of CONTACTS) {
      p.set(...c).applyMatrix4(headNode.matrixWorld);
      out.copy(p).sub(centre).normalize();
      ray.set(p.clone().addScaledVector(out, 0.06), out.clone().negate());
      const hits = ray.intersectObjects(fitMeshes, false);
      if (!hits.length) return false;
      const gap = hits[0].distance - 0.06;
      if (gap > 0.006 || gap < -0.02) return false;
    }
    return true;
  }

  function seated() {
    if (seatedVal === null) seatedVal = computeSeated();
    return seatedVal;
  }

  function parentedToHead() {
    for (let o = group.parent; o; o = o.parent) {
      if (o.name === 'head') return true;
    }
    return false;
  }

  return {
    group,
    setGlasses,
    update,

    // True from the moment the appear starts, false once disappear starts.
    on: () => mode === 'appearing' || mode === 'on',

    info() {
      return {
        animating: mode === 'appearing' || mode === 'disappearing',
        parentedToHead: parentedToHead(),
        seated: seated(),
        studs: studs.length,
        studMetal: studMat.metalness >= 0.7,
      };
    },
  };
}