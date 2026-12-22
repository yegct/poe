// Geometry helpers for Poe's face (t005, overhauled in t017): the
// deformations that turn unit primitives into skull, muzzle and nose, the
// rose-ear petal, and the helpers that lay wrinkle ridges on the skull
// surface and orient the ears. The skull's bump field is shared between the
// deformation and surfaceArc, so wrinkle tubes sit exactly on the deformed
// surface instead of floating above it.

import * as THREE from 'three';

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth01 = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};
const bump = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));

// Ear palette (sRGB), painted straight onto the ear geometry.
const EAR_OUTER = new THREE.Color(0xb09478); // greyer tan, like the head
const EAR_TIP = new THREE.Color(0x84644c); // a shade deeper at the tip
const EAR_INNER = new THREE.Color(0x7d5648); // pinkish-grey inner ear

// --- skull bump field ----------------------------------------------------------

// Radial additions of the skull deformation at a unit-sphere direction: brow
// ridges over the eyes, the stop shelf under them, full cheeks, a slightly
// flat crown, a shallow central groove and two frown creases between the
// brows. deformSkull and surfaceArc both read this, so ridges lie on the
// surface.
export function skullBump(x, y, z) {
  let r = 0;
  // Brow ridges above each eye.
  r += 0.055 * bump(x, 0.42, 0.3) * bump(y, 0.46, 0.32) * bump(z, 0.76, 0.42);
  r += 0.055 * bump(x, -0.42, 0.3) * bump(y, 0.46, 0.32) * bump(z, 0.76, 0.42);
  // The stop: a slight shelf where the forehead meets the muzzle.
  r += 0.035 * bump(y, -0.1, 0.28) * bump(z, 0.88, 0.3) * bump(x, 0, 0.5);
  // Cheek muscles, full beside the muzzle.
  r += 0.09 * bump(x, 0.7, 0.4) * bump(y, -0.25, 0.45) * bump(z, 0.5, 0.5);
  r += 0.09 * bump(x, -0.7, 0.4) * bump(y, -0.25, 0.45) * bump(z, 0.5, 0.5);
  // Slightly flat crown between the ears.
  r -= 0.07 * smooth01((y - 0.45) / 0.55);
  // Shallow groove down the middle of the forehead.
  r -= 0.02 * Math.exp(-((x / 0.11) ** 2)) * smooth01(z) * smooth01(y + 0.3);
  // Frown creases between the brows.
  r -= 0.03 * bump(x, 0.14, 0.08) * bump(y, 0.4, 0.2) * smooth01(z);
  r -= 0.03 * bump(x, -0.14, 0.08) * bump(y, 0.4, 0.2) * smooth01(z);
  // A horizontal forehead crease across the brow.
  r -= 0.022 * bump(y, 0.55, 0.12) * smooth01((z - 0.3) / 0.5);
  return r;
}

// Unit sphere -> skull: the bump field above, then the head's broad scale.
export function deformSkull(geo) {
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = 1 + skullBump(v.x, v.y, v.z);
    pos.setXYZ(i, v.x * r, v.y * r, v.z * r);
  }
  geo.scale(0.15, 0.133, 0.152);
  geo.computeVertexNormals();
}

// Unit sphere -> muzzle: broader and squarer towards the nose (a blocky pit
// bull muzzle), top and bottom a little flattened so the lips and jaw can
// meet it, with a shallow groove across the front where the lip line runs.
// The bump field is shared with muzzleArc so the lip seam lies on the
// surface.
export function muzzleBump(x, y, z) {
  let r = 0;
  // Mouth-line groove: a shallow crease across the front at lip height.
  r -= 0.075 * bump(y, -0.78, 0.13) * smooth01((z - 0.1) / 0.5);
  return r;
}

export function deformMuzzle(geo) {
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const front = smooth01((v.z - 0.05) / 0.95);
    const boxy = smooth01((v.z - 0.35) / 0.65);
    const x = v.x * (1 + 0.26 * front + 0.14 * boxy);
    const y = v.y * (1 - 0.13 * smooth01(v.y) - 0.11 * smooth01(-v.y));
    const r = 1 + muzzleBump(x, y, v.z);
    pos.setXYZ(i, x * r, y * r, v.z * r);
  }
  geo.scale(0.083, 0.074, 0.112);
  geo.computeVertexNormals();
}

// A point on the deformed muzzle surface for a unit-sphere direction (plus a
// radial lift), in muzzle-mesh space.
export function muzzlePoint(dir, lift = 0) {
  const v = new THREE.Vector3(...dir).normalize();
  const front = smooth01((v.z - 0.05) / 0.95);
  const boxy = smooth01((v.z - 0.35) / 0.65);
  const x = v.x * (1 + 0.26 * front + 0.14 * boxy);
  const y = v.y * (1 - 0.13 * smooth01(v.y) - 0.11 * smooth01(-v.y));
  const r = 1 + muzzleBump(x, y, v.z) + lift;
  return new THREE.Vector3(x * r * 0.083, y * r * 0.074, v.z * r * 0.112);
}

