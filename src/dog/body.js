// Poe's body meshes (t004, overhauled in t016) and the coat painting pass:
// a young, muscular, medium-large pitbull — broad head, deep chest, tucked
// waist, thin tail tapering to a point — built from deformed primitives and
// merged muscle masses, then painted with vertex colours by smooth falloff
// functions in the dog's local space: warm fawn/red-tan, deepest orange-tan
// on the back and sides, a slightly lighter greyer head, a white blaze
// widening into a chest bib, mostly white paws (a few with a brown toe), a
// grey-brown muzzle and a faint pale stripe between the eyes.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth01 = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};
// Smooth gaussian bump centred on c with width s.
const bump = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));

// Coat palette (sRGB; three.js colour management converts to linear).
const COAT_LIGHT = new THREE.Color(0xc99a66); // warm fawn, belly and inner
const COAT_DEEP = new THREE.Color(0x9a5a2a); // red-tan, deepest on back/sides
const HEAD_TINT = new THREE.Color(0xbfa38b); // head a touch lighter and greyer
const COAT_WHITE = new THREE.Color(0xe9e2d6); // blaze, bib and paws
const TOE_BROWN = new THREE.Color(0x7a5233); // brown toe on a white paw
const MUZZLE_GREYBROWN = new THREE.Color(0x7c6d5e); // grey-brown muzzle
const LIP_GREY = new THREE.Color(0x8d857b); // grey-tinged lower lip
const CHIN_GREY = new THREE.Color(0x8f8172); // greyer chin under the jaw

// Paws painted with one brown toe (the design: "a few have a brown toe").
const BROWN_TOES = new Set(['FL', 'HR']);

// --- geometry deformation ----------------------------------------------------

// Unit sphere -> torso: a broad deep chest at +z with a hard tucked waist
// and a rounded rump at -z. The belly line rises steeply into the tuck; the
// topline carries a withers bump over a level back.
function deformTorso(geo) {
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const { x, y, z } = v;
    let w = 0.125 + 0.11 * bump(z, 0.52, 0.48) + 0.075 * bump(z, -0.62, 0.4);
    w *= 1 - 0.28 * bump(z, -0.08, 0.28); // the tuck
    const hTop = 0.185 + 0.035 * bump(z, 0.45, 0.4) + 0.012 * bump(z, -0.7, 0.4);
    const hBot = 0.115 + 0.14 * smooth01((z + 0.3) / 0.9);
    pos.setXYZ(i, x * w, y >= 0 ? y * hTop : y * hBot, z * 0.41);
  }
  geo.computeVertexNormals();
}

// A muscle mass: a unit sphere scaled to an ellipsoid at a position.
function mass(sx, sy, sz, x, y, z) {
  const g = new THREE.SphereGeometry(1, 18, 14);
  g.scale(sx, sy, sz);
  g.translate(x, y, z);
  return g;
}

// --- build -------------------------------------------------------------------

