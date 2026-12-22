// Poe's body (t004): a young pitbull standing in the room, built from
// deformed primitives — deep-chested torso with a tucked waist, four legs,
// a thin tapered tail and a basic head/neck volume. The coat is one rough
// material with vertex colours painted by smooth falloff functions in the
// dog's local space: warm fawn/red-tan deepest on the back and sides, a
// white blaze widening into a chest bib, white paws. The face itself is
// t005's showpiece; here the head is only a volume with a nose and eyes so
// he reads as a dog. Every mesh casts shadows.

import * as THREE from 'three';

// --- small helpers ---------------------------------------------------------

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth01 = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};
// Smooth gaussian bump centred on c with width s.
const bump = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));

// Where Poe stands: on the rug, left of the ottoman so the default wide
// shot shows his whole body (the ottoman would hide his legs from centre).
export const POE_POS = { x: -0.72, y: 0, z: 0.25 };

// Coat palette (sRGB; three.js colour management converts to linear).
const COAT_LIGHT = new THREE.Color(0xc99a66); // warm fawn, belly and inner
const COAT_DEEP = new THREE.Color(0x9a5a2a); // red-tan, deepest on back/sides
const HEAD_TINT = new THREE.Color(0xb99b82); // head a touch lighter and greyer
const COAT_WHITE = new THREE.Color(0xe9e2d6); // blaze, bib and paws

// --- geometry deformation ----------------------------------------------------

// Unit sphere -> torso: broad deep chest at +z, gaussian waist tuck,
// rounded rump at -z. The belly line rises into the tuck; the topline gets
// a slight withers bump.
function deformTorso(geo) {
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const { x, y, z } = v;
    const w = 0.15 + 0.088 * bump(z, 0.62, 0.52) + 0.062 * bump(z, -0.68, 0.42);
    const hTop = 0.185 + 0.03 * bump(z, 0.4, 0.35) + 0.018 * bump(z, -0.75, 0.4);
    const hBot = 0.115 + 0.115 * smooth01((z + 0.15) / 0.75);
    pos.setXYZ(i, x * w, y >= 0 ? y * hTop : y * hBot, z * 0.4);
  }
  geo.computeVertexNormals();
}

// Straight cylinder -> tail: thin at the tip, curving further down towards
// it (local -z bends the tip down-back once the mesh is rotated).
function bendTail(geo, height, curve) {
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = clamp01((v.y + height / 2) / height); // 0 at base, 1 at tip
    pos.setXYZ(i, v.x, v.y, v.z - curve * t * t);
  }
  geo.computeVertexNormals();
}

// --- build -------------------------------------------------------------------