// A ridge or seam lying on the muzzle through a list of unit directions.
export function muzzleArc(dirs, lift = 0) {
  return new THREE.CatmullRomCurve3(dirs.map((d) => muzzlePoint(d, lift)));
}

// Unit sphere -> nose pad: broad, bottom flattened, top slightly dished,
// with two deep nostril dents on the front.
export function deformNose(geo) {
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const { x, y, z } = v;
    let r = 1;
    r -= 0.2 * bump(x, 0.34, 0.14) * bump(y, -0.22, 0.3) * smooth01(z);
    r -= 0.2 * bump(x, -0.34, 0.14) * bump(y, -0.22, 0.3) * smooth01(z);
    r -= 0.05 * Math.exp(-((x / 0.22) ** 2)) * smooth01(y) * smooth01(z);
    let yy = y * r;
    if (yy < 0) yy *= 0.85;
    pos.setXYZ(i, x * r, yy, z * r);
  }
  geo.scale(0.061, 0.045, 0.046);
  geo.computeVertexNormals();
}

// --- surface helpers -----------------------------------------------------------

const SKULL_R = { x: 0.15, y: 0.133, z: 0.152 };

// Point on the deformed skull ellipsoid for a unit-sphere direction and a
// radial factor.
function skullPoint(dir, factor = 1) {
  const d = new THREE.Vector3(...dir).normalize();
  return new THREE.Vector3(
    d.x * SKULL_R.x * factor,
    d.y * SKULL_R.y * factor,
    d.z * SKULL_R.z * factor
  );
}

// A ridge lying on the skull: an arc of directions swept horizontally across
// the surface around a centre direction, each point lifted just above the
// deformed surface. The caller tube-ifies the curve.
export function surfaceArc(centre, spread, lift = 0.004) {
  const c = new THREE.Vector3(...centre).normalize();
  const h = new THREE.Vector3().crossVectors(c, new THREE.Vector3(0, 1, 0)).normalize();
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const phi = -spread + (2 * spread * i) / 6;
    const d = c.clone().multiplyScalar(Math.cos(phi)).addScaledVector(h, Math.sin(phi));
    pts.push(skullPoint(d.toArray(), 1 + skullBump(d.x, d.y, d.z) + lift));
  }
  return new THREE.CatmullRomCurve3(pts);
}

// Orient an ear group: L is the direction the ear points (local +y), I the
// direction its inner (concave) face looks (local +z).
export function orientEar(g, L, I) {
  const l = new THREE.Vector3(...L).normalize();
  const i = new THREE.Vector3(...I);
  i.addScaledVector(l, -l.dot(i)).normalize();
  const x = new THREE.Vector3().crossVectors(l, i);
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, l, i));
}

// --- ear petal -------------------------------------------------------------------

// Ear petal: an extruded, bevelled teardrop, then curled along its length
// (the rose fold, towards +z) and cupped across its width (concave +z), so
// the inner ear faces +z and the tip folds over towards it.
export function earGeometry(curl, cup) {
  const s = new THREE.Shape();
  s.moveTo(-0.04, 0.004);
  s.bezierCurveTo(-0.06, 0.042, -0.052, 0.092, -0.014, 0.114);
  s.bezierCurveTo(0.012, 0.126, 0.048, 0.102, 0.048, 0.058);
  s.bezierCurveTo(0.048, 0.028, 0.03, 0.004, 0.004, -0.006);
  s.bezierCurveTo(-0.012, -0.01, -0.03, -0.008, -0.04, 0.004);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 14,
  });
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const inner = new Uint8Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    inner[i] = v.z > 0.006 ? 1 : 0; // the +z face is the inner ear
    const t = clamp01(v.y / 0.12);
    const b = cup * (v.x / 0.05); // cup across the width
    const x = v.x * Math.cos(b) + v.z * Math.sin(b);
    let z = -v.x * Math.sin(b) + v.z * Math.cos(b);
    const a = curl * t * t; // curl the tip over along the length
    const y = v.y * Math.cos(a) - z * Math.sin(a);
    z = v.y * Math.sin(a) + z * Math.cos(a);
    pos.setXYZ(i, x, y, z);
  }
  // Paint: outer tan deepening towards the tip, inner ear on the +z face.
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    if (inner[i]) c.copy(EAR_INNER);
    else c.copy(EAR_OUTER).lerp(EAR_TIP, clamp01(pos.getY(i) / 0.12) * 0.6);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.scale(0.82, 1, 1); // narrower petal: a rose ear, not a plate
  geo.computeVertexNormals();
  return geo;
}