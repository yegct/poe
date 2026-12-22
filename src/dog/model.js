// Poe's body (t004) and his showpiece face (t005): a young pitbull
// standing in the room, built from deformed primitives — deep-chested
// torso with a tucked waist, four legs, a thin tapered tail, and the face
// built in dog/face.js under a head node. The coat is one rough material
// with vertex colours painted by smooth falloff functions in the dog's
// local space: warm fawn/red-tan deepest on the back and sides, a white
// blaze widening into a chest bib, white paws, a grey-brown muzzle, a
// grey-tinged lower lip and a faint pale stripe between the eyes. Every
// mesh casts shadows.

import * as THREE from 'three';
import { buildFace } from './face.js';
import { buildGlasses } from './glasses.js';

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
const MUZZLE_GREYBROWN = new THREE.Color(0x7c6d5e); // grey-brown muzzle
const LIP_GREY = new THREE.Color(0x8d857b); // grey-tinged lower lip
const CHIN_GREY = new THREE.Color(0x8f8172); // greyer chin under the jaw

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

  // The face (t005): skull, muzzle, nose, eyes, ears, whiskers and the
  // jaw pivot, all under a head node so a rig can pose it later.
  const face = buildFace(group, coatMat, POE_POS);

  // The philosopher glasses (t006): hang under the head node so they sit on
  // the muzzle and follow the head; off until something asks for them.
  const glasses = buildGlasses();
  face.headNode.add(glasses.group);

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
  // Painted in the dog's local space from each vertex's position relative
  // to the dog group (world matrices, so meshes nested under the head node
  // and jaw pivot paint in the same space), keeping the regions smooth
  // across part boundaries. The ears paint themselves (face.js).
  const counts = { blaze: 0, bib: 0, paws: 0, stripe: 0 };
  group.updateMatrixWorld(true);
  const invGroup = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const local = new THREE.Matrix4();
  const p = new THREE.Vector3();
  group.traverse((m) => {
    if (!m.isMesh || !m.material.vertexColors) return;
    if (m.userData.tag === 'ear') return;
    local.multiplyMatrices(invGroup, m.matrixWorld);
    const pos = m.geometry.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(local);
      const tag = m.userData.tag;

      // Base coat: deepest orange-tan on the back and sides, fawn below.
      const topness = smooth01((p.y - 0.34) / 0.26);
      const side = smooth01((Math.abs(p.x) - 0.06) / 0.16);
      let depth = Math.min(1, topness * 0.75 + side * 0.45);
      if (tag === 'legFront' || tag === 'legHind') depth *= 0.55;
      c.copy(COAT_LIGHT).lerp(COAT_DEEP, depth);

      // Face parts carry their own colours over the base.
      if (tag === 'head') {
        c.lerp(HEAD_TINT, 0.4);
        // Faint pale stripe between the eyes, down the forehead to the
        // stop: a narrow band on the front of the skull.
        const central = 1 - smooth01((Math.abs(p.x) - 0.004) / 0.018);
        const front = smooth01((p.z - 0.5) / 0.06);
        const band =
          smooth01((p.y - 0.79) / 0.03) * (1 - smooth01((p.y - 0.92) / 0.04));
        const stripeW = central * front * band;
        if (stripeW > 0.55) counts.stripe++;
        c.lerp(COAT_WHITE, 0.38 * stripeW);
      } else if (tag === 'muzzle') {
        c.lerp(MUZZLE_GREYBROWN, 0.8);
      } else if (tag === 'lowerLip') {
        c.lerp(LIP_GREY, 0.82);
      } else if (tag === 'jaw') {
        c.lerp(CHIN_GREY, 0.55);
      } else if (tag === 'wrinkle') {
        c.lerp(HEAD_TINT, 0.5);
      }

      // White blaze down the front of the chest, widening into a bib low
      // down; never on the head (the muzzle keeps its own colour).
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
  });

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

    // Static camera presets: body (slightly raised three-quarter front of
    // the whole body, floor and shadow around him) and face (close,
    // slightly three-quarter front centred on the face).
    presets: {
      ...face.presets,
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

    // The glasses (t006): on/off state, info for checks, and the toggle.
    glasses: () => glasses.on(),
    glassesInfo: () => glasses.info(),
    setGlasses: (on) => glasses.setGlasses(on),

    update(dt) {
      face.updateJaw(dt);
      glasses.update(dt);
    },
  };
}