export function buildPoe(scene) {
  const group = new THREE.Group();
  group.position.set(POE_POS.x, POE_POS.y, POE_POS.z);
  scene.add(group);

  const coatMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0,
  });
  const noseMat = new THREE.MeshStandardMaterial({
    color: 0x3a3d42,
    roughness: 0.45,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x2a2018,
    roughness: 0.3,
  });

  const meshes = [];
  function part(geo, mat, tag, pos, rot) {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.tag = tag;
    group.add(m);
    meshes.push(m);
    return m;
  }

  // Torso: deep chest, tucked waist, rounded rump.
  const torsoGeo = new THREE.SphereGeometry(1, 40, 28);
  deformTorso(torsoGeo);
  part(torsoGeo, coatMat, 'torso', [0, 0.47, 0]);

  // Neck: muscular, rising from the chest to the head.
  part(
    new THREE.CylinderGeometry(0.07, 0.105, 0.26, 20),
    coatMat,
    'neck',
    [0, 0.69, 0.33],
    [0.785, 0, 0]
  );

  // Head volume: broad skull, muzzle block, nose and simple eyes.
  const skullGeo = new THREE.SphereGeometry(1, 32, 24);
  skullGeo.scale(0.145, 0.135, 0.15);
  part(skullGeo, coatMat, 'head', [0, 0.8, 0.46]);
  const muzzleGeo = new THREE.SphereGeometry(1, 24, 18);
  muzzleGeo.scale(0.075, 0.062, 0.095);
  part(muzzleGeo, coatMat, 'head', [0, 0.75, 0.58]);
  const noseGeo = new THREE.SphereGeometry(1, 16, 12);
  noseGeo.scale(0.034, 0.026, 0.028);
  part(noseGeo, noseMat, 'detail', [0, 0.765, 0.665]);
  for (const sx of [-1, 1]) {
    const eyeGeo = new THREE.SphereGeometry(0.019, 12, 10);
    part(eyeGeo, eyeMat, 'detail', [sx * 0.06, 0.825, 0.585]);
  }

  // Tail: thin, tapering to a point, hanging down and back with a curve.
  const tailGeo = new THREE.CylinderGeometry(0.006, 0.032, 0.5, 10, 8);
  bendTail(tailGeo, 0.5, 0.14);
  part(tailGeo, coatMat, 'tail', [0, 0.44, -0.52], [-2.05, 0, 0]);

  // Legs: shoulder/thigh mass, tapered lower leg, paw. Front legs nearly
  // straight under the chest; hind legs angled from the rump.
  const pawGeoF = new THREE.SphereGeometry(1, 16, 12);
  pawGeoF.scale(0.055, 0.04, 0.075);
  const pawGeoH = new THREE.SphereGeometry(1, 16, 12);
  pawGeoH.scale(0.05, 0.038, 0.07);
  for (const sx of [-1, 1]) {
    const shoulderGeo = new THREE.SphereGeometry(1, 16, 12);
    shoulderGeo.scale(0.075, 0.1, 0.085);
    part(shoulderGeo, coatMat, 'legFront', [sx * 0.15, 0.4, 0.26]);
    part(
      new THREE.CylinderGeometry(0.042, 0.05, 0.3, 12),
      coatMat,
      'legFront',
      [sx * 0.15, 0.22, 0.27]
    );
    part(pawGeoF, coatMat, 'legFront', [sx * 0.15, 0.045, 0.3]);

    const thighGeo = new THREE.SphereGeometry(1, 16, 14);
    thighGeo.scale(0.09, 0.13, 0.12);
    part(thighGeo, coatMat, 'legHind', [sx * 0.165, 0.38, -0.26]);
    part(
      new THREE.CylinderGeometry(0.035, 0.045, 0.26, 12),
      coatMat,
      'legHind',
      [sx * 0.165, 0.16, -0.3],
      [0.15, 0, 0]
    );
    part(pawGeoH, coatMat, 'legHind', [sx * 0.165, 0.042, -0.26]);
  }

  // --- vertex-colour markings -------------------------------------------------
  // Painted in the dog's local space from each vertex's world-in-group
  // position, so the regions stay smooth across part boundaries.
  const counts = { blaze: 0, bib: 0, paws: 0 };
  const p = new THREE.Vector3();
  for (const m of meshes) {
    if (!m.material.vertexColors) continue;
    m.updateMatrix();
    const pos = m.geometry.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(m.matrix);
      const tag = m.userData.tag;

      // Base coat: deepest orange-tan on the back and sides, fawn below.
      const topness = smooth01((p.y - 0.34) / 0.26);
      const side = smooth01((Math.abs(p.x) - 0.06) / 0.16);
      let depth = Math.min(1, topness * 0.75 + side * 0.45);
      if (tag === 'legFront' || tag === 'legHind') depth *= 0.55;
      c.copy(COAT_LIGHT).lerp(COAT_DEEP, depth);
      if (tag === 'head') c.lerp(HEAD_TINT, 0.4);

      // White blaze down the front of the chest, widening into a bib low
      // down; never on the head (the muzzle keeps its own colour later).
      let white = 0;
      if (tag === 'torso') {
        const front = smooth01((p.z - 0.1) / 0.28);
        const widen = 0.12 * (1 - smooth01((p.y - 0.24) / 0.3));
        const central = 1 - smooth01((Math.abs(p.x) - 0.02 - widen) / 0.13);
        white = front * central;
        if (white > 0.55) {
          if (p.y > 0.42) counts.blaze++;
          else if (p.y < 0.42 && Math.abs(p.x) < 0.2) counts.bib++;
        }
      }

      // White paws: the lower leg fades to white towards the floor.
      const pawW = 1 - smooth01((p.y - 0.075) / 0.075);
      if (pawW > 0.6 && (tag === 'legFront' || tag === 'legHind')) counts.paws++;
      const wht = Math.max(white, pawW);
      c.lerp(COAT_WHITE, wht);

      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    m.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }

  // --- info -------------------------------------------------------------------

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

  return {
    group,

    // Static camera preset: close, slightly raised three-quarter front of
    // the whole body, with floor (and his shadow) around him.
    presets: {
      body: {
        pos: [POE_POS.x + 1.42, 1.25, POE_POS.z + 0.92],
        target: [POE_POS.x - 0.03, 0.3, POE_POS.z - 0.03],
      },
    },

    position() {
      return { x: group.position.x, y: group.position.y, z: group.position.z };
    },

    build() {
      return { legs: legMeshes, tail, head };
    },

    castsShadow() {
      return allCast;
    },

    markings() {
      return {
        blaze: counts.blaze > 25,
        bib: counts.bib > 25,
        paws: counts.paws > 25,
      };
    },
  };
}