// Builds the body meshes under `group` (the jowls under the face's head
// node, so the broad cheeks follow the head). Returns the parts the rig
// re-parents: torso, neck, three tail segments and four two-segment legs.
export function buildBody(group, coatMat, headNode) {
  const meshes = [];
  function part(geo, tag, pos, rot) {
    const m = new THREE.Mesh(geo, coatMat);
    if (pos) m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.tag = tag;
    group.add(m);
    meshes.push(m);
    return m;
  }

  // Torso: deep chest, tucked waist, rounded rump, merged with the muscle
  // masses (shoulder blades over the withers, pectorals on the chest front)
  // so the whole ribcage poses and breathes as one mesh.
  const torsoGeo = new THREE.SphereGeometry(1, 40, 28);
  deformTorso(torsoGeo);
  const masses = [torsoGeo];
  // Mass positions are torso-local; the torso mesh sits at dog y 0.47.
  // Wide and mostly sunk, so they bulge the ribcage instead of sitting on
  // it as balls.
  for (const sx of [-1, 1]) {
    masses.push(mass(0.1, 0.125, 0.115, sx * 0.125, 0.05, 0.13)); // scapula
    masses.push(mass(0.09, 0.1, 0.095, sx * 0.06, -0.16, 0.24)); // pectoral
  }
  const torso = part(mergeGeometries(masses), 'torso', [0, 0.47, 0]);

  // Neck: thick and muscular, rising from the chest to the head. The
  // cylinder runs deep into the chest (extra length below, shifted up) so
  // posed necks never open a gap at the shoulders.
  const neckGeo = new THREE.CylinderGeometry(0.085, 0.135, 0.4, 20);
  neckGeo.translate(0, -0.06, 0); // top stays put, base runs into the chest
  const neck = part(neckGeo, 'neck', [0, 0.7, 0.33], [0.785, 0, 0]);

  // Jowl masses: the full cheeks a pitbull's broad head shows from the
  // side, hanging under the skull beside the jaw.
  for (const sx of [-1, 1]) {
    const jowl = new THREE.SphereGeometry(1, 16, 12);
    jowl.scale(0.06, 0.07, 0.075);
    const m = new THREE.Mesh(jowl, coatMat);
    m.position.set(sx * 0.095, -0.075, 0.05);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.tag = 'head';
    headNode.add(m);
    meshes.push(m);
  }

  // Tail: three chained segments, thin and tapering to a point, hanging
  // down and back with a curve. Each segment's rest orientation matches
  // its tail joint's rest rotation (rig.js), so the chain stays joined at
  // rest and the joints can bend it further.
  const tailSegs = [];
  {
    const base = new THREE.Vector3(0, 0.545, -0.3);
    const lens = [0.19, 0.17, 0.14];
    const radii = [
      [0.034, 0.024],
      [0.024, 0.015],
      [0.015, 0.004],
    ];
    const bends = [-2.05, -0.3, -0.35]; // per-joint rest bend, radians
    let acc = 0;
    for (let i = 0; i < 3; i++) {
      acc += bends[i];
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(acc, 0, 0));
      const geo = new THREE.CylinderGeometry(
        radii[i][1],
        radii[i][0],
        lens[i],
        10,
        6
      );
      geo.translate(0, lens[i] / 2, 0); // base at the origin, extends +y
      tailSegs.push(part(geo, 'tail', [base.x, base.y, base.z], [acc, 0, 0]));
      base.add(new THREE.Vector3(0, lens[i], 0).applyQuaternion(q));
    }
  }

  // Legs: shoulder/thigh mass, tapered lower leg, paw. Front legs nearly
  // straight under the chest; hind legs angled from the rump. The masses
  // are thick for a muscular build; the rig puts each leg's upper mass
  // under a hip joint and the lower leg + paw under a knee joint.
  const legParts = { FL: {}, FR: {}, HL: {}, HR: {} };
  for (const sx of [-1, 1]) {
    const side = sx > 0 ? 'L' : 'R';
    // One geometry per paw: the marking pass paints each mesh's geometry,
    // so a shared geometry would let the second paw's pass erase the
    // first's brown toe.
    const pawGeoF = new THREE.SphereGeometry(1, 16, 12);
    pawGeoF.scale(0.06, 0.042, 0.08);
    const pawGeoH = new THREE.SphereGeometry(1, 16, 12);
    pawGeoH.scale(0.056, 0.04, 0.076);

    const shoulderGeo = new THREE.SphereGeometry(1, 16, 12);
    shoulderGeo.scale(0.088, 0.115, 0.098);
    const fUpper = part(shoulderGeo, 'legFront', [sx * 0.15, 0.4, 0.26]);
    const fShank = part(
      new THREE.CylinderGeometry(0.055, 0.065, 0.3, 12),
      'legFront',
      [sx * 0.15, 0.22, 0.27]
    );
    const fPaw = part(pawGeoF, 'legFront', [sx * 0.15, 0.045, 0.3]);
    fPaw.userData.paw = 'F' + side;
    fPaw.userData.pawX = sx * 0.15;
    fPaw.userData.pawZ = 0.3;
    legParts['F' + side] = { upper: fUpper, shank: fShank, paw: fPaw };

    const thighGeo = new THREE.SphereGeometry(1, 16, 14);
    thighGeo.scale(0.1, 0.145, 0.13);
    const hUpper = part(thighGeo, 'legHind', [sx * 0.155, 0.38, -0.26]);
    // Tapered thigh cylinder from the hip mass down to the knee joint: at
    // rest it hides inside the hip sphere and the shank's top, but posed
    // hips keep the folded hind leg joined to the rump.
    const hThighGeo = new THREE.CylinderGeometry(0.058, 0.07, 0.24, 12);
    hThighGeo.translate(0, 0.12, 0);
    const hThigh = part(
      hThighGeo,
      'legHind',
      [sx * 0.165, 0.38, -0.26],
      [Math.PI + 0.14, 0, 0]
    );
    const hShank = part(
      new THREE.CylinderGeometry(0.048, 0.058, 0.26, 12),
      'legHind',
      [sx * 0.165, 0.16, -0.3],
      [0.15, 0, 0]
    );
    const hPaw = part(pawGeoH, 'legHind', [sx * 0.165, 0.042, -0.26]);
    hPaw.userData.paw = 'H' + side;
    hPaw.userData.pawX = sx * 0.165;
    hPaw.userData.pawZ = -0.26;
    legParts['H' + side] = {
      upper: hUpper,
      thigh: hThigh,
      shank: hShank,
      paw: hPaw,
    };
  }

  return { torso, neck, tailSegs, legParts, meshes };
}

// --- vertex-colour markings -------------------------------------------------

// Paints every coat mesh in the dog's local space from each vertex's
// position relative to the group (world matrices, so meshes nested under
// the head node and jaw pivot paint in the same space), keeping the regions
// smooth across part boundaries. The ears paint themselves (face.js). The
// pass also samples the painted coat (back / side / head) for coat() and
// counts the markings and brown toes.
export function paintMarkings(group) {
  const counts = { blaze: 0, bib: 0, paws: 0, stripe: 0, brownToes: 0 };
  const brownPerPaw = {};
  const coatSum = { back: [0, 0, 0], side: [0, 0, 0], head: [0, 0, 0] };
  const coatN = { back: 0, side: 0, head: 0 };
  let maxHeadHalfWidth = 0;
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
      const topness = smooth01((p.y - 0.36) / 0.26);
      const side = smooth01((Math.abs(p.x) - 0.06) / 0.16);
      let depth = Math.min(1, topness * 0.75 + side * 0.45);
      if (tag === 'legFront' || tag === 'legHind') depth *= 0.55;
      c.copy(COAT_LIGHT).lerp(COAT_DEEP, depth);

      // Face parts carry their own colours over the base.
      let stripeW = 0;
      if (tag === 'head') {
        c.lerp(HEAD_TINT, 0.42);
        maxHeadHalfWidth = Math.max(maxHeadHalfWidth, Math.abs(p.x));
        // Faint pale stripe between the eyes, down the forehead to the
        // stop: a narrow band on the front of the skull.
        const central = 1 - smooth01((Math.abs(p.x) - 0.004) / 0.018);
        const front = smooth01((p.z - 0.5) / 0.06);
        const band =
          smooth01((p.y - 0.79) / 0.03) * (1 - smooth01((p.y - 0.92) / 0.04));
        stripeW = central * front * band;
        if (stripeW > 0.55) counts.stripe++;
        c.lerp(COAT_WHITE, 0.38 * stripeW);
        if (stripeW < 0.5) {
          coatSum.head[0] += c.r;
          coatSum.head[1] += c.g;
          coatSum.head[2] += c.b;
          coatN.head++;
        }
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
        const front = smooth01((p.z - 0.1) / 0.26);
        const widen = 0.13 * (1 - smooth01((p.y - 0.26) / 0.3));
        const central = 1 - smooth01((Math.abs(p.x) - 0.02 - widen) / 0.13);
        white = front * central;
        if (white > 0.55) {
          if (p.y > 0.42) counts.blaze++;
          else if (p.y < 0.42 && Math.abs(p.x) < 0.2) counts.bib++;
        }
        // Sample the painted coat for coat(): deepest tan on the spine and
        // on the flanks, never the white markings.
        if (white < 0.25) {
          const which =
            topness > 0.62 && side < 0.5 ? 'back' : side > 0.55 ? 'side' : null;
          if (which) {
            coatSum[which][0] += c.r;
            coatSum[which][1] += c.g;
            coatSum[which][2] += c.b;
            coatN[which]++;
          }
        }
      }

      // White paws: the lower leg fades to white towards the floor; a few
      // paws carry one brown toe on the outer front.
      const pawW = 1 - smooth01((p.y - 0.075) / 0.075);
      if (pawW > 0.6 && (tag === 'legFront' || tag === 'legHind')) counts.paws++;
      const wht = Math.max(white, pawW);
      c.lerp(COAT_WHITE, wht);
      if (BROWN_TOES.has(m.userData.paw)) {
        // One brown toe: a patch on the outer-front of the paw, below the
        // shank's bottom rim (y 0.07) so nothing covers it.
        const d = Math.hypot(
          p.x - (m.userData.pawX + Math.sign(m.userData.pawX) * 0.03),
          p.y - 0.045,
          p.z - (m.userData.pawZ + 0.04)
        );
        const toe = 1 - smooth01((d - 0.03) / 0.03);
        if (toe > 0.5) brownPerPaw[m.userData.paw] = (brownPerPaw[m.userData.paw] || 0) + 1;
        c.lerp(TOE_BROWN, toe);
      }

      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    m.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
  });
  counts.brownToes = Object.values(brownPerPaw).filter((n) => n >= 6).length;

  // Representative albedo colours of the painted coat areas, 0-255 sRGB.
  const to255 = (sum, n) => {
    const c = new THREE.Color(
      n ? sum[0] / n : 0,
      n ? sum[1] / n : 0,
      n ? sum[2] / n : 0
    );
    c.convertLinearToSRGB();
    return {
      r: Math.round(c.r * 255),
      g: Math.round(c.g * 255),
      b: Math.round(c.b * 255),
    };
  };

  return {
    counts,
    maxHeadHalfWidth,
    coat: {
      back: to255(coatSum.back, coatN.back),
      side: to255(coatSum.side, coatN.side),
      head: to255(coatSum.head, coatN.head),
    },
  };
}